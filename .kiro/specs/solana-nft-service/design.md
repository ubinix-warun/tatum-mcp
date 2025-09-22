# Design Document

## Overview

The Solana NFT Service extends the existing blockchain MCP server to support comprehensive NFT operations on the Solana network through Tatum's API. The service follows the established architectural patterns from the Bitcoin service, providing both regular API calls and KMS-based operations for enhanced security. The design emphasizes type safety, comprehensive error handling, and consistent API patterns.

## Architecture

### Service Layer Architecture

The Solana NFT service follows the same architectural patterns as the existing Bitcoin service:

```
┌─────────────────────────────────────────────────────────────┐
│                    MCP Server Layer                         │
├─────────────────────────────────────────────────────────────┤
│                  Solana NFT Service                         │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │   NFT Minting   │  │  NFT Transfer   │  │ NFT Verify   │ │
│  │                 │  │                 │  │              │ │
│  │ • Regular API   │  │ • Regular API   │  │ • Regular API│ │
│  │ • KMS API       │  │ • KMS API       │  │ • KMS API    │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                   Shared Components                         │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │ Error Handling  │  │   Validation    │  │   Logging    │ │
│  │ • Retry Logic   │  │ • Input Types   │  │ • Operations │ │
│  │ • Rate Limiting │  │ • Solana Addrs  │  │ • Errors     │ │
│  │ • Standardized  │  │ • NFT Metadata  │  │ • Performance│ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
├─────────────────────────────────────────────────────────────┤
│                   Tatum API Client                          │
│              (Existing Infrastructure)                      │
└─────────────────────────────────────────────────────────────┘
```

### Integration with Existing Infrastructure

The service leverages the existing `TatumApiClient` and follows the established patterns:

- **API Client**: Uses the existing `TatumApiClient` for HTTP communication
- **Response Types**: Follows the `TatumApiResponse` interface pattern
- **Error Handling**: Implements the same retry logic and error transformation patterns
- **Validation**: Uses similar validation patterns with Solana-specific validators
- **Logging**: Integrates with the existing logging infrastructure

## Components and Interfaces

### Core Service Class

```typescript
export class SolanaNftService {
  private readonly maxRetries = 3;
  private readonly baseRetryDelay = 1000;

  constructor(private apiClient: TatumApiClient) {}

  // NFT Minting Operations
  async mintNft(args: MintNftSolanaArgs): Promise<TatumApiResponse>
  async mintNftKms(args: MintNftSolanaKmsArgs): Promise<TatumApiResponse>

  // NFT Transfer Operations  
  async transferNft(args: TransferNftSolanaArgs): Promise<TatumApiResponse>
  async transferNftKms(args: TransferNftSolanaKmsArgs): Promise<TatumApiResponse>

  // NFT Verification Operations
  async verifyNft(args: VerifyNftSolanaArgs): Promise<TatumApiResponse>
  async verifyNftKms(args: VerifyNftSolanaKmsArgs): Promise<TatumApiResponse>
}
```

### MCP Tool Definitions

Following the existing pattern, the service exposes 6 MCP tools:

```typescript
export const SOLANA_NFT_TOOLS = [
  {
    name: 'solana_mint_nft',
    description: 'Mint an NFT on Solana blockchain using Tatum API',
    inputSchema: SolanaNftToolSchemas.mintNft
  },
  {
    name: 'solana_mint_nft_kms',
    description: 'Mint an NFT on Solana blockchain using Tatum KMS',
    inputSchema: SolanaNftToolSchemas.mintNftKms
  },
  {
    name: 'solana_transfer_nft',
    description: 'Transfer an NFT on Solana blockchain using Tatum API',
    inputSchema: SolanaNftToolSchemas.transferNft
  },
  {
    name: 'solana_transfer_nft_kms',
    description: 'Transfer an NFT on Solana blockchain using Tatum KMS',
    inputSchema: SolanaNftToolSchemas.transferNftKms
  },
  {
    name: 'solana_verify_nft',
    description: 'Verify an NFT in a collection on Solana blockchain',
    inputSchema: SolanaNftToolSchemas.verifyNft
  },
  {
    name: 'solana_verify_nft_kms',
    description: 'Verify an NFT in a collection using Tatum KMS',
    inputSchema: SolanaNftToolSchemas.verifyNftKms
  }
];
```

## Data Models

### Request Interfaces

Based on the Tatum API documentation, the service defines these request interfaces:

