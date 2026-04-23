import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class ContractsService {
  constructor(private readonly prisma: PrismaService) {}
  listByObject(objectId: string) { return this.prisma.client.contract.findMany({ where: { objectId } }); }
}
