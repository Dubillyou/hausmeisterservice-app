import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { ProtocolRenderService } from "../../domain/services/protocol-render.service";
import { StorageService } from "../../domain/services/storage.service";

@Injectable()
export class ProtocolsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly renderService: ProtocolRenderService,
    private readonly storage: StorageService,
  ) {}

  async listByObject(objectId: string) {
    const protocols = await this.prisma.client.taskProtocol.findMany({
      where: { objectId },
      orderBy: [{ createdAt: "desc" }, { versionNumber: "desc" }],
      include: {
        taskInstance: true,
        pdfExports: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    return Promise.all(
      protocols.map(async (protocol) => ({
        ...protocol,
        latestPdf: protocol.pdfExports[0]
          ? {
              ...protocol.pdfExports[0],
              downloadUrl: protocol.pdfExports[0].storageKey
                ? await this.storage.getSignedDownloadUrl(protocol.pdfExports[0].storageKey)
                : null,
            }
          : null,
      })),
    );
  }

  async listByTask(taskId: string) {
    const protocols = await this.prisma.client.taskProtocol.findMany({
      where: { taskInstanceId: taskId },
      orderBy: [{ createdAt: "desc" }, { versionNumber: "desc" }],
      include: {
        pdfExports: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });
    return Promise.all(
      protocols.map(async (protocol) => ({
        ...protocol,
        latestPdf: protocol.pdfExports[0]
          ? {
              ...protocol.pdfExports[0],
              downloadUrl: protocol.pdfExports[0].storageKey
                ? await this.storage.getSignedDownloadUrl(protocol.pdfExports[0].storageKey)
                : null,
            }
          : null,
      })),
    );
  }

  async renderTicketPdf(protocolId: string, requestedByUserId?: string) {
    const protocol = await this.prisma.client.taskProtocol.findUniqueOrThrow({
      where: { id: protocolId },
    });
    const rendered = await this.renderService.render({
      objectId: protocol.objectId,
      protocolId,
      exportType: "ticket",
      requestedByUserId,
    });

    return {
      ...rendered,
      downloadUrl: await this.storage.getSignedDownloadUrl(rendered.storageKey),
    };
  }
}
