import { IsOptional, IsString, IsUUID } from "class-validator";

export class DocumentListQueryDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsUUID()
  taskInstanceId?: string;
}
