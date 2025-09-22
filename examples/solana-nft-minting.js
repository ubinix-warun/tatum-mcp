#!/usr/bin/env node

/**
 * Solana NFT Minting Example
 * 
 * This example demonstrates how to mint NFTs on the Solana blockchain
 * using the Tatum MCP server. It shows both regular API and KMS approaches.
 * 
 * Prerequisites:
 * - Tatum API key set in environment variables
 * - Valid Solana addresses and collection contract
 * - For KMS: Valid signature ID and key index
 */

import { SolanaNftService } from '../dist/services/solana-nft.js';
import { TatumApiClient } from '../dist/api-client.js';

// Configuration
const config = {
  apiKey: process.env.TATUM_API_KEY || 'your-api-key-here',
  // Example Solana addresses (replace with your own)
  recipientAddress: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
  collectionAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
  privateKey: 'your-private-key-here', // For regular API
  signatureId: '26d3883e-4e17-48b3-a0ee-09a3e484ac83', // For KMS
  keyIndex: 0 // For KMS
};

async function mintNftExample() {
  console.log('🎨 Solana NFT Minting Example\n');

  // Initialize the service
  const apiClient = new TatumApiClient(config.apiKey);
  const nftService = new SolanaNftService(apiClient);

  // Example NFT metadata
  const metadata = {
    name: 'Example Solana NFT',
    description: 'A demonstration NFT created using Tatum MCP server',
    image: 'https://example.com/nft-image.png',
    external_url: 'https://example.com/nft-details',
    attributes: [
      {
        trait_type: 'Category',
        value: 'Example'
      },
      {
        trait_type: 'Rarity',
        value: 'Common'
      },
      {
        trait_type: 'Power',
        value: 100,
        display_type: 'number'
      }
    ]
  };

  try {
    console.log('📝 Minting NFT with regular API...');
    
    // Regular API minting
    const mintResult = await nftService.mintNft({
      chain: 'SOL',
      to: config.recipientAddress,
      contractAddress: config.collectionAddress,
      metadata: metadata,
      fromPrivateKey: config.privateKey
    });

    if (mintResult.error) {
      console.error('❌ Minting failed:', mintResult.error);
      console.error('Details:', mintResult.data);
    } else {
      console.log('✅ NFT minted successfully!');
      console.log('Transaction ID:', mintResult.data?.txId);
      console.log('Token ID:', mintResult.data?.tokenId);
      console.log('Collection:', mintResult.data?.contractAddress);
    }

  } catch (error) {
    console.error('❌ Error during minting:', error.message);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  try {
    console.log('🔐 Minting NFT with KMS...');
    
    // KMS minting (more secure)
    const kmsResult = await nftService.mintNftKms({
      chain: 'SOL',
      to: config.recipientAddress,
      contractAddress: config.collectionAddress,
      metadata: {
        ...metadata,
        name: 'Example Solana NFT (KMS)'
      },
      signatureId: config.signatureId,
      index: config.keyIndex
    });

    if (kmsResult.error) {
      console.error('❌ KMS minting failed:', kmsResult.error);
      console.error('Details:', kmsResult.data);
    } else {
      console.log('✅ NFT minted successfully with KMS!');
      console.log('Transaction ID:', kmsResult.data?.txId);
      console.log('Token ID:', kmsResult.data?.tokenId);
      console.log('Collection:', kmsResult.data?.contractAddress);
    }

  } catch (error) {
    console.error('❌ Error during KMS minting:', error.message);
  }
}

// Run the example
if (import.meta.url === `file://${process.argv[1]}`) {
  mintNftExample()
    .then(() => {
      console.log('\n🎉 Minting example completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Example failed:', error);
      process.exit(1);
    });
}

export { mintNftExample };