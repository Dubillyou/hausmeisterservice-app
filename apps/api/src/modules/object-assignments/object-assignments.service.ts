import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { CreateObjectAssignmentDto } from "./dto/create-object-assignment.dto";
import { UpdateObjectAssignmentDto } from "./dto/update-object-assignment.dto";
import { AuditLoggerService } from "../../domain/services/audit-logger.service";

@Injectable()
export class ObjectAssignmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  listByObject(objectId: string) {
    return this.prisma.client.objectAssignment.findMany({ where: { objectId }, include: { person: true, user: true } });
  }

  async create(dto: CreateObjectAssignmentDto) {
    const assignment = await this.prisma.client.objectAssignment.create({
      data: {
        ...dto,
        activeFrom: dto.activeFrom ? new Date(dto.activeFrom) : undefined,
        activeUntil: dto.activeUntil ? new Date(dto.activeUntil) : undefined,
        roleType: dto.roleType as any,
      },
    });
    await this.auditLogger.log({
      objectId: assignment.objectId,
      entityType: "object_assignment",
      entityId: assignment.id,
      action: "assignment.created",
      afterJson: { roleType: assignment.roleType, personId: assignment.personId, userId: assignment.userId },
    });
    return assignment;
  }

  async update(id: string, dto: UpdateObjectAssignmentDto) {
    const before = await this.prisma.client.objectAssignment.findUniqueOrThrow({ where: { id } });
    const assignment = await this.prisma.client.objectAssignment.update({
      where: { id },
      data: {
        ...dto,
        activeFrom: dto.activeFrom ? new Date(dto.activeFrom) : undefined,
        activeUntil: dto.activeUntil ? new Date(dto.activeUntil) : undefined,
        roleType: dto.roleType as any,
      },
    });
    await this.auditLogger.log({
      objectId: assignment.objectId,
      entityType: "object_assignment",
      entityId: assignment.id,
      action: "assignment.updated",
      beforeJson: { roleType: before.roleType, activeFrom: before.activeFrom, activeUntil: before.activeUntil, isActive: before.isActive },
      afterJson: { roleType: assignment.roleType, activeFrom: assignment.activeFrom, activeUntil: assignment.activeUntil, isActive: assignment.isActive },
    });
    return assignment;
  }
}
