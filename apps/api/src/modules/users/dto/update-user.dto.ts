import { IsEmail, IsOptional, IsString, IsUUID } from "class-validator";

export class UpdateUserDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsUUID()
  personId?: string | null;

  @IsOptional()
  @IsString()
  status?: string;
}
