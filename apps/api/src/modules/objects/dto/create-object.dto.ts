import { IsOptional, IsString, IsUUID } from "class-validator";

export class CreateObjectDto {
  @IsString()
  objectNumber!: string;

  @IsString()
  name!: string;

  @IsString()
  address!: string;

  @IsString()
  type!: string;

  @IsOptional()
  @IsUUID()
  primaryPersonId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
