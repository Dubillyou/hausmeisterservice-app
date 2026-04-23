import { IsOptional, IsString, IsUUID } from "class-validator";

export class UpdateObjectDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsUUID()
  primaryPersonId?: string | null;

  @IsOptional()
  @IsUUID()
  deputyPersonId?: string | null;
}
