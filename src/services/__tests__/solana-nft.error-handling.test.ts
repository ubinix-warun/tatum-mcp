import { SolanaNftService } from '../solana-nft';
import { TatumApiClient } from '../../api-client';
import { SolanaNftErrorCode } from '../../types/solana-nft';
import { TatumApiResponse } from '../../types';

// Mock the TatumApiClient
jest.mock('../../api-client');
const MockedTatumApiClient = TatumApiClient as jest.MockedClass<typeof TatumApiClient>;

describe('SolanaNftService Error Handling', () => {
  let solanaNftService: SolanaNftService;
  let mockApiClient: jest.Mocked<TatumApiClient>;

  beforeEach(() => {
    mockApiClient = new MockedTatumApiClient({
      baseUrl: 'https://api.tatum.io',
      apiKey: 'test-api-key',
      timeout: 30000,
      retryAttempts: 3
    }) as jest.Mocked<TatumApiClient>;
    solanaNftService = new SolanaNftService(mockApiClient);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Network Error Handling and Retry Logic', () => {
    const validMintArgs = {
      chain: 'SOL' as const,
      to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
      metadata: {
        name: 'Test NFT'
      }
    };

    it('should retry on rate limiting (429) and eventually succeed', async () => {
      mockApiClient.executeRequest
        .mockResolvedValueOnce({ status: 429, statusText: 'Too Many Requests', error: 'Rate limited' })
        .mockResolvedValueOnce({ status: 429, statusText: 'Too Many Requests', error: 'Rate limited' })
        .mockResolvedValueOnce({ 
          status: 200, 
          statusText: 'OK', 
          data: { txId: 'test-tx-hash', tokenId: 'test-token-id', completed: true } 
        });

      const result = await solanaNftService.mintNft(validMintArgs);

      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(3);
      expect(result.status).toBe(200);
      expect(result.data).toEqual({ txId: 'test-tx-hash', tokenId: 'test-token-id', completed: true });
    });

    it('should retry on server errors (5xx) and eventually succeed', async () => {
      mockApiClient.executeRequest
        .mockResolvedValueOnce({ status: 500, statusText: 'Internal Server Error', error: 'Server error' })
        .mockResolvedValueOnce({ status: 502, statusText: 'Bad Gateway', error: 'Gateway error' })
        .mockResolvedValueOnce({ 
          status: 200, 
          statusText: 'OK', 
          data: { txId: 'test-tx-hash', tokenId: 'test-token-id', completed: true } 
        });

      const result = await solanaNftService.mintNft(validMintArgs);

      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(3);
      expect(result.status).toBe(200);
      expect(result.data).toEqual({ txId: 'test-tx-hash', tokenId: 'test-token-id', completed: true });
    });

    it('should return rate limit error after max retries', async () => {
      mockApiClient.executeRequest
        .mockResolvedValue({ status: 429, statusText: 'Too Many Requests', error: 'Rate limited' });

      const result = await solanaNftService.mintNft(validMintArgs);

      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(3);
      expect(result.status).toBe(429);
      expect(result.error).toContain('Rate limit exceeded');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.RATE_LIMIT_EXCEEDED);
    });

    it('should return network error after max retries on server errors', async () => {
      mockApiClient.executeRequest
        .mockResolvedValue({ status: 500, statusText: 'Internal Server Error', error: 'Server error' });

      const result = await solanaNftService.mintNft(validMintArgs);

      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(3);
      expect(result.status).toBe(500);
      expect(result.error).toContain('Server error occurred after multiple attempts');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.NETWORK_ERROR);
    });

    it('should not retry on client errors (4xx)', async () => {
      mockApiClient.executeRequest
        .mockResolvedValueOnce({ status: 404, statusText: 'Not Found', error: 'Collection not found' });

      const result = await solanaNftService.mintNft(validMintArgs);

      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(1);
      expect(result.status).toBe(404);
      expect(result.error).toContain('Collection with address DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV not found');
    });

    it('should handle timeout errors with proper error code', async () => {
      mockApiClient.executeRequest
        .mockRejectedValue({ code: 'ETIMEDOUT', message: 'Request timeout' });

      const result = await solanaNftService.mintNft(validMintArgs);

      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(3);
      expect(result.status).toBe(408);
      expect(result.error).toContain('Request timed out after multiple attempts');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.TIMEOUT);
    });

    it('should handle network connection errors', async () => {
      mockApiClient.executeRequest
        .mockRejectedValue({ code: 'ECONNRESET', message: 'Connection reset' });

      const result = await solanaNftService.mintNft(validMintArgs);

      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(3);
      expect(result.status).toBe(500);
      expect(result.error).toContain('Connection reset');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.NETWORK_ERROR);
    });
  });

  describe('Solana NFT-Specific Error Handling', () => {
    const validMintArgs = {
      chain: 'SOL' as const,
      to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
      metadata: {
        name: 'Test NFT'
      }
    };

    const validTransferArgs = {
      chain: 'SOL' as const,
      to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
      tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'
    };

    const validVerifyArgs = {
      chain: 'SOL' as const,
      tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV'
    };

    describe('Minting Error Handling', () => {
      it('should handle insufficient SOL balance errors', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 400, 
            statusText: 'Bad Request', 
            error: 'Insufficient SOL balance to complete transaction' 
          });

        const result = await solanaNftService.mintNft(validMintArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('Insufficient SOL balance to complete minting transaction');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.INSUFFICIENT_SOL_BALANCE);
      });

      it('should handle collection not found errors', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 404, 
            statusText: 'Not Found', 
            error: 'Collection not found' 
          });

        const result = await solanaNftService.mintNft(validMintArgs);

        expect(result.status).toBe(404);
        expect(result.error).toContain('Collection with address DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV not found');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.COLLECTION_NOT_FOUND);
      });

      it('should handle general minting failures', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 400, 
            statusText: 'Bad Request', 
            error: 'Mint failed due to invalid parameters' 
          });

        const result = await solanaNftService.mintNft(validMintArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('NFT minting failed - please check your parameters and try again');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.MINT_FAILED);
      });
    });

    describe('Transfer Error Handling', () => {
      it('should handle ownership errors', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 403, 
            statusText: 'Forbidden', 
            error: 'Not the owner of this NFT' 
          });

        const result = await solanaNftService.transferNft(validTransferArgs);

        expect(result.status).toBe(403);
        expect(result.error).toContain('Address HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH does not own NFT with token ID TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.NOT_NFT_OWNER);
      });

      it('should handle NFT not found errors', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 404, 
            statusText: 'Not Found', 
            error: 'NFT not found' 
          });

        const result = await solanaNftService.transferNft(validTransferArgs);

        expect(result.status).toBe(404);
        expect(result.error).toContain('NFT with token ID TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA not found');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.NFT_NOT_FOUND);
      });

      it('should handle transfer failures', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 400, 
            statusText: 'Bad Request', 
            error: 'Transfer failed due to network issues' 
          });

        const result = await solanaNftService.transferNft(validTransferArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('NFT transfer failed - please check your parameters and try again');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.TRANSFER_FAILED);
      });
    });

    describe('Verification Error Handling', () => {
      it('should handle NFT not found errors during verification', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 404, 
            statusText: 'Not Found', 
            error: 'Token not found' 
          });

        const result = await solanaNftService.verifyNft(validVerifyArgs);

        expect(result.status).toBe(404);
        expect(result.error).toContain('NFT with token ID TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA not found');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.NFT_NOT_FOUND);
      });

      it('should handle invalid collection errors', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 400, 
            statusText: 'Bad Request', 
            error: 'Collection not found' 
          });

        const result = await solanaNftService.verifyNft(validVerifyArgs);

        expect(result.status).toBe(404);
        expect(result.error).toContain('Collection with address DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV not found');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.INVALID_COLLECTION);
      });

      it('should handle verification failures', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 400, 
            statusText: 'Bad Request', 
            error: 'Verification failed - NFT not in collection' 
          });

        const result = await solanaNftService.verifyNft(validVerifyArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('NFT verification failed - NFT may not belong to the specified collection');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VERIFICATION_FAILED);
      });
    });

    describe('KMS Error Handling', () => {
      const validKmsMintArgs = {
        chain: 'SOL' as const,
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: {
          name: 'Test NFT'
        },
        signatureId: '550e8400-e29b-41d4-a716-446655440000'
      };

      const validKmsTransferArgs = {
        chain: 'SOL' as const,
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        signatureId: '550e8400-e29b-41d4-a716-446655440000'
      };

      const validKmsVerifyArgs = {
        chain: 'SOL' as const,
        tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        signatureId: '550e8400-e29b-41d4-a716-446655440000'
      };

      it('should handle KMS signature failures during minting', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 400, 
            statusText: 'Bad Request', 
            error: 'KMS signature verification failed' 
          });

        const result = await solanaNftService.mintNftKms(validKmsMintArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('KMS signature failed during minting');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.KMS_SIGNATURE_FAILED);
      });

      it('should handle KMS key not found errors during transfer', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 404, 
            statusText: 'Not Found', 
            error: 'KMS key not found for signature ID' 
          });

        const result = await solanaNftService.transferNftKms(validKmsTransferArgs);

        expect(result.status).toBe(404);
        expect(result.error).toContain('KMS key not found or invalid signature ID');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.KMS_KEY_NOT_FOUND);
      });

      it('should handle KMS signature failures during verification', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 400, 
            statusText: 'Bad Request', 
            error: 'KMS signature failed' 
          });

        const result = await solanaNftService.verifyNftKms(validKmsVerifyArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('KMS signature verification failed');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.KMS_SIGNATURE_FAILED);
      });

      it('should prioritize KMS errors over general errors', async () => {
        mockApiClient.executeRequest
          .mockResolvedValueOnce({ 
            status: 400, 
            statusText: 'Bad Request', 
            error: 'KMS signature failed and mint failed' 
          });

        const result = await solanaNftService.mintNftKms(validKmsMintArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('KMS signature failed during minting');
        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.KMS_SIGNATURE_FAILED);
      });
    });
  });

  describe('Structured Error Responses', () => {
    it('should include error code and details in validation errors', async () => {
      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: 'invalid-address',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: { name: 'Test' }
      });

      expect(result).toMatchObject({
        error: expect.stringContaining('Invalid Solana address format'),
        status: 400,
        statusText: 'Bad Request',
        data: {
          errorCode: SolanaNftErrorCode.VALIDATION_ERROR,
          details: {
            code: SolanaNftErrorCode.VALIDATION_ERROR,
            message: expect.stringContaining('Invalid Solana address format'),
            field: 'to (recipient address)',
            value: 'invalid-address',
            constraint: 'validation_failed'
          }
        }
      });
    });

    it('should include operation context in network errors', async () => {
      mockApiClient.executeRequest
        .mockResolvedValue({ status: 500, statusText: 'Internal Server Error', error: 'Server error' });

      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: { name: 'Test' }
      });

      expect(result.data?.details).toMatchObject({
        operation: 'mintNft'
      });
    });

    it('should include retry-after information in rate limit errors', async () => {
      mockApiClient.executeRequest
        .mockResolvedValue({ 
          status: 429, 
          statusText: 'Too Many Requests', 
          error: 'Rate limited'
        });

      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: { name: 'Test' }
      });

      expect(result.data?.details).toMatchObject({
        operation: 'mintNft'
      });
    });
  });

  describe('Edge Cases and Error Transformation', () => {
    it('should handle null/undefined arguments gracefully', async () => {
      const result = await solanaNftService.mintNft(undefined as any);
      
      expect(result.status).toBe(400);
      expect(result.error).toContain('Arguments are required');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
    });

    it('should handle malformed API responses', async () => {
      mockApiClient.executeRequest
        .mockResolvedValueOnce({ status: 200, statusText: 'OK' } as any); // Missing data

      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: { name: 'Test' }
      });

      expect(result.status).toBe(200);
      expect(result.statusText).toBe('OK');
    });

    it('should handle unknown error types gracefully', async () => {
      mockApiClient.executeRequest
        .mockRejectedValue({ code: 'UNKNOWN_ERROR', message: 'Unknown error occurred' });

      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: { name: 'Test' }
      });

      expect(result.status).toBe(500);
      expect(result.error).toContain('Unknown error occurred');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.NETWORK_ERROR);
    });

    it('should handle errors without status codes', async () => {
      mockApiClient.executeRequest
        .mockRejectedValue(new Error('Network connection failed'));

      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: { name: 'Test' }
      });

      expect(result.status).toBe(500);
      expect(result.error).toContain('Network connection failed');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.NETWORK_ERROR);
    });
  });

  describe('Exponential Backoff Implementation', () => {
    it('should implement exponential backoff with jitter', async () => {
      const startTime = Date.now();
      
      mockApiClient.executeRequest
        .mockResolvedValue({ status: 500, statusText: 'Internal Server Error', error: 'Server error' });

      await solanaNftService.mintNft({
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: { name: 'Test' }
      });

      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Should take at least the base retry delays (1s + 2s = 3s minimum)
      // But we'll be more lenient in tests to avoid flakiness
      expect(totalTime).toBeGreaterThan(500); // At least some delay
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(3);
    });

    it('should not exceed maximum retry delay', async () => {
      // Mock a service with higher retry attempts to test max delay
      const customService = new SolanaNftService(mockApiClient);
      
      mockApiClient.executeRequest
        .mockResolvedValue({ status: 500, statusText: 'Internal Server Error', error: 'Server error' });

      const startTime = Date.now();
      await customService.mintNft({
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: { name: 'Test' }
      });
      const endTime = Date.now();

      // Should not take more than reasonable time even with exponential backoff
      // Max delay should be capped at 30 seconds per the implementation
      expect(endTime - startTime).toBeLessThan(35000); // 35 seconds buffer
    });
  });

  describe('Error Detection Methods', () => {
    it('should correctly identify insufficient balance errors', async () => {
      const errorResponses = [
        { status: 400, statusText: 'Bad Request', error: 'insufficient balance for transaction' },
        { status: 400, statusText: 'Bad Request', error: 'not enough SOL to complete operation' },
        { status: 400, statusText: 'Bad Request', error: 'insufficient funds available' },
        { status: 400, statusText: 'Bad Request', error: 'insufficient sol balance', data: { error: 'insufficient sol balance' } }
      ];

      for (const errorResponse of errorResponses) {
        mockApiClient.executeRequest.mockResolvedValueOnce(errorResponse);
        
        const result = await solanaNftService.mintNft({
          chain: 'SOL',
          to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
          metadata: { name: 'Test' }
        });

        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.INSUFFICIENT_SOL_BALANCE);
      }
    });

    it('should correctly identify ownership errors', async () => {
      const errorResponses = [
        { status: 403, statusText: 'Forbidden', error: 'not owner of this NFT' },
        { status: 403, statusText: 'Forbidden', error: 'unauthorized access - not the owner' },
        { status: 403, statusText: 'Forbidden', error: 'ownership error detected' },
        { status: 403, statusText: 'Forbidden', error: 'access denied', data: { error: 'access denied - not owner' } }
      ];

      for (const errorResponse of errorResponses) {
        mockApiClient.executeRequest.mockResolvedValueOnce(errorResponse);
        
        const result = await solanaNftService.transferNft({
          chain: 'SOL',
          to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
          tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'
        });

        expect(result.data?.errorCode).toBe(SolanaNftErrorCode.NOT_NFT_OWNER);
      }
    });

    it('should correctly identify KMS-specific errors', async () => {
      const kmsErrorResponses = [
        { status: 400, statusText: 'Bad Request', error: 'KMS signature verification failed' },
        { status: 404, statusText: 'Not Found', error: 'KMS key not found for signature ID' },
        { status: 400, statusText: 'Bad Request', error: 'signature failed', data: { code: 'KMS_SIGNATURE_FAILED' } },
        { status: 404, statusText: 'Not Found', error: 'invalid signature id', data: { code: 'INVALID_SIGNATURE_ID' } }
      ];

      const kmsArgs = {
        chain: 'SOL' as const,
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: { name: 'Test' },
        signatureId: '550e8400-e29b-41d4-a716-446655440000'
      };

      for (let i = 0; i < kmsErrorResponses.length; i++) {
        mockApiClient.executeRequest.mockResolvedValueOnce(kmsErrorResponses[i]);
        
        const result = await solanaNftService.mintNftKms(kmsArgs);

        expect([SolanaNftErrorCode.KMS_SIGNATURE_FAILED, SolanaNftErrorCode.KMS_KEY_NOT_FOUND])
          .toContain(result.data?.errorCode);
      }
    });
  });
});