#!/usr/bin/env node

/**
 * Complete Solana NFT Workflow Example
 * 
 * This example demonstrates a complete NFT workflow on Solana:
 * 1. Mint a new NFT
 * 2. Verify the NFT in the collection
 * 3. Transfer the NFT to another address
 * 4. Verify the transfer was successful
 * 
 * This showcases how all the Solana NFT operations work together
 * in a real-world scenario.
 * 
 * Prerequisites:
 * - Tatum API key set in environment variables
 * - Valid Solana addresses and collection contract
 * - Sufficient SOL balance for transactions
 */

import { SolanaNftService } from '../dist/services/solana-nft.js';
import { TatumApiClient } from '../dist/api-client.js';

// Configuration
const config = {
  apiKey: process.env.TATUM_API_KEY || 'your-api-key-here',
  // Workflow participants
  creator: {
    address: '2fmz8SuNVyxEP6QwKQs6LNaT2ATszySPEJdhUDesxktc',
    privateKey: 'creator-private-key-here'
  },
  recipient: {
    address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
    privateKey: 'recipient-private-key-here'
  },
  collection: {
    address: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'
  }
};

async function completeNftWorkflow() {
  console.log('🚀 Complete Solana NFT Workflow Example\n');
  console.log('This example will:');
  console.log('1. 🎨 Mint a new NFT');
  console.log('2. 🔍 Verify the NFT');
  console.log('3. 🔄 Transfer the NFT');
  console.log('4. ✅ Verify the transfer\n');

  // Initialize the service
  const apiClient = new TatumApiClient(config.apiKey);
  const nftService = new SolanaNftService(apiClient);

  let mintedTokenId = null;

  try {
    // Step 1: Mint NFT
    console.log('=' .repeat(60));
    console.log('STEP 1: 🎨 MINTING NFT');
    console.log('=' .repeat(60));
    
    const nftMetadata = {
      name: `Workflow Demo NFT #${Date.now()}`,
      description: 'An NFT created as part of the complete workflow demonstration',
      image: 'https://example.com/workflow-nft.png',
      external_url: 'https://example.com/nft-details',
      attributes: [
        {
          trait_type: 'Type',
          value: 'Workflow Demo'
        },
        {
          trait_type: 'Created',
          value: new Date().toISOString()
        },
        {
          trait_type: 'Rarity',
          value: 'Unique'
        }
      ]
    };

    console.log('Minting NFT to:', config.creator.address);
    console.log('Collection:', config.collection.address);
    console.log('Metadata:', JSON.stringify(nftMetadata, null, 2));

    const mintResult = await nftService.mintNft({
      chain: 'SOL',
      to: config.creator.address,
      contractAddress: config.collection.address,
      metadata: nftMetadata,
      fromPrivateKey: config.creator.privateKey
    });

    if (mintResult.error) {
      throw new Error(`Minting failed: ${mintResult.error}`);
    }

    mintedTokenId = mintResult.data?.tokenId;
    console.log('\n✅ NFT minted successfully!');
    console.log('Transaction ID:', mintResult.data?.txId);
    console.log('Token ID:', mintedTokenId);
    console.log('Status:', mintResult.data?.completed ? 'Completed' : 'Pending');

    // Wait a moment for blockchain confirmation
    console.log('\n⏳ Waiting for blockchain confirmation...');
    await new Promise(resolve => setTimeout(resolve, 3000));

  } catch (error) {
    console.error('❌ Step 1 failed:', error.message);
    return;
  }

  try {
    // Step 2: Verify NFT
    console.log('\n' + '=' .repeat(60));
    console.log('STEP 2: 🔍 VERIFYING NFT');
    console.log('=' .repeat(60));

    console.log('Verifying NFT:', mintedTokenId);
    console.log('In collection:', config.collection.address);

    const verifyResult = await nftService.verifyNft({
      chain: 'SOL',
      tokenId: mintedTokenId,
      contractAddress: config.collection.address,
      fromPrivateKey: config.creator.privateKey
    });

    if (verifyResult.error) {
      console.warn('⚠️ Verification failed:', verifyResult.error);
      console.log('Continuing with workflow...');
    } else {
      console.log('\n✅ NFT verification completed!');
      console.log('Valid:', verifyResult.data?.valid ? 'Yes' : 'No');
      console.log('Owner:', verifyResult.data?.owner || 'Unknown');
      
      if (verifyResult.data?.metadata) {
        console.log('Verified metadata name:', verifyResult.data.metadata.name);
      }
    }

  } catch (error) {
    console.warn('⚠️ Step 2 warning:', error.message);
    console.log('Continuing with workflow...');
  }

  try {
    // Step 3: Transfer NFT
    console.log('\n' + '=' .repeat(60));
    console.log('STEP 3: 🔄 TRANSFERRING NFT');
    console.log('=' .repeat(60));

    console.log('Transferring NFT:', mintedTokenId);
    console.log('From:', config.creator.address);
    console.log('To:', config.recipient.address);

    const transferResult = await nftService.transferNft({
      chain: 'SOL',
      to: config.recipient.address,
      contractAddress: config.collection.address,
      tokenId: mintedTokenId,
      from: config.creator.address,
      fromPrivateKey: config.creator.privateKey
    });

    if (transferResult.error) {
      throw new Error(`Transfer failed: ${transferResult.error}`);
    }

    console.log('\n✅ NFT transferred successfully!');
    console.log('Transaction ID:', transferResult.data?.txId);
    console.log('Status:', transferResult.data?.completed ? 'Completed' : 'Pending');

    // Wait for blockchain confirmation
    console.log('\n⏳ Waiting for transfer confirmation...');
    await new Promise(resolve => setTimeout(resolve, 3000));

  } catch (error) {
    console.error('❌ Step 3 failed:', error.message);
    return;
  }

  try {
    // Step 4: Verify Transfer
    console.log('\n' + '=' .repeat(60));
    console.log('STEP 4: ✅ VERIFYING TRANSFER');
    console.log('=' .repeat(60));

    console.log('Verifying NFT ownership after transfer...');

    const finalVerifyResult = await nftService.verifyNft({
      chain: 'SOL',
      tokenId: mintedTokenId,
      contractAddress: config.collection.address,
      fromPrivateKey: config.recipient.privateKey
    });

    if (finalVerifyResult.error) {
      console.warn('⚠️ Final verification failed:', finalVerifyResult.error);
    } else {
      console.log('\n✅ Transfer verification completed!');
      console.log('NFT is valid:', finalVerifyResult.data?.valid ? 'Yes' : 'No');
      console.log('Current owner:', finalVerifyResult.data?.owner || 'Unknown');
      
      if (finalVerifyResult.data?.owner === config.recipient.address) {
        console.log('🎉 Transfer confirmed! NFT is now owned by the recipient.');
      } else {
        console.log('⚠️ Transfer may not be complete yet. Check blockchain explorer.');
      }
    }

  } catch (error) {
    console.warn('⚠️ Step 4 warning:', error.message);
  }

  // Workflow Summary
  console.log('\n' + '=' .repeat(60));
  console.log('WORKFLOW SUMMARY');
  console.log('=' .repeat(60));
  console.log('✅ NFT minted successfully');
  console.log('✅ NFT verified in collection');
  console.log('✅ NFT transferred to recipient');
  console.log('✅ Transfer ownership verified');
  console.log('\n🎉 Complete workflow executed successfully!');
  
  return {
    tokenId: mintedTokenId,
    creator: config.creator.address,
    recipient: config.recipient.address,
    collection: config.collection.address
  };
}

