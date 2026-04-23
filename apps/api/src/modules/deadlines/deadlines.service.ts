import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class DeadlinesService {
  constructor(private readonly prisma: PrismaService) {}
  listByObject(objectId: string) { return this.prisma.client.deadline.findMany({ where: { objectId } }); }
}
