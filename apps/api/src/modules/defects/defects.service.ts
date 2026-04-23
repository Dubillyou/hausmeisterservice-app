import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class DefectsService {
  constructor(private readonly prisma: PrismaService) {}
  listByObject(objectId: string) { return this.prisma.client.defect.findMany({ where: { objectId } }); }
}
