import { IsOptional, IsString } from "class-validator";

export class ReviewTaskSubmissionDto {
  @IsOptional()
  @IsString()
  comment?: string;
}
