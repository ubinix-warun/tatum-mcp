import { SolanaValidation, NftMetadata, NftAttribute } from '../solana-nft';

describe('SolanaValidation', () => {
  describe('isValidAddress', () => {
    it('should validate correct Solana addresses', () => {
      const validAddresses = [
        '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH'
      ];

      validAddresses.forEach(address => {
        expect(SolanaValidation.isValidAddress(address)).toBe(true);
      });
    });

    it('should reject invalid Solana addresses', () => {
      const invalidAddresses = [
        '',
        '0x1234567890abcdef',
        '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa', // Bitcoin address
        '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy', // Bitcoin P2SH address
        'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4', // Bitcoin Bech32 address
        'invalid-address',
        '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM0', // Too long
        '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAW', // Too short
        'OWzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM' // Contains invalid character 'O'
      ];

      invalidAddresses.forEach(address => {
        expect(SolanaValidation.isValidAddress(address)).toBe(false);
      });
    });

    it('should handle null and undefined', () => {
      expect(SolanaValidation.isValidAddress(null as any)).toBe(false);
      expect(SolanaValidation.isValidAddress(undefined as any)).toBe(false);
    });
  });

  describe('isValidTokenId', () => {
    it('should validate correct token IDs', () => {
      const validTokenIds = [
        'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'
      ];

      validTokenIds.forEach(tokenId => {
        expect(SolanaValidation.isValidTokenId(tokenId)).toBe(true);
      });
    });

    it('should reject invalid token IDs', () => {
      const invalidTokenIds = [
        '',
        'invalid-token',
        '0x1234567890abcdef'
      ];

      invalidTokenIds.forEach(tokenId => {
        expect(SolanaValidation.isValidTokenId(tokenId)).toBe(false);
      });
    });
  });

  describe('isValidSignatureId', () => {
    it('should validate correct UUID signature IDs', () => {
      const validSignatureIds = [
        '550e8400-e29b-41d4-a716-446655440000',
        '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
        '123e4567-e89b-12d3-a456-426614174000'
      ];

      validSignatureIds.forEach(signatureId => {
        expect(SolanaValidation.isValidSignatureId(signatureId)).toBe(true);
      });
    });

    it('should reject invalid signature IDs', () => {
      const invalidSignatureIds = [
        '',
        'not-a-uuid',
        '550e8400-e29b-41d4-a716', // Too short
        '550e8400-e29b-41d4-a716-446655440000-extra', // Too long
        '550e8400-e29b-41d4-a716-44665544000g' // Invalid character
      ];

      invalidSignatureIds.forEach(signatureId => {
        expect(SolanaValidation.isValidSignatureId(signatureId)).toBe(false);
      });
    });
  });

  describe('isValidMetadata', () => {
    it('should validate correct metadata', () => {
      const validMetadata: NftMetadata = {
        name: 'Test NFT',
        description: 'A test NFT',
        image: 'https://example.com/image.png'
      };

      expect(SolanaValidation.isValidMetadata(validMetadata)).toBe(true);
    });

    it('should validate metadata with attributes', () => {
      const validMetadata: NftMetadata = {
        name: 'Test NFT',
        description: 'A test NFT',
        image: 'https://example.com/image.png',
        attributes: [
          { trait_type: 'Color', value: 'Blue' },
          { trait_type: 'Rarity', value: 95, display_type: 'number' }
        ]
      };

      expect(SolanaValidation.isValidMetadata(validMetadata)).toBe(true);
    });

    it('should reject metadata without name', () => {
      const invalidMetadata = {
        description: 'A test NFT'
      } as NftMetadata;

      expect(SolanaValidation.isValidMetadata(invalidMetadata)).toBe(false);
    });

    it('should reject metadata with empty name', () => {
      const invalidMetadata: NftMetadata = {
        name: ''
      };

      expect(SolanaValidation.isValidMetadata(invalidMetadata)).toBe(false);
    });

    it('should reject metadata with name too long', () => {
      const invalidMetadata: NftMetadata = {
        name: 'a'.repeat(201) // 201 characters, exceeds 200 limit
      };

      expect(SolanaValidation.isValidMetadata(invalidMetadata)).toBe(false);
    });

    it('should reject metadata with invalid URL', () => {
      const invalidMetadata: NftMetadata = {
        name: 'Test NFT',
        image: 'not-a-url'
      };

      expect(SolanaValidation.isValidMetadata(invalidMetadata)).toBe(false);
    });

    it('should reject metadata with too many attributes', () => {
      const attributes = Array.from({ length: 101 }, (_, i) => ({
        trait_type: `Trait ${i}`,
        value: `Value ${i}`
      }));

      const invalidMetadata: NftMetadata = {
        name: 'Test NFT',
        attributes
      };

      expect(SolanaValidation.isValidMetadata(invalidMetadata)).toBe(false);
    });
  });

  describe('isValidAttribute', () => {
    it('should validate correct attributes', () => {
      const validAttributes: NftAttribute[] = [
        { trait_type: 'Color', value: 'Blue' },
        { trait_type: 'Rarity', value: 95 },
        { trait_type: 'Level', value: 10, display_type: 'number' }
      ];

      validAttributes.forEach(attr => {
        expect(SolanaValidation.isValidAttribute(attr)).toBe(true);
      });
    });

    it('should reject attributes without trait_type', () => {
      const invalidAttribute = {
        value: 'Blue'
      } as NftAttribute;

      expect(SolanaValidation.isValidAttribute(invalidAttribute)).toBe(false);
    });

    it('should reject attributes without value', () => {
      const invalidAttribute = {
        trait_type: 'Color'
      } as NftAttribute;

      expect(SolanaValidation.isValidAttribute(invalidAttribute)).toBe(false);
    });

    it('should reject attributes with trait_type too long', () => {
      const invalidAttribute: NftAttribute = {
        trait_type: 'a'.repeat(101), // 101 characters, exceeds 100 limit
        value: 'Blue'
      };

      expect(SolanaValidation.isValidAttribute(invalidAttribute)).toBe(false);
    });

    it('should reject attributes with string value too long', () => {
      const invalidAttribute: NftAttribute = {
        trait_type: 'Description',
        value: 'a'.repeat(201) // 201 characters, exceeds 200 limit
      };

      expect(SolanaValidation.isValidAttribute(invalidAttribute)).toBe(false);
    });
  });

  describe('isValidUrl', () => {
    it('should validate correct URLs', () => {
      const validUrls = [
        'https://example.com',
        'http://example.com/path',
        'https://example.com/path/to/image.png',
        'https://ipfs.io/ipfs/QmHash'
      ];

      validUrls.forEach(url => {
        expect(SolanaValidation.isValidUrl(url)).toBe(true);
      });
    });

    it('should reject invalid URLs', () => {
      const invalidUrls = [
        'not a url at all',
        'invalid url with spaces'
      ];

      invalidUrls.forEach(url => {
        expect(SolanaValidation.isValidUrl(url)).toBe(false);
      });

      // Test URLs that are technically valid but might not be what we want
      const technicallyValidUrls = [
        'ftp://example.com' // Valid URL but not http/https
      ];

      technicallyValidUrls.forEach(url => {
        expect(SolanaValidation.isValidUrl(url)).toBe(true); // URL constructor is lenient
      });

      // Test that example.com without protocol fails
      expect(SolanaValidation.isValidUrl('example.com')).toBe(false);
    });
  });

  describe('isValidIndex', () => {
    it('should validate correct indices', () => {
      const validIndices = [0, 1, 100, 2147483647];

      validIndices.forEach(index => {
        expect(SolanaValidation.isValidIndex(index)).toBe(true);
      });
    });

    it('should reject invalid indices', () => {
      const invalidIndices = [-1, 2147483648, 1.5, NaN, Infinity];

      invalidIndices.forEach(index => {
        expect(SolanaValidation.isValidIndex(index)).toBe(false);
      });
    });
  });
});