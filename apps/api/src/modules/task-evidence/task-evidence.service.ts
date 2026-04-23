import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { CreateTaskEvidenceDto } from "./dto/create-task-evidence.dto";
import { TaskWorkflowService } from "../../domain/services/task-workflow.service";

@Injectable()
export class TaskEvidenceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workflow: TaskWorkflowService,
  ) {}

  listByTask(taskId: string) {
    return this.prisma.client.taskEvidence.findMany({
      where: { taskInstanceId: taskId },
      orderBy: { createdAt: "asc" },
    });
  }

  create(
    taskId: string,
    dto: CreateTaskEvidenceDto,
    actor?: { userId?: string | null; personId?: string | null; roles?: string[] },
  ) {
    return this.workflow.addEvidence(
      taskId,
      {
        evidenceType: dto.evidenceType,
        photoKind: dto.photoKind,
        checklistItemKey: dto.checklistItemKey,
        commentText: dto.commentText,
        valueJson: dto.valueJson,
        documentId: dto.documentId,
        storageKey: dto.storageKey,
        fileName: dto.fileName,
        mimeType: dto.mimeType,
        fileSizeBytes: dto.fileSizeBytes,
        capturedAt: dto.capturedAt ? new Date(dto.capturedAt) : undefined,
        contentBase64: dto.contentBase64,
      },
      actor,
    );
  }
}
