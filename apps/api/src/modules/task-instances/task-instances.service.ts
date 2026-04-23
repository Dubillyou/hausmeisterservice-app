import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { CreateTaskInstanceDto } from "./dto/create-task-instance.dto";
import { TaskListQueryDto } from "./dto/task-list-query.dto";
import { TaskWorkflowService } from "../../domain/services/task-workflow.service";
import { SubmissionType } from "@hausmeisterservice/types";

@Injectable()
export class TaskInstancesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workflow: TaskWorkflowService,
  ) {}

  async list(query: TaskListQueryDto) {
    await this.workflow.syncOverdueTasks();
    return this.prisma.client.taskInstance.findMany({
      where: {
        ...(query.objectId ? { objectId: query.objectId } : {}),
        ...(query.status ? { status: query.status as any } : {}),
        ...(query.reviewStatus
          ? {
              submissions: {
                some: {
                  reviewStatus: query.reviewStatus as any,
                },
              },
            }
          : {}),
      },
      orderBy: [{ dueAt: "asc" }, { createdAt: "desc" }],
      include: {
        object: true,
        taskTemplate: true,
        assignedPerson: true,
        actualPerson: true,
        evidence: true,
        submissions: {
          orderBy: { submittedAt: "desc" },
          take: 1,
        },
        protocols: {
          orderBy: [{ createdAt: "desc" }, { versionNumber: "desc" }],
          take: 1,
        },
      },
    });
  }

  listByObject(objectId: string) {
    return this.list({ objectId });
  }

  async findOne(id: string) {
    await this.workflow.syncOverdueTasks();
    return this.prisma.client.taskInstance.findUniqueOrThrow({
      where: { id },
      include: {
        object: true,
        taskTemplate: {
          include: {
            checklistTemplate: {
              include: {
                items: { orderBy: { sortOrder: "asc" } },
              },
            },
          },
        },
        assignedPerson: true,
        actualPerson: true,
        evidence: { orderBy: { createdAt: "asc" } },
        submissions: {
          orderBy: { submittedAt: "desc" },
          include: { protocols: true },
        },
        statusHistory: { orderBy: { createdAt: "asc" } },
        protocols: {
          orderBy: [{ createdAt: "desc" }, { versionNumber: "desc" }],
        },
      },
    });
  }

  create(dto: CreateTaskInstanceDto, actor?: { userId?: string | null; personId?: string | null }) {
    return this.workflow.createTaskInstance({
      objectId: dto.objectId,
      taskTemplateId: dto.taskTemplateId,
      sourceType: dto.sourceType,
      taskType: dto.taskType,
      title: dto.title,
      description: dto.description,
      areaLabel: dto.areaLabel,
      plannedFor: dto.plannedFor ? new Date(dto.plannedFor) : undefined,
      dueAt: dto.dueAt ? new Date(dto.dueAt) : undefined,
      assignedPersonId: dto.assignedPersonId,
      assignedUserId: dto.assignedUserId,
      requiresReview: dto.requiresReview,
      actor,
    });
  }

  start(taskId: string, actor?: { userId?: string | null; personId?: string | null; roles?: string[] }) {
    return this.workflow.startTask(taskId, actor);
  }

  requestReview(taskId: string, actor?: { userId?: string | null; personId?: string | null; roles?: string[] }) {
    return this.workflow.submitTask(
      taskId,
      { submissionType: SubmissionType.REVIEW_REQUEST },
      actor,
    );
  }

  complete(taskId: string, actor?: { userId?: string | null; personId?: string | null; roles?: string[] }) {
    return this.workflow.submitTask(
      taskId,
      { submissionType: SubmissionType.DIRECT_COMPLETION },
      actor,
    );
  }
}
