import { IsBoolean, IsOptional, IsString, IsUUID } from "class-validator";

export class UpdateObjectAssignmentDto {
  @IsOptional()
  @IsUUID()
  personId?: string | null;

  @IsOptional()
  @IsUUID()
  userId?: string | null;

  @IsOptional()
  @IsString()
  roleType?: string;

  @IsOptional()
  @IsString()
  activeFrom?: string;

  @IsOptional()
  @IsString()
  activeUntil?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
