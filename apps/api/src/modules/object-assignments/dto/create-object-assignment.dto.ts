import { IsBoolean, IsOptional, IsString, IsUUID } from "class-validator";

export class CreateObjectAssignmentDto {
  @IsUUID()
  objectId!: string;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsUUID()
  personId?: string;

  @IsString()
  roleType!: string;

  @IsOptional()
  @IsString()
  activeFrom?: string;

  @IsOptional()
  @IsString()
  activeUntil?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
