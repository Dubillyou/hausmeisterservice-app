import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { CreateTaskSubmissionDto } from "./dto/create-task-submission.dto";
import { ReviewTaskSubmissionDto } from "./dto/review-task-submission.dto";
import { SubmissionType } from "@hausmeisterservice/types";
import { TaskWorkflowService } from "../../domain/services/task-workflow.service";

@Injectable()
export class TaskSubmissionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workflow: TaskWorkflowService,
  ) {}

  list(taskId: string) {
    return this.prisma.client.taskSubmission.findMany({
      where: { taskInstanceId: taskId },
      orderBy: { submittedAt: "desc" },
      include: {
        protocols: {
          orderBy: [{ createdAt: "desc" }, { versionNumber: "desc" }],
        },
      },
    });
  }

  create(
    taskId: string,
    dto: CreateTaskSubmissionDto,
    actor?: { userId?: string | null; personId?: string | null; roles?: string[] },
  ) {
    return this.workflow.submitTask(
      taskId,
      {
        submissionType: dto.submissionType as SubmissionType,
        comment: dto.comment,
      },
      actor,
    );
  }

  reviewQueue() {
    return this.workflow.listReviewQueue();
  }

  approve(
    submissionId: string,
    dto: ReviewTaskSubmissionDto,
    actor: { userId?: string | null; personId?: string | null; roles?: string[] },
  ) {
    return this.workflow.approveSubmission(submissionId, actor, dto.comment);
  }

  reject(
    submissionId: string,
    dto: ReviewTaskSubmissionDto,
    actor: { userId?: string | null; personId?: string | null; roles?: string[] },
  ) {
    return this.workflow.rejectSubmission(submissionId, actor, dto.comment ?? "");
  }
}
