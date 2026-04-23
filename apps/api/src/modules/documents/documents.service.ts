import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { CreateDocumentDto } from "./dto/create-document.dto";
import { AuditLoggerService } from "../../domain/services/audit-logger.service";
import { StorageService } from "../../domain/services/storage.service";
import { DocumentListQueryDto } from "./dto/document-list-query.dto";

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogger: AuditLoggerService,
    private readonly storage: StorageService,
  ) {}

  async listByObject(objectId: string, query: DocumentListQueryDto) {
    const documents = await this.prisma.client.document.findMany({
      where: {
        objectId,
        ...(query.category ? { category: query.category as any } : {}),
        ...(query.taskInstanceId ? { taskInstanceId: query.taskInstanceId } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        taskInstance: true,
        contract: true,
        defect: true,
      },
    });

    return Promise.all(
      documents.map(async (document) => ({
        ...document,
        downloadUrl: await this.storage.getSignedDownloadUrl(document.storageKey),
      })),
    );
  }

  async create(
    dto: CreateDocumentDto,
    actor?: { userId?: string | null; personId?: string | null },
  ) {
    const objectRecord = await this.prisma.client.object.findUniqueOrThrow({
      where: { id: dto.objectId },
    });

    let storageKey = dto.storageKey;
    if (!storageKey) {
      if (!dto.contentBase64) {
        throw new BadRequestException("Either storageKey or contentBase64 is required");
      }
      storageKey = this.storage.buildObjectDocumentKey(
        objectRecord.objectNumber,
        dto.category.toLowerCase(),
        dto.fileName,
      );
      await this.storage.uploadBase64({
        key: storageKey,
        base64Content: dto.contentBase64,
        contentType: dto.mimeType,
      });
    }

    const fileSizeBytes =
      dto.fileSizeBytes ??
      (dto.contentBase64 ? Buffer.from(dto.contentBase64, "base64").byteLength : undefined);

    const document = await this.prisma.client.document.create({
      data: {
        objectId: dto.objectId,
        taskInstanceId: dto.taskInstanceId,
        contractId: dto.contractId,
        defectId: dto.defectId,
        category: dto.category as any,
        title: dto.title,
        storageKey,
        fileName: dto.fileName,
        mimeType: dto.mimeType,
        fileSizeBytes,
        uploadedByUserId: actor?.userId ?? undefined,
      },
    });

    await this.auditLogger.log({
      actorUserId: actor?.userId,
      actorPersonId: actor?.personId,
      objectId: document.objectId,
      entityType: "document",
      entityId: document.id,
      action: "document.created",
      afterJson: {
        category: document.category,
        fileName: document.fileName,
        storageKey: document.storageKey,
      },
    });

    return {
      ...document,
      downloadUrl: await this.storage.getSignedDownloadUrl(document.storageKey),
    };
  }
}
