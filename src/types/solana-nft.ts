// Solana NFT Service Type Definitions
// Based on Tatum Solana NFT API and design specifications

// ============================================================================
// Request Interfaces
// ============================================================================

// NFT Minting Operations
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

// NFT Transfer Operations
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

// NFT Verification Operations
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

// ============================================================================
// Response Interfaces
// ============================================================================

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

// ============================================================================
// Error Types
// ============================================================================

export interface SolanaNftError {
  code: string;
  message: string;
  details?: any;
}

export interface SolanaNftValidationError extends SolanaNftError {
  field: string;
  value: any;
  constraint: string;
}

// Solana NFT error codes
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

// ============================================================================
// Validation Schemas
// ============================================================================

// Solana address validation regex patterns
export const SOLANA_ADDRESS_PATTERNS = {
  // Solana addresses are base58 encoded, typically 43-44 characters
  // More restrictive pattern to avoid Bitcoin addresses
  BASE58: /^[1-9A-HJ-NP-Za-km-z]{43,44}$/
};

// Validation functions
export const SolanaValidation = {
  isValidAddress: (address: string): boolean => {
    if (!address || typeof address !== 'string') {
      return false;
    }
    // Additional check to exclude common Bitcoin address patterns
    if (address.startsWith('1') || address.startsWith('3') || address.startsWith('bc1') || address.startsWith('tb1')) {
      return false;
    }
    return SOLANA_ADDRESS_PATTERNS.BASE58.test(address);
  },

  isValidTokenId: (tokenId: string): boolean => {
    if (!tokenId || typeof tokenId !== 'string') {
      return false;
    }
    // Solana NFT token IDs are typically base58 addresses, same validation as addresses
    if (tokenId.startsWith('1') || tokenId.startsWith('3') || tokenId.startsWith('bc1') || tokenId.startsWith('tb1')) {
      return false;
    }
    return SOLANA_ADDRESS_PATTERNS.BASE58.test(tokenId);
  },

  isValidMetadata: (metadata: NftMetadata): boolean => {
    if (!metadata || typeof metadata !== 'object') {
      return false;
    }

    // Name is required and must be a non-empty string
    if (!metadata.name || typeof metadata.name !== 'string' || metadata.name.length === 0) {
      return false;
    }

    // Name length limit
    if (metadata.name.length > 200) {
      return false;
    }

    // Optional fields validation
    if (metadata.description !== undefined && (typeof metadata.description !== 'string' || metadata.description.length > 1000)) {
      return false;
    }

    if (metadata.image !== undefined && (typeof metadata.image !== 'string' || !SolanaValidation.isValidUrl(metadata.image))) {
      return false;
    }

    if (metadata.external_url !== undefined && (typeof metadata.external_url !== 'string' || !SolanaValidation.isValidUrl(metadata.external_url))) {
      return false;
    }

    if (metadata.animation_url !== undefined && (typeof metadata.animation_url !== 'string' || !SolanaValidation.isValidUrl(metadata.animation_url))) {
      return false;
    }

    // Attributes validation
    if (metadata.attributes !== undefined) {
      if (!Array.isArray(metadata.attributes)) {
        return false;
      }

      if (metadata.attributes.length > 100) {
        return false;
      }

      for (const attr of metadata.attributes) {
        if (!SolanaValidation.isValidAttribute(attr)) {
          return false;
        }
      }
    }

    return true;
  },

  isValidAttribute: (attribute: NftAttribute): boolean => {
    if (!attribute || typeof attribute !== 'object') {
      return false;
    }

    // trait_type is required
    if (!attribute.trait_type || typeof attribute.trait_type !== 'string' || attribute.trait_type.length === 0) {
      return false;
    }

    if (attribute.trait_type.length > 100) {
      return false;
    }

    // value is required and can be string or number
    if (attribute.value === undefined || attribute.value === null) {
      return false;
    }

    if (typeof attribute.value !== 'string' && typeof attribute.value !== 'number') {
      return false;
    }

    if (typeof attribute.value === 'string' && attribute.value.length > 200) {
      return false;
    }

    // display_type is optional
    if (attribute.display_type !== undefined && (typeof attribute.display_type !== 'string' || attribute.display_type.length > 50)) {
      return false;
    }

    return true;
  },

  isValidSignatureId: (signatureId: string): boolean => {
    if (!signatureId || typeof signatureId !== 'string') {
      return false;
    }
    // UUID format for KMS signature IDs
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(signatureId);
  },

  isValidUrl: (url: string): boolean => {
    try {
      const parsedUrl = new URL(url);
      // Only allow http and https protocols for NFT metadata URLs
      return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
    } catch {
      return false;
    }
  },

  isValidIndex: (index: number): boolean => {
    return Number.isInteger(index) && index >= 0 && index < 2147483648; // 2^31
  }
};

