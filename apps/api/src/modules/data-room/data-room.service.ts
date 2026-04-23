import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { StorageService } from "../../domain/services/storage.service";
import { DataRoomQueryDto } from "./dto/data-room-query.dto";

@Injectable()
export class DataRoomArchiveService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async getObjectArchive(objectId: string, query: DataRoomQueryDto) {
    const objectRecord = await this.prisma.client.object.findUniqueOrThrow({
      where: { id: objectId },
    });
    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;
    const search = query.search?.toLowerCase();

    const [protocols, documents, evidences, pdfExports] = await Promise.all([
      this.prisma.client.taskProtocol.findMany({
        where: {
          objectId,
          ...(from || to
            ? {
                createdAt: {
                  ...(from ? { gte: from } : {}),
                  ...(to ? { lte: to } : {}),
                },
              }
            : {}),
        },
        orderBy: { createdAt: "desc" },
        include: {
          taskInstance: true,
          pdfExports: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      }),
      this.prisma.client.document.findMany({
        where: {
          objectId,
          ...(from || to
            ? {
                createdAt: {
                  ...(from ? { gte: from } : {}),
                  ...(to ? { lte: to } : {}),
                },
              }
            : {}),
        },
        orderBy: { createdAt: "desc" },
        include: {
          taskInstance: true,
        },
      }),
      this.prisma.client.taskEvidence.findMany({
        where: {
          objectId,
          storageKey: { not: null },
          ...(from || to
            ? {
                createdAt: {
                  ...(from ? { gte: from } : {}),
                  ...(to ? { lte: to } : {}),
                },
              }
            : {}),
        },
        orderBy: { createdAt: "desc" },
        include: {
          taskInstance: true,
        },
      }),
      this.prisma.client.pdfExport.findMany({
        where: {
          objectId,
          ...(from || to
            ? {
                createdAt: {
                  ...(from ? { gte: from } : {}),
                  ...(to ? { lte: to } : {}),
                },
              }
            : {}),
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const protocolEntries = await Promise.all(
      protocols.map(async (protocol) => ({
        entryType: "protocol",
        category: "protocol",
        id: protocol.id,
        title: protocol.protocolNumber,
        createdAt: protocol.createdAt,
        taskNumber: protocol.taskInstance?.taskNumber ?? null,
        status: protocol.statusSnapshot,
        downloadUrl: protocol.pdfExports[0]?.storageKey
          ? await this.storage.getSignedDownloadUrl(protocol.pdfExports[0].storageKey)
          : null,
        metadata: {
          protocolType: protocol.protocolType,
          versionNumber: protocol.versionNumber,
          pdfExportId: protocol.pdfExports[0]?.id ?? null,
        },
      })),
    );

    const documentEntries = await Promise.all(
      documents.map(async (document) => ({
        entryType: "document",
        category: document.category,
        id: document.id,
        title: document.title,
        createdAt: document.createdAt,
        taskNumber: document.taskInstance?.taskNumber ?? null,
        status: document.archiveStatus,
        downloadUrl: await this.storage.getSignedDownloadUrl(document.storageKey),
        metadata: {
          fileName: document.fileName,
          mimeType: document.mimeType,
          storageKey: document.storageKey,
        },
      })),
    );

    const evidenceEntries = await Promise.all(
      evidences.map(async (evidence) => ({
        entryType: "evidence",
        category: "evidence",
        id: evidence.id,
        title: evidence.fileName ?? `${evidence.evidenceType}`,
        createdAt: evidence.createdAt,
        taskNumber: evidence.taskInstance?.taskNumber ?? null,
        status: evidence.evidenceType,
        downloadUrl: evidence.storageKey
          ? await this.storage.getSignedDownloadUrl(evidence.storageKey)
          : null,
        metadata: {
          evidenceType: evidence.evidenceType,
          photoKind: evidence.photoKind,
          mimeType: evidence.mimeType,
          storageKey: evidence.storageKey,
        },
      })),
    );

    const pdfEntries = await Promise.all(
      pdfExports.map(async (pdf) => ({
        entryType: "pdf_export",
        category: "pdf",
        id: pdf.id,
        title: pdf.fileName,
        createdAt: pdf.createdAt,
        taskNumber: null,
        status: pdf.status,
        downloadUrl: pdf.storageKey ? await this.storage.getSignedDownloadUrl(pdf.storageKey) : null,
        metadata: {
          exportType: pdf.exportType,
          storageKey: pdf.storageKey,
        },
      })),
    );

    const entries = [...protocolEntries, ...documentEntries, ...evidenceEntries, ...pdfEntries]
      .filter((entry) => {
        if (query.category && query.category !== "all") {
          if (query.category === "document" && entry.entryType !== "document") {
            return false;
          }
          if (query.category !== "document" && entry.category !== query.category) {
            return false;
          }
        }
        if (!search) {
          return true;
        }
        if (query.category === "document" && entry.entryType !== "document") {
          return false;
        }
        return JSON.stringify(entry).toLowerCase().includes(search);
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return {
      object: {
        id: objectRecord.id,
        objectNumber: objectRecord.objectNumber,
        name: objectRecord.name,
      },
      counts: {
        total: entries.length,
        protocols: protocolEntries.length,
        documents: documentEntries.length,
        evidences: evidenceEntries.length,
        pdfExports: pdfEntries.length,
      },
      entries,
    };
  }
}
