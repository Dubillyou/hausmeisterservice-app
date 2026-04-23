import { IsIn, IsOptional, IsString } from "class-validator";
import { SubmissionType } from "@hausmeisterservice/types";

export class CreateTaskSubmissionDto {
  @IsIn([SubmissionType.REVIEW_REQUEST, SubmissionType.DIRECT_COMPLETION])
  @IsString()
  submissionType!: string;

  @IsOptional()
  @IsString()
  comment?: string;
}
