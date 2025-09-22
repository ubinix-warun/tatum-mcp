import { SolanaNftService } from '../solana-nft';
import { TatumApiClient } from '../../api-client';
import { MintNftSolanaArgs, MintNftSolanaKmsArgs } from '../../types/solana-nft';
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

describe('SolanaNftService - mintNft', () => {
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

  describe('mintNft', () => {
    const validMintArgs: MintNftSolanaArgs = {
      chain: 'SOL',
      to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
      metadata: {
        name: 'Test NFT',
        description: 'A test NFT for unit testing',
        image: 'https://example.com/test-nft.png'
      }
    };

    it('should successfully mint NFT with valid parameters', async () => {
      const mockResponse = {
        data: {
          txId: '5J8QvU7KjYXqeqC7ccBP4KoXjwE1sSg7N9X2VqGH8FhM3pL9kR',
          tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
          completed: true
        },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest.mockResolvedValue(mockResponse);

      const result = await service.mintNft(validMintArgs);

      expect(mockExecuteRequest).toHaveBeenCalledWith('POST', '/v3/nft/mint/erc721', {
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: {
          name: 'Test NFT',
          description: 'A test NFT for unit testing',
          image: 'https://example.com/test-nft.png'
        }
      });

      expect(result).toEqual(mockResponse);
      expect(result.data.txId).toBeDefined();
      expect(result.data.tokenId).toBeDefined();
      expect(result.data.contractAddress).toBeDefined();
    });

    it('should include private key in request when provided', async () => {
      const argsWithPrivateKey = {
        ...validMintArgs,
        fromPrivateKey: 'test-private-key'
      };

      const mockResponse = {
        data: { txId: 'test-tx-id' },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest.mockResolvedValue(mockResponse);

      await service.mintNft(argsWithPrivateKey);

      expect(mockExecuteRequest).toHaveBeenCalledWith('POST', '/v3/nft/mint/erc721', {
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: {
          name: 'Test NFT',
          description: 'A test NFT for unit testing',
          image: 'https://example.com/test-nft.png'
        },
        fromPrivateKey: 'test-private-key'
      });
    });

    it('should return validation error for invalid chain', async () => {
      const invalidArgs = {
        ...validMintArgs,
        chain: 'BTC' as any
      };

      const result = await service.mintNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('chain must be "SOL"');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid recipient address', async () => {
      const invalidArgs = {
        ...validMintArgs,
        to: 'invalid-address'
      };

      const result = await service.mintNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid Solana address format for to');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid contract address', async () => {
      const invalidArgs = {
        ...validMintArgs,
        contractAddress: 'invalid-contract-address'
      };

      const result = await service.mintNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid Solana address format for contractAddress');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for missing metadata', async () => {
      const invalidArgs = {
        ...validMintArgs,
        metadata: undefined as any
      };

      const result = await service.mintNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('metadata is required');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid metadata', async () => {
      const invalidArgs = {
        ...validMintArgs,
        metadata: {
          name: '' // Empty name is invalid
        }
      };

      const result = await service.mintNft(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('metadata.name');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should handle API errors gracefully', async () => {
      const apiError = {
        error: 'Insufficient balance',
        status: 400,
        statusText: 'Bad Request',
        data: { errorCode: 'INSUFFICIENT_BALANCE' }
      };

      mockExecuteRequest.mockResolvedValue(apiError);

      const result = await service.mintNft(validMintArgs);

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
        data: { txId: 'test-tx-id' },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest
        .mockResolvedValueOnce(networkError)
        .mockResolvedValueOnce(successResponse);

      const result = await service.mintNft(validMintArgs);

      expect(mockExecuteRequest).toHaveBeenCalledTimes(2);
      expect(result).toEqual(successResponse);
    });
  });

  describe('mintNftKms', () => {
    const validKmsMintArgs: MintNftSolanaKmsArgs = {
      chain: 'SOL',
      to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
      metadata: {
        name: 'KMS Test NFT',
        description: 'A test NFT for KMS unit testing',
        image: 'https://example.com/kms-test-nft.png'
      },
      signatureId: '550e8400-e29b-41d4-a716-446655440000'
    };

    it('should successfully mint NFT using KMS with valid parameters', async () => {
      const mockResponse = {
        data: {
          txId: '5J8QvU7KjYXqeqC7ccBP4KoXjwE1sSg7N9X2VqGH8FhM3pL9kR',
          tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
          completed: true
        },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest.mockResolvedValue(mockResponse);

      const result = await service.mintNftKms(validKmsMintArgs);

      expect(mockExecuteRequest).toHaveBeenCalledWith('POST', '/v3/nft/mint/erc721/kms', {
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: {
          name: 'KMS Test NFT',
          description: 'A test NFT for KMS unit testing',
          image: 'https://example.com/kms-test-nft.png'
        },
        signatureId: '550e8400-e29b-41d4-a716-446655440000'
      });

      expect(result).toEqual(mockResponse);
      expect(result.data.txId).toBeDefined();
      expect(result.data.tokenId).toBeDefined();
      expect(result.data.contractAddress).toBeDefined();
    });

    it('should include KMS index in request when provided', async () => {
      const argsWithIndex = {
        ...validKmsMintArgs,
        index: 42
      };

      const mockResponse = {
        data: { txId: 'test-tx-id' },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest.mockResolvedValue(mockResponse);

      await service.mintNftKms(argsWithIndex);

      expect(mockExecuteRequest).toHaveBeenCalledWith('POST', '/v3/nft/mint/erc721/kms', {
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: {
          name: 'KMS Test NFT',
          description: 'A test NFT for KMS unit testing',
          image: 'https://example.com/kms-test-nft.png'
        },
        signatureId: '550e8400-e29b-41d4-a716-446655440000',
        index: 42
      });
    });

    it('should return validation error for invalid chain', async () => {
      const invalidArgs = {
        ...validKmsMintArgs,
        chain: 'BTC' as any
      };

      const result = await service.mintNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('chain must be "SOL"');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid recipient address', async () => {
      const invalidArgs = {
        ...validKmsMintArgs,
        to: 'invalid-address'
      };

      const result = await service.mintNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid Solana address format for to');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid contract address', async () => {
      const invalidArgs = {
        ...validKmsMintArgs,
        contractAddress: 'invalid-contract-address'
      };

      const result = await service.mintNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid Solana address format for contractAddress');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for missing metadata', async () => {
      const invalidArgs = {
        ...validKmsMintArgs,
        metadata: undefined as any
      };

      const result = await service.mintNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('metadata is required');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid metadata', async () => {
      const invalidArgs = {
        ...validKmsMintArgs,
        metadata: {
          name: '' // Empty name is invalid
        }
      };

      const result = await service.mintNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('metadata.name');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for missing signature ID', async () => {
      const invalidArgs = {
        ...validKmsMintArgs,
        signatureId: undefined as any
      };

      const result = await service.mintNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('signatureId is required');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid signature ID format', async () => {
      const invalidArgs = {
        ...validKmsMintArgs,
        signatureId: 'invalid-uuid-format'
      };

      const result = await service.mintNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid signatureId format');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for invalid KMS index', async () => {
      const invalidArgs = {
        ...validKmsMintArgs,
        index: -1 // Negative index is invalid
      };

      const result = await service.mintNftKms(invalidArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('index must be between 0 and 2147483647');
      expect(mockExecuteRequest).not.toHaveBeenCalled();
    });

    it('should return validation error for KMS index too large', async () => {
      const invalidArgs = {
        ...validKmsMintArgs,
        index: 2147483648 // Too large
      };

      const result = await service.mintNftKms(invalidArgs);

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

      const result = await service.mintNftKms(validKmsMintArgs);

      expect(result.status).toBe(400);
      expect(result.error).toContain('KMS signature failed during minting');
      expect(result.data.errorCode).toBe('KMS_SIGNATURE_FAILED');
    });

    it('should retry on network errors for KMS operations', async () => {
      const networkError = {
        error: 'Network error',
        status: 500,
        statusText: 'Internal Server Error'
      };

      const successResponse = {
        data: { txId: 'test-tx-id' },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest
        .mockResolvedValueOnce(networkError)
        .mockResolvedValueOnce(successResponse);

      const result = await service.mintNftKms(validKmsMintArgs);

      expect(mockExecuteRequest).toHaveBeenCalledTimes(2);
      expect(result).toEqual(successResponse);
    });

    it('should handle complex metadata with attributes for KMS minting', async () => {
      const complexMetadataArgs = {
        ...validKmsMintArgs,
        metadata: {
          name: 'Complex KMS NFT',
          description: 'NFT with complex metadata for KMS testing',
          image: 'https://example.com/complex-nft.png',
          external_url: 'https://example.com/nft-details',
          animation_url: 'https://example.com/nft-animation.mp4',
          attributes: [
            { trait_type: 'Rarity', value: 'Legendary' },
            { trait_type: 'Power', value: 95, display_type: 'number' },
            { trait_type: 'Element', value: 'Fire' }
          ]
        }
      };

      const mockResponse = {
        data: { txId: 'complex-tx-id' },
        status: 200,
        statusText: 'OK'
      };

      mockExecuteRequest.mockResolvedValue(mockResponse);

      const result = await service.mintNftKms(complexMetadataArgs);

      expect(mockExecuteRequest).toHaveBeenCalledWith('POST', '/v3/nft/mint/erc721/kms', {
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: complexMetadataArgs.metadata,
        signatureId: '550e8400-e29b-41d4-a716-446655440000'
      });

      expect(result).toEqual(mockResponse);
    });
  });
});