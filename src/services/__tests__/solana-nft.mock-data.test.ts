/**
 * Mock data definitions and tests for Solana NFT operations
 * This file contains comprehensive mock data for all Solana NFT service responses
 */

import { SolanaNftService } from '../solana-nft';
import { TatumApiClient } from '../../api-client';
import {
  SolanaNftMintResponse,
  SolanaNftTransferResponse,
  SolanaNftVerifyResponse,
  NftMetadata,
  SolanaNftErrorCode
} from '../../types/solana-nft';

// Mock the TatumApiClient
jest.mock('../../api-client');
const MockedTatumApiClient = TatumApiClient as jest.MockedClass<typeof TatumApiClient>;

// ============================================================================
// Mock Data Definitions
// ============================================================================

export const MOCK_SOLANA_NFT_DATA = {
  // Addresses and IDs
  addresses: {
    validSolanaAddress1: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
    validSolanaAddress2: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
    collectionAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
    tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
    signatureId: '550e8400-e29b-41d4-a716-446655440000'
  },

  // NFT Metadata
  metadata: {
    simple: {
      name: 'Simple Test NFT',
      description: 'A simple NFT for testing purposes',
      image: 'https://example.com/simple-nft.png'
    } as NftMetadata,

    complex: {
      name: 'Complex Dragon NFT',
      description: 'A legendary dragon with mystical powers and rare attributes',
      image: 'https://example.com/dragon-nft.png',
      external_url: 'https://example.com/dragon-details',
      animation_url: 'https://example.com/dragon-animation.mp4',
      attributes: [
        { trait_type: 'Element', value: 'Fire' },
        { trait_type: 'Rarity', value: 'Legendary' },
        { trait_type: 'Power', value: 95, display_type: 'number' },
        { trait_type: 'Speed', value: 88, display_type: 'boost_percentage' },
        { trait_type: 'Generation', value: 'Genesis' },
        { trait_type: 'Level', value: 50, display_type: 'number' }
      ]
    } as NftMetadata,

    gaming: {
      name: 'Epic Sword of Lightning',
      description: 'A powerful weapon forged by ancient smiths',
      image: 'https://example.com/sword-nft.png',
      attributes: [
        { trait_type: 'Type', value: 'Weapon' },
        { trait_type: 'Rarity', value: 'Epic' },
        { trait_type: 'Damage', value: 150, display_type: 'number' },
        { trait_type: 'Durability', value: 95, display_type: 'boost_percentage' },
        { trait_type: 'Element', value: 'Lightning' },
        { trait_type: 'Required Level', value: 25, display_type: 'number' }
      ]
    } as NftMetadata
  },

  // Successful responses
  responses: {
    mintSuccess: {
      txId: 'abc123def456789012345678901234567890123456789012345678901234567890',
      tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
      completed: true
    } as SolanaNftMintResponse,

    transferSuccess: {
      txId: 'def456abc789012345678901234567890123456789012345678901234567890123',
      completed: true
    } as SolanaNftTransferResponse,

    verifySuccess: {
      valid: true,
      tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
      owner: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
      metadata: {
        name: 'Verified NFT',
        description: 'Successfully verified NFT in collection',
        image: 'https://example.com/verified-nft.png',
        attributes: [
          { trait_type: 'Status', value: 'Verified' },
          { trait_type: 'Collection', value: 'Test Collection' }
        ]
      }
    } as SolanaNftVerifyResponse,

    verifyInvalid: {
      valid: false,
      tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV'
    } as SolanaNftVerifyResponse
  },

  // Error responses
  errors: {
    validation: {
      error: 'Invalid Solana address format for to (must be base58 encoded, 43-44 characters)',
      status: 400,
      statusText: 'Bad Request',
      data: {
        errorCode: SolanaNftErrorCode.VALIDATION_ERROR,
        details: {
          code: SolanaNftErrorCode.VALIDATION_ERROR,
          message: 'Invalid Solana address format for to (must be base58 encoded, 43-44 characters)',
          field: 'to',
          value: 'invalid-address',
          constraint: 'validation_failed'
        }
      }
    },

    insufficientBalance: {
      error: 'Insufficient SOL balance to complete minting transaction',
      status: 400,
      statusText: 'Bad Request',
      data: {
        errorCode: SolanaNftErrorCode.INSUFFICIENT_SOL_BALANCE,
        details: {
          to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV'
        }
      }
    },

    collectionNotFound: {
      error: 'Collection with address DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV not found',
      status: 404,
      statusText: 'Not Found',
      data: {
        errorCode: SolanaNftErrorCode.COLLECTION_NOT_FOUND,
        details: {
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV'
        }
      }
    },

    mintFailed: {
      error: 'NFT minting failed - please check your parameters and try again',
      status: 400,
      statusText: 'Bad Request',
      data: {
        errorCode: SolanaNftErrorCode.MINT_FAILED,
        details: {
          to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
          metadata: 'Test NFT'
        }
      }
    },

    notNftOwner: {
      error: 'Address HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH does not own NFT with token ID TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      status: 403,
      statusText: 'Forbidden',
      data: {
        errorCode: SolanaNftErrorCode.NOT_NFT_OWNER,
        details: {
          from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
          tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV'
        }
      }
    },

    nftNotFound: {
      error: 'NFT with token ID TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA not found',
      status: 404,
      statusText: 'Not Found',
      data: {
        errorCode: SolanaNftErrorCode.NFT_NOT_FOUND,
        details: {
          tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV'
        }
      }
    },

    transferFailed: {
      error: 'NFT transfer failed - please check your parameters and try again',
      status: 400,
      statusText: 'Bad Request',
      data: {
        errorCode: SolanaNftErrorCode.TRANSFER_FAILED,
        details: {
          from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
          to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV'
        }
      }
    },

    verificationFailed: {
      error: 'NFT verification failed - NFT may not belong to the specified collection',
      status: 400,
      statusText: 'Bad Request',
      data: {
        errorCode: SolanaNftErrorCode.VERIFICATION_FAILED,
        details: {
          tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV'
        }
      }
    },

    invalidCollection: {
      error: 'Collection with address DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV not found',
      status: 404,
      statusText: 'Not Found',
      data: {
        errorCode: SolanaNftErrorCode.INVALID_COLLECTION,
        details: {
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV'
        }
      }
    },

    kmsSignatureFailed: {
      error: 'KMS signature failed during minting',
      status: 400,
      statusText: 'Bad Request',
      data: {
        errorCode: SolanaNftErrorCode.KMS_SIGNATURE_FAILED,
        details: {
          signatureId: '550e8400-e29b-41d4-a716-446655440000',
          index: 0
        }
      }
    },

    kmsKeyNotFound: {
      error: 'KMS key not found or invalid signature ID',
      status: 404,
      statusText: 'Not Found',
      data: {
        errorCode: SolanaNftErrorCode.KMS_KEY_NOT_FOUND,
        details: {
          signatureId: '550e8400-e29b-41d4-a716-446655440000',
          index: 0
        }
      }
    },

    rateLimit: {
      error: 'Rate limit exceeded. Please try again later.',
      status: 429,
      statusText: 'Too Many Requests',
      data: {
        errorCode: SolanaNftErrorCode.RATE_LIMIT_EXCEEDED,
        details: {
          operation: 'mintNft',
          retryAfter: 60
        }
      }
    },

    networkError: {
      error: 'Server error occurred after multiple attempts',
      status: 500,
      statusText: 'Internal Server Error',
      data: {
        errorCode: SolanaNftErrorCode.NETWORK_ERROR,
        details: {
          operation: 'mintNft'
        }
      }
    },

    timeout: {
      error: 'Request timed out after multiple attempts',
      status: 408,
      statusText: 'Request Timeout',
      data: {
        errorCode: SolanaNftErrorCode.TIMEOUT,
        details: {
          operation: 'verifyNft'
        }
      }
    }
  }
};

