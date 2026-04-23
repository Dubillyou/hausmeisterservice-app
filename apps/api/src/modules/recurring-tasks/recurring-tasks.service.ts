import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { CreateRecurringTaskDto } from "./dto/create-recurring-task.dto";
import { TaskWorkflowService } from "../../domain/services/task-workflow.service";
import { AuditLoggerService } from "../../domain/services/audit-logger.service";

@Injectable()
export class RecurringTasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workflow: TaskWorkflowService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  listByObject(objectId: string) {
    return this.prisma.client.recurringTask.findMany({
      where: { objectId },
      orderBy: { createdAt: "desc" },
      include: { taskTemplate: true, assignedPerson: true, object: true },
    });
  }

  async create(dto: CreateRecurringTaskDto, actor?: { userId?: string | null; personId?: string | null }) {
    const recurringTask = await this.prisma.client.recurringTask.create({
      data: {
        sourceModule: dto.sourceModule as any,
        objectId: dto.objectId,
        taskTemplateId: dto.taskTemplateId,
        titleOverride: dto.titleOverride,
        descriptionOverride: dto.descriptionOverride,
        recurrenceRule: dto.recurrenceRule,
        startsAt: new Date(dto.startsAt),
        nextRunAt: new Date(dto.startsAt),
        assignedPersonId: dto.assignedPersonId,
        assignedUserId: dto.assignedUserId,
      },
    });

    await this.auditLogger.log({
      actorUserId: actor?.userId,
      actorPersonId: actor?.personId,
      objectId: recurringTask.objectId,
      entityType: "recurring_task",
      entityId: recurringTask.id,
      action: "recurring_task.created",
      afterJson: {
        recurrenceRule: recurringTask.recurrenceRule,
        sourceModule: recurringTask.sourceModule,
      },
    });

    return recurringTask;
  }

  materialize(recurringTaskId: string, actor?: { userId?: string | null; personId?: string | null; roles?: string[] }) {
    return this.workflow.materializeRecurringTask(recurringTaskId, actor);
  }
}
