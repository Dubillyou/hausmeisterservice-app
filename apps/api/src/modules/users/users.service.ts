import { Injectable } from "@nestjs/common";
import { createHash } from "crypto";
import { PrismaService } from "../../common/prisma.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { AuditLoggerService } from "../../domain/services/audit-logger.service";
import { UpdateUserDto } from "./dto/update-user.dto";

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  list() {
    return this.prisma.client.user.findMany({ include: { userRoles: { include: { role: true } }, person: true } });
  }

  findOne(id: string) {
    return this.prisma.client.user.findUnique({ where: { id }, include: { userRoles: { include: { role: true } }, person: true } });
  }

  async create(dto: CreateUserDto) {
    const user = await this.prisma.client.user.create({
      data: {
        email: dto.email,
        personId: dto.personId,
        status: "invited",
        passwordHash: dto.password ? createHash("sha256").update(dto.password).digest("hex") : undefined,
      },
    });
    await this.auditLogger.log({ entityType: "user", entityId: user.id, action: "user.created", afterJson: { email: user.email, personId: user.personId } });
    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    const before = await this.prisma.client.user.findUniqueOrThrow({ where: { id } });
    const user = await this.prisma.client.user.update({
      where: { id },
      data: {
        email: dto.email,
        personId: dto.personId === undefined ? undefined : dto.personId,
        status: dto.status as any,
      },
    });
    await this.auditLogger.log({
      entityType: "user",
      entityId: user.id,
      action: "user.updated",
      beforeJson: { email: before.email, personId: before.personId, status: before.status },
      afterJson: { email: user.email, personId: user.personId, status: user.status },
    });
    return user;
  }

  async assignRole(userId: string, roleId: string) {
    const result = await this.prisma.client.userRole.create({
      data: {
        userId,
        roleId,
      },
    });
    await this.auditLogger.log({
      entityType: "user_role",
      entityId: result.id,
      action: "user.role_assigned",
      afterJson: { roleId },
    });
    return result;
  }
}
