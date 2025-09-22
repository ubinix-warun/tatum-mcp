/**
 * Performance tests for Solana NFT service operations
 * These tests verify that operations perform efficiently and handle load appropriately
 */

import { SolanaNftService } from '../solana-nft';
import { TatumApiClient } from '../../api-client';
import { MOCK_SOLANA_NFT_DATA } from './solana-nft.mock-data.test';

// Mock the TatumApiClient
jest.mock('../../api-client');
const MockedTatumApiClient = TatumApiClient as jest.MockedClass<typeof TatumApiClient>;

describe('SolanaNftService Performance Tests', () => {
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

  describe('Batch NFT Minting Performance', () => {
    it('should handle maximum concurrent minting operations efficiently', async () => {
      const concurrencyLevel = 20;
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testRecipientAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;

      // Mock successful minting responses
      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.mintSuccess
      });

      const startTime = performance.now();
      
      const promises = Array(concurrencyLevel).fill(null).map((_, index) =>
        solanaNftService.mintNft({
          chain: 'SOL',
          to: testRecipientAddress,
          contractAddress: testCollectionAddress,
          metadata: {
            name: `Performance Test NFT ${index + 1}`,
            description: `NFT ${index + 1} created during performance testing`,
            image: `https://example.com/nft-${index + 1}.png`
          }
        })
      );

      const results = await Promise.all(promises);
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(results).toHaveLength(concurrencyLevel);
      results.forEach(result => {
        expect(result.status).toBe(200);
        expect(result.data.txId).toBeDefined();
        expect(result.data.tokenId).toBeDefined();
      });
      
      // Should complete within reasonable time (5 seconds for 20 operations)
      expect(executionTime).toBeLessThan(5000);
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(concurrencyLevel);
    });

    it('should handle batch KMS minting operations efficiently', async () => {
      const batchSize = 10;
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testRecipientAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testSignatureId = MOCK_SOLANA_NFT_DATA.addresses.signatureId;

      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.mintSuccess
      });

      const startTime = performance.now();
      
      const promises = Array(batchSize).fill(null).map((_, index) =>
        solanaNftService.mintNftKms({
          chain: 'SOL',
          to: testRecipientAddress,
          contractAddress: testCollectionAddress,
          metadata: {
            name: `KMS Performance Test NFT ${index + 1}`,
            description: `KMS NFT ${index + 1} for performance testing`
          },
          signatureId: testSignatureId,
          index: index
        })
      );

      const results = await Promise.all(promises);
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(results).toHaveLength(batchSize);
      results.forEach(result => {
        expect(result.status).toBe(200);
      });
      
      expect(executionTime).toBeLessThan(3000); // Should complete within 3 seconds
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(batchSize);
    });

    it('should handle large metadata efficiently', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testRecipientAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;

      // Create large metadata with many attributes
      const largeMetadata = {
        name: 'Large Metadata NFT',
        description: 'NFT with extensive metadata for performance testing',
        image: 'https://example.com/large-nft.png',
        external_url: 'https://example.com/large-nft-details',
        animation_url: 'https://example.com/large-nft-animation.mp4',
        attributes: Array(50).fill(null).map((_, i) => ({
          trait_type: `Attribute ${i + 1}`,
          value: `Value ${i + 1}`,
          display_type: i % 3 === 0 ? 'number' : i % 3 === 1 ? 'boost_percentage' : undefined
        }))
      };

      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.mintSuccess
      });

      const startTime = performance.now();
      
      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: testRecipientAddress,
        contractAddress: testCollectionAddress,
        metadata: largeMetadata
      });
      
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(result.status).toBe(200);
      expect(executionTime).toBeLessThan(1000); // Should handle large metadata quickly
    });
  });

  describe('Batch NFT Transfer Performance', () => {
    it('should handle concurrent transfer operations efficiently', async () => {
      const concurrencyLevel = 15;
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testFromAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testToAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2;
      const baseTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
      });

      const startTime = performance.now();
      
      const promises = Array(concurrencyLevel).fill(null).map((_, index) =>
        solanaNftService.transferNft({
          chain: 'SOL',
          to: testToAddress,
          contractAddress: testCollectionAddress,
          tokenId: baseTokenId, // Use the same valid token ID for all
          from: testFromAddress
        })
      );

      const results = await Promise.all(promises);
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(results).toHaveLength(concurrencyLevel);
      results.forEach(result => {
        expect(result.status).toBe(200);
        expect(result.data.txId).toBeDefined();
        expect(result.data.completed).toBe(true);
      });
      
      expect(executionTime).toBeLessThan(4000); // Should complete within 4 seconds
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(concurrencyLevel);
    });

    it('should handle mixed regular and KMS transfers efficiently', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testFromAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testToAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2;
      const testSignatureId = MOCK_SOLANA_NFT_DATA.addresses.signatureId;
      const baseTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
      });

      const startTime = performance.now();
      
      const [regularTransfer1, kmsTransfer1, regularTransfer2, kmsTransfer2] = await Promise.all([
        solanaNftService.transferNft({
          chain: 'SOL',
          to: testToAddress,
          contractAddress: testCollectionAddress,
          tokenId: baseTokenId,
          from: testFromAddress
        }),
        solanaNftService.transferNftKms({
          chain: 'SOL',
          to: testToAddress,
          contractAddress: testCollectionAddress,
          tokenId: baseTokenId,
          from: testFromAddress,
          signatureId: testSignatureId,
          index: 0
        }),
        solanaNftService.transferNft({
          chain: 'SOL',
          to: testToAddress,
          contractAddress: testCollectionAddress,
          tokenId: baseTokenId,
          from: testFromAddress
        }),
        solanaNftService.transferNftKms({
          chain: 'SOL',
          to: testToAddress,
          contractAddress: testCollectionAddress,
          tokenId: baseTokenId,
          from: testFromAddress,
          signatureId: testSignatureId,
          index: 1
        })
      ]);
      
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(regularTransfer1.status).toBe(200);
      expect(kmsTransfer1.status).toBe(200);
      expect(regularTransfer2.status).toBe(200);
      expect(kmsTransfer2.status).toBe(200);
      expect(executionTime).toBeLessThan(2000);
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(4);
    });
  });

  describe('Batch NFT Verification Performance', () => {
    it('should handle high-volume verification requests efficiently', async () => {
      const verificationCount = 25;
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const baseTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.verifySuccess
      });

      const startTime = performance.now();
      
      const promises = Array(verificationCount).fill(null).map(() =>
        solanaNftService.verifyNft({
          chain: 'SOL',
          tokenId: baseTokenId, // Use the same valid token ID for all
          contractAddress: testCollectionAddress
        })
      );

      const results = await Promise.all(promises);
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(results).toHaveLength(verificationCount);
      results.forEach(result => {
        expect(result.status).toBe(200);
        expect(result.data.valid).toBe(true);
        expect(result.data.tokenId).toBeDefined();
        expect(result.data.contractAddress).toBe(testCollectionAddress);
      });
      
      expect(executionTime).toBeLessThan(6000); // Should complete within 6 seconds
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(verificationCount);
    });

    it('should handle verification with complex metadata efficiently', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      // Mock response with complex metadata
      const complexVerifyResponse = {
        ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.complex
      };

      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: complexVerifyResponse
      });

      const startTime = performance.now();
      
      const promises = Array(10).fill(null).map(() =>
        solanaNftService.verifyNft({
          chain: 'SOL',
          tokenId: testTokenId,
          contractAddress: testCollectionAddress
        })
      );

      const results = await Promise.all(promises);
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(results).toHaveLength(10);
      results.forEach(result => {
        expect(result.status).toBe(200);
        expect(result.data.metadata?.attributes).toHaveLength(6);
      });
      
      expect(executionTime).toBeLessThan(2000); // Should handle complex metadata quickly
    });
  });

  describe('Memory Usage and Resource Management', () => {
    it('should handle large response payloads efficiently', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      // Create a large mock response (simulate large metadata)
      const largeVerifyResponse = {
        ...MOCK_SOLANA_NFT_DATA.responses.verifySuccess,
        metadata: {
          name: 'Large Response NFT',
          description: 'NFT with large response data for memory testing',
          image: 'https://example.com/large-nft.png',
          attributes: Array(100).fill(null).map((_, i) => ({
            trait_type: `Large Attribute ${i + 1}`,
            value: `Large Value ${i + 1} with additional data for memory testing`,
            display_type: i % 3 === 0 ? 'number' : undefined
          }))
        }
      };

      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: largeVerifyResponse
      });

      const initialMemory = process.memoryUsage().heapUsed;
      const startTime = performance.now();
      
      const result = await solanaNftService.verifyNft({
        chain: 'SOL',
        tokenId: testTokenId,
        contractAddress: testCollectionAddress
      });
      
      const endTime = performance.now();
      const finalMemory = process.memoryUsage().heapUsed;
      const executionTime = endTime - startTime;
      const memoryIncrease = finalMemory - initialMemory;

      expect(result.status).toBe(200);
      expect(result.data.metadata?.attributes).toHaveLength(100);
      expect(executionTime).toBeLessThan(1000);
      
      // Memory increase should be reasonable (less than 10MB for this test)
      expect(memoryIncrease).toBeLessThan(10 * 1024 * 1024);
    });

    it('should not leak memory with repeated operations', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testRecipientAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;

      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.mintSuccess
      });

      const initialMemory = process.memoryUsage().heapUsed;
      
      // Perform 50 minting operations
      for (let i = 0; i < 50; i++) {
        await solanaNftService.mintNft({
          chain: 'SOL',
          to: testRecipientAddress,
          contractAddress: testCollectionAddress,
          metadata: {
            name: `Memory Test NFT ${i + 1}`,
            description: `NFT ${i + 1} for memory leak testing`
          }
        });
      }

      // Force garbage collection if available
      if (global.gc) {
        global.gc();
      }

      const finalMemory = process.memoryUsage().heapUsed;
      const memoryIncrease = finalMemory - initialMemory;

      // Memory increase should be minimal (less than 5MB)
      expect(memoryIncrease).toBeLessThan(5 * 1024 * 1024);
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(50);
    });
  });

  describe('Concurrent Request Handling', () => {
    it('should handle high concurrency without degradation', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;
      const concurrencyLevel = 30;

      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.verifySuccess
      });

      const startTime = performance.now();
      
      const promises = Array(concurrencyLevel).fill(null).map(() =>
        solanaNftService.verifyNft({
          chain: 'SOL',
          tokenId: testTokenId,
          contractAddress: testCollectionAddress
        })
      );

      const results = await Promise.all(promises);
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(results).toHaveLength(concurrencyLevel);
      results.forEach(result => {
        expect(result.status).toBe(200);
      });
      
      // Should complete within reasonable time even with high concurrency
      expect(executionTime).toBeLessThan(8000);
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(concurrencyLevel);
    });

    it('should handle mixed operation types concurrently', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testRecipientAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;
      const testFromAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress2;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      // Mock different responses for different operations
      mockApiClient.executeRequest
        .mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: MOCK_SOLANA_NFT_DATA.responses.mintSuccess
        })
        .mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: MOCK_SOLANA_NFT_DATA.responses.transferSuccess
        })
        .mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: MOCK_SOLANA_NFT_DATA.responses.verifySuccess
        });

      const startTime = performance.now();
      
      const [mintResult, transferResult, verifyResult] = await Promise.all([
        solanaNftService.mintNft({
          chain: 'SOL',
          to: testRecipientAddress,
          contractAddress: testCollectionAddress,
          metadata: MOCK_SOLANA_NFT_DATA.metadata.simple
        }),
        solanaNftService.transferNft({
          chain: 'SOL',
          to: testRecipientAddress,
          contractAddress: testCollectionAddress,
          tokenId: testTokenId,
          from: testFromAddress
        }),
        solanaNftService.verifyNft({
          chain: 'SOL',
          tokenId: testTokenId,
          contractAddress: testCollectionAddress
        })
      ]);
      
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(mintResult.status).toBe(200);
      expect(transferResult.status).toBe(200);
      expect(verifyResult.status).toBe(200);
      expect(executionTime).toBeLessThan(1500);
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(3);
    });
  });

  describe('Error Handling Performance', () => {
    it('should handle validation errors efficiently', async () => {
      const startTime = performance.now();
      
      // Test multiple validation errors
      const promises = Array(100).fill(null).map(() =>
        solanaNftService.mintNft({
          chain: 'SOL',
          to: 'invalid-address',
          contractAddress: 'invalid-collection',
          metadata: { name: '' } as any // Invalid metadata
        })
      );

      const results = await Promise.all(promises);
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(results).toHaveLength(100);
      results.forEach(result => {
        expect(result.status).toBe(400);
        expect(result.error).toBeDefined();
      });
      
      // Validation should be very fast
      expect(executionTime).toBeLessThan(200);
      // No API calls should be made for validation errors
      expect(mockApiClient.executeRequest).not.toHaveBeenCalled();
    });

    it('should handle retry logic efficiently', async () => {
      // Mock rate limiting followed by success
      mockApiClient.executeRequest
        .mockResolvedValueOnce({ status: 429, statusText: 'Too Many Requests', error: 'Rate limited' })
        .mockResolvedValueOnce({ status: 429, statusText: 'Too Many Requests', error: 'Rate limited' })
        .mockResolvedValueOnce({
          status: 200,
          statusText: 'OK',
          data: MOCK_SOLANA_NFT_DATA.responses.mintSuccess
        });

      const startTime = performance.now();
      const result = await solanaNftService.mintNft({
        chain: 'SOL',
        to: MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1,
        contractAddress: MOCK_SOLANA_NFT_DATA.addresses.collectionAddress,
        metadata: MOCK_SOLANA_NFT_DATA.metadata.simple
      });
      const endTime = performance.now();
      const executionTime = endTime - startTime;

      expect(result.status).toBe(200);
      expect(mockApiClient.executeRequest).toHaveBeenCalledTimes(3);
      
      // Should include retry delays but still complete reasonably quickly
      expect(executionTime).toBeGreaterThan(1000); // At least 1 second due to retries
      expect(executionTime).toBeLessThan(10000); // But less than 10 seconds
    });
  });

  describe('Throughput Benchmarks', () => {
    it('should maintain throughput under sustained load', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testTokenId = MOCK_SOLANA_NFT_DATA.addresses.tokenId;

      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.verifySuccess
      });

      const operationsPerSecond: number[] = [];
      const testDuration = 3000; // 3 seconds
      const batchSize = 8;
      
      const startTime = Date.now();
      let totalOperations = 0;

      while (Date.now() - startTime < testDuration) {
        const batchStartTime = Date.now();
        
        const promises = Array(batchSize).fill(null).map(() =>
          solanaNftService.verifyNft({
            chain: 'SOL',
            tokenId: testTokenId,
            contractAddress: testCollectionAddress
          })
        );
        
        await Promise.all(promises);
        
        const batchEndTime = Date.now();
        const batchDuration = batchEndTime - batchStartTime;
        const opsPerSecond = (batchSize / batchDuration) * 1000;
        
        operationsPerSecond.push(opsPerSecond);
        totalOperations += batchSize;
      }

      const averageOpsPerSecond = operationsPerSecond.length > 0 
        ? operationsPerSecond.reduce((a, b) => a + b, 0) / operationsPerSecond.length 
        : 0;
      
      expect(totalOperations).toBeGreaterThan(0);
      expect(averageOpsPerSecond).toBeGreaterThan(8); // At least 8 ops/second
      
      // Throughput should be relatively consistent (coefficient of variation < 50%)
      if (operationsPerSecond.length > 1 && averageOpsPerSecond > 0) {
        const validOpsPerSecond = operationsPerSecond.filter(ops => !isNaN(ops) && isFinite(ops));
        if (validOpsPerSecond.length > 1) {
          const validAverage = validOpsPerSecond.reduce((a, b) => a + b, 0) / validOpsPerSecond.length;
          const stdDev = Math.sqrt(
            validOpsPerSecond.reduce((sum, ops) => sum + Math.pow(ops - validAverage, 2), 0) / validOpsPerSecond.length
          );
          const coefficientOfVariation = stdDev / validAverage;
          expect(coefficientOfVariation).toBeLessThan(0.5);
        }
      }
    });

    it('should handle burst traffic patterns efficiently', async () => {
      const testCollectionAddress = MOCK_SOLANA_NFT_DATA.addresses.collectionAddress;
      const testRecipientAddress = MOCK_SOLANA_NFT_DATA.addresses.validSolanaAddress1;

      mockApiClient.executeRequest.mockResolvedValue({
        status: 200,
        statusText: 'OK',
        data: MOCK_SOLANA_NFT_DATA.responses.mintSuccess
      });

      // Simulate burst pattern: high load, then low load, then high load again
      const burstSizes = [15, 3, 12]; // Different burst sizes
      const results: any[][] = [];

      for (const burstSize of burstSizes) {
        const burstStartTime = performance.now();
        
        const promises = Array(burstSize).fill(null).map((_, index) =>
          solanaNftService.mintNft({
            chain: 'SOL',
            to: testRecipientAddress,
            contractAddress: testCollectionAddress,
            metadata: {
              name: `Burst Test NFT ${index + 1}`,
              description: `NFT for burst testing`
            }
          })
        );

        const burstResults = await Promise.all(promises);
        const burstEndTime = performance.now();
        const burstDuration = burstEndTime - burstStartTime;

        results.push(burstResults);
        
        // Each burst should complete within reasonable time
        expect(burstDuration).toBeLessThan(burstSize * 200); // 200ms per operation max
        expect(burstResults).toHaveLength(burstSize);
        burstResults.forEach(result => {
          expect(result.status).toBe(200);
        });

        // Small delay between bursts
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const totalOperations = results.reduce((sum, burst) => sum + burst.length, 0);
      expect(totalOperations).toBe(30); // 15 + 3 + 12
    });
  });
});