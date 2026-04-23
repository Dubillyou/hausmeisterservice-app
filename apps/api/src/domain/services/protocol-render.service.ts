import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { AggregatePdfService, PdfRenderRequest, ProtocolPdfService } from "@hausmeisterservice/pdf";
import { StorageService } from "./storage.service";

@Injectable()
export class ProtocolRenderService implements ProtocolPdfService, AggregatePdfService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async render(request: PdfRenderRequest) {
    const protocol = await this.prisma.client.taskProtocol.findUniqueOrThrow({
      where: { id: request.protocolId },
      include: {
        object: true,
        taskInstance: true,
      },
    });

    const fileName = `${protocol.protocolNumber}-v${protocol.versionNumber}.pdf`;
    const storageKey = this.storage.buildProtocolPdfKey(
      protocol.object.objectNumber,
      protocol.protocolNumber,
      protocol.versionNumber,
    );

    const pdfBuffer = this.generateSimplePdf([
      `Protokoll ${protocol.protocolNumber}`,
      `Objekt: ${protocol.object.objectNumber} ${protocol.object.name}`,
      `Status-Snapshot: ${protocol.statusSnapshot}`,
      `Ticket: ${protocol.taskInstance?.taskNumber ?? "-"}`,
      `Typ: ${protocol.protocolType}`,
      "",
      ...this.flattenProtocolData(protocol.protocolData as Record<string, unknown>),
    ]);

    await this.storage.uploadBuffer({
      key: storageKey,
      buffer: pdfBuffer,
      contentType: "application/pdf",
    });

    const pdfExport = await this.prisma.client.pdfExport.create({
      data: {
        objectId: protocol.objectId,
        taskInstanceId: protocol.taskInstanceId,
        protocolId: protocol.id,
        exportType: request.exportType,
        status: "completed",
        storageKey,
        fileName,
        requestedByUserId: request.requestedByUserId,
        finishedAt: new Date(),
      },
    });

    const document = await this.prisma.client.document.create({
      data: {
        objectId: protocol.objectId,
        taskInstanceId: protocol.taskInstanceId,
        category: "protocol",
        title: `${protocol.protocolNumber} PDF`,
        storageKey,
        fileName,
        mimeType: "application/pdf",
        fileSizeBytes: pdfBuffer.byteLength,
        uploadedByUserId: request.requestedByUserId,
      },
    });

    return {
      storageKey,
      fileName,
      pdfExportId: pdfExport.id,
      documentId: document.id,
    };
  }

  async renderAggregate(request: PdfRenderRequest) {
    const fileName = `${request.exportType}.pdf`;
    const storageKey = `objects/${request.objectId}/reports/${fileName}`;
    const pdfBuffer = this.generateSimplePdf([
      `Sammelreport`,
      `Objekt-ID: ${request.objectId}`,
      `Typ: ${request.exportType}`,
      `Erstellt: ${new Date().toISOString()}`,
    ]);
    await this.storage.uploadBuffer({
      key: storageKey,
      buffer: pdfBuffer,
      contentType: "application/pdf",
    });

    const pdfExport = await this.prisma.client.pdfExport.create({
      data: {
        objectId: request.objectId,
        exportType: request.exportType,
        status: "completed",
        storageKey,
        fileName,
        requestedByUserId: request.requestedByUserId,
        finishedAt: new Date(),
      },
    });

    return {
      storageKey,
      fileName,
      pdfExportId: pdfExport.id,
    };
  }

  private flattenProtocolData(data: Record<string, unknown>, prefix = ""): string[] {
    return Object.entries(data).flatMap(([key, value]) => {
      const nextKey = prefix ? `${prefix}.${key}` : key;
      if (Array.isArray(value)) {
        return value.length
          ? value.flatMap((item, index) =>
              typeof item === "object" && item !== null
                ? this.flattenProtocolData(item as Record<string, unknown>, `${nextKey}[${index}]`)
                : [`${nextKey}[${index}]: ${String(item)}`],
            )
          : [`${nextKey}: []`];
      }
      if (value && typeof value === "object") {
        return this.flattenProtocolData(value as Record<string, unknown>, nextKey);
      }
      return [`${nextKey}: ${value ?? ""}`];
    });
  }

  private generateSimplePdf(lines: string[]) {
    const sanitizedLines = lines.map((line) =>
      line
        .replace(/\\/g, "\\\\")
        .replace(/\(/g, "\\(")
        .replace(/\)/g, "\\)"),
    );
    const streamLines = ["BT", "/F1 12 Tf", "50 780 Td", "14 TL"];
    sanitizedLines.forEach((line, index) => {
      if (index === 0) {
        streamLines.push(`(${line}) Tj`);
      } else {
        streamLines.push("T*");
        streamLines.push(`(${line}) Tj`);
      }
    });
    streamLines.push("ET");

    const contentStream = streamLines.join("\n");
    const objects = [
      "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj",
      "2 0 obj\n<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj",
      "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj",
      "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj",
      `5 0 obj\n<< /Length ${Buffer.byteLength(contentStream, "utf8")} >>\nstream\n${contentStream}\nendstream\nendobj`,
    ];

    let pdf = "%PDF-1.4\n";
    const offsets: number[] = [];
    for (const object of objects) {
      offsets.push(Buffer.byteLength(pdf, "utf8"));
      pdf += `${object}\n`;
    }
    const xrefOffset = Buffer.byteLength(pdf, "utf8");
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += "0000000000 65535 f \n";
    offsets.forEach((offset) => {
      pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
    });
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    return Buffer.from(pdf, "utf8");
  }
}
