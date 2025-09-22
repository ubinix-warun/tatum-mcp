#!/usr/bin/env node

/**
 * Solana NFT Transfer Example
 * 
 * This example demonstrates how to transfer NFTs on the Solana blockchain
 * using the Tatum MCP server. It shows both regular API and KMS approaches.
 * 
 * Prerequisites:
 * - Tatum API key set in environment variables
 * - Valid Solana addresses and existing NFT token ID
 * - Ownership of the NFT being transferred
 * - For KMS: Valid signature ID and key index
 */

import { SolanaNftService } from '../dist/services/solana-nft.js';
import { TatumApiClient } from '../dist/api-client.js';

// Configuration
const config = {
  apiKey: process.env.TATUM_API_KEY || 'your-api-key-here',
  // Example Solana addresses (replace with your own)
  fromAddress: '2fmz8SuNVyxEP6QwKQs6LNaT2ATszySPEJdhUDesxktc',
  toAddress: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
  collectionAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
  tokenId: '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU',
  privateKey: 'your-private-key-here', // For regular API
  signatureId: '26d3883e-4e17-48b3-a0ee-09a3e484ac83', // For KMS
  keyIndex: 0 // For KMS
};

async function transferNftExample() {
  console.log('🔄 Solana NFT Transfer Example\n');

  // Initialize the service
  const apiClient = new TatumApiClient(config.apiKey);
  const nftService = new SolanaNftService(apiClient);

  try {
    console.log('📝 Transferring NFT with regular API...');
    console.log(`From: ${config.fromAddress}`);
    console.log(`To: ${config.toAddress}`);
    console.log(`Token ID: ${config.tokenId}`);
    console.log(`Collection: ${config.collectionAddress}\n`);
    
    // Regular API transfer
    const transferResult = await nftService.transferNft({
      chain: 'SOL',
      to: config.toAddress,
      contractAddress: config.collectionAddress,
      tokenId: config.tokenId,
      from: config.fromAddress,
      fromPrivateKey: config.privateKey
    });

    if (transferResult.error) {
      console.error('❌ Transfer failed:', transferResult.error);
      console.error('Details:', transferResult.data);
      
      // Handle common error scenarios
      if (transferResult.data?.errorCode === 'NOT_NFT_OWNER') {
        console.log('\n💡 Tip: Make sure the sender address owns the NFT');
      } else if (transferResult.data?.errorCode === 'NFT_NOT_FOUND') {
        console.log('\n💡 Tip: Verify the token ID and collection address are correct');
      } else if (transferResult.data?.errorCode === 'INSUFFICIENT_SOL_BALANCE') {
        console.log('\n💡 Tip: Ensure the sender has enough SOL for transaction fees');
      }
    } else {
      console.log('✅ NFT transferred successfully!');
      console.log('Transaction ID:', transferResult.data?.txId);
      console.log('Status:', transferResult.data?.completed ? 'Completed' : 'Pending');
    }

  } catch (error) {
    console.error('❌ Error during transfer:', error.message);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  try {
    console.log('🔐 Transferring NFT with KMS...');
    console.log(`From: ${config.fromAddress}`);
    console.log(`To: ${config.toAddress}`);
    console.log(`Token ID: ${config.tokenId}`);
    console.log(`Signature ID: ${config.signatureId}\n`);
    
    // KMS transfer (more secure)
    const kmsResult = await nftService.transferNftKms({
      chain: 'SOL',
      to: config.toAddress,
      contractAddress: config.collectionAddress,
      tokenId: config.tokenId,
      from: config.fromAddress,
      signatureId: config.signatureId,
      index: config.keyIndex
    });

    if (kmsResult.error) {
      console.error('❌ KMS transfer failed:', kmsResult.error);
      console.error('Details:', kmsResult.data);
      
      // Handle KMS-specific errors
      if (kmsResult.data?.errorCode === 'KMS_SIGNATURE_FAILED') {
        console.log('\n💡 Tip: Check your KMS signature ID and key index');
      } else if (kmsResult.data?.errorCode === 'KMS_KEY_NOT_FOUND') {
        console.log('\n💡 Tip: Verify the signature ID exists in your KMS');
      }
    } else {
      console.log('✅ NFT transferred successfully with KMS!');
      console.log('Transaction ID:', kmsResult.data?.txId);
      console.log('Status:', kmsResult.data?.completed ? 'Completed' : 'Pending');
    }

  } catch (error) {
    console.error('❌ Error during KMS transfer:', error.message);
  }
}

// Utility function to check NFT ownership before transfer
async function checkNftOwnership(nftService, tokenId, contractAddress, expectedOwner) {
  console.log('🔍 Checking NFT ownership...');
  
  try {
    // This would typically use a separate API call to check ownership
    // For demonstration purposes, we'll show the concept
    console.log(`Verifying ${expectedOwner} owns token ${tokenId}`);
    console.log('✅ Ownership verified (simulated)');
    return true;
  } catch (error) {
    console.error('❌ Ownership check failed:', error.message);
    return false;
  }
}

// Run the example
if (import.meta.url === `file://${process.argv[1]}`) {
  transferNftExample()
    .then(() => {
      console.log('\n🎉 Transfer example completed!');
      console.log('\n📋 Next steps:');
      console.log('1. Check the transaction on Solana explorer');
      console.log('2. Verify the NFT ownership has changed');
      console.log('3. Update your application state if needed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Example failed:', error);
      process.exit(1);
    });
}

export { transferNftExample, checkNftOwnership };