import { BadRequestException, Injectable } from "@nestjs/common";
import path from "path";
import { LocalStorageAdapter, S3StorageAdapter, StorageAdapter } from "@hausmeisterservice/storage";

@Injectable()
export class StorageService {
  private readonly adapter: StorageAdapter;
  private readonly driver: string;

  constructor() {
    this.driver = process.env.STORAGE_DRIVER ?? "local";
    if (this.driver === "s3") {
      this.adapter = new S3StorageAdapter(process.env.STORAGE_BUCKET ?? "hausmeisterservice-dev");
      return;
    }

    const rootPath = path.resolve(
      process.cwd(),
      process.env.STORAGE_LOCAL_ROOT ?? ".local-storage",
    );
    const baseUrl = process.env.APP_BASE_URL ?? `http://localhost:${process.env.PORT ?? "3001"}`;
    const signingSecret = process.env.STORAGE_SIGNING_SECRET ?? "storage-signing-secret";
    this.adapter = new LocalStorageAdapter({
      rootPath,
      baseUrl,
      signingSecret,
    });
  }

  getAdapter(): StorageAdapter {
    return this.adapter;
  }

  buildObjectDocumentKey(objectNumber: string, category: string, fileName: string): string {
    return `objects/${objectNumber}/${category}/${this.sanitizeFileName(fileName)}`;
  }

  buildTaskEvidenceKey(objectNumber: string, taskNumber: string, fileName: string): string {
    return `objects/${objectNumber}/evidence/${taskNumber}/${this.sanitizeFileName(fileName)}`;
  }

  buildProtocolPdfKey(objectNumber: string, protocolNumber: string, versionNumber: number): string {
    return `objects/${objectNumber}/protocols/${protocolNumber}/v${versionNumber}/${protocolNumber}-v${versionNumber}.pdf`;
  }

  async uploadBase64(input: {
    key: string;
    base64Content: string;
    contentType?: string;
  }) {
    const body = Buffer.from(input.base64Content, "base64");
    return this.adapter.upload({
      key: input.key,
      body,
      contentType: input.contentType,
    });
  }

  async uploadBuffer(input: {
    key: string;
    buffer: Buffer;
    contentType?: string;
  }) {
    return this.adapter.upload({
      key: input.key,
      body: input.buffer,
      contentType: input.contentType,
    });
  }

  async download(key: string) {
    return this.adapter.download(key);
  }

  async getSignedDownloadUrl(key: string, expiresInSeconds = 900) {
    return this.adapter.getSignedDownloadUrl({ key, expiresInSeconds });
  }

  verifySignedDownloadUrl(key: string, expires: number, signature: string) {
    if (this.driver !== "local") {
      throw new BadRequestException("Signed download verification is only implemented for local storage");
    }
    const localAdapter = this.adapter as LocalStorageAdapter;
    return localAdapter.verifySignature(key, expires, signature);
  }

  private sanitizeFileName(fileName: string) {
    return fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  }
}
