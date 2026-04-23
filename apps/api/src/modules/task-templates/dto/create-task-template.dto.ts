import { IsBoolean, IsObject, IsOptional, IsString } from "class-validator";

export class CreateTaskTemplateDto {
  @IsString()
  code!: string;

  @IsString()
  name!: string;

  @IsString()
  sourceModule!: string;

  @IsString()
  taskType!: string;

  @IsString()
  defaultTitle!: string;

  @IsOptional()
  @IsString()
  defaultDescription?: string;

  @IsOptional()
  @IsString()
  checklistTemplateId?: string;

  @IsOptional()
  @IsObject()
  evidenceSchema?: Record<string, unknown>;

  @IsBoolean()
  requiresReview!: boolean;
}
