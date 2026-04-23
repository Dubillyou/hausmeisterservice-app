import { IsOptional, IsString, IsUUID } from "class-validator";

export class CreateRecurringTaskDto {
  @IsUUID()
  objectId!: string;

  @IsUUID()
  taskTemplateId!: string;

  @IsString()
  sourceModule!: string;

  @IsOptional()
  @IsString()
  titleOverride?: string;

  @IsOptional()
  @IsString()
  descriptionOverride?: string;

  @IsString()
  recurrenceRule!: string;

  @IsString()
  startsAt!: string;

  @IsOptional()
  @IsUUID()
  assignedPersonId?: string;

  @IsOptional()
  @IsUUID()
  assignedUserId?: string;
}
