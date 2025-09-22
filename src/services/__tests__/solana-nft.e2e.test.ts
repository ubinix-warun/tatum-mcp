/**
 * End-to-end tests for complete Solana NFT workflows
 * These tests verify that complete NFT operations work together correctly
 */

import { SolanaNftService } from '../solana-nft';
import { TatumApiClient } from '../../api-client';
import { MOCK_SOLANA_NFT_DATA } from './solana-nft.mock-data.test';
import { SolanaNftErrorCode } from '../../types/solana-nft';

// Mock the TatumApiClient
jest.mock('../../api-client');
const MockedTatumApiClient = TatumApiClient as jest.MockedClass<typeof TatumApiClient>;

describe('SolanaNftService End-to-End Tests', () => {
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

  describe('Complete NFT Lifecycle Workflow', () => {
    it('should complete full mint-verify-transfer workflow', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testFromAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testToAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      // Step 1: Mint NFT
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.mintSuccess,
          tokenId: testTokenId
        }
      });

      const mintResult = await solanaNftService.mintNft({
        chain: 'SOL',
        to: testFromAddress,
        contractAddress: testCollectionAddress,
        metadata: {
          name: 'E2E Test NFT',
          description: 'NFT for end-to-end workflow testing',
          image: 'https://example.com/e2e-nft.png',
          attributes: [
            { trait_type: 'Test Type', value: 'E2E' },
            { trait_type: 'Workflow', value: 'Complete' }
          ]
        }
      });

      expect(mintResult.status).toBe(200);
      expect(mintResult.data.txId).toBeDefined();
      expect(mintResult.data.tokenId).toBe(testTokenId);
      expect(mintResult.data.contractAddress).toBe(testCollectionAddress);

      // Step 2: Verify NFT exists and belongs to collection
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
          tokenId: testTokenId,
          owner: testFromAddress,
          metadata: {
            name: 'E2E Test NFT',
            description: 'NFT for end-to-end workflow testing',
            image: 'https://example.com/e2e-nft.png',
            attributes: [
              { trait_type: 'Test Type', value: 'E2E' },
              { trait_type: 'Workflow', value: 'Complete' }
            ]
          }
        }
      });

      const verifyResult = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress
      });

      expect(verifyResult.status).toBe(200);
      expect(verifyResult.data.valid).toBe(true);
      expect(verifyResult.data.tokenId).toBe(testTokenId);
      expect(verifyResult.data.owner).toBe(testFromAddress);
      expect(verifyResult.data.metadata?.name).toBe('E2E Test NFT');

      // Step 3: Transfer NFT to new owner
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
      });

      const transferResult = await solanaNftService.transferNft({
        chain: 'SOL',
        to: testToAddress,
        contractAddress: testCollectionAddress,
        tokenId: testTokenId,
        from: testFromAddress
      });

      expect(transferResult.status).toBe(200);
      expect(transferResult.data.txId).toBeDefined();
      expect(transferResult.data.completed).toBe(true);

      // Step 4: Verify NFT now belongs to new owner
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
          tokenId: testTokenId,
          owner: testToAddress
        }
      });

      const finalVerifyResult = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress
      });

      expect(finalVerifyResult.status).toBe(200);
      expect(finalVerifyResult.data.valid).toBe(true);
      expect(finalVerifyResult.data.owner).toBe(testToAddress);

      // Verify the complete workflow
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(4);
    });

    it('should complete KMS-based NFT lifecycle workflow', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testFromAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testToAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2;
      const testSignatureId = MOCK_SOLANA_NFT_DATA.addresses.signatureId;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      // Step 1: Mint NFT using KMS
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.mintSuccess,
          tokenId: testTokenId
        }
      });

      const mintResult = await solanaNftService.mintNftKms({
        chain: 'SOL',
        to: testFromAddress,
        contractAddress: testCollectionAddress,
        metadata: {
          name: 'KMS E2E Test NFT',
          description: 'KMS NFT for end-to-end workflow testing'
        },
        signatureId: testSignatureId,
        index: 0
      });

      expect(mintResult.status).toBe(200);
      expect(mintResult.data.tokenId).toBe(testTokenId);

      // Step 2: Verify NFT using KMS
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
          tokenId: testTokenId,
          owner: testFromAddress
        }
      });

      const verifyResult = await solanaNftService.verifyNftKms({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress,
        signatureId: testSignatureId,
        index: 0
      });

      expect(verifyResult.status).toBe(200);
      expect(verifyResult.data.valid).toBe(true);
      expect(verifyResult.data.owner).toBe(testFromAddress);

      // Step 3: Transfer NFT using KMS
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
      });

      const transferResult = await solanaNftService.transferNftKms({
        chain: 'SOL',
        to: testToAddress,
        contractAddress: testCollectionAddress,
        tokenId: testTokenId,
        from: testFromAddress,
        signatureId: testSignatureId,
        index: 1
      });

      expect(transferResult.status).toBe(200);
      expect(transferResult.data.completed).toBe(true);

      // Verify complete KMS workflow
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(3);
    });

    it('should handle mixed regular and KMS operations in workflow', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testFromAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testToAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2;
      const testSignatureId = MOCK_SOLANA_NFT_DATA.addresses.signatureId;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      // Step 1: Mint NFT using regular API
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.mintSuccess,
          tokenId: testTokenId
        }
      });

      const mintResult = await solanaNftService.mintNft({
        chain: 'SOL',
        to: testFromAddress,
        contractAddress: testCollectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.gaming
      });

      expect(mintResult.status).toBe(200);

      // Step 2: Verify NFT using KMS
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
          tokenId: testTokenId,
          metadata: MOCK_SOLANA_NFT_DATA.metadata.gaming
        }
      });

      const verifyResult = await solanaNftService.verifyNftKms({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress,
        signatureId: testSignatureId,
        index: 0
      });

      expect(verifyResult.status).toBe(200);
      expect(verifyResult.data.metadata?.name).toBe('Epic Sword of Lightning');

      // Step 3: Transfer NFT using regular API
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
      });

      const transferResult = await solanaNftService.transferNft({
        chain: 'SOL',
        to: testToAddress,
        contractAddress: testCollectionAddress,
        tokenId: testTokenId,
        from: testFromAddress
      });

      expect(transferResult.status).toBe(200);
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(3);
    });
  });

  describe('Multi-NFT Collection Management Workflow', () => {
    it('should handle batch minting and verification workflow', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testRecipientAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const nftCount = 5;

      // Step 1: Batch mint multiple NFTs
      const validTokenIds = [
        MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2,
        MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        'So11111111111111111111111111111111111111112' // Another valid Solana address
      ];
      
      const mintPromises = Array(nftCount).fill(null).map((_, index) => {
        mockApiClient.executeRequest.mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: {
            ...MOCK_SOLANA_NFT_DATA.responses.mintSuccess,
            tokenId: validTokenIds[index % validTokenIds.length]
          }
        });

        return solanaNftService.mintNft({
          chain: 'SOL',
          to: testRecipientAddress,
          contractAddress: testCollectionAddress,
          metadata: {
            name: `Collection NFT #${index + 1}`,
            description: `NFT ${index + 1} in the test collection`,
            image: `https://example.com/collection-nft-${index + 1}.png`,
            attributes: [
              { trait_type: 'Number', value: index + 1, display_type: 'number' },
              { trait_type: 'Rarity', value: index < 2 ? 'Rare' : 'Common' }
            ]
          }
        });
      });

      const mintResults = await Promise.all(mintPromises);

      expect(mintResults).toHaveLength(nftCount);
      mintResults.forEach((result, index) => {
        expect(result.status).toBe(200);
        expect(result.data.tokenId).toBe(validTokenIds[index % validTokenIds.length]);
      });

      // Step 2: Batch verify all minted NFTs
      const verifyPromises = mintResults.map((mintResult, index) => {
        mockApiClient.executeRequest.mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: {
            ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
            tokenId: mintResult.data.tokenId,
            owner: testRecipientAddress,
            metadata: {
              name: `Collection NFT #${index + 1}`,
              description: `NFT ${index + 1} in the test collection`,
              image: `https://example.com/collection-nft-${index + 1}.png`,
              attributes: [
                { trait_type: 'Number', value: index + 1, display_type: 'number' },
                { trait_type: 'Rarity', value: index < 2 ? 'Rare' : 'Common' }
              ]
            }
          }
        });

        return solanaNftService.verifyNft({
          chain: 'SOL',
          tokenId: mintResult.data.tokenId,
          contractAddress: testCollectionAddress
        });
      });

      const verifyResults = await Promise.all(verifyPromises);

      expect(verifyResults).toHaveLength(nftCount);
      verifyResults.forEach((result, index) => {
        expect(result.status).toBe(200);
        expect(result.data.valid).toBe(true);
        expect(result.data.owner).toBe(testRecipientAddress);
        expect(result.data.metadata?.name).toBe(`Collection NFT #${index + 1}`);
      });

      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(nftCount * 2); // mint + verify for each
    });

    it('should handle collection transfer workflow', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testFromAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testToAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2;
      const tokenIds = [
        MOCK_SOLANA_NFT_DATA.addresses.tokenId,
        MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2
      ];

      // Step 1: Verify ownership of all NFTs
      const verifyPromises = tokenIds.map(tokenId => {
        mockApiClient.executeRequest.mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: {
            ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
            tokenId,
            owner: testFromAddress
          }
        });

        return solanaNftService.verifyNft({
          chain: 'SOL',
          tokenId,
          contractAddress: testCollectionAddress
        });
      });

      const verifyResults = await Promise.all(verifyPromises);

      verifyResults.forEach((result, index) => {
        expect(result.status).toBe(200);
        expect(result.data.owner).toBe(testFromAddress);
        expect(result.data.tokenId).toBe(tokenIds[index]);
      });

      // Step 2: Transfer all NFTs to new owner
      const transferPromises = tokenIds.map(tokenId => {
        mockApiClient.executeRequest.mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
        });

        return solanaNftService.transferNft({
          chain: 'SOL',
          to: testToAddress,
          contractAddress: testCollectionAddress,
          tokenId,
          from: testFromAddress
        });
      });

      const transferResults = await Promise.all(transferPromises);

      transferResults.forEach(result => {
        expect(result.status).toBe(200);
        expect(result.data.completed).toBe(true);
      });

      // Step 3: Verify new ownership
      const finalVerifyPromises = tokenIds.map(tokenId => {
        mockApiClient.executeRequest.mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: {
            ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
            tokenId,
            owner: testToAddress
          }
        });

        return solanaNftService.verifyNft({
          chain: 'SOL',
          tokenId,
          contractAddress: testCollectionAddress
        });
      });

      const finalVerifyResults = await Promise.all(finalVerifyPromises);

      finalVerifyResults.forEach((result, index) => {
        expect(result.status).toBe(200);
        expect(result.data.owner).toBe(testToAddress);
        expect(result.data.tokenId).toBe(tokenIds[index]);
      });

      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(9); // 3 verify + 3 transfer + 3 verify
    });
  });

  describe('Error Recovery and Resilience Workflows', () => {
    it('should handle network interruption and recovery during workflow', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testRecipientAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      // Step 1: Mint NFT (succeeds)
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.mintSuccess,
          tokenId: testTokenId
        }
      });

      const mintResult = await solanaNftService.mintNft({
        chain: 'SOL',
        to: testRecipientAddress,
        contractAddress: testCollectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.simple
      });

      expect(mintResult.status).toBe(200);

      // Step 2: Verify NFT (fails with network error, then succeeds on retry)
      mockApiClient.executeRequest
        .mockResolvedValueOnce({ status: 500, statusText: 'Internal Server Error', error: 'Network error' })
        .mockResolvedValueOnce({ status: 500, statusText: 'Internal Server Error', error: 'Network error' })
        .mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: {
            ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
            tokenId: testTokenId,
            owner: testRecipientAddress
          }
        });

      const verifyResult = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress
      });

      expect(verifyResult.status).toBe(200);
      expect(verifyResult.data.valid).toBe(true);
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(4); // 1 mint + 3 verify attempts
    });

    it('should handle partial failures in batch operations', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testRecipientAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;

      // Attempt to mint 3 NFTs: first succeeds, second fails validation, third succeeds
      const mintPromises = [
        // First mint: success
        (async () => {
          mockApiClient.executeRequest.mockResolvedValueOnce({
            status: 200,
            statusText: 'OK',
            data: {
              ...MOCK_SOLANA_NFT_DATA.responses.mintSuccess,
              tokenId: `${MOCK_SOLANA_NFT_DATA.addresses.tokenId}_1`
            }
          });

          return solanaNftService.mintNft({
            chain: 'SOL',
            to: testRecipientAddress,
            contractAddress: testCollectionAddress,
            metadata: {
              name: 'Valid NFT 1',
              description: 'First valid NFT'
            }
          });
        })(),

        // Second mint: validation failure (invalid address)
        solanaNftService.mintNft({
          chain: 'SOL',
          to: 'invalid-address',
          contractAddress: testCollectionAddress,
          metadata: {
            name: 'Invalid NFT',
            description: 'NFT with invalid recipient'
          }
        }),

        // Third mint: success
        (async () => {
          mockApiClient.executeRequest.mockResolvedValueOnce({
            status: 200,
            statusText: 'OK',
            data: {
              ...MOCK_SOLANA_NFT_DATA.responses.mintSuccess,
              tokenId: `${MOCK_SOLANA_NFT_DATA.addresses.tokenId}_3`
            }
          });

          return solanaNftService.mintNft({
            chain: 'SOL',
            to: testRecipientAddress,
            contractAddress: testCollectionAddress,
            metadata: {
              name: 'Valid NFT 3',
              description: 'Third valid NFT'
            }
          });
        })()
      ];

      const results = await Promise.all(mintPromises);

      // First mint should succeed
      expect(results[0].status).toBe(200);
      expect(results[0].data.tokenId).toBe(`${MOCK_SOLANA_NFT_DATA.addresses.tokenId}_1`);

      // Second mint should fail validation
      expect(results[1].status).toBe(400);
      expect(results[1].data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);

      // Third mint should succeed
      expect(results[2].status).toBe(200);
      expect(results[2].data.tokenId).toBe(`${MOCK_SOLANA_NFT_DATA.addresses.tokenId}_3`);

      // Only 2 API calls should have been made (validation error doesn't call API)
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(2);
    });

    it('should handle rate limiting across workflow steps', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testRecipientAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      // Step 1: Mint NFT (rate limited, then succeeds)
      mockApiClient.executeRequest
        .mockResolvedValueOnce({ status: 429, statusText: 'Too Many Requests', error: 'Rate limited' })
        .mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: {
            ...MOCK_SOLANA_NFT_DATA.responses.mintSuccess,
            tokenId: testTokenId
          }
        });

      const mintResult = await solanaNftService.mintNft({
        chain: 'SOL',
        to: testRecipientAddress,
        contractAddress: testCollectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.simple
      });

      expect(mintResult.status).toBe(200);

      // Step 2: Verify NFT (rate limited, then succeeds)
      mockApiClient.executeRequest
        .mockResolvedValueOnce({ status: 429, statusText: 'Too Many Requests', error: 'Rate limited' })
        .mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: {
            ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
            tokenId: testTokenId
          }
        });

      const verifyResult = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress
      });

      expect(verifyResult.status).toBe(200);
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(4); // 2 attempts each for mint and verify
    });
  });

  describe('Complex Metadata Workflows', () => {
    it('should handle complex metadata throughout complete workflow', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testFromAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testToAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;
      const complexMetadata = MOCK_SOLANA_NFT_DATA.metadata.complex;

      // Step 1: Mint NFT with complex metadata
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.mintSuccess,
          tokenId: testTokenId
        }
      });

      const mintResult = await solanaNftService.mintNft({
        chain: 'SOL',
        to: testFromAddress,
        contractAddress: testCollectionAddress,
        metadata: complexMetadata
      });

      expect(mintResult.status).toBe(200);

      // Step 2: Verify NFT and check metadata preservation
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
          tokenId: testTokenId,
          owner: testFromAddress,
          metadata: complexMetadata
        }
      });

      const verifyResult = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress
      });

      expect(verifyResult.status).toBe(200);
      expect(verifyResult.data.metadata?.name).toBe(complexMetadata.name);
      expect(verifyResult.data.metadata?.description).toBe(complexMetadata.description);
      expect(verifyResult.data.metadata?.attributes).toHaveLength(6);
      expect(verifyResult.data.metadata?.external_url).toBe(complexMetadata.external_url);
      expect(verifyResult.data.metadata?.animation_url).toBe(complexMetadata.animation_url);

      // Step 3: Transfer NFT (metadata should remain intact)
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
      });

      const transferResult = await solanaNftService.transferNft({
        chain: 'SOL',
        to: testToAddress,
        contractAddress: testCollectionAddress,
        tokenId: testTokenId,
        from: testFromAddress
      });

      expect(transferResult.status).toBe(200);

      // Step 4: Final verification with new owner
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
          tokenId: testTokenId,
          owner: testToAddress,
          metadata: complexMetadata
        }
      });

      const finalVerifyResult = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress
      });

      expect(finalVerifyResult.status).toBe(200);
      expect(finalVerifyResult.data.owner).toBe(testToAddress);
      expect(finalVerifyResult.data.metadata?.name).toBe(complexMetadata.name);
      expect(finalVerifyResult.data.metadata?.attributes).toHaveLength(6);

      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(4);
    });

    it('should handle gaming NFT workflow with attribute updates', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testPlayerAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;
      const gamingMetadata = MOCK_SOLANA_NFT_DATA.metadata.gaming;

      // Step 1: Mint gaming item NFT
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.mintSuccess,
          tokenId: testTokenId
        }
      });

      const mintResult = await solanaNftService.mintNft({
        chain: 'SOL',
        to: testPlayerAddress,
        contractAddress: testCollectionAddress,
        metadata: gamingMetadata
      });

      expect(mintResult.status).toBe(200);

      // Step 2: Verify gaming item attributes
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
          tokenId: testTokenId,
          owner: testPlayerAddress,
          metadata: gamingMetadata
        }
      });

      const verifyResult = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress
      });

      expect(verifyResult.status).toBe(200);
      expect(verifyResult.data.metadata?.name).toBe('Epic Sword of Lightning');
      
      const attributes = verifyResult.data.metadata?.attributes || [];
      const damageAttr = attributes.find((attr: any) => attr.trait_type === 'Damage');
      const rarityAttr = attributes.find((attr: any) => attr.trait_type === 'Rarity');
      const levelAttr = attributes.find((attr: any) => attr.trait_type === 'Required Level');

      expect(damageAttr?.value).toBe(150);
      expect(rarityAttr?.value).toBe('Epic');
      expect(levelAttr?.value).toBe(25);

      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(2);
    });
  });

  describe('Performance and Scalability Workflows', () => {
    it('should handle large-scale NFT collection deployment', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testRecipientAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const collectionSize = 10;

      // Mock successful responses for all mints
      Array(collectionSize).fill(null).forEach((_, index) => {
        mockApiClient.executeRequest.mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: {
            ...MOCK_SOLANA_NFT_DATA.responses.mintSuccess,
            tokenId: `${MOCK_SOLANA_NFT_DATA.addresses.tokenId}_${index}`
          }
        });
      });

      const startTime = Date.now();
      
      // Deploy entire collection
      const mintPromises = Array(collectionSize).fill(null).map((_, index) =>
        solanaNftService.mintNft({
          chain: 'SOL',
          to: testRecipientAddress,
          contractAddress: testCollectionAddress,
          metadata: {
            name: `Collection Item #${index + 1}`,
            description: `Item ${index + 1} in the large collection`,
            image: `https://example.com/collection/${index + 1}.png`,
            attributes: [
              { trait_type: 'ID', value: index + 1, display_type: 'number' },
              { trait_type: 'Rarity', value: index < 2 ? 'Legendary' : index < 5 ? 'Rare' : 'Common' },
              { trait_type: 'Generation', value: 'Genesis' }
            ]
          }
        })
      );

      const mintResults = await Promise.all(mintPromises);
      const endTime = Date.now();

      expect(mintResults).toHaveLength(collectionSize);
      mintResults.forEach((result, index) => {
        expect(result.status).toBe(200);
        expect(result.data.tokenId).toBe(`${MOCK_SOLANA_NFT_DATA.addresses.tokenId}_${index}`);
      });

      // Should complete within reasonable time
      expect(endTime - startTime).toBeLessThan(5000);
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(collectionSize);
    });

    it('should handle high-frequency trading workflow', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const trader1 = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const trader2 = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;
      const tradeCount = 5;

      // Simulate rapid back-and-forth trading
      for (let i = 0; i < tradeCount; i++) {
        const fromAddress = i % 2 === 0 ? trader1 : trader2;
        const toAddress = i % 2 === 0 ? trader2 : trader1;

        // Mock transfer response
        mockApiClient.executeRequest.mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
        });

        const transferResult = await solanaNftService.transferNft({
          chain: 'SOL',
          to: toAddress,
          contractAddress: testCollectionAddress,
          tokenId: testTokenId,
          from: fromAddress
        });

        expect(transferResult.status).toBe(200);
        expect(transferResult.data.completed).toBe(true);
      }

      // Final verification of ownership
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
          tokenId: testTokenId,
          owner: tradeCount % 2 === 0 ? trader1 : trader2
        }
      });

      const finalVerifyResult = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress
      });

      expect(finalVerifyResult.status).toBe(200);
      expect(finalVerifyResult.data.owner).toBe(tradeCount % 2 === 0 ? trader1 : trader2);
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(tradeCount + 1); // trades + final verify
    });
  });

  describe('Cross-Operation Validation Workflows', () => {
    it('should validate NFT state consistency across operations', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testOwnerAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      // Step 1: Verify NFT exists and get initial state
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
          tokenId: testTokenId,
          owner: testOwnerAddress,
          metadata: MOCK_SOLANA_NFT_DATA.metadata.simple
        }
      });

      const initialVerifyResult = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress
      });

      expect(initialVerifyResult.status).toBe(200);
      expect(initialVerifyResult.data.valid).toBe(true);
      expect(initialVerifyResult.data.owner).toBe(testOwnerAddress);

      // Step 2: Attempt to transfer from wrong owner (should fail validation)
      const wrongOwnerTransferResult = await solanaNftService.transferNft({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2,
        contractAddress: testCollectionAddress,
        tokenId: testTokenId,
        from: 'wrong-owner-address'
      });

      expect(wrongOwnerTransferResult.status).toBe(400);
      expect(wrongOwnerTransferResult.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);

      // Step 3: Verify NFT state hasn't changed
      mockApiClient.executeRequest.mockResolvedValueOnce({
        status: 200,
        statusText: 'OK',
        data: {
          ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
          tokenId: testTokenId,
          owner: testOwnerAddress,
          metadata: MOCK_SOLANA_NFT_DATA.metadata.simple
        }
      });

      const finalVerifyResult = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress
      });

      expect(finalVerifyResult.status).toBe(200);
      expect(finalVerifyResult.data.owner).toBe(testOwnerAddress); // Owner unchanged
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(2); // Only verify calls, no transfer API call
    });

    it('should handle concurrent operations on same NFT gracefully', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testOwnerAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testRecipientAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      // Mock responses for concurrent operations
      mockApiClient.executeRequest
        .mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: {
            ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
            tokenId: testTokenId,
            owner: testOwnerAddress
          }
        })
        .mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
        });

      // Execute concurrent operations on the same NFT
      const [verifyResult, transferResult] = await Promise.all([
        solanaNftService.verifyNft({
          chain: 'SOL',
          tokenId: testTokenId,
          contractAddress: testCollectionAddress
        }),
        solanaNftService.transferNft({
          chain: 'SOL',
          to: testRecipientAddress,
          contractAddress: testCollectionAddress,
          tokenId: testTokenId,
          from: testOwnerAddress
        })
      ]);

      expect(verifyResult.status).toBe(200);
      expect(transferResult.status).toBe(200);
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(2);
    });
  });
});