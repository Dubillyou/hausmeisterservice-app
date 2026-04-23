import { Injectable } from "@nestjs/common";

@Injectable()
export class DataRoomService {
  buildObjectArchivePath(objectNumber: string, category: string, fileName: string): string {
    return `objects/${objectNumber}/${category}/${fileName}`;
  }

  buildEvidenceArchivePath(objectNumber: string, taskNumber: string, fileName: string): string {
    return `objects/${objectNumber}/evidence/${taskNumber}/${fileName}`;
  }

  buildProtocolArchivePath(objectNumber: string, protocolNumber: string, fileName: string): string {
    return `objects/${objectNumber}/protocols/${protocolNumber}/${fileName}`;
  }

  buildPdfArchivePath(objectNumber: string, exportType: string, fileName: string): string {
    return `objects/${objectNumber}/pdf/${exportType}/${fileName}`;
  }
}
