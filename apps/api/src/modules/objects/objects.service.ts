import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { CreateObjectDto } from "./dto/create-object.dto";
import { AuditLoggerService } from "../../domain/services/audit-logger.service";
import { UpdateObjectDto } from "./dto/update-object.dto";

@Injectable()
export class ObjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  list() {
    return this.prisma.client.object.findMany({
      include: {
        assignments: { include: { person: true, user: true } },
        modules: true,
      },
    });
  }

  findOne(id: string) {
    return this.prisma.client.object.findUnique({
      where: { id },
      include: {
        assignments: { include: { person: true, user: true } },
        modules: true,
        taskInstances: {
          orderBy: [{ dueAt: "desc" }, { createdAt: "desc" }],
        },
      },
    });
  }

  async create(dto: CreateObjectDto) {
    const object = await this.prisma.client.object.create({ data: dto });
    await this.auditLogger.log({
      objectId: object.id,
      entityType: "object",
      entityId: object.id,
      action: "object.created",
      afterJson: { name: object.name, objectNumber: object.objectNumber, type: object.type },
    });
    return object;
  }

  async update(id: string, dto: UpdateObjectDto) {
    const before = await this.prisma.client.object.findUniqueOrThrow({ where: { id } });
    const object = await this.prisma.client.object.update({
      where: { id },
      data: {
        name: dto.name,
        address: dto.address,
        type: dto.type,
        status: dto.status as any,
        notes: dto.notes,
        primaryPersonId: dto.primaryPersonId === undefined ? undefined : dto.primaryPersonId,
        deputyPersonId: dto.deputyPersonId === undefined ? undefined : dto.deputyPersonId,
      },
    });
    await this.auditLogger.log({
      objectId: object.id,
      entityType: "object",
      entityId: object.id,
      action: "object.updated",
      beforeJson: { name: before.name, address: before.address, type: before.type, status: before.status, notes: before.notes },
      afterJson: { name: object.name, address: object.address, type: object.type, status: object.status, notes: object.notes },
    });
    return object;
  }
}
