#!/usr/bin/env node

/**
 * Solana NFT Verification Example
 * 
 * This example demonstrates how to verify NFTs on the Solana blockchain
 * using the Tatum MCP server. It shows both regular API and KMS approaches
 * for verifying NFT authenticity and collection membership.
 * 
 * Prerequisites:
 * - Tatum API key set in environment variables
 * - Valid Solana collection address and token ID
 * - For KMS: Valid signature ID and key index
 */

import { SolanaNftService } from '../dist/services/solana-nft.js';
import { TatumApiClient } from '../dist/api-client.js';

// Configuration
const config = {
  apiKey: process.env.TATUM_API_KEY || 'your-api-key-here',
  // Example Solana addresses (replace with your own)
  collectionAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
  tokenId: '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU',
  privateKey: 'your-private-key-here', // For regular API
  signatureId: '26d3883e-4e17-48b3-a0ee-09a3e484ac83', // For KMS
  keyIndex: 0 // For KMS
};

async function verifyNftExample() {
  console.log('🔍 Solana NFT Verification Example\n');

  // Initialize the service
  const apiClient = new TatumApiClient(config.apiKey);
  const nftService = new SolanaNftService(apiClient);

  try {
    console.log('📝 Verifying NFT with regular API...');
    console.log(`Token ID: ${config.tokenId}`);
    console.log(`Collection: ${config.collectionAddress}\n`);
    
    // Regular API verification
    const verifyResult = await nftService.verifyNft({
      chain: 'SOL',
      tokenId: config.tokenId,
      contractAddress: config.collectionAddress,
      fromPrivateKey: config.privateKey
    });

    if (verifyResult.error) {
      console.error('❌ Verification failed:', verifyResult.error);
      console.error('Details:', verifyResult.data);
      
      // Handle common verification error scenarios
      if (verifyResult.data?.errorCode === 'NFT_NOT_FOUND') {
        console.log('\n💡 Tip: Check if the token ID exists on the blockchain');
      } else if (verifyResult.data?.errorCode === 'INVALID_COLLECTION') {
        console.log('\n💡 Tip: Verify the collection address is correct');
      } else if (verifyResult.data?.errorCode === 'VERIFICATION_FAILED') {
        console.log('\n💡 Tip: The NFT may not belong to the specified collection');
      }
    } else {
      console.log('✅ NFT verification completed!');
      console.log('Valid:', verifyResult.data?.valid ? 'Yes' : 'No');
      console.log('Token ID:', verifyResult.data?.tokenId);
      console.log('Collection:', verifyResult.data?.contractAddress);
      
      if (verifyResult.data?.owner) {
        console.log('Current Owner:', verifyResult.data.owner);
      }
      
      if (verifyResult.data?.metadata) {
        console.log('Metadata:');
        console.log('  Name:', verifyResult.data.metadata.name);
        console.log('  Description:', verifyResult.data.metadata.description || 'N/A');
        
        if (verifyResult.data.metadata.attributes?.length > 0) {
          console.log('  Attributes:');
          verifyResult.data.metadata.attributes.forEach(attr => {
            console.log(`    ${attr.trait_type}: ${attr.value}`);
          });
        }
      }
    }

  } catch (error) {
    console.error('❌ Error during verification:', error.message);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  try {
    console.log('🔐 Verifying NFT with KMS...');
    console.log(`Token ID: ${config.tokenId}`);
    console.log(`Collection: ${config.collectionAddress}`);
    console.log(`Signature ID: ${config.signatureId}\n`);
    
    // KMS verification (more secure)
    const kmsResult = await nftService.verifyNftKms({
      chain: 'SOL',
      tokenId: config.tokenId,
      contractAddress: config.collectionAddress,
      signatureId: config.signatureId,
      index: config.keyIndex
    });

    if (kmsResult.error) {
      console.error('❌ KMS verification failed:', kmsResult.error);
      console.error('Details:', kmsResult.data);
      
      // Handle KMS-specific errors
      if (kmsResult.data?.errorCode === 'KMS_SIGNATURE_FAILED') {
        console.log('\n💡 Tip: Check your KMS signature ID and key index');
      } else if (kmsResult.data?.errorCode === 'KMS_KEY_NOT_FOUND') {
        console.log('\n💡 Tip: Verify the signature ID exists in your KMS');
      }
    } else {
      console.log('✅ NFT verification completed with KMS!');
      console.log('Valid:', kmsResult.data?.valid ? 'Yes' : 'No');
      console.log('Token ID:', kmsResult.data?.tokenId);
      console.log('Collection:', kmsResult.data?.contractAddress);
      
      if (kmsResult.data?.owner) {
        console.log('Current Owner:', kmsResult.data.owner);
      }
    }

  } catch (error) {
    console.error('❌ Error during KMS verification:', error.message);
  }
}

// Utility function to verify multiple NFTs in a collection
async function verifyCollectionNfts(nftService, collectionAddress, tokenIds) {
  console.log(`\n🔍 Verifying ${tokenIds.length} NFTs in collection ${collectionAddress}...\n`);
  
  const results = [];
  
  for (let i = 0; i < tokenIds.length; i++) {
    const tokenId = tokenIds[i];
    console.log(`Verifying ${i + 1}/${tokenIds.length}: ${tokenId}`);
    
    try {
      const result = await nftService.verifyNft({
        chain: 'SOL',
        tokenId: tokenId,
        contractAddress: collectionAddress,
        fromPrivateKey: config.privateKey
      });
      
      results.push({
        tokenId,
        valid: !result.error && result.data?.valid,
        error: result.error
      });
      
      if (result.error) {
        console.log(`  ❌ Failed: ${result.error}`);
      } else {
        console.log(`  ✅ Valid: ${result.data?.valid ? 'Yes' : 'No'}`);
      }
      
    } catch (error) {
      console.log(`  ❌ Error: ${error.message}`);
      results.push({
        tokenId,
        valid: false,
        error: error.message
      });
    }
    
    // Add small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // Summary
  const validCount = results.filter(r => r.valid).length;
  const invalidCount = results.filter(r => !r.valid).length;
  
  console.log(`\n📊 Verification Summary:`);
  console.log(`  Valid NFTs: ${validCount}`);
  console.log(`  Invalid NFTs: ${invalidCount}`);
  console.log(`  Total: ${results.length}`);
  
  return results;
}

// Run the example
if (import.meta.url === `file://${process.argv[1]}`) {
  verifyNftExample()
    .then(async () => {
      console.log('\n🎉 Verification example completed!');
      
      // Optional: Demonstrate batch verification
      const shouldRunBatch = process.argv.includes('--batch');
      if (shouldRunBatch) {
        console.log('\n' + '='.repeat(50));
        console.log('Running batch verification example...');
        
        const apiClient = new TatumApiClient(config.apiKey);
        const nftService = new SolanaNftService(apiClient);
        
        // Example token IDs (replace with real ones)
        const tokenIds = [
          '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU',
          '5aMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDV',
          '6bMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDW'
        ];
        
        await verifyCollectionNfts(nftService, config.collectionAddress, tokenIds);
      }
      
      console.log('\n📋 Next steps:');
      console.log('1. Use verification results in your application logic');
      console.log('2. Implement collection-wide verification if needed');
      console.log('3. Cache verification results to improve performance');
      console.log('\n💡 Run with --batch flag to see batch verification example');
      
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Example failed:', error);
      process.exit(1);
    });
}

export { verifyNftExample, verifyCollectionNfts };