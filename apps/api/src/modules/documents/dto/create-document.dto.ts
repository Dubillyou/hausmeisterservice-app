import { IsNumber, IsOptional, IsString, IsUUID } from "class-validator";

export class CreateDocumentDto {
  @IsUUID()
  objectId!: string;

  @IsString()
  category!: string;

  @IsString()
  title!: string;

  @IsString()
  fileName!: string;

  @IsOptional()
  @IsString()
  mimeType?: string;

  @IsOptional()
  @IsNumber()
  fileSizeBytes?: number;

  @IsOptional()
  @IsUUID()
  taskInstanceId?: string;

  @IsOptional()
  @IsUUID()
  contractId?: string;

  @IsOptional()
  @IsUUID()
  defectId?: string;

  @IsOptional()
  @IsString()
  contentBase64?: string;

  @IsOptional()
  @IsString()
  storageKey?: string;
}
