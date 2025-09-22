import { SolanaNftService } from '../solana-nft.js';
import { TatumApiClient } from '../../api-client.js';
import {
    MintNftSolanaArgs,
    MintNftSolanaKmsArgs,
    TransferNftSolanaArgs,
    TransferNftSolanaKmsArgs,
    VerifyNftSolanaArgs,
    VerifyNftSolanaKmsArgs,
    NftMetadata,
    NftAttribute,
    SolanaNftErrorCode,
    SolanaValidation
} from '../../types/solana-nft.js';

describe('SolanaNftService - Validation Tests', () => {
    let service: SolanaNftService;
    let mockApiClient: jest.Mocked<TatumApiClient>;

    beforeEach(() => {
        mockApiClient = {
            executeRequest: jest.fn()
        } as any;
        service = new SolanaNftService(mockApiClient);
    });

    // Test data constants
    const validAddresses = [
        '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
        'DRiP2Pn2K6fuMLKQmt5rZWxa4eaEnKPyQzTpLEWD8tJV',
        'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
        'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH'
    ];

    const invalidAddresses = [
        '',
        '0x1234567890abcdef',
        '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
        '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy',
        'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4',
        'invalid-address',
        '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM0',
        '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAW',
        'OWzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM'
    ];

    const validSignatureIds = [
        '550e8400-e29b-41d4-a716-446655440000',
        '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
        '123e4567-e89b-12d3-a456-426614174000'
    ];

    const invalidSignatureIds = [
        '',
        'not-a-uuid',
        '550e8400-e29b-41d4-a716',
        '550e8400-e29b-41d4-a716-446655440000-extra',
        '550e8400-e29b-41d4-a716-44665544000g'
    ];

    const mockSuccessResponse = {
        data: { txId: 'test-tx-id', tokenId: 'test-token-id' },
        status: 200,
        statusText: 'OK'
    };

    // ============================================================================
    // Solana Address Validation Tests
    // ============================================================================

    describe('Solana Address Validation', () => {
        test('should accept valid Solana addresses in mint operations', async () => {
            for (const address of validAddresses) {
                const args: MintNftSolanaArgs = {
                    chain: 'SOL',
                    to: address,
                    contractAddress: validAddresses[0],
                    metadata: { name: 'Test NFT' }
                };

                mockApiClient.executeRequest.mockResolvedValueOnce(mockSuccessResponse);

                const result = await service.mintNft(args);
                expect(result.error).toBeUndefined();
            }
        });

        test('should reject invalid Solana addresses', async () => {
            for (const address of invalidAddresses) {
                const args: MintNftSolanaArgs = {
                    chain: 'SOL',
                    to: address,
                    contractAddress: validAddresses[0],
                    metadata: { name: 'Test NFT' }
                };

                const result = await service.mintNft(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            }
        });

        test('should reject null/undefined addresses', async () => {
            const testCases = [null, undefined];

            for (const address of testCases) {
                const args: MintNftSolanaArgs = {
                    chain: 'SOL',
                    to: address as any,
                    contractAddress: validAddresses[0],
                    metadata: { name: 'Test NFT' }
                };

                const result = await service.mintNft(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
                expect(result.error).toContain('required');
            }
        });

        test('should provide specific error messages for address validation', async () => {
            const args: MintNftSolanaArgs = {
                chain: 'SOL',
                to: 'invalid-address',
                contractAddress: validAddresses[0],
                metadata: { name: 'Test NFT' }
            };

            const result = await service.mintNft(args);
            expect(result.error).toBeDefined();
            expect(result.error).toContain('Invalid Solana address format');
            expect(result.error).toContain('base58 encoded, 43-44 characters');
        });

        test('should reject Bitcoin addresses as Solana addresses', async () => {
            const bitcoinAddresses = [
                '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
                '3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy',
                'bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4'
            ];

            for (const address of bitcoinAddresses) {
                const args: MintNftSolanaArgs = {
                    chain: 'SOL',
                    to: address,
                    contractAddress: validAddresses[0],
                    metadata: { name: 'Test NFT' }
                };

                const result = await service.mintNft(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            }
        });

        test('should reject addresses with wrong length', async () => {
            const wrongLengthAddresses = [
                '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM0', // too long
                '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAW', // too short
                'A'.repeat(42), // too short
                'A'.repeat(45) // too long
            ];

            for (const address of wrongLengthAddresses) {
                const args: MintNftSolanaArgs = {
                    chain: 'SOL',
                    to: address,
                    contractAddress: validAddresses[0],
                    metadata: { name: 'Test NFT' }
                };

                const result = await service.mintNft(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            }
        });

        test('should validate contract addresses with same rules', async () => {
            const args: MintNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                contractAddress: 'invalid-contract-address',
                metadata: { name: 'Test NFT' }
            };

            const result = await service.mintNft(args);
            expect(result.error).toBeDefined();
            expect(result.status).toBe(400);
            expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            expect(result.error).toContain('contractAddress');
        });
    });

    // ============================================================================
    // Token ID Validation Tests
    // ============================================================================

    describe('Token ID Validation', () => {
        test('should accept valid token IDs in transfer operations', async () => {
            for (const tokenId of validAddresses) {
                const args: TransferNftSolanaArgs = {
                    chain: 'SOL',
                    to: validAddresses[0],
                    from: validAddresses[1],
                    contractAddress: validAddresses[2],
                    tokenId: tokenId
                };

                mockApiClient.executeRequest.mockResolvedValueOnce({
                    data: { txId: 'test-tx-id' },
                    status: 200,
                    statusText: 'OK'
                });

                const result = await service.transferNft(args);
                expect(result.error).toBeUndefined();
            }
        });

        test('should reject invalid token IDs', async () => {
            for (const tokenId of invalidAddresses) {
                const args: TransferNftSolanaArgs = {
                    chain: 'SOL',
                    to: validAddresses[0],
                    from: validAddresses[1],
                    contractAddress: validAddresses[2],
                    tokenId: tokenId
                };

                const result = await service.transferNft(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            }
        });

        test('should provide specific error messages for token ID validation', async () => {
            const args: TransferNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                from: validAddresses[1],
                contractAddress: validAddresses[2],
                tokenId: 'invalid-token-id'
            };

            const result = await service.transferNft(args);
            expect(result.error).toBeDefined();
            expect(result.error).toContain('Invalid token ID format');
            expect(result.error).toContain('base58 encoded, 43-44 characters');
        });

        test('should reject empty token IDs', async () => {
            const args: TransferNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                from: validAddresses[1],
                contractAddress: validAddresses[2],
                tokenId: ''
            };

            const result = await service.transferNft(args);
            expect(result.error).toBeDefined();
            expect(result.status).toBe(400);
            expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            expect(result.error).toContain('cannot be empty');
        });

        test('should reject non-string token IDs', async () => {
            const args: TransferNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                from: validAddresses[1],
                contractAddress: validAddresses[2],
                tokenId: 123 as any
            };

            const result = await service.transferNft(args);
            expect(result.error).toBeDefined();
            expect(result.status).toBe(400);
            expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            expect(result.error).toContain('must be a string');
        });
    });

    // ============================================================================
    // NFT Metadata Validation Tests
    // ============================================================================

    describe('NFT Metadata Validation', () => {
        test('should accept valid minimal metadata', async () => {
            const validMetadata: NftMetadata = {
                name: 'Test NFT'
            };

            const args: MintNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                contractAddress: validAddresses[1],
                metadata: validMetadata
            };

            mockApiClient.executeRequest.mockResolvedValueOnce(mockSuccessResponse);

            const result = await service.mintNft(args);
            expect(result.error).toBeUndefined();
        });

        test('should accept valid complete metadata', async () => {
            const validMetadata: NftMetadata = {
                name: 'Complete Test NFT',
                description: 'A comprehensive test NFT with all fields',
                image: 'https://example.com/image.png',
                external_url: 'https://example.com/nft',
                animation_url: 'https://example.com/animation.mp4',
                attributes: [
                    { trait_type: 'Color', value: 'Blue' },
                    { trait_type: 'Rarity', value: 'Common' },
                    { trait_type: 'Level', value: 5, display_type: 'number' }
                ]
            };

            const args: MintNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                contractAddress: validAddresses[1],
                metadata: validMetadata
            };

            mockApiClient.executeRequest.mockResolvedValueOnce(mockSuccessResponse);

            const result = await service.mintNft(args);
            expect(result.error).toBeUndefined();
        });

        test('should reject metadata without name', async () => {
            const invalidMetadata = {
                description: 'Missing name field'
            } as NftMetadata;

            const args: MintNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                contractAddress: validAddresses[1],
                metadata: invalidMetadata
            };

            const result = await service.mintNft(args);
            expect(result.error).toBeDefined();
            expect(result.status).toBe(400);
            expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            expect(result.error).toContain('name is required');
        });

        test('should reject metadata with empty name', async () => {
            const invalidMetadata: NftMetadata = {
                name: ''
            };

            const args: MintNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                contractAddress: validAddresses[1],
                metadata: invalidMetadata
            };

            const result = await service.mintNft(args);
            expect(result.error).toBeDefined();
            expect(result.status).toBe(400);
            expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            expect(result.error).toContain('cannot be empty');
        });

        test('should reject metadata with name too long', async () => {
            const invalidMetadata: NftMetadata = {
                name: 'a'.repeat(201)
            };

            const args: MintNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                contractAddress: validAddresses[1],
                metadata: invalidMetadata
            };

            const result = await service.mintNft(args);
            expect(result.error).toBeDefined();
            expect(result.status).toBe(400);
            expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            expect(result.error).toContain('too long');
            expect(result.error).toContain('maximum 200 characters');
        });

        test('should reject metadata with description too long', async () => {
            const invalidMetadata: NftMetadata = {
                name: 'Test NFT',
                description: 'a'.repeat(1001)
            };

            const args: MintNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                contractAddress: validAddresses[1],
                metadata: invalidMetadata
            };

            const result = await service.mintNft(args);
            expect(result.error).toBeDefined();
            expect(result.status).toBe(400);
            expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            expect(result.error).toContain('description');
            expect(result.error).toContain('too long');
        });

        test('should reject metadata with invalid URLs', async () => {
            const invalidUrls = ['not-a-url', 'ftp://invalid', 'javascript:alert(1)', ''];

            for (const url of invalidUrls) {
                const invalidMetadata: NftMetadata = {
                    name: 'Test NFT',
                    image: url
                };

                const args: MintNftSolanaArgs = {
                    chain: 'SOL',
                    to: validAddresses[0],
                    contractAddress: validAddresses[1],
                    metadata: invalidMetadata
                };

                const result = await service.mintNft(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
                expect(result.error).toContain('must be a valid URL');
            }
        });

        test('should reject metadata with too many attributes', async () => {
            const tooManyAttributes: NftAttribute[] = [];
            for (let i = 0; i < 101; i++) {
                tooManyAttributes.push({ trait_type: `Trait${i}`, value: `Value${i}` });
            }

            const invalidMetadata: NftMetadata = {
                name: 'Test NFT',
                attributes: tooManyAttributes
            };

            const args: MintNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                contractAddress: validAddresses[1],
                metadata: invalidMetadata
            };

            const result = await service.mintNft(args);
            expect(result.error).toBeDefined();
            expect(result.status).toBe(400);
            expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            expect(result.error).toContain('has too many items');
        });

        test('should reject metadata with invalid attributes', async () => {
            const invalidAttributes = [
                { trait_type: '', value: 'test' }, // empty trait_type
                { trait_type: 'test', value: '' }, // empty value
                { trait_type: 'a'.repeat(101), value: 'test' }, // trait_type too long
                { trait_type: 'test', value: 'a'.repeat(201) }, // value too long
                { trait_type: 'test', value: null } as unknown as NftAttribute, // null value
                { value: 'test' } as NftAttribute, // missing trait_type
            ];

            for (let i = 0; i < invalidAttributes.length; i++) {
                const attribute = invalidAttributes[i];
                // Reset mock for each iteration
                mockApiClient.executeRequest.mockReset();

                const invalidMetadata: NftMetadata = {
                    name: 'Test NFT',
                    attributes: [attribute]
                };

                const args: MintNftSolanaArgs = {
                    chain: 'SOL',
                    to: validAddresses[0],
                    contractAddress: validAddresses[1],
                    metadata: invalidMetadata
                };

                const result = await service.mintNft(args);

                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);

                // Ensure API was not called due to validation failure
                expect(mockApiClient.executeRequest).not.toHaveBeenCalled();
            }
        });

        test('should reject non-object metadata', async () => {
            const invalidMetadataTypes = [null, undefined, 'string', 123, [], true];

            for (const metadata of invalidMetadataTypes) {
                const args: MintNftSolanaArgs = {
                    chain: 'SOL',
                    to: validAddresses[0],
                    contractAddress: validAddresses[1],
                    metadata: metadata as any
                };

                const result = await service.mintNft(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            }
        });
    });

    // ============================================================================
    // KMS Signature ID Validation Tests
    // ============================================================================

    describe('KMS Signature ID Validation', () => {
        test('should accept valid signature IDs in KMS operations', async () => {
            for (const signatureId of validSignatureIds) {
                const args: MintNftSolanaKmsArgs = {
                    chain: 'SOL',
                    to: validAddresses[0],
                    contractAddress: validAddresses[1],
                    metadata: { name: 'Test NFT' },
                    signatureId: signatureId
                };

                mockApiClient.executeRequest.mockResolvedValueOnce(mockSuccessResponse);

                const result = await service.mintNftKms(args);
                expect(result.error).toBeUndefined();
            }
        });

        test('should reject invalid signature IDs', async () => {
            for (const signatureId of invalidSignatureIds) {
                const args: MintNftSolanaKmsArgs = {
                    chain: 'SOL',
                    to: validAddresses[0],
                    contractAddress: validAddresses[1],
                    metadata: { name: 'Test NFT' },
                    signatureId: signatureId
                };

                const result = await service.mintNftKms(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            }
        });

        test('should provide specific error messages for signature ID validation', async () => {
            const args: MintNftSolanaKmsArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                contractAddress: validAddresses[1],
                metadata: { name: 'Test NFT' },
                signatureId: 'invalid-signature-id'
            };

            const result = await service.mintNftKms(args);
            expect(result.error).toBeDefined();
            expect(result.error).toContain('Invalid signatureId format');
            expect(result.error).toContain('UUID format');
        });

        test('should reject null/undefined signature IDs', async () => {
            const testCases = [null, undefined];

            for (const signatureId of testCases) {
                const args: MintNftSolanaKmsArgs = {
                    chain: 'SOL',
                    to: validAddresses[0],
                    contractAddress: validAddresses[1],
                    metadata: { name: 'Test NFT' },
                    signatureId: signatureId as any
                };

                const result = await service.mintNftKms(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
                expect(result.error).toContain('required');
            }
        });

        test('should validate signature IDs in all KMS operations', async () => {
            const invalidSignatureId = 'invalid-uuid';

            // Test transfer KMS
            const transferArgs: TransferNftSolanaKmsArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                from: validAddresses[1],
                contractAddress: validAddresses[2],
                tokenId: validAddresses[3],
                signatureId: invalidSignatureId
            };

            const transferResult = await service.transferNftKms(transferArgs);
            expect(transferResult.error).toBeDefined();
            expect(transferResult.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);

            // Test verify KMS
            const verifyArgs: VerifyNftSolanaKmsArgs = {
                chain: 'SOL',
                tokenId: validAddresses[0],
                contractAddress: validAddresses[1],
                signatureId: invalidSignatureId
            };

            const verifyResult = await service.verifyNftKms(verifyArgs);
            expect(verifyResult.error).toBeDefined();
            expect(verifyResult.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
        });
    });

    // ============================================================================
    // KMS Index Validation Tests
    // ============================================================================

    describe('KMS Index Validation', () => {
        test('should accept valid index values', async () => {
            const validIndices = [0, 1, 100, 1000, 2147483647];

            for (const index of validIndices) {
                const args: MintNftSolanaKmsArgs = {
                    chain: 'SOL',
                    to: validAddresses[0],
                    contractAddress: validAddresses[1],
                    metadata: { name: 'Test NFT' },
                    signatureId: validSignatureIds[0],
                    index: index
                };

                mockApiClient.executeRequest.mockResolvedValueOnce(mockSuccessResponse);

                const result = await service.mintNftKms(args);
                expect(result.error).toBeUndefined();
            }
        });

        test('should reject invalid index values', async () => {
            const invalidIndices = [-1, 2147483648, 1.5, NaN, Infinity];

            for (const index of invalidIndices) {
                const args: MintNftSolanaKmsArgs = {
                    chain: 'SOL',
                    to: validAddresses[0],
                    contractAddress: validAddresses[1],
                    metadata: { name: 'Test NFT' },
                    signatureId: validSignatureIds[0],
                    index: index
                };

                const result = await service.mintNftKms(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            }
        });

        test('should accept undefined index (optional parameter)', async () => {
            const args: MintNftSolanaKmsArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                contractAddress: validAddresses[1],
                metadata: { name: 'Test NFT' },
                signatureId: validSignatureIds[0]
                // index is undefined/omitted
            };

            mockApiClient.executeRequest.mockResolvedValueOnce(mockSuccessResponse);

            const result = await service.mintNftKms(args);
            expect(result.error).toBeUndefined();
        });
    });

    // ============================================================================
    // Chain Validation Tests
    // ============================================================================

    describe('Chain Validation', () => {
        test('should accept valid chain parameter', async () => {
            const args: MintNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                contractAddress: validAddresses[1],
                metadata: { name: 'Test NFT' }
            };

            mockApiClient.executeRequest.mockResolvedValueOnce(mockSuccessResponse);

            const result = await service.mintNft(args);
            expect(result.error).toBeUndefined();
        });

        test('should reject invalid chain parameters', async () => {
            const invalidChains = ['ETH', 'BTC', 'MATIC', '', 'sol', 'Solana'];

            for (const chain of invalidChains) {
                const args: MintNftSolanaArgs = {
                    chain: chain as any,
                    to: validAddresses[0],
                    contractAddress: validAddresses[1],
                    metadata: { name: 'Test NFT' }
                };

                const result = await service.mintNft(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
                expect(result.error).toContain('must be "SOL"');
            }

            // Test null and undefined separately as they trigger "is required" message
            const nullUndefinedChains = [null, undefined];
            for (const chain of nullUndefinedChains) {
                const args: MintNftSolanaArgs = {
                    chain: chain as any,
                    to: validAddresses[0],
                    contractAddress: validAddresses[1],
                    metadata: { name: 'Test NFT' }
                };

                const result = await service.mintNft(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
                expect(result.error).toContain('is required');
            }
        });
    });

    // ============================================================================
    // Edge Cases and Complex Validation Tests
    // ============================================================================

    describe('Edge Cases and Complex Validation', () => {
        test('should validate all fields in complex operations', async () => {
            const args: TransferNftSolanaKmsArgs = {
                chain: 'INVALID' as any,
                to: 'invalid-to',
                from: 'invalid-from',
                contractAddress: 'invalid-contract',
                tokenId: 'invalid-token',
                signatureId: 'invalid-signature'
            };

            const result = await service.transferNftKms(args);
            expect(result.error).toBeDefined();
            expect(result.status).toBe(400);
            expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            // Should fail on the first validation error (chain)
            expect(result.error).toContain('chain');
        });

        test('should handle validation with special characters in addresses', async () => {
            const specialCharAddresses = [
                '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWW@',
                '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWW#',
                '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWW$'
            ];

            for (const address of specialCharAddresses) {
                const args: MintNftSolanaArgs = {
                    chain: 'SOL',
                    to: address,
                    contractAddress: validAddresses[0],
                    metadata: { name: 'Test NFT' }
                };

                const result = await service.mintNft(args);
                expect(result.error).toBeDefined();
                expect(result.status).toBe(400);
                expect(result.data?.errorCode).toBe(SolanaNftErrorCode.VALIDATION_ERROR);
            }
        });

        test('should provide detailed field information in validation errors', async () => {
            const args: MintNftSolanaArgs = {
                chain: 'SOL',
                to: 'invalid-address',
                contractAddress: validAddresses[0],
                metadata: { name: 'Test NFT' }
            };

            const result = await service.mintNft(args);
            expect(result.error).toBeDefined();
            expect(result.data?.details?.field).toBe('to (recipient address)');
            expect(result.data?.details?.value).toBe('invalid-address');
            expect(result.data?.details?.constraint).toBe('validation_failed');
        });

        test('should validate metadata attributes with edge cases', async () => {
            const edgeCaseAttributes: NftAttribute[] = [
                { trait_type: 'a'.repeat(100), value: 'max length trait' }, // max length trait_type
                { trait_type: 'test', value: 'a'.repeat(200) }, // max length value
                { trait_type: 'number', value: 0 }, // zero value
                { trait_type: 'negative', value: -1 }, // negative value
                { trait_type: 'large', value: Number.MAX_SAFE_INTEGER }, // large number
                { trait_type: 'display', value: 'test', display_type: 'a'.repeat(50) } // max display_type
            ];

            const validMetadata: NftMetadata = {
                name: 'Edge Case NFT',
                attributes: edgeCaseAttributes
            };

            const args: MintNftSolanaArgs = {
                chain: 'SOL',
                to: validAddresses[0],
                contractAddress: validAddresses[1],
                metadata: validMetadata
            };

            mockApiClient.executeRequest.mockResolvedValueOnce(mockSuccessResponse);

            const result = await service.mintNft(args);
            expect(result.error).toBeUndefined();
        });
    });

    // ============================================================================
    // Direct Validation Function Tests
    // ============================================================================

    describe('Direct Validation Function Tests', () => {
        test('SolanaValidation.isValidAddress should work correctly', () => {
            // Valid addresses
            for (const address of validAddresses) {
                expect(SolanaValidation.isValidAddress(address)).toBe(true);
            }

            // Invalid addresses
            for (const address of invalidAddresses) {
                expect(SolanaValidation.isValidAddress(address)).toBe(false);
            }

            // Edge cases
            expect(SolanaValidation.isValidAddress(null as any)).toBe(false);
            expect(SolanaValidation.isValidAddress(undefined as any)).toBe(false);
            expect(SolanaValidation.isValidAddress(123 as any)).toBe(false);
        });

        test('SolanaValidation.isValidTokenId should work correctly', () => {
            // Valid token IDs (same format as addresses)
            for (const tokenId of validAddresses) {
                expect(SolanaValidation.isValidTokenId(tokenId)).toBe(true);
            }

            // Invalid token IDs
            for (const tokenId of invalidAddresses) {
                expect(SolanaValidation.isValidTokenId(tokenId)).toBe(false);
            }
        });

        test('SolanaValidation.isValidSignatureId should work correctly', () => {
            // Valid signature IDs
            for (const signatureId of validSignatureIds) {
                expect(SolanaValidation.isValidSignatureId(signatureId)).toBe(true);
            }

            // Invalid signature IDs
            for (const signatureId of invalidSignatureIds) {
                expect(SolanaValidation.isValidSignatureId(signatureId)).toBe(false);
            }
        });

        test('SolanaValidation.isValidMetadata should work correctly', () => {
            // Valid metadata
            expect(SolanaValidation.isValidMetadata({ name: 'Test' })).toBe(true);
            expect(SolanaValidation.isValidMetadata({
                name: 'Test',
                description: 'Description',
                image: 'https://example.com/image.png'
            })).toBe(true);

            // Invalid metadata
            expect(SolanaValidation.isValidMetadata(null as any)).toBe(false);
            expect(SolanaValidation.isValidMetadata({ description: 'No name' } as any)).toBe(false);
            expect(SolanaValidation.isValidMetadata({ name: '' })).toBe(false);
            expect(SolanaValidation.isValidMetadata({ name: 'a'.repeat(201) })).toBe(false);
        });

        test('SolanaValidation.isValidUrl should work correctly', () => {
            const validUrls = [
                'https://example.com',
                'http://example.com',
                'https://example.com/path/to/resource',
                'https://subdomain.example.com:8080/path?query=value'
            ];

            const invalidUrls = [
                'not-a-url',
                'ftp://example.com',
                'javascript:alert(1)',
                '',
                'example.com'
            ];

            for (const url of validUrls) {
                expect(SolanaValidation.isValidUrl(url)).toBe(true);
            }

            for (const url of invalidUrls) {
                expect(SolanaValidation.isValidUrl(url)).toBe(false);
            }
        });

        test('SolanaValidation.isValidIndex should work correctly', () => {
            const validIndices = [0, 1, 100, 2147483647];
            const invalidIndices = [-1, 2147483648, 1.5, NaN, Infinity];

            for (const index of validIndices) {
                expect(SolanaValidation.isValidIndex(index)).toBe(true);
            }

            for (const index of invalidIndices) {
                expect(SolanaValidation.isValidIndex(index)).toBe(false);
            }
        });
    });
});