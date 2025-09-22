# Solana NFT Examples

This directory contains comprehensive examples demonstrating how to use the Solana NFT functionality in the Tatum MCP server.

## 📁 Examples Overview

### 🎨 [solana-nft-minting.js](./solana-nft-minting.js)
Demonstrates how to mint NFTs on Solana using both regular API and KMS approaches.

**Features:**
- Regular API minting with private keys
- KMS minting for enhanced security
- Comprehensive metadata support
- Error handling examples

### 🔄 [solana-nft-transfer.js](./solana-nft-transfer.js)
Shows how to transfer NFT ownership between Solana addresses.

**Features:**
- Regular API transfers
- KMS transfers for secure operations
- Ownership validation
- Common error scenarios and solutions

### 🔍 [solana-nft-verification.js](./solana-nft-verification.js)
Demonstrates NFT verification and collection membership checking.

**Features:**
- Single NFT verification
- Batch verification for multiple NFTs
- Collection membership validation
- Metadata retrieval

### 🚀 [solana-nft-workflow.js](./solana-nft-workflow.js)
Complete end-to-end workflow combining all operations.

**Features:**
- Complete NFT lifecycle: mint → verify → transfer → verify
- Prerequisites checking
- Workflow summary and results
- Real-world usage patterns

## 🚀 Getting Started

### Prerequisites

1. **Install Dependencies**
   ```bash
   npm install
   npm run build
   ```

2. **Set Environment Variables**
   ```bash
   export TATUM_API_KEY="your-tatum-api-key"
   ```

3. **Configure Addresses**
   Edit the configuration objects in each example file with your:
   - Solana wallet addresses
   - Private keys (for regular API)
   - KMS signature IDs (for KMS operations)
   - Collection contract addresses

### Running Examples

#### Individual Examples

```bash
# Minting example
node examples/solana-nft-minting.js

# Transfer example
node examples/solana-nft-transfer.js

# Verification example
node examples/solana-nft-verification.js

# Batch verification
node examples/solana-nft-verification.js --batch

# Complete workflow
node examples/solana-nft-workflow.js
```

#### Using ES Modules

```javascript
import { mintNftExample } from './examples/solana-nft-minting.js';
import { transferNftExample } from './examples/solana-nft-transfer.js';
import { verifyNftExample } from './examples/solana-nft-verification.js';
import { completeNftWorkflow } from './examples/solana-nft-workflow.js';

// Run individual examples
await mintNftExample();
await transferNftExample();
await verifyNftExample();
await completeNftWorkflow();
```

## 🔧 Configuration

### Basic Configuration

```javascript
const config = {
  apiKey: process.env.TATUM_API_KEY,
  // Solana addresses (base58 encoded, 43-44 characters)
  recipientAddress: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
  collectionAddress: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
  tokenId: '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU',
  
  // For regular API operations
  privateKey: 'your-private-key-here',
  
  // For KMS operations
  signatureId: '26d3883e-4e17-48b3-a0ee-09a3e484ac83',
  keyIndex: 0
};
```

### NFT Metadata Structure

```javascript
const metadata = {
  name: 'My NFT Name',                    // Required
  description: 'NFT description',         // Optional
  image: 'https://example.com/image.png', // Optional
  external_url: 'https://example.com',    // Optional
  animation_url: 'https://example.com/animation.mp4', // Optional
  attributes: [                           // Optional
    {
      trait_type: 'Rarity',
      value: 'Legendary',
      display_type: 'string'              // Optional
    },
    {
      trait_type: 'Power',
      value: 100,
      display_type: 'number'
    }
  ]
};
```

## 🔐 Security Best Practices

### Private Key Management

- **Never commit private keys to version control**
- Use environment variables for sensitive data
- Consider using KMS for production applications
- Implement proper key rotation policies

### KMS Operations

```javascript
// KMS operations are more secure for production
const kmsConfig = {
  signatureId: '26d3883e-4e17-48b3-a0ee-09a3e484ac83', // UUID format
  index: 0 // Key index in KMS
};
```

### Address Validation

```javascript
// Solana addresses are base58 encoded, 32-44 characters
const isValidSolanaAddress = (address) => {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
};
```

## 🐛 Error Handling

### Common Error Codes

| Error Code | Description | Solution |
|------------|-------------|----------|
| `INVALID_NFT_ADDRESS` | Invalid Solana address format | Check address format (base58, 32-44 chars) |
| `INSUFFICIENT_SOL_BALANCE` | Not enough SOL for transaction | Add SOL to wallet |
| `NOT_NFT_OWNER` | Sender doesn't own the NFT | Verify ownership before transfer |
| `NFT_NOT_FOUND` | NFT doesn't exist | Check token ID and collection address |
| `COLLECTION_NOT_FOUND` | Collection doesn't exist | Verify collection address |
| `KMS_SIGNATURE_FAILED` | KMS signing failed | Check signature ID and key index |
| `RATE_LIMIT_EXCEEDED` | Too many requests | Implement retry with backoff |

### Error Handling Pattern

```javascript
try {
  const result = await nftService.mintNft(args);
  
  if (result.error) {
    console.error('Operation failed:', result.error);
    
    // Handle specific error codes
    switch (result.data?.errorCode) {
      case 'INSUFFICIENT_SOL_BALANCE':
        console.log('Add SOL to your wallet');
        break;
      case 'COLLECTION_NOT_FOUND':
        console.log('Check collection address');
        break;
      default:
        console.log('Check parameters and try again');
    }
    return;
  }
  
  console.log('Success:', result.data);
} catch (error) {
  console.error('Unexpected error:', error.message);
}
```

## 📊 Testing

### Unit Testing

```bash
# Run Solana NFT tests
npm run test:solana:unit
npm run test:solana:validation
npm run test:solana:error-handling
```

### Integration Testing

```bash
# Run with real API (requires valid API key)
INTEGRATION_TESTS=true npm run test:solana:integration
```

### Performance Testing

```bash
# Test response times and concurrent operations
npm run test:solana:performance
```

## 🔗 Related Resources

- [Tatum Solana NFT API Documentation](https://docs.tatum.io/reference/nft-mint-solana)
- [Solana Address Format](https://docs.solana.com/developing/programming-model/accounts#addresses)
- [NFT Metadata Standards](https://docs.metaplex.com/programs/token-metadata/token-standard)
- [Tatum KMS Documentation](https://docs.tatum.io/docs/wallet-address-operations/kms)

## 💡 Tips and Best Practices

1. **Always validate addresses** before making API calls
2. **Use KMS for production** applications for better security
3. **Implement retry logic** for network errors
4. **Cache verification results** to improve performance
5. **Monitor transaction status** on Solana explorer
6. **Test with small amounts** before production deployment
7. **Implement proper logging** for debugging and monitoring

## 🤝 Contributing

To add new examples or improve existing ones:

1. Follow the existing code structure and patterns
2. Include comprehensive error handling
3. Add detailed comments and documentation
4. Test with both successful and error scenarios
5. Update this README with new examples

## 📝 License

These examples are provided under the same license as the main project (MIT License).