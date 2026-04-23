import { IsArray, IsBoolean, IsOptional, IsString, ValidateNested } from "class-validator";
import { Type } from "class-transformer";

class ObjectModuleItemDto {
  @IsString()
  moduleType!: string;

  @IsBoolean()
  enabled!: boolean;

  @IsOptional()
  configJson?: Record<string, unknown>;
}

export class UpdateObjectModulesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ObjectModuleItemDto)
  modules!: ObjectModuleItemDto[];
}