// ============================================================================
// Tool Input Schemas for MCP Integration
// ============================================================================

export const SolanaNftToolSchemas = {
  mintNft: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        enum: ['SOL'],
        description: 'Blockchain identifier (always SOL for Solana)'
      },
      to: {
        type: 'string',
        description: 'Recipient Solana address (base58 encoded, 43-44 characters)',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      contractAddress: {
        type: 'string',
        description: 'NFT collection contract address on Solana',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      metadata: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'NFT name (required, max 200 characters)',
            maxLength: 200,
            minLength: 1
          },
          description: {
            type: 'string',
            description: 'NFT description (optional, max 1000 characters)',
            maxLength: 1000
          },
          image: {
            type: 'string',
            description: 'URL to NFT image (optional)',
            format: 'uri'
          },
          external_url: {
            type: 'string',
            description: 'External URL for NFT (optional)',
            format: 'uri'
          },
          animation_url: {
            type: 'string',
            description: 'URL to NFT animation/video (optional)',
            format: 'uri'
          },
          attributes: {
            type: 'array',
            description: 'Array of NFT attributes (optional, max 100 items)',
            maxItems: 100,
            items: {
              type: 'object',
              properties: {
                trait_type: {
                  type: 'string',
                  description: 'Attribute name (max 100 characters)',
                  maxLength: 100,
                  minLength: 1
                },
                value: {
                  oneOf: [
                    { type: 'string', maxLength: 200 },
                    { type: 'number' }
                  ],
                  description: 'Attribute value (string or number)'
                },
                display_type: {
                  type: 'string',
                  description: 'Display type hint (optional, max 50 characters)',
                  maxLength: 50
                }
              },
              required: ['trait_type', 'value']
            }
          }
        },
        required: ['name']
      },
      fromPrivateKey: {
        type: 'string',
        description: 'Private key for transaction signing (optional for regular minting)'
      }
    },
    required: ['chain', 'to', 'contractAddress', 'metadata'],
    description: 'Mint an NFT on Solana blockchain using Tatum API',
    examples: [
      {
        description: 'Mint a simple NFT',
        input: {
          chain: 'SOL',
          to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
          metadata: {
            name: 'My First NFT',
            description: 'This is my first NFT on Solana',
            image: 'https://example.com/nft-image.png'
          }
        }
      },
      {
        description: 'Mint NFT with attributes',
        input: {
          chain: 'SOL',
          to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
          metadata: {
            name: 'Rare Dragon NFT',
            description: 'A legendary dragon with fire breath',
            image: 'https://example.com/dragon.png',
            attributes: [
              { trait_type: 'Element', value: 'Fire' },
              { trait_type: 'Rarity', value: 'Legendary' },
              { trait_type: 'Power', value: 95, display_type: 'number' }
            ]
          }
        }
      }
    ]
  },

  mintNftKms: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        enum: ['SOL'],
        description: 'Blockchain identifier (always SOL for Solana)'
      },
      to: {
        type: 'string',
        description: 'Recipient Solana address (base58 encoded, 43-44 characters)',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      contractAddress: {
        type: 'string',
        description: 'NFT collection contract address on Solana',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      metadata: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'NFT name (required, max 200 characters)',
            maxLength: 200,
            minLength: 1
          },
          description: {
            type: 'string',
            description: 'NFT description (optional, max 1000 characters)',
            maxLength: 1000
          },
          image: {
            type: 'string',
            description: 'URL to NFT image (optional)',
            format: 'uri'
          },
          external_url: {
            type: 'string',
            description: 'External URL for NFT (optional)',
            format: 'uri'
          },
          animation_url: {
            type: 'string',
            description: 'URL to NFT animation/video (optional)',
            format: 'uri'
          },
          attributes: {
            type: 'array',
            description: 'Array of NFT attributes (optional, max 100 items)',
            maxItems: 100,
            items: {
              type: 'object',
              properties: {
                trait_type: {
                  type: 'string',
                  description: 'Attribute name (max 100 characters)',
                  maxLength: 100,
                  minLength: 1
                },
                value: {
                  oneOf: [
                    { type: 'string', maxLength: 200 },
                    { type: 'number' }
                  ],
                  description: 'Attribute value (string or number)'
                },
                display_type: {
                  type: 'string',
                  description: 'Display type hint (optional, max 50 characters)',
                  maxLength: 50
                }
              },
              required: ['trait_type', 'value']
            }
          }
        },
        required: ['name']
      },
      signatureId: {
        type: 'string',
        description: 'KMS signature ID (UUID format)',
        pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      },
      index: {
        type: 'number',
        description: 'KMS key derivation index (optional, 0-2147483647)',
        minimum: 0,
        maximum: 2147483647
      }
    },
    required: ['chain', 'to', 'contractAddress', 'metadata', 'signatureId'],
    description: 'Mint an NFT on Solana blockchain using Tatum KMS for secure signing',
    examples: [
      {
        description: 'Mint NFT using KMS',
        input: {
          chain: 'SOL',
          to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
          metadata: {
            name: 'KMS Secured NFT',
            description: 'NFT minted with KMS security'
          },
          signatureId: '550e8400-e29b-41d4-a716-446655440000',
          index: 0
        }
      }
    ]
  },

  transferNft: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        enum: ['SOL'],
        description: 'Blockchain identifier (always SOL for Solana)'
      },
      to: {
        type: 'string',
        description: 'Recipient Solana address (base58 encoded, 43-44 characters)',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      contractAddress: {
        type: 'string',
        description: 'NFT collection contract address on Solana',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      tokenId: {
        type: 'string',
        description: 'NFT token ID to transfer (base58 encoded)',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      from: {
        type: 'string',
        description: 'Sender Solana address (base58 encoded, 43-44 characters)',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      fromPrivateKey: {
        type: 'string',
        description: 'Private key for transaction signing (optional for regular transfer)'
      }
    },
    required: ['chain', 'to', 'contractAddress', 'tokenId', 'from'],
    description: 'Transfer an NFT on Solana blockchain using Tatum API',
    examples: [
      {
        description: 'Transfer NFT to another address',
        input: {
          chain: 'SOL',
          to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
          tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH'
        }
      }
    ]
  },

  transferNftKms: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        enum: ['SOL'],
        description: 'Blockchain identifier (always SOL for Solana)'
      },
      to: {
        type: 'string',
        description: 'Recipient Solana address (base58 encoded, 43-44 characters)',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      contractAddress: {
        type: 'string',
        description: 'NFT collection contract address on Solana',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      tokenId: {
        type: 'string',
        description: 'NFT token ID to transfer (base58 encoded)',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      from: {
        type: 'string',
        description: 'Sender Solana address (base58 encoded, 43-44 characters)',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      signatureId: {
        type: 'string',
        description: 'KMS signature ID (UUID format)',
        pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      },
      index: {
        type: 'number',
        description: 'KMS key derivation index (optional, 0-2147483647)',
        minimum: 0,
        maximum: 2147483647
      }
    },
    required: ['chain', 'to', 'contractAddress', 'tokenId', 'from', 'signatureId'],
    description: 'Transfer an NFT on Solana blockchain using Tatum KMS for secure signing',
    examples: [
      {
        description: 'Transfer NFT using KMS',
        input: {
          chain: 'SOL',
          to: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
          tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          from: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
          signatureId: '550e8400-e29b-41d4-a716-446655440000'
        }
      }
    ]
  },

  verifyNft: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        enum: ['SOL'],
        description: 'Blockchain identifier (always SOL for Solana)'
      },
      tokenId: {
        type: 'string',
        description: 'NFT token ID to verify (base58 encoded)',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      contractAddress: {
        type: 'string',
        description: 'NFT collection contract address on Solana',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      fromPrivateKey: {
        type: 'string',
        description: 'Private key for verification signing (optional)'
      }
    },
    required: ['chain', 'tokenId', 'contractAddress'],
    description: 'Verify an NFT in a collection on Solana blockchain',
    examples: [
      {
        description: 'Verify NFT in collection',
        input: {
          chain: 'SOL',
          tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV'
        }
      }
    ]
  },

  verifyNftKms: {
    type: 'object',
    properties: {
      chain: {
        type: 'string',
        enum: ['SOL'],
        description: 'Blockchain identifier (always SOL for Solana)'
      },
      tokenId: {
        type: 'string',
        description: 'NFT token ID to verify (base58 encoded)',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      contractAddress: {
        type: 'string',
        description: 'NFT collection contract address on Solana',
        pattern: '^[1-9A-HJ-NP-Za-km-z]{43,44}$'
      },
      signatureId: {
        type: 'string',
        description: 'KMS signature ID (UUID format)',
        pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      },
      index: {
        type: 'number',
        description: 'KMS key derivation index (optional, 0-2147483647)',
        minimum: 0,
        maximum: 2147483647
      }
    },
    required: ['chain', 'tokenId', 'contractAddress', 'signatureId'],
    description: 'Verify an NFT in a collection using Tatum KMS for secure signing',
    examples: [
      {
        description: 'Verify NFT using KMS',
        input: {
          chain: 'SOL',
          tokenId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
          contractAddress: 'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
          signatureId: '550e8400-e29b-41d4-a716-446655440000'
        }
      }
    ]
  }
};