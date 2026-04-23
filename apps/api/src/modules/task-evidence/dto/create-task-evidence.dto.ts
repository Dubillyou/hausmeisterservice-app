import { IsNumber, IsObject, IsOptional, IsString, IsUUID } from "class-validator";

export class CreateTaskEvidenceDto {
  @IsString()
  evidenceType!: string;

  @IsOptional()
  @IsString()
  photoKind?: string;

  @IsOptional()
  @IsString()
  checklistItemKey?: string;

  @IsOptional()
  @IsString()
  commentText?: string;

  @IsOptional()
  @IsObject()
  valueJson?: Record<string, unknown>;

  @IsOptional()
  @IsUUID()
  documentId?: string;

  @IsOptional()
  @IsString()
  storageKey?: string;

  @IsOptional()
  @IsString()
  fileName?: string;

  @IsOptional()
  @IsString()
  mimeType?: string;

  @IsOptional()
  @IsNumber()
  fileSizeBytes?: number;

  @IsOptional()
  @IsString()
  capturedAt?: string;

  @IsOptional()
  @IsString()
  contentBase64?: string;
}
