export interface StorageUploadRequest {
  key: string;
  body: Buffer | Uint8Array | string;
  contentType?: string;
}

export interface StorageDownloadResult {
  body: Buffer;
  contentType?: string;
}

export interface StorageSignedUrlRequest {
  key: string;
  expiresInSeconds?: number;
  contentType?: string;
}

export interface StorageAdapter {
  upload(input: StorageUploadRequest): Promise<{ key: string }>;
  download(key: string): Promise<StorageDownloadResult>;
  remove(key: string): Promise<void>;
  getSignedDownloadUrl(input: StorageSignedUrlRequest): Promise<string>;
  getSignedUploadUrl(input: StorageSignedUrlRequest): Promise<string>;
}
