import { StorageAdapter, StorageSignedUrlRequest, StorageUploadRequest } from "./storage.types";

export class S3StorageAdapter implements StorageAdapter {
  constructor(private readonly bucket: string) {}

  async upload(input: StorageUploadRequest): Promise<{ key: string }> {
    return { key: `${this.bucket}/${input.key}` };
  }

  async download(_key: string): Promise<{ body: Buffer; contentType?: string }> {
    throw new Error("S3 download is not implemented in the MVP adapter");
  }

  async remove(_key: string): Promise<void> {
    return;
  }

  async getSignedDownloadUrl(input: StorageSignedUrlRequest): Promise<string> {
    return `https://example-s3/${this.bucket}/${input.key}?download=1`;
  }

  async getSignedUploadUrl(input: StorageSignedUrlRequest): Promise<string> {
    return `https://example-s3/${this.bucket}/${input.key}?upload=1&expires=${input.expiresInSeconds ?? 900}`;
  }
}