```typescript
// NFT Minting
export interface MintNftSolanaArgs {
  chain: 'SOL';
  to: string;                    // Recipient Solana address
  contractAddress: string;       // NFT collection address
  metadata: NftMetadata;         // NFT metadata
  fromPrivateKey?: string;       // Private key for signing (regular API)
}

export interface MintNftSolanaKmsArgs {
  chain: 'SOL';
  to: string;
  contractAddress: string;
  metadata: NftMetadata;
  signatureId: string;           // KMS signature ID
  index?: number;                // KMS key index
}

// NFT Transfer
export interface TransferNftSolanaArgs {
  chain: 'SOL';
  to: string;                    // Recipient address
  contractAddress: string;       // NFT collection address
  tokenId: string;               // NFT token ID
  from: string;                  // Sender address
  fromPrivateKey?: string;       // Private key for signing
}

export interface TransferNftSolanaKmsArgs {
  chain: 'SOL';
  to: string;
  contractAddress: string;
  tokenId: string;
  from: string;
  signatureId: string;           // KMS signature ID
  index?: number;
}

// NFT Verification
export interface VerifyNftSolanaArgs {
  chain: 'SOL';
  tokenId: string;               // NFT token ID
  contractAddress: string;       // Collection address
  fromPrivateKey?: string;       // Private key for verification
}

export interface VerifyNftSolanaKmsArgs {
  chain: 'SOL';
  tokenId: string;
  contractAddress: string;
  signatureId: string;           // KMS signature ID
  index?: number;
}

// Supporting Types
export interface NftMetadata {
  name: string;
  description?: string;
  image?: string;
  attributes?: NftAttribute[];
  external_url?: string;
  animation_url?: string;
}

export interface NftAttribute {
  trait_type: string;
  value: string | number;
  display_type?: string;
}
```

### Response Interfaces

```typescript
// NFT Operation Responses
export interface SolanaNftMintResponse {
  txId: string;                  // Transaction hash
  tokenId: string;               // Minted NFT token ID
  contractAddress: string;       // Collection address
  completed: boolean;            // Transaction status
}

export interface SolanaNftTransferResponse {
  txId: string;                  // Transaction hash
  completed: boolean;            // Transaction status
}

export interface SolanaNftVerifyResponse {
  valid: boolean;                // Verification result
  tokenId: string;               // NFT token ID
  contractAddress: string;       // Collection address
  owner?: string;                // Current owner address
  metadata?: NftMetadata;        // NFT metadata
}
```

### Validation System

Following the Bitcoin service pattern, comprehensive validation for Solana-specific data:

```typescript
export const SolanaValidation = {
  isValidAddress: (address: string): boolean => {
    // Solana addresses are base58 encoded, 32-44 characters
    return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
  },

  isValidTokenId: (tokenId: string): boolean => {
    // Solana NFT token IDs are typically base58 addresses
    return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(tokenId);
  },

  isValidMetadata: (metadata: NftMetadata): boolean => {
    return (
      typeof metadata.name === 'string' &&
      metadata.name.length > 0 &&
      metadata.name.length <= 200
    );
  },

  isValidSignatureId: (signatureId: string): boolean => {
    // UUID format for KMS signature IDs
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(signatureId);
  }
};
```

## Error Handling

### Error Code System

Extends the existing error code pattern with Solana NFT-specific errors:

```typescript
export enum SolanaNftErrorCode {
  // General NFT Errors
  INVALID_NFT_ADDRESS = 'INVALID_NFT_ADDRESS',
  INVALID_TOKEN_ID = 'INVALID_TOKEN_ID',
  INVALID_METADATA = 'INVALID_METADATA',
  
  // Minting Errors
  MINT_FAILED = 'MINT_FAILED',
  COLLECTION_NOT_FOUND = 'COLLECTION_NOT_FOUND',
  INSUFFICIENT_SOL_BALANCE = 'INSUFFICIENT_SOL_BALANCE',
  
  // Transfer Errors
  TRANSFER_FAILED = 'TRANSFER_FAILED',
  NOT_NFT_OWNER = 'NOT_NFT_OWNER',
  NFT_NOT_FOUND = 'NFT_NOT_FOUND',
  
  // Verification Errors
  VERIFICATION_FAILED = 'VERIFICATION_FAILED',
  INVALID_COLLECTION = 'INVALID_COLLECTION',
  
  // KMS Errors
  KMS_SIGNATURE_FAILED = 'KMS_SIGNATURE_FAILED',
  INVALID_SIGNATURE_ID = 'INVALID_SIGNATURE_ID',
  KMS_KEY_NOT_FOUND = 'KMS_KEY_NOT_FOUND',
  
  // Network Errors (inherited)
  NETWORK_ERROR = 'NETWORK_ERROR',
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  TIMEOUT = 'TIMEOUT',
  VALIDATION_ERROR = 'VALIDATION_ERROR'
}
```

