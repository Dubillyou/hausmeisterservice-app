import { IsOptional, IsString, IsUUID } from "class-validator";

export class TaskListQueryDto {
  @IsOptional()
  @IsUUID()
  objectId?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  reviewStatus?: string;
}
