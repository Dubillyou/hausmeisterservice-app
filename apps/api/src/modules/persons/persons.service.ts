import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { CreatePersonDto } from "./dto/create-person.dto";
import { UpdatePersonDto } from "./dto/update-person.dto";
import { AuditLoggerService } from "../../domain/services/audit-logger.service";

@Injectable()
export class PersonsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  list() {
    return this.prisma.client.person.findMany({ include: { user: true } });
  }

  findOne(id: string) {
    return this.prisma.client.person.findUnique({ where: { id }, include: { user: true } });
  }

  async create(dto: CreatePersonDto) {
    const person = await this.prisma.client.person.create({ data: dto });
    await this.auditLogger.log({
      entityType: "person",
      entityId: person.id,
      action: "person.created",
      afterJson: { displayName: person.displayName, kind: person.kind },
    });
    return person;
  }

  async update(id: string, dto: UpdatePersonDto) {
    const before = await this.prisma.client.person.findUniqueOrThrow({ where: { id } });
    const person = await this.prisma.client.person.update({ where: { id }, data: dto });
    await this.auditLogger.log({
      entityType: "person",
      entityId: person.id,
      action: "person.updated",
      beforeJson: { displayName: before.displayName, email: before.email, isActive: before.isActive },
      afterJson: { displayName: person.displayName, email: person.email, isActive: person.isActive },
    });
    return person;
  }
}
