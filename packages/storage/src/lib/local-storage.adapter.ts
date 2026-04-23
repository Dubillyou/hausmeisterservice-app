import { createHmac } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import {
  StorageAdapter,
  StorageDownloadResult,
  StorageSignedUrlRequest,
  StorageUploadRequest,
} from "./storage.types";

type LocalStorageAdapterOptions = {
  rootPath: string;
  baseUrl: string;
  signingSecret: string;
};

export class LocalStorageAdapter implements StorageAdapter {
  constructor(private readonly options: LocalStorageAdapterOptions) {}

  async upload(input: StorageUploadRequest): Promise<{ key: string }> {
    const targetPath = this.resolvePath(input.key);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, input.body);
    await fs.writeFile(
      this.resolveMetaPath(input.key),
      JSON.stringify(
        {
          contentType: input.contentType ?? "application/octet-stream",
          uploadedAt: new Date().toISOString(),
        },
        null,
        2,
      ),
      "utf8",
    );
    return { key: input.key };
  }

  async download(key: string): Promise<StorageDownloadResult> {
    const body = await fs.readFile(this.resolvePath(key));
    let contentType = "application/octet-stream";
    try {
      const metadata = JSON.parse(await fs.readFile(this.resolveMetaPath(key), "utf8")) as {
        contentType?: string;
      };
      contentType = metadata.contentType ?? contentType;
    } catch {
      // fall back to default content type
    }

    return { body, contentType };
  }

  async remove(key: string): Promise<void> {
    await fs.rm(this.resolvePath(key), { force: true });
    await fs.rm(this.resolveMetaPath(key), { force: true });
  }

  async getSignedDownloadUrl(input: StorageSignedUrlRequest): Promise<string> {
    const expires = Math.floor(Date.now() / 1000) + (input.expiresInSeconds ?? 900);
    const signature = this.sign(input.key, expires);
    return `${this.options.baseUrl}/api/v1/storage/download?key=${encodeURIComponent(input.key)}&expires=${expires}&signature=${signature}`;
  }

  async getSignedUploadUrl(input: StorageSignedUrlRequest): Promise<string> {
    const expires = Math.floor(Date.now() / 1000) + (input.expiresInSeconds ?? 900);
    const signature = this.sign(input.key, expires);
    return `${this.options.baseUrl}/api/v1/storage/upload?key=${encodeURIComponent(input.key)}&expires=${expires}&signature=${signature}`;
  }

  verifySignature(key: string, expires: number, signature: string): boolean {
    if (expires < Math.floor(Date.now() / 1000)) {
      return false;
    }
    return this.sign(key, expires) === signature;
  }

  private sign(key: string, expires: number) {
    return createHmac("sha256", this.options.signingSecret)
      .update(`${key}:${expires}`)
      .digest("hex");
  }

  private resolvePath(key: string) {
    const normalized = key.replace(/^[/\\]+/, "");
    return path.resolve(this.options.rootPath, normalized);
  }

  private resolveMetaPath(key: string) {
    return `${this.resolvePath(key)}.meta.json`;
  }
}
