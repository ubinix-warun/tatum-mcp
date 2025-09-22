import { SolanaNftService } from '../solana-nft';
import { TatumApiClient } from '../../api-client';
import { TransferNftSolanaArgs, TransferNftSolanaKmsArgs } from '../../types/solana-nft';
import { ToolExecutionContext } from '../../types';

// Create a mock for TatumApiClient
const mockExecuteRequest = jest.fn();
jest.mock('../../api-client', () => {
  return {
    TatumApiClient: jest.fn().mockImplementation(() => ({
      executeRequest: mockExecuteRequest
    }))
  };
});

describe('SolanaNftService - transferNft', () => {
  let service: SolanaNftService;
  let mockContext: ToolExecutionContext;

  beforeEach(() => {
    jest.clearAllMocks();
    mockContext = {
      apiKey: 'test-api-key',
      baseUrl: 'https://api.tatum.io',
      timeout: 30000,
      retryAttempts: 3
    };
    const mockApiClient = new TatumApiClient(mockContext);
    service = new SolanaNftService(mockApiClient);
  });

  describe('transferNft', () => {
    const validTransferArgs: TransferNftSolanaArgs = {
      chain: 'SOL',
      to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
      tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH'
    };

    it('should successfully transfer NFT with valid parameters', async () => {
      const mockResponse = {
        data: {
          txId: '5J8QvU7KjYXqeqC7ccBP4KoXjwE1sSg7N9X2VqGH8FhM3pL9kR',
          completed: true
        },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest.mockResolvedValue(mockResponse);

      const result = await service.transferNft(validTransferArgs);

      expect(mockExecuteRequest).toHaveBeenCalledWith('POST', '/v3/nft/transaction/erc721', {
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH'
      });

      expect(result).toEqual(mockResponse);
      expect(result.data.txId).toBeDefined();
      expect(result.data.completed).toBe(true);
    });

    it('should include private key in request when provided', async () => {
      const argsWithPrivateKey = {
        ...validTransferArgs,
        fromPrivateKey: 'test-private-key'
      };

      const mockResponse = {
        data: { txId: 'test-tx-id', completed: true },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest.mockResolvedValue(mockResponse);

      await service.transferNft(argsWithPrivateKey);

      expect(mockExecuteRequest).toHaveBeenCalledWith('POST', '/v3/nft/transaction/erc721', {
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
        fromPrivateKey: 'test-private-key'
      });
    });

    it('should return validation error for invalid chain', async () => {
      const invalidArgs = {
        ...validTransferArgs,
        chain: 'BTC' as any
      };

      const result = await service.transferNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('chain must be "SOL"');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid recipient address', async () => {
      const invalidArgs = {
        ...validTransferArgs,
        to: 'invalid-address'
      };

      const result = await service.transferNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid Solana address format for to');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid sender address', async () => {
      const invalidArgs = {
        ...validTransferArgs,
        from: 'invalid-sender-address'
      };

      const result = await service.transferNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid Solana address format for from');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid contract address', async () => {
      const invalidArgs = {
        ...validTransferArgs,
        contractAddress: 'invalid-contract-address'
      };

      const result = await service.transferNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid Solana address format for contractAddress');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid token ID', async () => {
      const invalidArgs = {
        ...validTransferArgs,
        tokenId: 'invalid-token-id'
      };

      const result = await service.transferNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid token ID format for tokenId');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for missing recipient address', async () => {
      const invalidArgs = {
        ...validTransferArgs,
        to: undefined as any
      };

      const result = await service.transferNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('to (recipient address) is required');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for missing sender address', async () => {
      const invalidArgs = {
        ...validTransferArgs,
        from: undefined as any
      };

      const result = await service.transferNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('from (sender address) is required');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for missing token ID', async () => {
      const invalidArgs = {
        ...validTransferArgs,
        tokenId: undefined as any
      };

      const result = await service.transferNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('tokenId is required');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should handle ownership validation errors from API', async () => {
      const ownershipError = {
        error: 'Sender does not own the NFT',
        status: 400,
        statusText: 'Bad Request',
        data: { errorCode: 'NOT_NFT_OWNER' }
      };

      mockExecuteRequest.mockResolvedValue(ownershipError);

      const result = await service.transferNft(validTransferArgs);

      expect(result).toEqual(ownershipError);
    });

    it('should handle NFT not found errors from API', async () => {
      const notFoundError = {
        error: 'NFT not found',
        status: 404,
        statusText: 'Not Found',
        data: { errorCode: 'NFT_NOT_FOUND' }
      };

      mockExecuteRequest.mockResolvedValue(notFoundError);

      const result = await service.transferNft(validTransferArgs);

      expect(result.status).toBe(404);
      expect(result.error).toContain('NFT with token ID');
      expect(result.data.errorCode).toBe('NFT_NOT_FOUND');
    });

    it('should handle insufficient balance errors from API', async () => {
      const balanceError = {
        error: 'Insufficient SOL balance for transaction fees',
        status: 400,
        statusText: 'Bad Request',
        data: { errorCode: 'INSUFFICIENT_SOL_BALANCE' }
      };

      mockExecuteRequest.mockResolvedValue(balanceError);

      const result = await service.transferNft(validTransferArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Insufficient SOL balance');
      expect(result.data.errorCode).toBe('INSUFFICIENT_SOL_BALANCE');
    });

    it('should retry on network errors', async () => {
      const networkError = {
        error: 'Network error',
        status: 500,
        statusText: 'Internal Server Error'
      };

      const successResponse = {
        data: { txId: 'test-tx-id', completed: true },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest
        .mockResolvedValueOnce(networkError)
        .mockResolvedValueOnce(successResponse);

      const result = await service.transferNft(validTransferArgs);

      expect(mockExecuteRequest).toHaveBeenCalledTimes(2);
      expect(result).toEqual(successResponse);
    });

    it('should handle rate limiting gracefully', async () => {
      const rateLimitError = {
        error: 'Rate limit exceeded',
        status: 429,
        statusText: 'Too Many Requests',
        headers: { 'retry-after': '60' }
      };

      const successResponse = {
        data: { txId: 'test-tx-id', completed: true },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest
        .mockResolvedValueOnce(rateLimitError)
        .mockResolvedValueOnce(successResponse);

      const result = await service.transferNft(validTransferArgs);

      expect(mockExecuteRequest).toHaveBeenCalledTimes(2);
      expect(result).toEqual(successResponse);
    });
  });

  describe('transferNftKms', () => {
    const validKmsTransferArgs: TransferNftSolanaKmsArgs = {
      chain: 'SOL',
      to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
      tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
      signatureId: '550e8400-e29b-41d4-a716-446655440000'
    };

    it('should successfully transfer NFT using KMS with valid parameters', async () => {
      const mockResponse = {
        data: {
          txId: '5J8QvU7KjYXqeqC7ccBP4KoXjwE1sSg7N9X2VqGH8FhM3pL9kR',
          completed: true
        },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest.mockResolvedValue(mockResponse);

      const result = await service.transferNftKms(validKmsTransferArgs);

      expect(mockExecuteRequest).toHaveBeenCalledWith('POST', '/v3/nft/transaction/erc721/kms', {
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
        signatureId: '550e8400-e29b-41d4-a716-446655440000'
      });

      expect(result).toEqual(mockResponse);
      expect(result.data.txId).toBeDefined();
      expect(result.data.completed).toBe(true);
    });

    it('should include KMS index in request when provided', async () => {
      const argsWithIndex = {
        ...validKmsTransferArgs,
        index: 42
      };

      const mockResponse = {
        data: { txId: 'test-tx-id', completed: true },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest.mockResolvedValue(mockResponse);

      await service.transferNftKms(argsWithIndex);

      expect(mockExecuteRequest).toHaveBeenCalledWith('POST', '/v3/nft/transaction/erc721/kms', {
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
        signatureId: '550e8400-e29b-41d4-a716-446655440000',
        index: 42
      });
    });

    it('should return validation error for invalid chain', async () => {
      const invalidArgs = {
        ...validKmsTransferArgs,
        chain: 'BTC' as any
      };

      const result = await service.transferNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('chain must be "SOL"');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid recipient address', async () => {
      const invalidArgs = {
        ...validKmsTransferArgs,
        to: 'invalid-address'
      };

      const result = await service.transferNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid Solana address format for to');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid sender address', async () => {
      const invalidArgs = {
        ...validKmsTransferArgs,
        from: 'invalid-sender-address'
      };

      const result = await service.transferNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid Solana address format for from');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid contract address', async () => {
      const invalidArgs = {
        ...validKmsTransferArgs,
        contractAddress: 'invalid-contract-address'
      };

      const result = await service.transferNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid Solana address format for contractAddress');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid token ID', async () => {
      const invalidArgs = {
        ...validKmsTransferArgs,
        tokenId: 'invalid-token-id'
      };

      const result = await service.transferNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid token ID format for tokenId');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for missing signature ID', async () => {
      const invalidArgs = {
        ...validKmsTransferArgs,
        signatureId: undefined as any
      };

      const result = await service.transferNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('signatureId is required');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid signature ID format', async () => {
      const invalidArgs = {
        ...validKmsTransferArgs,
        signatureId: 'invalid-uuid-format'
      };

      const result = await service.transferNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid signatureId format');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid KMS index', async () => {
      const invalidArgs = {
        ...validKmsTransferArgs,
        index: -1 // Negative index is invalid
      };

      const result = await service.transferNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('index must be between 0 and 2147483647');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for KMS index too large', async () => {
      const invalidArgs = {
        ...validKmsTransferArgs,
        index: 2147483648 // Too large
      };

      const result = await service.transferNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('index must be between 0 and 2147483647');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should handle KMS-specific API errors gracefully', async () => {
      const kmsError = {
        error: 'KMS signature failed',
        status: 400,
        statusText: 'Bad Request',
        data: { errorCode: 'KMS_SIGNATURE_FAILED' }
      };

      mockExecuteRequest.mockResolvedValue(kmsError);

      const result = await service.transferNftKms(validKmsTransferArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('KMS signature failed during transfer');
      expect(result.data.errorCode).toBe('KMS_SIGNATURE_FAILED');
    });

    it('should handle KMS key not found errors', async () => {
      const keyNotFoundError = {
        error: 'KMS key not found',
        status: 404,
        statusText: 'Not Found',
        data: { errorCode: 'KMS_KEY_NOT_FOUND' }
      };

      mockExecuteRequest.mockResolvedValue(keyNotFoundError);

      const result = await service.transferNftKms(validKmsTransferArgs);

      expect(result.status).toBe(404);
      expect(result.error).toContain('KMS key not found');
      expect(result.data.errorCode).toBe('KMS_KEY_NOT_FOUND');
    });

    it('should retry on network errors for KMS operations', async () => {
      const networkError = {
        error: 'Network error',
        status: 500,
        statusText: 'Internal Server Error'
      };

      const successResponse = {
        data: { txId: 'test-tx-id', completed: true },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest
        .mockResolvedValueOnce(networkError)
        .mockResolvedValueOnce(successResponse);

      const result = await service.transferNftKms(validKmsTransferArgs);

      expect(mockExecuteRequest).toHaveBeenCalledTimes(2);
      expect(result).toEqual(successResponse);
    });

    it('should handle ownership validation errors for KMS transfers', async () => {
      const ownershipError = {
        error: 'Sender does not own the NFT',
        status: 400,
        statusText: 'Bad Request',
        data: { errorCode: 'NOT_NFT_OWNER' }
      };

      mockExecuteRequest.mockResolvedValue(ownershipError);

      const result = await service.transferNftKms(validKmsTransferArgs);

      expect(result).toEqual(ownershipError);
    });
  });
});