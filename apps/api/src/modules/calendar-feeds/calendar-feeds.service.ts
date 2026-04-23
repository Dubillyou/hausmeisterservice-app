import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { CalendarFeedsDomainService } from "../../domain/services/calendar-feeds-domain.service";
import { AuditLoggerService } from "../../domain/services/audit-logger.service";

@Injectable()
export class CalendarFeedsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly domainService: CalendarFeedsDomainService,
    private readonly auditLogger: AuditLoggerService,
  ) {}

  list() {
    return this.prisma.client.calendarFeed.findMany();
  }

  async createUserFeed(userId: string) {
    const token = this.domainService.createFeedToken();
    const feed = await this.prisma.client.calendarFeed.create({
      data: {
        userId,
        secretTokenHash: token.tokenHash,
        tokenHint: token.tokenHint,
      },
    });
    await this.auditLogger.log({ actorUserId: userId, entityType: "calendar_feed", entityId: feed.id, action: "calendar_feed.created" });
    return { ...feed, token: token.token };
  }

  async revoke(feedId: string) {
    const feed = await this.prisma.client.calendarFeed.update({
      where: { id: feedId },
      data: { isActive: false, revokedAt: new Date() },
    });
    await this.auditLogger.log({
      actorUserId: feed.userId ?? undefined,
      objectId: feed.objectId ?? undefined,
      entityType: "calendar_feed",
      entityId: feed.id,
      action: "calendar_feed.revoked",
    });
    return feed;
  }
}
