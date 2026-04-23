import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class WasteCalendarService {
  constructor(private readonly prisma: PrismaService) {}
  listByObject(objectId: string) { return this.prisma.client.wasteCalendarEvent.findMany({ where: { objectId } }); }
}
