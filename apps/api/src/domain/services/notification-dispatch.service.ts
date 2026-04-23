import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class NotificationDispatchService {
  constructor(private readonly prisma: PrismaService) {}

  async notifyAdministrationReviewRequired(input: {
    objectId: string;
    taskInstanceId: string;
    taskNumber: string;
    title: string;
  }) {
    const adminUsers = await this.prisma.client.user.findMany({
      where: {
        userRoles: {
          some: {
            role: {
              code: { in: ["superadmin", "administration"] as any },
            },
          },
        },
      },
      select: { id: true },
    });

    if (!adminUsers.length) return;

    await this.prisma.client.notification.createMany({
      data: adminUsers.map((user) => ({
        objectId: input.objectId,
        taskInstanceId: input.taskInstanceId,
        recipientUserId: user.id,
        type: "task_review_required",
        channel: "in_app",
        payload: {
          taskNumber: input.taskNumber,
          title: input.title,
        } as any,
      })),
    });
  }

  async notifySubmissionReviewed(input: {
    objectId: string;
    taskInstanceId: string;
    taskNumber: string;
    title: string;
    decision: "approved" | "rejected";
    recipientUserIds: string[];
  }) {
    if (!input.recipientUserIds.length) return;
    await this.prisma.client.notification.createMany({
      data: input.recipientUserIds.map((recipientUserId) => ({
        objectId: input.objectId,
        taskInstanceId: input.taskInstanceId,
        recipientUserId,
        type: `task_review_${input.decision}`,
        channel: "in_app",
        payload: {
          taskNumber: input.taskNumber,
          title: input.title,
          decision: input.decision,
        } as any,
      })),
    });
  }

  async notifyTaskCompleted(input: {
    objectId: string;
    taskInstanceId: string;
    taskNumber: string;
    title: string;
    recipientUserIds: string[];
  }) {
    if (!input.recipientUserIds.length) return;
    await this.prisma.client.notification.createMany({
      data: input.recipientUserIds.map((recipientUserId) => ({
        objectId: input.objectId,
        taskInstanceId: input.taskInstanceId,
        recipientUserId,
        type: "task_completed",
        channel: "in_app",
        payload: {
          taskNumber: input.taskNumber,
          title: input.title,
        } as any,
      })),
    });
  }

  async notifyTaskOverdue(input: {
    objectId: string;
    taskInstanceId: string;
    taskNumber: string;
    title: string;
    recipientUserIds: string[];
  }) {
    if (!input.recipientUserIds.length) return;
    await this.prisma.client.notification.createMany({
      data: input.recipientUserIds.map((recipientUserId) => ({
        objectId: input.objectId,
        taskInstanceId: input.taskInstanceId,
        recipientUserId,
        type: "task_overdue",
        channel: "in_app",
        payload: {
          taskNumber: input.taskNumber,
          title: input.title,
        } as any,
      })),
    });
  }
}
