import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { CreateTaskTemplateDto } from "./dto/create-task-template.dto";
import { AuditLoggerService } from "../../domain/services/audit-logger.service";

@Injectable()
export class TaskTemplatesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  list() {
    return this.prisma.client.taskTemplate.findMany({
      orderBy: { createdAt: "desc" },
      include: { checklistTemplate: { include: { items: { orderBy: { sortOrder: "asc" } } } } },
    });
  }

  async create(dto: CreateTaskTemplateDto) {
    const template = await this.prisma.client.taskTemplate.create({
      data: {
        code: dto.code,
        name: dto.name,
        sourceModule: dto.sourceModule as any,
        taskType: dto.taskType as any,
        defaultTitle: dto.defaultTitle,
        defaultDescription: dto.defaultDescription,
        requiresReview: dto.requiresReview,
        checklistTemplateId: dto.checklistTemplateId,
        evidenceSchema: dto.evidenceSchema as any,
      },
    });

    await this.auditLogger.log({
      entityType: "task_template",
      entityId: template.id,
      action: "task_template.created",
      afterJson: {
        code: template.code,
        sourceModule: template.sourceModule,
      },
    });

    return template;
  }
}
