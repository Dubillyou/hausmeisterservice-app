export interface PdfRenderRequest {
  objectId: string;
  protocolId?: string;
  exportType: "ticket" | "object_period" | "person_period" | "task_type_period";
  requestedByUserId?: string;
}

export interface ProtocolPdfService {
  render(request: PdfRenderRequest): Promise<{
    storageKey: string;
    fileName: string;
    pdfExportId?: string;
    documentId?: string;
  }>;
}

export interface AggregatePdfService {
  renderAggregate(request: PdfRenderRequest): Promise<{
    storageKey: string;
    fileName: string;
    pdfExportId?: string;
    documentId?: string;
  }>;
}
