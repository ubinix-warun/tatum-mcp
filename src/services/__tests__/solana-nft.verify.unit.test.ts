/**
 * Unit tests for Solana NFT verification operations
 * Tests verify that the verifyNft and verifyNftKms methods handle all requirements correctly
 */

import { SolanaNftService } from '../solana-nft.js';
import { TatumApiClient } from '../../api-client.js';
import { TatumApiResponse } from '../../types.js';
import { SolanaNftErrorCode } from '../../types/solana-nft.js';

// Mock the API client
jest.mock('../../api-client.js');

describe('SolanaNftService - NFT Verification Operations', () => {
  let service: SolanaNftService;
  let mockApiClient: jest.Mocked<TatumApiClient>;

  beforeEach(() => {
    const mockContext = {
      baseUrl: 'https://api.tatum.io',
      apiKey: 'test-api-key',
      timeout: 30000,
      retryAttempts: 3
    };
    mockApiClient = new TatumApiClient(mockContext) as jest.Mocked<TatumApiClient>;
    service = new SolanaNftService(mockApiClient);
    jest.clearAllMocks();
  });

  describe('verifyNft', () => {
    const validVerifyArgs = {
      chain: 'SOL' as const,
      tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV'
    };

    describe('Requirement 3.1: Call Tatum verifyNftSolana API endpoint', () => {
      it('should call the correct API endpoint with proper parameters', async () => {
        const mockResponse: TatumApiResponse = {
          status: 200,
          statusText: 'OK',
          data: {
            valid: true,
            tokenId: validVerifyArgs.tokenId,
            contractAddress: validVerifyArgs.contractAddress,
            owner: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'
          }
        };

        mockApiClient.executeRequest.mockResolvedValue(mockResponse);

        const result = await service.verifyNft(validVerifyArgs);

        expect(mockApiClient.executeRequest).toHaveBeenCalledWith('POST', '/v3/nft/verify/collection', {
          chain: 'SOL',
          tokenId: validVerifyArgs.tokenId,
          contractAddress: validVerifyArgs.contractAddress
        });
        expect(result).toEqual(mockResponse);
      });

      it('should include fromPrivateKey when provided', async () => {
        const argsWithPrivateKey = {
          ...validVerifyArgs,
          fromPrivateKey: 'test-private-key'
        };

        const mockResponse: TatumApiResponse = {
          status: 200,
          statusText: 'OK',
          data: { valid: true }
        };

        mockApiClient.executeRequest.mockResolvedValue(mockResponse);

        await service.verifyNft(argsWithPrivateKey);

        expect(mockApiClient.executeRequest).toHaveBeenCalledWith('POST', '/v3/nft/verify/collection', {
          chain: 'SOL',
          tokenId: validVerifyArgs.tokenId,
          contractAddress: validVerifyArgs.contractAddress,
          fromPrivateKey: 'test-private-key'
        });
      });
    });

    describe('Requirement 3.3: Return verification status and collection details', () => {
      it('should return successful verification response with collection details', async () => {
        const mockResponse: TatumApiResponse = {
          status: 200,
          statusText: 'OK',
          data: {
            valid: true,
            tokenId: validVerifyArgs.tokenId,
            contractAddress: validVerifyArgs.contractAddress,
            owner: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
            metadata: {
              name: 'Test NFT',
              description: 'A test NFT for verification'
            }
          }
        };

        mockApiClient.executeRequest.mockResolvedValue(mockResponse);

        const result = await service.verifyNft(validVerifyArgs);

        expect(result.status).toBe(200);
        expect(result.data.valid).toBe(true);
        expect(result.data.tokenId).toBe(validVerifyArgs.tokenId);
        expect(result.data.contractAddress).toBe(validVerifyArgs.contractAddress);
        expect(result.data.owner).toBeDefined();
        expect(result.data.metadata).toBeDefined();
      });

      it('should return failed verification response', async () => {
        const mockResponse: TatumApiResponse = {
          status: 200,
          statusText: 'OK',
          data: {
            valid: false,
            tokenId: validVerifyArgs.tokenId,
            contractAddress: validVerifyArgs.contractAddress
          }
        };

        mockApiClient.executeRequest.mockResolvedValue(mockResponse);

        const result = await service.verifyNft(validVerifyArgs);

        expect(result.status).toBe(200);
        expect(result.data.valid).toBe(false);
      });
    });

    describe('Requirement 3.4: Return appropriate error messages with failure reasons', () => {
      it('should handle general API errors', async () => {
        const mockErrorResponse: TatumApiResponse = {
          status: 500,
          statusText: 'Internal Server Error',
          error: 'API service unavailable',
          data: {}
        };

        mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

        const result = await service.verifyNft(validVerifyArgs);

        expect(result.status).toBe(500);
        expect(result.error).toBeDefined();
      });
    });

    describe('Requirement 3.5: Return not found error if NFT doesn\'t exist', () => {
      it('should handle NFT not found with 404 status', async () => {
        const mockErrorResponse: TatumApiResponse = {
          status: 404,
          statusText: 'Not Found',
          error: 'NFT not found',
          data: {}
        };

        mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

        const result = await service.verifyNft(validVerifyArgs);

        expect(result.status).toBe(404);
        expect(result.error).toContain('NFT with token ID');
        expect(result.error).toContain('not found');
        expect(result.data.errorCode).toBe(SolanaNftErrorCode.NFT_NOT_FOUND);
        expect(result.data.details.tokenId).toBe(validVerifyArgs.tokenId);
      });

      it('should handle NFT not found with error message patterns', async () => {
        const testCases = [
          'NFT not found',
          'Token not found',
          'Token does not exist',
          'Invalid token id'
        ];

        for (const errorMessage of testCases) {
          const mockErrorResponse: TatumApiResponse = {
            status: 400,
            statusText: 'Bad Request',
            error: errorMessage,
            data: {}
          };

          mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

          const result = await service.verifyNft(validVerifyArgs);

          expect(result.status).toBe(404);
          expect(result.data.errorCode).toBe(SolanaNftErrorCode.NFT_NOT_FOUND);
        }
      });

      it('should handle NFT not found with error codes', async () => {
        const testCases = ['NFT_NOT_FOUND', 'TOKEN_NOT_FOUND'];

        for (const errorCode of testCases) {
          const mockErrorResponse: TatumApiResponse = {
            status: 400,
            statusText: 'Bad Request',
            error: 'Verification failed',
            data: { code: errorCode }
          };

          mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

          const result = await service.verifyNft(validVerifyArgs);

          expect(result.status).toBe(404);
          expect(result.data.errorCode).toBe(SolanaNftErrorCode.NFT_NOT_FOUND);
        }
      });
    });

    describe('Requirement 3.6: Return collection not found error if collection doesn\'t exist', () => {
      it('should handle collection not found with error message patterns', async () => {
        const testCases = [
          'Collection not found',
          'Contract not found',
          'Invalid contract address',
          'Collection does not exist'
        ];

        for (const errorMessage of testCases) {
          const mockErrorResponse: TatumApiResponse = {
            status: 400,
            statusText: 'Bad Request',
            error: errorMessage,
            data: {}
          };

          mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

          const result = await service.verifyNft(validVerifyArgs);

          expect(result.status).toBe(404);
          expect(result.error).toContain('Collection with address');
          expect(result.error).toContain('not found');
          expect(result.data.errorCode).toBe(SolanaNftErrorCode.INVALID_COLLECTION);
          expect(result.data.details.contractAddress).toBe(validVerifyArgs.contractAddress);
        }
      });

      it('should handle collection not found with error codes', async () => {
        const testCases = ['COLLECTION_NOT_FOUND', 'CONTRACT_NOT_FOUND'];

        for (const errorCode of testCases) {
          const mockErrorResponse: TatumApiResponse = {
            status: 400,
            statusText: 'Bad Request',
            error: 'Verification failed',
            data: { code: errorCode }
          };

          mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

          const result = await service.verifyNft(validVerifyArgs);

          expect(result.status).toBe(404);
          expect(result.data.errorCode).toBe(SolanaNftErrorCode.INVALID_COLLECTION);
        }
      });
    });

    describe('Verification failure handling', () => {
      it('should handle verification failed errors', async () => {
        const testCases = [
          'Verification failed',
          'Not verified',
          'Invalid verification',
          'NFT not in collection'
        ];

        for (const errorMessage of testCases) {
          const mockErrorResponse: TatumApiResponse = {
            status: 400,
            statusText: 'Bad Request',
            error: errorMessage,
            data: {}
          };

          mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

          const result = await service.verifyNft(validVerifyArgs);

          expect(result.status).toBe(400);
          expect(result.error).toContain('NFT verification failed');
          expect(result.data.errorCode).toBe(SolanaNftErrorCode.VERIFICATION_FAILED);
        }
      });
    });

    describe('Input validation', () => {
      it('should validate required arguments', async () => {
        const result = await service.verifyNft(null as any);

        expect(result.status).toBe(400);
        expect(result.error).toContain('Arguments are required');
        expect(result.data.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
      });

      it('should validate chain parameter', async () => {
        const invalidArgs = { ...validVerifyArgs, chain: 'BTC' as any };

        const result = await service.verifyNft(invalidArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('chain must be "SOL"');
        expect(result.data.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
      });

      it('should validate contract address format', async () => {
        const invalidArgs = { ...validVerifyArgs, contractAddress: 'invalid-address' };

        const result = await service.verifyNft(invalidArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('Invalid Solana address format for contractAddress');
        expect(result.data.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
      });

      it('should validate token ID format', async () => {
        const invalidArgs = { ...validVerifyArgs, tokenId: 'invalid-token-id' };

        const result = await service.verifyNft(invalidArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('Invalid token ID format for tokenId');
        expect(result.data.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
      });

      it('should validate private key when provided', async () => {
        const invalidArgs = { ...validVerifyArgs, fromPrivateKey: '' };

        const result = await service.verifyNft(invalidArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('fromPrivateKey cannot be empty');
        expect(result.data.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
      });
    });

    describe('Retry logic', () => {
      it('should retry on network errors', async () => {
        const networkError = new Error('Network error');
        (networkError as any).code = 'ECONNRESET';

        mockApiClient.executeRequest
          .mockRejectedValueOnce(networkError)
          .mockRejectedValueOnce(networkError)
          .mockResolvedValueOnce({
            status: 200,
            statusText: 'OK',
            data: { valid: true }
          });

        const result = await service.verifyNft(validVerifyArgs);

        expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(3);
        expect(result.status).toBe(200);
      });

      it('should not retry on validation errors', async () => {
        const validationError = {
          status: 400,
          statusText: 'Bad Request',
          error: 'Invalid request',
          data: {}
        };

        mockApiClient.executeRequest.mockRejectedValue(validationError);

        const result = await service.verifyNft(validVerifyArgs);

        expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(1);
        expect(result.status).toBe(400);
      });
    });
  });

  describe('verifyNftKms', () => {
    const validVerifyKmsArgs = {
      chain: 'SOL' as const,
      tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
      signatureId: '550e8400-e29b-41d4-a716-446655440000'
    };

    describe('Requirement 3.2: Call Tatum verifyNftSolanaKMS API endpoint', () => {
      it('should call the correct KMS API endpoint with proper parameters', async () => {
        const mockResponse: TatumApiResponse = {
          status: 200,
          statusText: 'OK',
          data: { valid: true }
        };

        mockApiClient.executeRequest.mockResolvedValue(mockResponse);

        const result = await service.verifyNftKms(validVerifyKmsArgs);

        expect(mockApiClient.executeRequest).toHaveBeenCalledWith('POST', '/v3/nft/verify/collection/kms', {
          chain: 'SOL',
          tokenId: validVerifyKmsArgs.tokenId,
          contractAddress: validVerifyKmsArgs.contractAddress,
          signatureId: validVerifyKmsArgs.signatureId
        });
        expect(result).toEqual(mockResponse);
      });

      it('should include index when provided', async () => {
        const argsWithIndex = { ...validVerifyKmsArgs, index: 1 };

        const mockResponse: TatumApiResponse = {
          status: 200,
          statusText: 'OK',
          data: { valid: true }
        };

        mockApiClient.executeRequest.mockResolvedValue(mockResponse);

        await service.verifyNftKms(argsWithIndex);

        expect(mockApiClient.executeRequest).toHaveBeenCalledWith('POST', '/v3/nft/verify/collection/kms', {
          chain: 'SOL',
          tokenId: validVerifyKmsArgs.tokenId,
          contractAddress: validVerifyKmsArgs.contractAddress,
          signatureId: validVerifyKmsArgs.signatureId,
          index: 1
        });
      });
    });

    describe('Requirement 3.3: Return verification status and collection details (KMS)', () => {
      it('should return successful KMS verification response with collection details', async () => {
        const mockResponse: TatumApiResponse = {
          status: 200,
          statusText: 'OK',
          data: {
            valid: true,
            tokenId: validVerifyKmsArgs.tokenId,
            contractAddress: validVerifyKmsArgs.contractAddress,
            owner: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
            metadata: {
              name: 'Test NFT',
              description: 'A test NFT for KMS verification'
            }
          }
        };

        mockApiClient.executeRequest.mockResolvedValue(mockResponse);

        const result = await service.verifyNftKms(validVerifyKmsArgs);

        expect(result.status).toBe(200);
        expect(result.data.valid).toBe(true);
        expect(result.data.tokenId).toBe(validVerifyKmsArgs.tokenId);
        expect(result.data.contractAddress).toBe(validVerifyKmsArgs.contractAddress);
        expect(result.data.owner).toBeDefined();
        expect(result.data.metadata).toBeDefined();
      });
    });

    describe('Requirement 3.4: Return appropriate error messages with failure reasons (KMS)', () => {
      it('should handle NFT not found errors in KMS verification', async () => {
        const mockErrorResponse: TatumApiResponse = {
          status: 404,
          statusText: 'Not Found',
          error: 'NFT not found',
          data: {}
        };

        mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

        const result = await service.verifyNftKms(validVerifyKmsArgs);

        expect(result.status).toBe(404);
        expect(result.error).toContain('NFT with token ID');
        expect(result.error).toContain('not found');
        expect(result.data.errorCode).toBe(SolanaNftErrorCode.NFT_NOT_FOUND);
        expect(result.data.details.tokenId).toBe(validVerifyKmsArgs.tokenId);
      });

      it('should handle collection not found errors in KMS verification', async () => {
        const mockErrorResponse: TatumApiResponse = {
          status: 400,
          statusText: 'Bad Request',
          error: 'Collection not found',
          data: {}
        };

        mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

        const result = await service.verifyNftKms(validVerifyKmsArgs);

        expect(result.status).toBe(404);
        expect(result.error).toContain('Collection with address');
        expect(result.error).toContain('not found');
        expect(result.data.errorCode).toBe(SolanaNftErrorCode.INVALID_COLLECTION);
        expect(result.data.details.contractAddress).toBe(validVerifyKmsArgs.contractAddress);
      });

      it('should handle verification failed errors in KMS verification', async () => {
        const mockErrorResponse: TatumApiResponse = {
          status: 400,
          statusText: 'Bad Request',
          error: 'Verification failed',
          data: {}
        };

        mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

        const result = await service.verifyNftKms(validVerifyKmsArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('NFT verification failed');
        expect(result.data.errorCode).toBe(SolanaNftErrorCode.VERIFICATION_FAILED);
      });

      it('should handle KMS signature failed errors', async () => {
        const testCases = [
          'KMS signature failed',
          'Signature verification failed'
        ];

        for (const errorMessage of testCases) {
          const mockErrorResponse: TatumApiResponse = {
            status: 400,
            statusText: 'Bad Request',
            error: errorMessage,
            data: {}
          };

          mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

          const result = await service.verifyNftKms(validVerifyKmsArgs);

          expect(result.status).toBe(400);
          expect(result.error).toContain('KMS signature verification failed');
          expect(result.data.errorCode).toBe(SolanaNftErrorCode.KMS_SIGNATURE_FAILED);
          expect(result.data.details.signatureId).toBe(validVerifyKmsArgs.signatureId);
        }
      });

      it('should handle KMS key not found errors', async () => {
        const testCases = [
          'Key not found',
          'KMS key not found',
          'Invalid signature id',
          'Signature id not found'
        ];

        for (const errorMessage of testCases) {
          const mockErrorResponse: TatumApiResponse = {
            status: 404,
            statusText: 'Not Found',
            error: errorMessage,
            data: {}
          };

          mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

          const result = await service.verifyNftKms(validVerifyKmsArgs);

          expect(result.status).toBe(404);
          expect(result.error).toContain('KMS key not found');
          expect(result.data.errorCode).toBe(SolanaNftErrorCode.KMS_KEY_NOT_FOUND);
          expect(result.data.details.signatureId).toBe(validVerifyKmsArgs.signatureId);
        }
      });

      it('should handle KMS errors with error codes', async () => {
        const testCases = [
          { code: 'KMS_SIGNATURE_FAILED', expectedError: SolanaNftErrorCode.KMS_SIGNATURE_FAILED },
          { code: 'SIGNATURE_FAILED', expectedError: SolanaNftErrorCode.KMS_SIGNATURE_FAILED },
          { code: 'INVALID_SIGNATURE', expectedError: SolanaNftErrorCode.KMS_SIGNATURE_FAILED },
          { code: 'KMS_KEY_NOT_FOUND', expectedError: SolanaNftErrorCode.KMS_KEY_NOT_FOUND },
          { code: 'KEY_NOT_FOUND', expectedError: SolanaNftErrorCode.KMS_KEY_NOT_FOUND },
          { code: 'INVALID_SIGNATURE_ID', expectedError: SolanaNftErrorCode.KMS_KEY_NOT_FOUND }
        ];

        for (const testCase of testCases) {
          const mockErrorResponse: TatumApiResponse = {
            status: 400,
            statusText: 'Bad Request',
            error: 'KMS operation failed',
            data: { code: testCase.code }
          };

          mockApiClient.executeRequest.mockResolvedValue(mockErrorResponse);

          const result = await service.verifyNftKms(validVerifyKmsArgs);

          expect(result.data.errorCode).toBe(testCase.expectedError);
        }
      });
    });

    describe('Requirement 3.5 & 3.6: KMS verification error handling workflow', () => {
      it('should handle KMS verification workflow and response processing', async () => {
        const mockResponse: TatumApiResponse = {
          status: 200,
          statusText: 'OK',
          data: {
            valid: true,
            tokenId: validVerifyKmsArgs.tokenId,
            contractAddress: validVerifyKmsArgs.contractAddress,
            signatureId: validVerifyKmsArgs.signatureId,
            transactionId: 'kms-tx-hash-123'
          }
        };

        mockApiClient.executeRequest.mockResolvedValue(mockResponse);

        const result = await service.verifyNftKms(validVerifyKmsArgs);

        expect(result.status).toBe(200);
        expect(result.data.valid).toBe(true);
        expect(result.data.signatureId).toBe(validVerifyKmsArgs.signatureId);
        expect(result.data.transactionId).toBeDefined();
      });
    });

    describe('KMS-specific validation', () => {
      it('should validate signature ID format', async () => {
        const invalidArgs = { ...validVerifyKmsArgs, signatureId: 'invalid-uuid' };

        const result = await service.verifyNftKms(invalidArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('Invalid signatureId format');
        expect(result.data.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
      });

      it('should validate index range', async () => {
        const invalidArgs = { ...validVerifyKmsArgs, index: -1 };

        const result = await service.verifyNftKms(invalidArgs);

        expect(result.status).toBe(400);
        expect(result.error).toContain('index must be between 0 and 2147483647');
        expect(result.data.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
      });
    });
  });
});