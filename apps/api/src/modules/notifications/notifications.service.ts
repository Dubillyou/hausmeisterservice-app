import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  list(recipientUserId?: string) {
    return this.prisma.client.notification.findMany({
      where: recipientUserId ? { recipientUserId } : undefined,
      orderBy: { createdAt: "desc" },
    });
  }
}
