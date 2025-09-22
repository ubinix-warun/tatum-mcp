# Solana NFT Service Quick Reference

## 🚀 Quick Start

```javascript
import { SolanaNftService } from '@tatumio/blockchain-mcp';
import { TatumApiClient } from '@tatumio/blockchain-mcp';

const apiClient = new TatumApiClient('your-api-key');
const nftService = new SolanaNftService(apiClient);
```

## 🎨 Minting NFTs

### Regular API Minting

```javascript
const result = await nftService.mintNft({
  chain: 'SOL',
  to: 'recipient-address',
  contractAddress: 'collection-address',
  metadata: {
    name: 'My NFT',
    description: 'NFT description',
    image: 'https://example.com/image.png',
    attributes: [
      { trait_type: 'Rarity', value: 'Legendary' }
    ]
  },
  fromPrivateKey: 'your-private-key'
});
```

### KMS Minting

```javascript
const result = await nftService.mintNftKms({
  chain: 'SOL',
  to: 'recipient-address',
  contractAddress: 'collection-address',
  metadata: { name: 'My NFT' },
  signatureId: 'kms-signature-id',
  index: 0
});
```

## 🔄 Transferring NFTs

### Regular API Transfer

```javascript
const result = await nftService.transferNft({
  chain: 'SOL',
  to: 'recipient-address',
  contractAddress: 'collection-address',
  tokenId: 'nft-token-id',
  from: 'sender-address',
  fromPrivateKey: 'sender-private-key'
});
```

### KMS Transfer

```javascript
const result = await nftService.transferNftKms({
  chain: 'SOL',
  to: 'recipient-address',
  contractAddress: 'collection-address',
  tokenId: 'nft-token-id',
  from: 'sender-address',
  signatureId: 'kms-signature-id',
  index: 0
});
```

## 🔍 Verifying NFTs

### Regular API Verification

```javascript
const result = await nftService.verifyNft({
  chain: 'SOL',
  tokenId: 'nft-token-id',
  contractAddress: 'collection-address',
  fromPrivateKey: 'your-private-key'
});
```

### KMS Verification

```javascript
const result = await nftService.verifyNftKms({
  chain: 'SOL',
  tokenId: 'nft-token-id',
  contractAddress: 'collection-address',
  signatureId: 'kms-signature-id',
  index: 0
});
```

## 📋 MCP Tools

| Tool Name | Description |
|-----------|-------------|
| `solana_mint_nft` | Mint NFT with private key |
| `solana_mint_nft_kms` | Mint NFT with KMS |
| `solana_transfer_nft` | Transfer NFT with private key |
| `solana_transfer_nft_kms` | Transfer NFT with KMS |
| `solana_verify_nft` | Verify NFT with private key |
| `solana_verify_nft_kms` | Verify NFT with KMS |

## 🔧 Address Validation

```javascript
import { SolanaValidation } from '@tatumio/blockchain-mcp';

// Validate Solana address
const isValid = SolanaValidation.isValidAddress('7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU');

// Validate token ID
const isValidToken = SolanaValidation.isValidTokenId('4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU');

// Validate metadata
const isValidMetadata = SolanaValidation.isValidMetadata({
  name: 'My NFT',
  description: 'Description'
});
```

## ⚠️ Error Codes

| Code | Description |
|------|-------------|
| `INVALID_NFT_ADDRESS` | Invalid Solana address |
| `INSUFFICIENT_SOL_BALANCE` | Not enough SOL |
| `NOT_NFT_OWNER` | Sender doesn't own NFT |
| `NFT_NOT_FOUND` | NFT doesn't exist |
| `COLLECTION_NOT_FOUND` | Collection doesn't exist |
| `KMS_SIGNATURE_FAILED` | KMS signing failed |
| `RATE_LIMIT_EXCEEDED` | Too many requests |

## 🧪 Testing Commands

```bash
# Unit tests
npm run test:solana:unit

# Integration tests
INTEGRATION_TESTS=true npm run test:solana:integration

# Performance tests
npm run test:solana:performance

# All tests with coverage
npm run test:solana:coverage
```

## 📖 Examples

```bash
# Run minting example
npm run examples:solana:mint

# Run transfer example
npm run examples:solana:transfer

# Run verification example
npm run examples:solana:verify

# Run complete workflow
npm run examples:solana:workflow
```

## 🔐 Security Best Practices

1. **Use KMS for production** - More secure than private keys
2. **Validate all inputs** - Check addresses and metadata
3. **Handle errors gracefully** - Implement retry logic
4. **Never log private keys** - Sanitize sensitive data
5. **Monitor transactions** - Check on Solana explorer

## 📚 Resources

- [Tatum API Docs](https://docs.tatum.io)
- [Solana Documentation](https://docs.solana.com)
- [NFT Metadata Standards](https://docs.metaplex.com)
- [Examples Directory](../examples/)