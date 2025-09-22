import { TatumApiClient } from '../api-client.js';
import { TatumApiResponse } from '../types.js';
import {
  MintNftSolanaArgs,
  MintNftSolanaKmsArgs,
  TransferNftSolanaArgs,
  TransferNftSolanaKmsArgs,
  VerifyNftSolanaArgs,
  VerifyNftSolanaKmsArgs,
  SolanaValidation,
  SolanaNftToolSchemas,
  SolanaNftErrorCode,
  SolanaNftValidationError
} from '../types/solana-nft.js';

// Solana NFT MCP Tools Definition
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

export class SolanaNftService {
  private readonly maxRetries = 3;
  private readonly baseRetryDelay = 1000; // 1 second

  constructor(private apiClient: TatumApiClient) {}

  // ============================================================================
  // NFT Minting Operations
  // ============================================================================

  async mintNft(args: MintNftSolanaArgs): Promise<TatumApiResponse> {
    const validationError = this.validateMintNftArgs(args);
    if (validationError) {
      return validationError;
    }

    return await this.executeWithRetry(async () => {
      const url = '/v3/nft/mint/erc721';
      const parameters = {
        chain: args.chain,
        to: args.to,
        contractAddress: args.contractAddress,
        metadata: args.metadata,
        ...(args.fromPrivateKey && { fromPrivateKey: args.fromPrivateKey })
      };
      
      const result = await this.apiClient.executeRequest('POST', url, parameters);
      
      // Handle specific minting error cases
      if (result.error) {
        // Check for insufficient balance errors
        if (this.isInsufficientBalanceError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.INSUFFICIENT_SOL_BALANCE,
            'Insufficient SOL balance to complete minting transaction',
            400,
            'Bad Request',
            { to: args.to, contractAddress: args.contractAddress }
          );
        }
        
        // Check for collection not found errors
        if (this.isCollectionNotFoundError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.COLLECTION_NOT_FOUND,
            `Collection with address ${args.contractAddress} not found`,
            404,
            'Not Found',
            { contractAddress: args.contractAddress }
          );
        }
        
        // Check for general minting failures
        if (this.isMintingFailedError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.MINT_FAILED,
            'NFT minting failed - please check your parameters and try again',
            400,
            'Bad Request',
            { to: args.to, contractAddress: args.contractAddress, metadata: args.metadata.name }
          );
        }
      }
      
