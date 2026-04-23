import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { AuditLoggerService } from "../../domain/services/audit-logger.service";
import { UpdateObjectModulesDto } from "./dto/update-object-modules.dto";

@Injectable()
export class ObjectModulesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  listByObject(objectId: string) {
    return this.prisma.client.objectModule.findMany({ where: { objectId } });
  }

  async replaceModules(objectId: string, dto: UpdateObjectModulesDto) {
    const before = await this.prisma.client.objectModule.findMany({ where: { objectId } });

    await this.prisma.client.$transaction(async (tx) => {
      await tx.objectModule.deleteMany({ where: { objectId } });
      for (const moduleItem of dto.modules) {
        await tx.objectModule.create({
          data: {
            objectId,
            moduleType: moduleItem.moduleType as any,
            enabled: moduleItem.enabled,
            configJson: (moduleItem.configJson as any) ?? {},
          },
        });
      }
    });

    const after = await this.prisma.client.objectModule.findMany({ where: { objectId } });
    await this.auditLogger.log({
      objectId,
      entityType: "object_module",
      action: "object.modules_replaced",
      beforeJson: { modules: before.map((item) => ({ moduleType: item.moduleType, enabled: item.enabled })) },
      afterJson: { modules: after.map((item) => ({ moduleType: item.moduleType, enabled: item.enabled })) },
    });

    return after;
  }
}
