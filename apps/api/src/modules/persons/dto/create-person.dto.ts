import { IsEnum, IsOptional, IsString } from "class-validator";
import { PersonKind } from "@hausmeisterservice/types";

export class CreatePersonDto {
  @IsString()
  personNumber!: string;

  @IsEnum(PersonKind)
  kind!: PersonKind;

  @IsString()
  firstName!: string;

  @IsString()
  lastName!: string;

  @IsString()
  displayName!: string;

  @IsOptional()
  @IsString()
  email?: string;
}
