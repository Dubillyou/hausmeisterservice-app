import { IsBoolean, IsOptional, IsString, IsUUID } from "class-validator";

export class CreateTaskInstanceDto {
  @IsUUID()
  objectId!: string;

  @IsOptional()
  @IsUUID()
  taskTemplateId?: string;

  @IsString()
  sourceType!: string;

  @IsString()
  taskType!: string;

  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  areaLabel?: string;

  @IsOptional()
  @IsString()
  plannedFor?: string;

  @IsOptional()
  @IsString()
  dueAt?: string;

  @IsOptional()
  @IsUUID()
  assignedPersonId?: string;

  @IsOptional()
  @IsUUID()
  assignedUserId?: string;

  @IsOptional()
  @IsBoolean()
  requiresReview?: boolean;
}