      return result;
    }, 'mintNft');
  }

  async mintNftKms(args: MintNftSolanaKmsArgs): Promise<TatumApiResponse> {
    const validationError = this.validateMintNftKmsArgs(args);
    if (validationError) {
      return validationError;
    }

    return await this.executeWithRetry(async () => {
      const url = '/v3/nft/mint/erc721/kms';
      const parameters = {
        chain: args.chain,
        to: args.to,
        contractAddress: args.contractAddress,
        metadata: args.metadata,
        signatureId: args.signatureId,
        ...(args.index !== undefined && { index: args.index })
      };
      
      const result = await this.apiClient.executeRequest('POST', url, parameters);
      
      // Handle specific minting error cases (KMS-specific errors first)
      if (result.error) {
        // Check for KMS-specific errors first
        if (this.isKmsSignatureFailedError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.KMS_SIGNATURE_FAILED,
            'KMS signature failed during minting',
            400,
            'Bad Request',
            { signatureId: args.signatureId, index: args.index }
          );
        }
        
        if (this.isKmsKeyNotFoundError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.KMS_KEY_NOT_FOUND,
            'KMS key not found or invalid signature ID',
            404,
            'Not Found',
            { signatureId: args.signatureId, index: args.index }
          );
        }
        
        // Check for insufficient balance errors
        if (this.isInsufficientBalanceError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.INSUFFICIENT_SOL_BALANCE,
            'Insufficient SOL balance to complete minting transaction',
            400,
            'Bad Request',
            { to: args.to, contractAddress: args.contractAddress }
          );
        }
        
        // Check for collection not found errors
        if (this.isCollectionNotFoundError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.COLLECTION_NOT_FOUND,
            `Collection with address ${args.contractAddress} not found`,
            404,
            'Not Found',
            { contractAddress: args.contractAddress }
          );
        }
        
        // Check for general minting failures
        if (this.isMintingFailedError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.MINT_FAILED,
            'NFT minting failed - please check your parameters and try again',
            400,
            'Bad Request',
            { to: args.to, contractAddress: args.contractAddress, metadata: args.metadata.name }
          );
        }
      }
      
      return result;
    }, 'mintNftKms');
  }

  // ============================================================================
  // NFT Transfer Operations
  // ============================================================================

  async transferNft(args: TransferNftSolanaArgs): Promise<TatumApiResponse> {
    const validationError = this.validateTransferNftArgs(args);
    if (validationError) {
      return validationError;
    }

    return await this.executeWithRetry(async () => {
      const url = '/v3/nft/transaction/erc721';
      const parameters = {
        chain: args.chain,
        to: args.to,
        contractAddress: args.contractAddress,
        tokenId: args.tokenId,
        from: args.from,
        ...(args.fromPrivateKey && { fromPrivateKey: args.fromPrivateKey })
      };
      
      const result = await this.apiClient.executeRequest('POST', url, parameters);
      
      // Handle specific transfer error cases
      if (result.error) {
        // Check for ownership errors
        if (this.isOwnershipError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.NOT_NFT_OWNER,
            `Address ${args.from} does not own NFT with token ID ${args.tokenId}`,
            403,
            'Forbidden',
            { from: args.from, tokenId: args.tokenId, contractAddress: args.contractAddress }
          );
        }
        
        // Check for NFT not found errors
        if (this.isNftNotFoundError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.NFT_NOT_FOUND,
            `NFT with token ID ${args.tokenId} not found`,
            404,
            'Not Found',
            { tokenId: args.tokenId, contractAddress: args.contractAddress }
          );
        }
        
        // Check for insufficient balance errors
        if (this.isInsufficientBalanceError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.INSUFFICIENT_SOL_BALANCE,
            'Insufficient SOL balance to complete transfer transaction',
            400,
            'Bad Request',
            { from: args.from, to: args.to }
          );
        }
        
        // Check for general transfer failures
        if (this.isTransferFailedError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.TRANSFER_FAILED,
            'NFT transfer failed - please check your parameters and try again',
            400,
            'Bad Request',
            { from: args.from, to: args.to, tokenId: args.tokenId, contractAddress: args.contractAddress }
          );
        }
      }
      
      return result;
    }, 'transferNft');
  }

  async transferNftKms(args: TransferNftSolanaKmsArgs): Promise<TatumApiResponse> {
    const validationError = this.validateTransferNftKmsArgs(args);
    if (validationError) {
      return validationError;
    }

    return await this.executeWithRetry(async () => {
      const url = '/v3/nft/transaction/erc721/kms';
      const parameters = {
        chain: args.chain,
        to: args.to,
        contractAddress: args.contractAddress,
        tokenId: args.tokenId,
        from: args.from,
        signatureId: args.signatureId,
        ...(args.index !== undefined && { index: args.index })
      };
      
      const result = await this.apiClient.executeRequest('POST', url, parameters);
      
      // Handle specific transfer error cases (KMS-specific errors first)
      if (result.error) {
        // Check for KMS-specific errors first
        if (this.isKmsSignatureFailedError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.KMS_SIGNATURE_FAILED,
            'KMS signature failed during transfer',
            400,
            'Bad Request',
            { signatureId: args.signatureId, index: args.index }
          );
        }
        
        if (this.isKmsKeyNotFoundError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.KMS_KEY_NOT_FOUND,
            'KMS key not found or invalid signature ID',
            404,
            'Not Found',
            { signatureId: args.signatureId, index: args.index }
          );
        }
        
        // Check for ownership errors
        if (this.isOwnershipError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.NOT_NFT_OWNER,
            `Address ${args.from} does not own NFT with token ID ${args.tokenId}`,
            403,
            'Forbidden',
            { from: args.from, tokenId: args.tokenId, contractAddress: args.contractAddress }
          );
        }
        
        // Check for NFT not found errors
        if (this.isNftNotFoundError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.NFT_NOT_FOUND,
            `NFT with token ID ${args.tokenId} not found`,
            404,
            'Not Found',
            { tokenId: args.tokenId, contractAddress: args.contractAddress }
          );
        }
        
        // Check for insufficient balance errors
        if (this.isInsufficientBalanceError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.INSUFFICIENT_SOL_BALANCE,
            'Insufficient SOL balance to complete transfer transaction',
            400,
            'Bad Request',
            { from: args.from, to: args.to }
          );
        }
        
        // Check for general transfer failures
        if (this.isTransferFailedError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.TRANSFER_FAILED,
            'NFT transfer failed - please check your parameters and try again',
            400,
            'Bad Request',
            { from: args.from, to: args.to, tokenId: args.tokenId, contractAddress: args.contractAddress }
          );
        }
      }
      
      return result;
    }, 'transferNftKms');
  }

  // ============================================================================
  // NFT Verification Operations
  // ============================================================================

  async verifyNft(args: VerifyNftSolanaArgs): Promise<TatumApiResponse> {
    const validationError = this.validateVerifyNftArgs(args);
    if (validationError) {
      return validationError;
    }

    return await this.executeWithRetry(async () => {
      const url = '/v3/nft/verify/collection';
      const parameters = {
        chain: args.chain,
        tokenId: args.tokenId,
        contractAddress: args.contractAddress,
        ...(args.fromPrivateKey && { fromPrivateKey: args.fromPrivateKey })
      };
      
      const result = await this.apiClient.executeRequest('POST', url, parameters);
      
      // Handle specific verification error cases
      if (result.error) {
        // Check for NFT not found errors
        if (this.isNftNotFoundError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.NFT_NOT_FOUND,
            `NFT with token ID ${args.tokenId} not found`,
            404,
            'Not Found',
            { tokenId: args.tokenId, contractAddress: args.contractAddress }
          );
        }
        
        // Check for collection not found errors
        if (this.isCollectionNotFoundError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.INVALID_COLLECTION,
            `Collection with address ${args.contractAddress} not found`,
            404,
            'Not Found',
            { contractAddress: args.contractAddress }
          );
        }
        
        // Check for general verification failures
        if (this.isVerificationFailedError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.VERIFICATION_FAILED,
            'NFT verification failed - NFT may not belong to the specified collection',
            400,
            'Bad Request',
            { tokenId: args.tokenId, contractAddress: args.contractAddress }
          );
        }
      }
      
      return result;
    }, 'verifyNft');
  }

  async verifyNftKms(args: VerifyNftSolanaKmsArgs): Promise<TatumApiResponse> {
    const validationError = this.validateVerifyNftKmsArgs(args);
    if (validationError) {
      return validationError;
    }

    return await this.executeWithRetry(async () => {
      const url = '/v3/nft/verify/collection/kms';
      const parameters = {
        chain: args.chain,
        tokenId: args.tokenId,
        contractAddress: args.contractAddress,
        signatureId: args.signatureId,
        ...(args.index !== undefined && { index: args.index })
      };
      
      const result = await this.apiClient.executeRequest('POST', url, parameters);
      
      // Handle specific verification error cases (KMS-specific errors first)
      if (result.error) {
        // Check for KMS-specific errors first
        if (this.isKmsSignatureFailedError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.KMS_SIGNATURE_FAILED,
            'KMS signature verification failed',
            400,
            'Bad Request',
            { signatureId: args.signatureId, index: args.index }
          );
        }
        
        if (this.isKmsKeyNotFoundError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.KMS_KEY_NOT_FOUND,
            'KMS key not found or invalid signature ID',
            404,
            'Not Found',
            { signatureId: args.signatureId, index: args.index }
          );
        }
        
        // Check for NFT not found errors
        if (this.isNftNotFoundError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.NFT_NOT_FOUND,
            `NFT with token ID ${args.tokenId} not found`,
            404,
            'Not Found',
            { tokenId: args.tokenId, contractAddress: args.contractAddress }
          );
        }
        
        // Check for collection not found errors
        if (this.isCollectionNotFoundError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.INVALID_COLLECTION,
            `Collection with address ${args.contractAddress} not found`,
            404,
            'Not Found',
            { contractAddress: args.contractAddress }
          );
        }
        
        // Check for general verification failures
        if (this.isVerificationFailedError(result)) {
          return this.createErrorResponse(
            SolanaNftErrorCode.VERIFICATION_FAILED,
            'NFT verification failed - NFT may not belong to the specified collection',
            400,
            'Bad Request',
            { tokenId: args.tokenId, contractAddress: args.contractAddress }
          );
        }
      }
      
      return result;
    }, 'verifyNftKms');
  }

  // ============================================================================
  // Private Helper Methods for Error Handling and Validation
  // ============================================================================

  private createValidationErrorResponse(message: string, field?: string, value?: any): TatumApiResponse {
    const error: SolanaNftValidationError = {
      code: SolanaNftErrorCode.VALIDATION_ERROR,
      message,
      field: field || 'unknown',
      value,
      constraint: 'validation_failed'
    };

    return {
      error: error.message,
      status: 400,
      statusText: 'Bad Request',
      data: { errorCode: error.code, details: error }
    };
  }

  private createErrorResponse(
    errorCode: SolanaNftErrorCode,
    message: string,
    status: number = 500,
    statusText: string = 'Internal Server Error',
    details?: any
  ): TatumApiResponse {
    return {
      error: message,
      status,
      statusText,
      data: {
        errorCode,
        details: details || {}
      }
    };
  }

  private async executeWithRetry<T>(
    operation: () => Promise<TatumApiResponse>,
    operationName: string
  ): Promise<TatumApiResponse> {
    let lastError: any;
    
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        const result = await operation();
        
        // Check if this is a retryable error type (regardless of attempt count)
        if (this.isRetryableResponse(result)) {
          lastError = result;
          if (attempt < this.maxRetries) {
            await this.delay(this.calculateRetryDelay(attempt));
            continue;
          }
          // If this was the last attempt, transform the error
          return this.handleFinalError(result, operationName);
        }
        
        return result;
      } catch (error: any) {
        lastError = error;
        
        // Don't retry on validation errors or client errors (4xx)
        if (error.status >= 400 && error.status < 500) {
          return this.createErrorResponse(
            SolanaNftErrorCode.VALIDATION_ERROR,
            error.message || 'Client error',
            error.status || 400,
            error.statusText || 'Bad Request'
          );
        }
        
        // Retry on network errors and server errors (5xx)
        if (attempt < this.maxRetries && this.isRetryableError(error)) {
          await this.delay(this.calculateRetryDelay(attempt));
          continue;
        }
        
        // If this was the last attempt, transform the error
        return this.handleFinalError(error, operationName);
      }
    }
    
    // This should never be reached, but just in case
    return this.handleFinalError(lastError, operationName);
  }

  private isRetryableResponse(response: TatumApiResponse): boolean {
    // Retry on rate limiting
    if (response.status === 429) {
      return true;
    }

    // Retry on server errors
    if (response.status >= 500) {
      return true;
    }

    // Retry on timeout
    if (response.status === 0 && response.error?.includes('timeout')) {
      return true;
    }

    return false;
  }

  private isRetryableError(error: any): boolean {
    // Network errors
    if (error.code === 'ECONNRESET' || error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
      return true;
    }

    // Server errors (5xx)
    if (error.status >= 500) {
      return true;
    }

    // Rate limiting
    if (error.status === 429) {
      return true;
    }

    return false;
  }

  private calculateRetryDelay(attempt: number): number {
    // Exponential backoff with jitter
    const exponentialDelay = this.baseRetryDelay * Math.pow(2, attempt - 1);
    const jitter = Math.random() * 0.1 * exponentialDelay;
    return Math.min(exponentialDelay + jitter, 30000); // Max 30 seconds
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private handleFinalError(error: any, operationName: string): TatumApiResponse {
    // Handle TatumApiResponse objects (from API calls)
    if (error && typeof error === 'object' && 'status' in error) {
      if (error.status === 429) {
        return this.createErrorResponse(
          SolanaNftErrorCode.RATE_LIMIT_EXCEEDED,
          'Rate limit exceeded. Please try again later.',
          429,
          'Too Many Requests',
          { operation: operationName, retryAfter: error.headers?.['retry-after'] }
        );
      }

      if (error.status >= 500) {
        return this.createErrorResponse(
          SolanaNftErrorCode.NETWORK_ERROR,
          'Server error occurred after multiple attempts',
          error.status,
          error.statusText || 'Internal Server Error',
          { operation: operationName }
        );
      }

      // For other status codes, return the original error but with operation context
      return {
        ...error,
        data: {
          ...error.data,
          errorCode: SolanaNftErrorCode.NETWORK_ERROR,
          details: { operation: operationName }
        }
      };
    }

    // Handle Error objects (from network issues)
    if (error?.code === 'ETIMEDOUT' || error?.error?.includes('timeout')) {
      return this.createErrorResponse(
        SolanaNftErrorCode.TIMEOUT,
        'Request timed out after multiple attempts',
        408,
        'Request Timeout',
        { operation: operationName }
      );
    }

    return this.createErrorResponse(
      SolanaNftErrorCode.NETWORK_ERROR,
      error?.message || error?.error || 'Unknown error occurred',
      error?.status || 500,
      error?.statusText || 'Internal Server Error',
      { operation: operationName }
    );
  }

  // ============================================================================
  // Solana NFT-specific error detection methods
  // ============================================================================

  /**
   * Checks if the API response indicates insufficient SOL balance error
   */
  private isInsufficientBalanceError(response: TatumApiResponse): boolean {
    if (!response.error) return false;
    
    const errorMessage = response.error.toLowerCase();
    const errorData = response.data?.error?.toLowerCase() || '';
    
    return (
      errorMessage.includes('insufficient balance') ||
      errorMessage.includes('insufficient funds') ||
      errorMessage.includes('not enough sol') ||
      errorMessage.includes('insufficient sol') ||
      errorData.includes('insufficient balance') ||
      errorData.includes('insufficient funds') ||
      errorData.includes('not enough sol') ||
      errorData.includes('insufficient sol')
    );
  }

  /**
   * Checks if the API response indicates ownership error
   */
  private isOwnershipError(response: TatumApiResponse): boolean {
    if (!response.error) return false;
    
    const errorMessage = response.error.toLowerCase();
    const errorData = response.data?.error?.toLowerCase() || '';
    
    return (
      errorMessage.includes('not owner') ||
      errorMessage.includes('not the owner') ||
      errorMessage.includes('ownership error') ||
      errorMessage.includes('unauthorized') ||
      errorMessage.includes('access denied') ||
      errorData.includes('not owner') ||
      errorData.includes('not the owner') ||
      errorData.includes('ownership error') ||
      errorData.includes('unauthorized') ||
      errorData.includes('access denied')
    );
  }

  /**
   * Checks if the API response indicates a minting failed error
   */
  private isMintingFailedError(response: TatumApiResponse): boolean {
    if (!response.error) return false;
    
    const errorMessage = response.error.toLowerCase();
    const errorData = response.data?.error?.toLowerCase() || '';
    
    return (
      errorMessage.includes('mint failed') ||
      errorMessage.includes('minting failed') ||
      errorMessage.includes('mint error') ||
      errorMessage.includes('failed to mint') ||
      errorData.includes('mint failed') ||
      errorData.includes('minting failed') ||
      errorData.includes('mint error') ||
      errorData.includes('failed to mint')
    );
  }

  /**
   * Checks if the API response indicates a transfer failed error
   */
  private isTransferFailedError(response: TatumApiResponse): boolean {
    if (!response.error) return false;
    
    const errorMessage = response.error.toLowerCase();
    const errorData = response.data?.error?.toLowerCase() || '';
    
    return (
      errorMessage.includes('transfer failed') ||
      errorMessage.includes('transfer error') ||
      errorMessage.includes('failed to transfer') ||
      errorMessage.includes('transaction failed') ||
      errorData.includes('transfer failed') ||
      errorData.includes('transfer error') ||
      errorData.includes('failed to transfer') ||
      errorData.includes('transaction failed')
    );
  }

  // ============================================================================
  // Enhanced validation methods with detailed error messages
  // ============================================================================

  /**
   * Validates Solana address with detailed error reporting
   * @param address - The address to validate
   * @param fieldName - The field name for error reporting
   * @returns Validation error response or null if valid
   */
  private validateSolanaAddress(address: any, fieldName: string): TatumApiResponse | null {
    if (!address) {
      return this.createValidationErrorResponse(`${fieldName} is required`, fieldName, address);
    }

    if (typeof address !== 'string') {
      return this.createValidationErrorResponse(`${fieldName} must be a string`, fieldName, address);
    }

    if (address.length === 0) {
      return this.createValidationErrorResponse(`${fieldName} cannot be empty`, fieldName, address);
    }

    if (!SolanaValidation.isValidAddress(address)) {
      return this.createValidationErrorResponse(
        `Invalid Solana address format for ${fieldName} (must be base58 encoded, 43-44 characters)`,
        fieldName,
        address
      );
    }

    return null;
  }

  /**
   * Validates token ID with detailed error reporting
   * @param tokenId - The token ID to validate
   * @param fieldName - The field name for error reporting
   * @returns Validation error response or null if valid
   */
  private validateTokenId(tokenId: any, fieldName: string): TatumApiResponse | null {
    if (tokenId === null || tokenId === undefined) {
      return this.createValidationErrorResponse(`${fieldName} is required`, fieldName, tokenId);
    }

    if (typeof tokenId !== 'string') {
      return this.createValidationErrorResponse(`${fieldName} must be a string`, fieldName, tokenId);
    }

    if (tokenId.length === 0) {
      return this.createValidationErrorResponse(`${fieldName} cannot be empty`, fieldName, tokenId);
    }

    if (!SolanaValidation.isValidTokenId(tokenId)) {
      return this.createValidationErrorResponse(
        `Invalid token ID format for ${fieldName} (must be base58 encoded, 43-44 characters)`,
        fieldName,
        tokenId
      );
    }

    return null;
  }

  /**
   * Validates NFT metadata with detailed error reporting
   * @param metadata - The metadata to validate
   * @param fieldName - The field name for error reporting
   * @returns Validation error response or null if valid
   */
  private validateNftMetadata(metadata: any, fieldName: string): TatumApiResponse | null {
    if (!metadata) {
      return this.createValidationErrorResponse(`${fieldName} is required`, fieldName, metadata);
    }

    if (typeof metadata !== 'object' || Array.isArray(metadata)) {
      return this.createValidationErrorResponse(`${fieldName} must be an object`, fieldName, metadata);
    }

    // Validate name (required)
    if (metadata.name === null || metadata.name === undefined) {
      return this.createValidationErrorResponse(`${fieldName}.name is required`, `${fieldName}.name`, metadata.name);
    }

    if (typeof metadata.name !== 'string') {
      return this.createValidationErrorResponse(`${fieldName}.name must be a string`, `${fieldName}.name`, metadata.name);
    }

    if (metadata.name.length === 0) {
      return this.createValidationErrorResponse(`${fieldName}.name cannot be empty`, `${fieldName}.name`, metadata.name);
    }

    if (metadata.name.length > 200) {
      return this.createValidationErrorResponse(
        `${fieldName}.name is too long (maximum 200 characters)`,
        `${fieldName}.name`,
        metadata.name.length
      );
    }

    // Validate optional fields
    if (metadata.description !== undefined) {
      if (typeof metadata.description !== 'string') {
        return this.createValidationErrorResponse(
          `${fieldName}.description must be a string`,
          `${fieldName}.description`,
          metadata.description
        );
      }
      if (metadata.description.length > 1000) {
        return this.createValidationErrorResponse(
          `${fieldName}.description is too long (maximum 1000 characters)`,
          `${fieldName}.description`,
          metadata.description.length
        );
      }
    }

    // Validate URL fields
    const urlFields = ['image', 'external_url', 'animation_url'];
    for (const urlField of urlFields) {
      if (metadata[urlField] !== undefined) {
        if (typeof metadata[urlField] !== 'string') {
          return this.createValidationErrorResponse(
            `${fieldName}.${urlField} must be a string`,
            `${fieldName}.${urlField}`,
            metadata[urlField]
          );
        }
        if (!SolanaValidation.isValidUrl(metadata[urlField])) {
          return this.createValidationErrorResponse(
            `${fieldName}.${urlField} must be a valid URL`,
            `${fieldName}.${urlField}`,
            metadata[urlField]
          );
        }
      }
    }

    // Validate attributes array
    if (metadata.attributes !== undefined) {
      if (!Array.isArray(metadata.attributes)) {
        return this.createValidationErrorResponse(
          `${fieldName}.attributes must be an array`,
          `${fieldName}.attributes`,
          metadata.attributes
        );
      }

      if (metadata.attributes.length > 100) {
        return this.createValidationErrorResponse(
          `${fieldName}.attributes has too many items (maximum 100)`,
          `${fieldName}.attributes`,
          metadata.attributes.length
        );
      }

      for (let i = 0; i < metadata.attributes.length; i++) {
        const attr = metadata.attributes[i];
        const attrFieldName = `${fieldName}.attributes[${i}]`;

        if (!attr || typeof attr !== 'object' || Array.isArray(attr)) {
          return this.createValidationErrorResponse(
            `${attrFieldName} must be an object`,
            attrFieldName,
            attr
          );
        }

        if (!attr.trait_type) {
          return this.createValidationErrorResponse(
            `${attrFieldName}.trait_type is required`,
            `${attrFieldName}.trait_type`,
            attr.trait_type
          );
        }

        if (typeof attr.trait_type !== 'string') {
          return this.createValidationErrorResponse(
            `${attrFieldName}.trait_type must be a string`,
            `${attrFieldName}.trait_type`,
            attr.trait_type
          );
        }

        if (attr.trait_type.length === 0) {
          return this.createValidationErrorResponse(
            `${attrFieldName}.trait_type cannot be empty`,
            `${attrFieldName}.trait_type`,
            attr.trait_type
          );
        }

        if (attr.trait_type.length > 100) {
          return this.createValidationErrorResponse(
            `${attrFieldName}.trait_type is too long (maximum 100 characters)`,
            `${attrFieldName}.trait_type`,
            attr.trait_type.length
          );
        }

        if (attr.value === undefined || attr.value === null) {
          return this.createValidationErrorResponse(
            `${attrFieldName}.value is required`,
            `${attrFieldName}.value`,
            attr.value
          );
        }

        if (typeof attr.value !== 'string' && typeof attr.value !== 'number') {
          return this.createValidationErrorResponse(
            `${attrFieldName}.value must be a string or number`,
            `${attrFieldName}.value`,
            attr.value
          );
        }

        if (typeof attr.value === 'string' && attr.value.length === 0) {
          return this.createValidationErrorResponse(
            `${attrFieldName}.value cannot be empty`,
            `${attrFieldName}.value`,
            attr.value
          );
        }

        if (typeof attr.value === 'string' && attr.value.length > 200) {
          return this.createValidationErrorResponse(
            `${attrFieldName}.value is too long (maximum 200 characters)`,
            `${attrFieldName}.value`,
            attr.value.length
          );
        }

        if (attr.display_type !== undefined) {
          if (typeof attr.display_type !== 'string') {
            return this.createValidationErrorResponse(
              `${attrFieldName}.display_type must be a string`,
              `${attrFieldName}.display_type`,
              attr.display_type
            );
          }
          if (attr.display_type.length > 50) {
            return this.createValidationErrorResponse(
              `${attrFieldName}.display_type is too long (maximum 50 characters)`,
              `${attrFieldName}.display_type`,
              attr.display_type.length
            );
          }
        }
      }
    }

    return null;
  }

  /**
   * Validates KMS signature ID with detailed error reporting
   * @param signatureId - The signature ID to validate
   * @param fieldName - The field name for error reporting
   * @returns Validation error response or null if valid
   */
  private validateSignatureId(signatureId: any, fieldName: string): TatumApiResponse | null {
    if (!signatureId) {
      return this.createValidationErrorResponse(`${fieldName} is required`, fieldName, signatureId);
    }

    if (typeof signatureId !== 'string') {
      return this.createValidationErrorResponse(`${fieldName} must be a string`, fieldName, signatureId);
    }

    if (signatureId.length === 0) {
      return this.createValidationErrorResponse(`${fieldName} cannot be empty`, fieldName, signatureId);
    }

    if (!SolanaValidation.isValidSignatureId(signatureId)) {
      return this.createValidationErrorResponse(
        `Invalid ${fieldName} format (must be UUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)`,
        fieldName,
        signatureId
      );
    }

    return null;
  }

  /**
   * Validates KMS index with detailed error reporting
   * @param index - The index to validate
   * @param fieldName - The field name for error reporting
   * @returns Validation error response or null if valid
   */
  private validateKmsIndex(index: any, fieldName: string): TatumApiResponse | null {
    if (index === undefined) {
      return null; // Index is optional
    }

    if (typeof index !== 'number') {
      return this.createValidationErrorResponse(`${fieldName} must be a number`, fieldName, index);
    }

    if (!SolanaValidation.isValidIndex(index)) {
      return this.createValidationErrorResponse(
        `${fieldName} must be between 0 and 2147483647`,
        fieldName,
        index
      );
    }

    return null;
  }

  /**
   * Validates private key with detailed error reporting
   * @param privateKey - The private key to validate
   * @param fieldName - The field name for error reporting
   * @returns Validation error response or null if valid
   */
  private validatePrivateKey(privateKey: any, fieldName: string): TatumApiResponse | null {
    if (privateKey === undefined) {
      return null; // Private key is optional
    }

    if (typeof privateKey !== 'string') {
      return this.createValidationErrorResponse(`${fieldName} must be a string`, fieldName, privateKey);
    }

    if (privateKey.length === 0) {
      return this.createValidationErrorResponse(`${fieldName} cannot be empty`, fieldName, privateKey);
    }

    // Basic validation - just ensure it's a non-empty string
    // More specific validation would require crypto libraries and is beyond scope
    if (privateKey.length < 8) {
      return this.createValidationErrorResponse(
        `${fieldName} is too short (minimum 8 characters)`,
        fieldName,
        privateKey.length
      );
    }

    return null;
  }

  /**
   * Validates chain parameter
   * @param chain - The chain to validate
   * @param fieldName - The field name for error reporting
   * @returns Validation error response or null if valid
   */
  private validateChain(chain: any, fieldName: string): TatumApiResponse | null {
    if (chain === null || chain === undefined) {
      return this.createValidationErrorResponse(`${fieldName} is required`, fieldName, chain);
    }

    if (typeof chain !== 'string') {
      return this.createValidationErrorResponse(`${fieldName} must be a string`, fieldName, chain);
    }

    if (chain !== 'SOL') {
      return this.createValidationErrorResponse(`${fieldName} must be "SOL"`, fieldName, chain);
    }

    return null;
  }

  private validateMintNftArgs(args: MintNftSolanaArgs): TatumApiResponse | null {
    if (!args) {
      return this.createValidationErrorResponse('Arguments are required', 'args', args);
    }

    // Validate chain
    const chainError = this.validateChain(args.chain, 'chain');
    if (chainError) return chainError;

    // Validate recipient address
    const toError = this.validateSolanaAddress(args.to, 'to (recipient address)');
    if (toError) return toError;

    // Validate contract address
    const contractError = this.validateSolanaAddress(args.contractAddress, 'contractAddress');
    if (contractError) return contractError;

    // Validate metadata
    const metadataError = this.validateNftMetadata(args.metadata, 'metadata');
    if (metadataError) return metadataError;

    // Validate private key (optional)
    const privateKeyError = this.validatePrivateKey(args.fromPrivateKey, 'fromPrivateKey');
    if (privateKeyError) return privateKeyError;

    return null;
  }

  private validateMintNftKmsArgs(args: MintNftSolanaKmsArgs): TatumApiResponse | null {
    if (!args) {
      return this.createValidationErrorResponse('Arguments are required', 'args', args);
    }

    // Validate chain
    const chainError = this.validateChain(args.chain, 'chain');
    if (chainError) return chainError;

    // Validate recipient address
    const toError = this.validateSolanaAddress(args.to, 'to (recipient address)');
    if (toError) return toError;

    // Validate contract address
    const contractError = this.validateSolanaAddress(args.contractAddress, 'contractAddress');
    if (contractError) return contractError;

    // Validate metadata
    const metadataError = this.validateNftMetadata(args.metadata, 'metadata');
    if (metadataError) return metadataError;

    // Validate KMS signature ID
    const signatureIdError = this.validateSignatureId(args.signatureId, 'signatureId');
    if (signatureIdError) return signatureIdError;

    // Validate KMS index (optional)
    const indexError = this.validateKmsIndex(args.index, 'index');
    if (indexError) return indexError;

    return null;
  }

  private validateTransferNftArgs(args: TransferNftSolanaArgs): TatumApiResponse | null {
    if (!args) {
      return this.createValidationErrorResponse('Arguments are required', 'args', args);
    }

    // Validate chain
    const chainError = this.validateChain(args.chain, 'chain');
    if (chainError) return chainError;

    // Validate recipient address
    const toError = this.validateSolanaAddress(args.to, 'to (recipient address)');
    if (toError) return toError;

    // Validate sender address
    const fromError = this.validateSolanaAddress(args.from, 'from (sender address)');
    if (fromError) return fromError;

    // Validate contract address
    const contractError = this.validateSolanaAddress(args.contractAddress, 'contractAddress');
    if (contractError) return contractError;

    // Validate token ID
    const tokenIdError = this.validateTokenId(args.tokenId, 'tokenId');
    if (tokenIdError) return tokenIdError;

    // Validate private key (optional)
    const privateKeyError = this.validatePrivateKey(args.fromPrivateKey, 'fromPrivateKey');
    if (privateKeyError) return privateKeyError;

    return null;
  }

  private validateTransferNftKmsArgs(args: TransferNftSolanaKmsArgs): TatumApiResponse | null {
    if (!args) {
      return this.createValidationErrorResponse('Arguments are required', 'args', args);
    }

    // Validate chain
    const chainError = this.validateChain(args.chain, 'chain');
    if (chainError) return chainError;

    // Validate recipient address
    const toError = this.validateSolanaAddress(args.to, 'to (recipient address)');
    if (toError) return toError;

    // Validate sender address
    const fromError = this.validateSolanaAddress(args.from, 'from (sender address)');
    if (fromError) return fromError;

    // Validate contract address
    const contractError = this.validateSolanaAddress(args.contractAddress, 'contractAddress');
    if (contractError) return contractError;

    // Validate token ID
    const tokenIdError = this.validateTokenId(args.tokenId, 'tokenId');
    if (tokenIdError) return tokenIdError;

    // Validate KMS signature ID
    const signatureIdError = this.validateSignatureId(args.signatureId, 'signatureId');
    if (signatureIdError) return signatureIdError;

    // Validate KMS index (optional)
    const indexError = this.validateKmsIndex(args.index, 'index');
    if (indexError) return indexError;

    return null;
  }

  private validateVerifyNftArgs(args: VerifyNftSolanaArgs): TatumApiResponse | null {
    if (!args) {
      return this.createValidationErrorResponse('Arguments are required', 'args', args);
    }

    // Validate chain
    const chainError = this.validateChain(args.chain, 'chain');
    if (chainError) return chainError;

    // Validate contract address
    const contractError = this.validateSolanaAddress(args.contractAddress, 'contractAddress');
    if (contractError) return contractError;

    // Validate token ID
    const tokenIdError = this.validateTokenId(args.tokenId, 'tokenId');
    if (tokenIdError) return tokenIdError;

    // Validate private key (optional)
    const privateKeyError = this.validatePrivateKey(args.fromPrivateKey, 'fromPrivateKey');
    if (privateKeyError) return privateKeyError;

    return null;
  }

  private validateVerifyNftKmsArgs(args: VerifyNftSolanaKmsArgs): TatumApiResponse | null {
    if (!args) {
      return this.createValidationErrorResponse('Arguments are required', 'args', args);
    }

    // Validate chain
    const chainError = this.validateChain(args.chain, 'chain');
    if (chainError) return chainError;

    // Validate contract address
    const contractError = this.validateSolanaAddress(args.contractAddress, 'contractAddress');
    if (contractError) return contractError;

    // Validate token ID
    const tokenIdError = this.validateTokenId(args.tokenId, 'tokenId');
    if (tokenIdError) return tokenIdError;

    // Validate KMS signature ID
    const signatureIdError = this.validateSignatureId(args.signatureId, 'signatureId');
    if (signatureIdError) return signatureIdError;

    // Validate KMS index (optional)
    const indexError = this.validateKmsIndex(args.index, 'index');
    if (indexError) return indexError;

    return null;
  }

  // ============================================================================
  // NFT Verification Error Detection Helper Methods
  // ============================================================================

  private isNftNotFoundError(response: TatumApiResponse): boolean {
    if (!response.error) return false;
    
    const errorMessage = response.error.toLowerCase();
    const errorData = response.data?.details || response.data || {};
    
    // Check for common NFT not found error patterns
    return (
      response.status === 404 ||
      errorMessage.includes('nft not found') ||
      errorMessage.includes('token not found') ||
      errorMessage.includes('token does not exist') ||
      errorMessage.includes('invalid token id') ||
      errorData.code === 'NFT_NOT_FOUND' ||
      errorData.code === 'TOKEN_NOT_FOUND'
    );
  }

  private isCollectionNotFoundError(response: TatumApiResponse): boolean {
    if (!response.error) return false;
    
    const errorMessage = response.error.toLowerCase();
    const errorData = response.data?.details || response.data || {};
    
    // Check for common collection not found error patterns
    return (
      errorMessage.includes('collection not found') ||
      errorMessage.includes('contract not found') ||
      errorMessage.includes('invalid contract address') ||
      errorMessage.includes('collection does not exist') ||
      errorData.code === 'COLLECTION_NOT_FOUND' ||
      errorData.code === 'CONTRACT_NOT_FOUND'
    );
  }

  private isVerificationFailedError(response: TatumApiResponse): boolean {
    if (!response.error) return false;
    
    const errorMessage = response.error.toLowerCase();
    const errorData = response.data?.details || response.data || {};
    
    // Check for verification failure patterns - exclude KMS-specific errors
    return (
      (response.status === 400 && !errorMessage.includes('kms') && !errorMessage.includes('signature')) ||
      (errorMessage.includes('verification failed') && !errorMessage.includes('signature')) ||
      errorMessage.includes('not verified') ||
      errorMessage.includes('invalid verification') ||
      errorMessage.includes('nft not in collection') ||
      errorData.code === 'VERIFICATION_FAILED' ||
      errorData.code === 'NOT_IN_COLLECTION'
    );
  }

  private isKmsSignatureFailedError(response: TatumApiResponse): boolean {
    if (!response.error) return false;
    
    const errorMessage = response.error.toLowerCase();
    const errorData = response.data?.details || response.data || {};
    
    // Check for KMS signature failure patterns - be more specific
    return (
      errorMessage.includes('kms signature') ||
      errorMessage.includes('signature verification failed') ||
      errorData.code === 'KMS_SIGNATURE_FAILED' ||
      errorData.code === 'SIGNATURE_FAILED' ||
      errorData.code === 'INVALID_SIGNATURE'
    );
  }

  private isKmsKeyNotFoundError(response: TatumApiResponse): boolean {
    if (!response.error) return false;
    
    const errorMessage = response.error.toLowerCase();
    const errorData = response.data?.details || response.data || {};
    
    // Check for KMS key not found patterns - be more specific
    return (
      (response.status === 404 && (
        errorMessage.includes('kms key') ||
        errorMessage.includes('signature id not found') ||
        (errorMessage.includes('key not found') && !errorMessage.includes('nft'))
      )) ||
      (errorMessage.includes('invalid signature id') && !errorMessage.includes('format')) ||
      errorData.code === 'KMS_KEY_NOT_FOUND' ||
      errorData.code === 'KEY_NOT_FOUND' ||
      errorData.code === 'INVALID_SIGNATURE_ID'
    );
  }
}