### Retry Logic

Implements the same retry mechanism as the Bitcoin service:

- **Exponential Backoff**: Base delay of 1 second, exponential increase with jitter
- **Max Retries**: 3 attempts for retryable errors
- **Retryable Conditions**: Network errors (5xx), rate limiting (429), timeouts
- **Non-Retryable**: Validation errors (4xx), authentication failures

## Testing Strategy

### Test Structure

Following the established testing patterns from the Bitcoin service:

```
src/services/__tests__/
├── solana-nft.unit.test.ts           # Unit tests for core functionality
├── solana-nft.validation.test.ts     # Input validation tests
├── solana-nft.error-handling.test.ts # Error handling and retry logic
├── solana-nft.integration.test.ts    # Integration tests with Tatum API
├── solana-nft.mock-data.test.ts      # Mock data and response handling
├── solana-nft.performance.test.ts    # Performance and load testing
└── solana-nft.e2e.test.ts           # End-to-end workflow tests
```

### Test Categories

1. **Unit Tests**: Test individual methods with mocked dependencies
2. **Validation Tests**: Comprehensive input validation testing
3. **Error Handling Tests**: Retry logic, error transformation, edge cases
4. **Integration Tests**: Real API calls with test data (optional, env-gated)
5. **Mock Data Tests**: Response parsing and data transformation
6. **Performance Tests**: Response times, concurrent operations
7. **E2E Tests**: Complete workflows from minting to verification

### Test Data Strategy

- **Mock Responses**: Realistic Tatum API responses for all operations
- **Test Addresses**: Valid Solana addresses for testing
- **Error Scenarios**: Comprehensive error response mocking
- **Performance Benchmarks**: Response time thresholds and limits

## API Endpoint Mapping

### Tatum API Integration

Based on the provided documentation, the service maps to these Tatum endpoints:

```typescript
// NFT Minting
POST /v3/nft/mint/erc721          // Regular minting
POST /v3/nft/mint/erc721/kms      // KMS minting

// NFT Transfer  
POST /v3/nft/transaction/erc721   // Regular transfer
POST /v3/nft/transaction/erc721/kms // KMS transfer

// NFT Verification
POST /v3/nft/verify/collection    // Regular verification
POST /v3/nft/verify/collection/kms // KMS verification
```

### Request/Response Transformation

The service handles transformation between MCP tool inputs and Tatum API formats:

- **Chain Parameter**: Always set to 'SOL' for Solana operations
- **Address Validation**: Solana-specific address format validation
- **Metadata Handling**: JSON metadata structure validation and transformation
- **KMS Integration**: Signature ID and key index parameter handling

## Security Considerations

### Private Key Handling

- **No Storage**: Private keys are never stored, only used for immediate signing
- **Memory Cleanup**: Sensitive data cleared from memory after use
- **Logging Sanitization**: Private keys excluded from all log outputs
- **KMS Preference**: KMS operations recommended for production use

### Input Sanitization

- **Address Validation**: Strict Solana address format validation
- **Metadata Validation**: JSON structure and content validation
- **Parameter Limits**: Size limits on metadata and attribute arrays
- **Injection Prevention**: Input sanitization to prevent injection attacks

### Rate Limiting

- **Tatum Limits**: Respects Tatum API rate limits with exponential backoff
- **Circuit Breaker**: Prevents cascading failures during outages
- **Request Queuing**: Manages concurrent requests to stay within limits

## Performance Optimization

### Caching Strategy

- **Response Caching**: Cache verification results for recently verified NFTs
- **Metadata Caching**: Cache NFT metadata to reduce API calls
- **Address Validation**: Cache validation results for known addresses

### Concurrent Operations

- **Batch Processing**: Support for batch operations where possible
- **Connection Pooling**: Efficient HTTP connection management
- **Async Operations**: Non-blocking async/await patterns throughout

### Monitoring and Metrics

- **Operation Timing**: Track response times for all operations
- **Success Rates**: Monitor success/failure rates by operation type
- **Error Tracking**: Detailed error categorization and tracking
- **Resource Usage**: Memory and CPU usage monitoring