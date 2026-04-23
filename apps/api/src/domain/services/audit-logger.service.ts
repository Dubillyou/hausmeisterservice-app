import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class AuditLoggerService {
  constructor(private readonly prisma: PrismaService) {}

  async log(input: {
    actorUserId?: string | null;
    actorPersonId?: string | null;
    objectId?: string | null;
    entityType: string;
    entityId?: string | null;
    action: string;
    beforeJson?: Record<string, unknown> | null;
    afterJson?: Record<string, unknown> | null;
  }) {
    return this.prisma.client.auditLog.create({
      data: {
        actorUserId: input.actorUserId ?? undefined,
        actorPersonId: input.actorPersonId ?? undefined,
        objectId: input.objectId ?? undefined,
        entityType: input.entityType,
        entityId: input.entityId ?? undefined,
        action: input.action,
        beforeJson: (input.beforeJson as any) ?? undefined,
        afterJson: (input.afterJson as any) ?? undefined,
      },
    });
  }
}