// ============================================================================
// Mock Data Tests
// ============================================================================

describe('SolanaNftService Mock Data Tests', () => {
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

  describe('NFT Minting Mock Data', () => {
    it('should return mock mint success data', async () => {
      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.mintSuccess
      });

      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.simple
      });

      expect(result.status).toBe(200);
      expect(result.data).toEqual(MOCK_SOLANA_NFT_DATA.responses.mintSuccess);
      expect(mockApiClient.executeRequest).toHaveBeenCalledWith('POST', '/v3/nft/mint/erc721', {
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.simple
      });
    });

    it('should return mock mint KMS success data', async () => {
      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.mintSuccess
      });

      const result = await solanaNftService.mintNftKms({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.complex,
        signatureId: MOCK_SOLANA_NFT_DATA.addresses.signatureId,
        index: 0
      });

      expect(result.status).toBe(200);
      expect(result.data).toEqual(MOCK_SOLANA_NFT_DATA.responses.mintSuccess);
      expect(mockApiClient.executeRequest).toHaveBeenCalledWith('POST', '/v3/nft/mint/erc721/kms', {
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.complex,
        signatureId: MOCK_SOLANA_NFT_DATA.addresses.signatureId,
        index: 0
      });
    });

    it('should handle mint insufficient balance error', async () => {
      mockApiClient.executeRequest.mockResolvedValue(MOCK_SOLANA_NFT_DATA.errors.insufficientBalance);

      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.simple
      });

      expect(result.status).toBe(400);
      expect(result.error).toContain('Insufficient SOL balance');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.INSUFFICIENT_SOL_BALANCE);
    });

    it('should handle collection not found error', async () => {
      mockApiClient.executeRequest.mockResolvedValue(MOCK_SOLANA_NFT_DATA.errors.collectionNotFound);

      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.simple
      });

      expect(result.status).toBe(404);
      expect(result.error).toContain('Collection with address');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.COLLECTION_NOT_FOUND);
    });
  });

  describe('NFT Transfer Mock Data', () => {
    it('should return mock transfer success data', async () => {
      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
      });

      const result = await solanaNftService.transferNft({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        from: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2
      });

      expect(result.status).toBe(200);
      expect(result.data).toEqual(MOCK_SOLANA_NFT_DATA.responses.transferSuccess);
      expect(mockApiClient.executeRequest).toHaveBeenCalledWith('POST', '/v3/nft/transaction/erc721', {
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        from: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2
      });
    });

    it('should return mock transfer KMS success data', async () => {
      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
      });

      const result = await solanaNftService.transferNftKms({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        from: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2,
        signatureId: MOCK_SOLANA_NFT_DATA.addresses.signatureId,
        index: 1
      });

      expect(result.status).toBe(200);
      expect(result.data).toEqual(MOCK_SOLANA_NFT_DATA.responses.transferSuccess);
      expect(mockApiClient.executeRequest).toHaveBeenCalledWith('POST', '/v3/nft/transaction/erc721/kms', {
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        from: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2,
        signatureId: MOCK_SOLANA_NFT_DATA.addresses.signatureId,
        index: 1
      });
    });

    it('should handle not NFT owner error', async () => {
      mockApiClient.executeRequest.mockResolvedValue(MOCK_SOLANA_NFT_DATA.errors.notNftOwner);

      const result = await solanaNftService.transferNft({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        from: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2
      });

      expect(result.status).toBe(403);
      expect(result.error).toContain('does not own NFT');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.NOT_NFT_OWNER);
    });

    it('should handle NFT not found error', async () => {
      mockApiClient.executeRequest.mockResolvedValue(MOCK_SOLANA_NFT_DATA.errors.nftNotFound);

      const result = await solanaNftService.transferNft({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        from: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2
      });

      expect(result.status).toBe(404);
      expect(result.error).toContain('NFT with token ID');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.NFT_NOT_FOUND);
    });
  });

  describe('NFT Verification Mock Data', () => {
    it('should return mock verify success data', async () => {
      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.verifySuccess
      });

      const result = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress
      });

      expect(result.status).toBe(200);
      expect(result.data).toEqual(MOCK_SOLANA_NFT_DATA.responses.verifySuccess);
      expect(mockApiClient.executeRequest).toHaveBeenCalledWith('POST', '/v3/nft/verify/collection', {
        chain: 'SOL',
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress
      });
    });

    it('should return mock verify invalid data', async () => {
      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.verifyInvalid
      });

      const result = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress
      });

      expect(result.status).toBe(200);
      expect(result.data).toEqual(MOCK_SOLANA_NFT_DATA.responses.verifyInvalid);
      expect(result.data.valid).toBe(false);
    });

    it('should return mock verify KMS success data', async () => {
      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.verifySuccess
      });

      const result = await solanaNftService.verifyNftKms({
        chain: 'SOL',
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        signatureId: MOCK_SOLANA_NFT_DATA.addresses.signatureId,
        index: 2
      });

      expect(result.status).toBe(200);
      expect(result.data).toEqual(MOCK_SOLANA_NFT_DATA.responses.verifySuccess);
      expect(mockApiClient.executeRequest).toHaveBeenCalledWith('POST', '/v3/nft/verify/collection/kms', {
        chain: 'SOL',
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        signatureId: MOCK_SOLANA_NFT_DATA.addresses.signatureId,
        index: 2
      });
    });

    it('should handle verification failed error', async () => {
      mockApiClient.executeRequest.mockResolvedValue(MOCK_SOLANA_NFT_DATA.errors.verificationFailed);

      const result = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress
      });

      expect(result.status).toBe(400);
      expect(result.error).toContain('verification failed');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VERIFICATION_FAILED);
    });

    it('should handle invalid collection error', async () => {
      mockApiClient.executeRequest.mockResolvedValue(MOCK_SOLANA_NFT_DATA.errors.invalidCollection);

      const result = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress
      });

      expect(result.status).toBe(404);
      expect(result.error).toContain('not found');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.NFT_NOT_FOUND);
    });
  });

  describe('KMS Error Mock Data', () => {
    it('should handle KMS signature failed error', async () => {
      mockApiClient.executeRequest.mockResolvedValue(MOCK_SOLANA_NFT_DATA.errors.kmsSignatureFailed);

      const result = await solanaNftService.mintNftKms({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.simple,
        signatureId: MOCK_SOLANA_NFT_DATA.addresses.signatureId
      });

      expect(result.status).toBe(400);
      expect(result.error).toContain('KMS signature failed');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.KMS_SIGNATURE_FAILED);
    });

    it('should handle KMS key not found error', async () => {
      mockApiClient.executeRequest.mockResolvedValue(MOCK_SOLANA_NFT_DATA.errors.kmsKeyNotFound);

      const result = await solanaNftService.transferNftKms({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        from: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2,
        signatureId: MOCK_SOLANA_NFT_DATA.addresses.signatureId
      });

      expect(result.status).toBe(404);
      expect(result.error).toContain('KMS key not found');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.KMS_KEY_NOT_FOUND);
    });
  });

  describe('Network Error Mock Data', () => {
    it('should handle rate limit error', async () => {
      mockApiClient.executeRequest.mockResolvedValue(MOCK_SOLANA_NFT_DATA.errors.rateLimit);

      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.simple
      });

      expect(result.status).toBe(429);
      expect(result.error).toContain('Rate limit exceeded');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.RATE_LIMIT_EXCEEDED);
    });

    it('should handle network error', async () => {
      mockApiClient.executeRequest.mockResolvedValue(MOCK_SOLANA_NFT_DATA.errors.networkError);

      const result = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress
      });

      expect(result.status).toBe(500);
      expect(result.error).toContain('Server error occurred');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.NETWORK_ERROR);
    });

    it('should handle timeout error', async () => {
      mockApiClient.executeRequest.mockResolvedValue(MOCK_SOLANA_NFT_DATA.errors.timeout);

      const result = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress
      });

      expect(result.status).toBe(408);
      expect(result.error).toContain('Request timed out');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.TIMEOUT);
    });
  });

  describe('Validation Error Mock Data', () => {
    it('should return validation error for invalid address', async () => {
      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: 'invalid-address',
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.simple
      });

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid Solana address format');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
    });

    it('should return validation error for invalid signature ID', async () => {
      const result = await solanaNftService.mintNftKms({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.simple,
        signatureId: 'invalid-signature-id'
      });

      expect(result.status).toBe(400);
      expect(result.error).toContain('Invalid signatureId format');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
    });

    it('should return validation error for missing metadata name', async () => {
      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: {
          description: 'NFT without name'
        } as any
      });

      expect(result.status).toBe(400);
      expect(result.error).toContain('metadata.name is required');
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
    });
  });

  describe('Mock Data Validation', () => {
    it('should validate mock mint response structure', () => {
      const mintResponse = MOCK_SOLANA_NFT_DATA.responses.mintSuccess;
      
      expect(mintResponse).toHaveProperty('txId');
      expect(mintResponse).toHaveProperty('tokenId');
      expect(mintResponse).toHaveProperty('contractAddress');
      expect(mintResponse).toHaveProperty('completed');
      expect(typeof mintResponse.txId).toBe('string');
      expect(typeof mintResponse.tokenId).toBe('string');
      expect(typeof mintResponse.contractAddress).toBe('string');
      expect(typeof mintResponse.completed).toBe('boolean');
      expect(mintResponse.txId.length).toBeGreaterThan(60);
      expect(/^[a-fA-F0-9]+$/.test(mintResponse.txId)).toBe(true);
    });

    it('should validate mock transfer response structure', () => {
      const transferResponse = MOCK_SOLANA_NFT_DATA.responses.transferSuccess;
      
      expect(transferResponse).toHaveProperty('txId');
      expect(transferResponse).toHaveProperty('completed');
      expect(typeof transferResponse.txId).toBe('string');
      expect(typeof transferResponse.completed).toBe('boolean');
      expect(transferResponse.txId.length).toBeGreaterThan(60);
      expect(/^[a-fA-F0-9]+$/.test(transferResponse.txId)).toBe(true);
    });

    it('should validate mock verify response structure', () => {
      const verifyResponse = MOCK_SOLANA_NFT_DATA.responses.verifySuccess;
      
      expect(verifyResponse).toHaveProperty('valid');
      expect(verifyResponse).toHaveProperty('tokenId');
      expect(verifyResponse).toHaveProperty('contractAddress');
      expect(typeof verifyResponse.valid).toBe('boolean');
      expect(typeof verifyResponse.tokenId).toBe('string');
      expect(typeof verifyResponse.contractAddress).toBe('string');
      
      if (verifyResponse.owner) {
        expect(typeof verifyResponse.owner).toBe('string');
        expect(verifyResponse.owner.length).toBeGreaterThan(40);
      }
      
      if (verifyResponse.metadata) {
        expect(verifyResponse.metadata.name).toBeDefined();
        expect(typeof verifyResponse.metadata.name).toBe('string');
      }
    });

    it('should validate mock metadata structures', () => {
      const simpleMetadata = MOCK_SOLANA_NFT_DATA.metadata.simple;
      const complexMetadata = MOCK_SOLANA_NFT_DATA.metadata.complex;
      
      // Simple metadata validation
      expect(simpleMetadata).toHaveProperty('name');
      expect(simpleMetadata).toHaveProperty('description');
      expect(simpleMetadata).toHaveProperty('image');
      expect(typeof simpleMetadata.name).toBe('string');
      expect(simpleMetadata.name.length).toBeGreaterThan(0);
      expect(simpleMetadata.name.length).toBeLessThanOrEqual(200);
      
      // Complex metadata validation
      expect(complexMetadata).toHaveProperty('attributes');
      expect(Array.isArray(complexMetadata.attributes)).toBe(true);
      expect(complexMetadata.attributes!.length).toBeGreaterThan(0);
      expect(complexMetadata.attributes!.length).toBeLessThanOrEqual(100);
      
      // Validate attributes
      complexMetadata.attributes!.forEach(attr => {
        expect(attr).toHaveProperty('trait_type');
        expect(attr).toHaveProperty('value');
        expect(typeof attr.trait_type).toBe('string');
        expect(attr.trait_type.length).toBeGreaterThan(0);
        expect(['string', 'number']).toContain(typeof attr.value);
      });
    });

    it('should validate mock Solana addresses', () => {
      const addresses = MOCK_SOLANA_NFT_DATA.addresses;
      
      Object.values(addresses).forEach((address, index) => {
        if (index < 4) { // Skip signatureId which is UUID format
          expect(typeof address).toBe('string');
          expect(address.length).toBeGreaterThanOrEqual(43);
          expect(address.length).toBeLessThanOrEqual(44);
          expect(/^[1-9A-HJ-NP-Za-km-z]+$/.test(address)).toBe(true);
        }
      });
      
      // Validate signature ID format
      expect(addresses.signatureId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    });

    it('should validate mock error response structures', () => {
      Object.values(MOCK_SOLANA_NFT_DATA.errors).forEach(error => {
        expect(error).toHaveProperty('error');
        expect(error).toHaveProperty('status');
        expect(error).toHaveProperty('statusText');
        expect(error).toHaveProperty('data');
        expect(error.data).toHaveProperty('errorCode');
        expect(error.data).toHaveProperty('details');
        expect(typeof error.error).toBe('string');
        expect(typeof error.status).toBe('number');
        expect(typeof error.statusText).toBe('string');
        expect(error.status).toBeGreaterThanOrEqual(400);
        expect(error.status).toBeLessThan(600);
      });
    });
  });

  describe('Complete Workflow Mock Data', () => {
    it('should handle complete mint-transfer-verify workflow with mock data', async () => {
      // Step 1: Mock successful mint
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.mintSuccess
      });

      const mintResult = await solanaNftService.mintNft({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.gaming
      });

      expect(mintResult.status).toBe(200);
      expect(mintResult.data.tokenId).toBeDefined();

      // Step 2: Mock successful transfer
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
      });

      const transferResult = await solanaNftService.transferNft({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        tokenId: mintResult.data.tokenId,
        from: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1
      });

      expect(transferResult.status).toBe(200);
      expect(transferResult.data.completed).toBe(true);

      // Step 3: Mock successful verification
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.verifySuccess
      });

      const verifyResult = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: mintResult.data.tokenId,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress
      });

      expect(verifyResult.status).toBe(200);
      expect(verifyResult.data.valid).toBe(true);
      expect(verifyResult.data.tokenId).toBe(mintResult.data.tokenId);
    });
  });
});