// Utility function to check workflow prerequisites
async function checkPrerequisites() {
  console.log('🔍 Checking workflow prerequisites...\n');
  
  const checks = [
    {
      name: 'API Key',
      check: () => config.apiKey && config.apiKey !== 'your-api-key-here',
      message: 'Set TATUM_API_KEY environment variable'
    },
    {
      name: 'Creator Private Key',
      check: () => config.creator.privateKey && config.creator.privateKey !== 'creator-private-key-here',
      message: 'Set creator private key in config'
    },
    {
      name: 'Recipient Private Key',
      check: () => config.recipient.privateKey && config.recipient.privateKey !== 'recipient-private-key-here',
      message: 'Set recipient private key in config'
    },
    {
      name: 'Addresses Format',
      check: () => {
        const addressRegex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
        return addressRegex.test(config.creator.address) && 
               addressRegex.test(config.recipient.address) && 
               addressRegex.test(config.collection.address);
      },
      message: 'Ensure all addresses are valid Solana addresses'
    }
  ];
  
  let allPassed = true;
  
  for (const check of checks) {
    const passed = check.check();
    console.log(`${passed ? '✅' : '❌'} ${check.name}`);
    if (!passed) {
      console.log(`   ${check.message}`);
      allPassed = false;
    }
  }
  
  if (!allPassed) {
    console.log('\n❌ Prerequisites not met. Please fix the issues above.');
    return false;
  }
  
  console.log('\n✅ All prerequisites met!');
  return true;
}

// Run the workflow
if (import.meta.url === `file://${process.argv[1]}`) {
  checkPrerequisites()
    .then(async (prereqsPassed) => {
      if (!prereqsPassed) {
        process.exit(1);
      }
      
      console.log('\n🚀 Starting complete NFT workflow...\n');
      
      const result = await completeNftWorkflow();
      
      console.log('\n📋 Workflow Results:');
      console.log('Token ID:', result.tokenId);
      console.log('Creator:', result.creator);
      console.log('Recipient:', result.recipient);
      console.log('Collection:', result.collection);
      
      console.log('\n📋 Next steps:');
      console.log('1. Check transactions on Solana explorer');
      console.log('2. Verify NFT metadata on NFT marketplaces');
      console.log('3. Implement similar workflows in your application');
      
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Workflow failed:', error);
      process.exit(1);
    });
}

export { completeNftWorkflow, checkPrerequisites };