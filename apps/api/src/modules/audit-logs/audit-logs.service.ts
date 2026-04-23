import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class AuditLogsService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.client.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  }
}
