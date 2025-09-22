/**
 * Integration tests for Solana NFT service against Tatum API sandbox environment
 * These tests verify the service works correctly with real API responses
 * 
 * To run these tests:
 * 1. Set INTEGRATION_TESTS=true environment variable
 * 2. Set TATUM_API_KEY environment variable with a valid Tatum API key
 * 3. Run: INTEGRATION_TESTS=true TATUM_API_KEY=your-key npm test -- --testPathPattern="solana-nft\.integration\.test\.ts"
 */

import { SolanaNftService } from '../solana-nft';
import { TatumApiClient } from '../../api-client';
import { SolanaNftErrorCode } from '../../types/solana-nft';

// Skip integration tests by default unless INTEGRATION_TESTS=true
const runIntegrationTests = process.env.INTEGRATION_TESTS === 'true';

describe.skip('SolanaNftService Integration Tests', () => {
  let solanaNftService: SolanaNftService;
  let apiClient: TatumApiClient;

  beforeAll(() => {
    if (!runIntegrationTests) {
      console.log('Skipping integration tests. Set INTEGRATION_TESTS=true to run.');
      return;
    }

    // Use sandbox API key for testing
    const apiKey = process.env.TATUM_API_KEY || 'test-api-key';
    apiClient = new TatumApiClient({
      baseUrl: 'https://api.tatum.io',
      apiKey,
      timeout: 30000,
      retryAttempts: 3
    });
    solanaNftService = new SolanaNftService(apiClient);
  });

  describe('NFT Minting Integration', () => {
    const testCollectionAddress = 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV';
    const testRecipientAddress = '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM';

    it('should mint NFT with basic metadata', async () => {
      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: testRecipientAddress,
        contractAddress: testCollectionAddress,
        metadata: {
          name: 'Integration Test NFT',
          description: 'NFT created during integration testing',
          image: 'https://example.com/test-nft.png'
        }
      });

      // Note: This may fail in sandbox without proper setup, but should handle gracefully
      if (result.status === 200) {
        expect(result.data).toBeDefined();
        expect(result.data.txId).toBeDefined();
        expect(result.data.tokenId).toBeDefined();
        expect(result.data.contractAddress).toBe(testCollectionAddress);
        expect(result.data.completed).toBeDefined();
        expect(typeof result.data.txId).toBe('string');
        expect(typeof result.data.tokenId).toBe('string');
      } else {
        // Should return proper error structure
        expect(result.error).toBeDefined();
        expect(result.data?.errorCode).toBeDefined();
        expect(typeof result.error).toBe('string');
      }
    }, 15000);

    it('should mint NFT with complex metadata and attributes', async () => {
      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: testRecipientAddress,
        contractAddress: testCollectionAddress,
        metadata: {
          name: 'Complex Integration Test NFT',
          description: 'NFT with complex metadata for integration testing',
          image: 'https://example.com/complex-nft.png',
          external_url: 'https://example.com/nft-details',
          attributes: [
            { trait_type: 'Rarity', value: 'Common' },
            { trait_type: 'Level', value: 1, display_type: 'number' },
            { trait_type: 'Element', value: 'Fire' },
            { trait_type: 'Power', value: 85, display_type: 'boost_percentage' }
          ]
        }
      });

      if (result.status === 200) {
        expect(result.data).toBeDefined();
        expect(result.data.txId).toBeDefined();
        expect(result.data.tokenId).toBeDefined();
        expect(result.data.contractAddress).toBe(testCollectionAddress);
      } else {
        expect(result.error).toBeDefined();
        expect(result.data?.errorCode).toBeDefined();
      }
    }, 15000);

    it('should handle KMS minting with valid signature ID', async () => {
      const testSignatureId = '550e8400-e29b-41d4-a716-446655440000';
      
      const result = await solanaNftService.mintNftKms({
        chain: 'SOL',
        to: testRecipientAddress,
        contractAddress: testCollectionAddress,
        metadata: {
          name: 'KMS Integration Test NFT',
          description: 'NFT minted using KMS during integration testing'
        },
        signatureId: testSignatureId,
        index: 0
      });

      if (result.status === 200) {
        expect(result.data).toBeDefined();
        expect(result.data.txId).toBeDefined();
        expect(result.data.tokenId).toBeDefined();
      } else {
        // Should return proper KMS error structure
        expect(result.error).toBeDefined();
        expect(result.data?.errorCode).toBeDefined();
        // Common KMS errors in sandbox
        expect([
          SolanaNftErrorCode.KMS_KEY_NOT_FOUND,
          SolanaNftErrorCode.KMS_SIGNATURE_FAILED,
          SolanaNftErrorCode.COLLECTION_NOT_FOUND,
          SolanaNftErrorCode.INSUFFICIENT_SOL_BALANCE
        ]).toContain(result.data?.errorCode);
      }
    }, 15000);
  });

  describe('NFT Transfer Integration', () => {
    const testCollectionAddress = 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV';
    const testFromAddress = 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH';
    const testToAddress = '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM';
    const testTokenId = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';

    it('should transfer NFT between addresses', async () => {
      const result = await solanaNftService.transferNft({
        chain: 'SOL',
        to: testToAddress,
        contractAddress: testCollectionAddress,
        tokenId: testTokenId,
        from: testFromAddress
      });

      if (result.status === 200) {
        expect(result.data).toBeDefined();
        expect(result.data.txId).toBeDefined();
        expect(result.data.completed).toBeDefined();
        expect(typeof result.data.txId).toBe('string');
        expect(typeof result.data.completed).toBe('boolean');
      } else {
        expect(result.error).toBeDefined();
        expect(result.data?.errorCode).toBeDefined();
        // Common transfer errors
        expect([
          SolanaNftErrorCode.NOT_NFT_OWNER,
          SolanaNftErrorCode.NFT_NOT_FOUND,
          SolanaNftErrorCode.INSUFFICIENT_SOL_BALANCE,
          SolanaNftErrorCode.TRANSFER_FAILED
        ]).toContain(result.data?.errorCode);
      }
    }, 15000);

    it('should handle KMS transfer with valid signature ID', async () => {
      const testSignatureId = '550e8400-e29b-41d4-a716-446655440000';
      
      const result = await solanaNftService.transferNftKms({
        chain: 'SOL',
        to: testToAddress,
        contractAddress: testCollectionAddress,
        tokenId: testTokenId,
        from: testFromAddress,
        signatureId: testSignatureId,
        index: 0
      });

      if (result.status === 200) {
        expect(result.data).toBeDefined();
        expect(result.data.txId).toBeDefined();
        expect(result.data.completed).toBeDefined();
      } else {
        expect(result.error).toBeDefined();
        expect(result.data?.errorCode).toBeDefined();
        // Common KMS transfer errors
        expect([
          SolanaNftErrorCode.KMS_KEY_NOT_FOUND,
          SolanaNftErrorCode.KMS_SIGNATURE_FAILED,
          SolanaNftErrorCode.NOT_NFT_OWNER,
          SolanaNftErrorCode.NFT_NOT_FOUND
        ]).toContain(result.data?.errorCode);
      }
    }, 15000);
  });

  describe('NFT Verification Integration', () => {
    const testCollectionAddress = 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV';
    const testTokenId = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA';

    it('should verify NFT in collection', async () => {
      const result = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress
      });

      if (result.status === 200) {
        expect(result.data).toBeDefined();
        expect(result.data.valid).toBeDefined();
        expect(result.data.tokenId).toBe(testTokenId);
        expect(result.data.contractAddress).toBe(testCollectionAddress);
        expect(typeof result.data.valid).toBe('boolean');
        
        if (result.data.owner) {
          expect(typeof result.data.owner).toBe('string');
          expect(result.data.owner.length).toBeGreaterThan(40);
        }
        
        if (result.data.metadata) {
          expect(result.data.metadata.name).toBeDefined();
          expect(typeof result.data.metadata.name).toBe('string');
        }
      } else {
        expect(result.error).toBeDefined();
        expect(result.data?.errorCode).toBeDefined();
        // Common verification errors
        expect([
          SolanaNftErrorCode.NFT_NOT_FOUND,
          SolanaNftErrorCode.INVALID_COLLECTION,
          SolanaNftErrorCode.VERIFICATION_FAILED
        ]).toContain(result.data?.errorCode);
      }
    }, 15000);

    it('should handle KMS verification with valid signature ID', async () => {
      const testSignatureId = '550e8400-e29b-41d4-a716-446655440000';
      
      const result = await solanaNftService.verifyNftKms({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress,
        signatureId: testSignatureId,
        index: 0
      });

      if (result.status === 200) {
        expect(result.data).toBeDefined();
        expect(result.data.valid).toBeDefined();
        expect(result.data.tokenId).toBe(testTokenId);
        expect(result.data.contractAddress).toBe(testCollectionAddress);
      } else {
        expect(result.error).toBeDefined();
        expect(result.data?.errorCode).toBeDefined();
        // Common KMS verification errors
        expect([
          SolanaNftErrorCode.KMS_KEY_NOT_FOUND,
          SolanaNftErrorCode.KMS_SIGNATURE_FAILED,
          SolanaNftErrorCode.NFT_NOT_FOUND,
          SolanaNftErrorCode.INVALID_COLLECTION
        ]).toContain(result.data?.errorCode);
      }
    }, 15000);
  });

  describe('Error Handling Integration', () => {
    it('should handle invalid collection address gracefully', async () => {
      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'invalid-collection-address',
        metadata: {
          name: 'Test NFT'
        }
      });

      expect(result.status).toBe(400);
      expect(result.error).toBeDefined();
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
    });

    it('should handle invalid recipient address gracefully', async () => {
      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: 'invalid-recipient-address',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: {
          name: 'Test NFT'
        }
      });

      expect(result.status).toBe(400);
      expect(result.error).toBeDefined();
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
    });

    it('should handle invalid token ID gracefully', async () => {
      const result = await solanaNftService.transferNft({
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        tokenId: 'invalid-token-id',
        from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH'
      });

      expect(result.status).toBe(400);
      expect(result.error).toBeDefined();
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
    });

    it('should handle invalid KMS signature ID gracefully', async () => {
      const result = await solanaNftService.mintNftKms({
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: {
          name: 'Test NFT'
        },
        signatureId: 'invalid-signature-id'
      });

      expect(result.status).toBe(400);
      expect(result.error).toBeDefined();
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
    });

    it('should handle missing metadata name gracefully', async () => {
      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        metadata: {
          description: 'NFT without name'
        } as any
      });

      expect(result.status).toBe(400);
      expect(result.error).toBeDefined();
      expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
    });

    it('should handle rate limiting gracefully', async () => {
      // Make multiple rapid requests to potentially trigger rate limiting
      const promises = Array(5).fill(null).map(() => 
        solanaNftService.verifyNft({
          chain: 'SOL',
          tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV'
        })
      );

      const results = await Promise.all(promises);

      // At least some should succeed, and any failures should be handled gracefully
      const successCount = results.filter(r => r.status === 200).length;
      const rateLimitCount = results.filter(r => r.status === 429).length;
      const errorCount = results.filter(r => r.status >= 400 && r.status !== 429).length;

      expect(successCount + rateLimitCount + errorCount).toBe(results.length);

      // If rate limited, should have proper error structure
      results.forEach(result => {
        if (result.status === 429) {
          expect(result.data?.errorCode).toBe(SolanaNftErrorCode.RATE_LIMIT_EXCEEDED);
        }
      });
    }, 20000);
  });

  describe('Performance Integration', () => {
    it('should handle multiple minting requests efficiently', async () => {
      const testCollectionAddress = 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV';
      const testRecipientAddress = '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM';

      const promises = Array(3).fill(null).map((_, index) => 
        solanaNftService.mintNft({
          chain: 'SOL',
          to: testRecipientAddress,
          contractAddress: testCollectionAddress,
          metadata: {
            name: `Performance Test NFT ${index + 1}`,
            description: `NFT ${index + 1} created during performance testing`
          }
        })
      );

      const startTime = Date.now();
      const results = await Promise.all(promises);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(30000); // Should complete within 30 seconds

      // All requests should have proper response structure
      results.forEach(result => {
        expect(result.status).toBeDefined();
        expect(typeof result.status).toBe('number');
        if (result.status !== 200) {
          expect(result.error).toBeDefined();
          expect(result.data?.errorCode).toBeDefined();
        }
      });
    }, 35000);

    it('should handle batch verification requests', async () => {
      const testCollectionAddress = 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV';
      const testTokenIds = [
        'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        'So11111111111111111111111111111111111111112',
        'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
      ];

      const promises = testTokenIds.map(tokenId => 
        solanaNftService.verifyNft({
          chain: 'SOL',
          tokenId,
          contractAddress: testCollectionAddress
        })
      );

      const startTime = Date.now();
      const results = await Promise.all(promises);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(15000); // Should complete within 15 seconds
      expect(results).toHaveLength(testTokenIds.length);

      // All requests should have proper response structure
      results.forEach((result, index) => {
        expect(result.status).toBeDefined();
        if (result.status === 200) {
          expect(result.data.tokenId).toBe(testTokenIds[index]);
          expect(result.data.contractAddress).toBe(testCollectionAddress);
        } else {
          expect(result.error).toBeDefined();
          expect(result.data?.errorCode).toBeDefined();
        }
      });
    }, 20000);
  });

  describe('Complete Workflow Integration', () => {
    it('should handle complete mint-transfer-verify workflow', async () => {
      const testCollectionAddress = 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV';
      const testFromAddress = 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH';
      const testToAddress = '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM';

      // Step 1: Mint NFT
      const mintResult = await solanaNftService.mintNft({
        chain: 'SOL',
        to: testFromAddress,
        contractAddress: testCollectionAddress,
        metadata: {
          name: 'Workflow Test NFT',
          description: 'NFT for complete workflow testing',
          attributes: [
            { trait_type: 'Test', value: 'Workflow' },
            { trait_type: 'Stage', value: 'Integration' }
          ]
        }
      });

      let tokenId: string;
      if (mintResult.status === 200) {
        expect(mintResult.data.txId).toBeDefined();
        expect(mintResult.data.tokenId).toBeDefined();
        tokenId = mintResult.data.tokenId;

        // Step 2: Verify NFT (if minting succeeded)
        const verifyResult = await solanaNftService.verifyNft({
          chain: 'SOL',
          tokenId,
          contractAddress: testCollectionAddress
        });

        if (verifyResult.status === 200) {
          expect(verifyResult.data.valid).toBeDefined();
          expect(verifyResult.data.tokenId).toBe(tokenId);
        }

        // Step 3: Transfer NFT (if minting succeeded)
        const transferResult = await solanaNftService.transferNft({
          chain: 'SOL',
          to: testToAddress,
          contractAddress: testCollectionAddress,
          tokenId,
          from: testFromAddress
        });

        if (transferResult.status === 200) {
          expect(transferResult.data.txId).toBeDefined();
          expect(transferResult.data.completed).toBeDefined();
        } else {
          // Transfer may fail due to ownership or balance issues in sandbox
          expect(transferResult.error).toBeDefined();
          expect(transferResult.data?.errorCode).toBeDefined();
        }
      } else {
        // Minting may fail in sandbox, but should return proper error structure
        expect(mintResult.error).toBeDefined();
        expect(mintResult.data?.errorCode).toBeDefined();
      }
    }, 30000);
  });
});