import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import {
  ReviewStatus,
  SubmissionType,
  SystemRoleCode,
  TaskEvidenceType,
  TaskStatus,
} from "@hausmeisterservice/types";
import { buildTaskNumber } from "@hausmeisterservice/utils";
import { CompletionValidationService } from "./completion-validation.service";
import { AuditLoggerService } from "./audit-logger.service";
import { TaskProtocolSnapshotService } from "./task-protocol-snapshot.service";
import { StorageService } from "./storage.service";
import { DataRoomService } from "./data-room.service";
import { NotificationDispatchService } from "./notification-dispatch.service";

type ActorContext = {
  userId?: string | null;
  personId?: string | null;
  roles?: string[];
};

type SubmissionInput = {
  submissionType: SubmissionType;
  comment?: string;
};

@Injectable()
export class TaskWorkflowService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly completionValidation: CompletionValidationService,
    private readonly auditLogger: AuditLoggerService,
    private readonly protocolSnapshots: TaskProtocolSnapshotService,
    private readonly storage: StorageService,
    private readonly dataRoom: DataRoomService,
    private readonly notifications: NotificationDispatchService,
  ) {}

  async createTaskInstance(input: {
    objectId: string;
    taskTemplateId?: string;
    recurringTaskId?: string;
    sourceType: string;
    taskType: string;
    title: string;
    description?: string;
    areaLabel?: string;
    plannedFor?: Date | null;
    dueAt?: Date | null;
    assignedPersonId?: string | null;
    assignedUserId?: string | null;
    requiresReview?: boolean;
    actor?: ActorContext;
  }) {
    const count = await this.prisma.client.taskInstance.count();
    const initialStatus =
      input.plannedFor && input.plannedFor.getTime() > Date.now()
        ? TaskStatus.PLANNED
        : TaskStatus.OPEN;

    const task = await this.prisma.client.taskInstance.create({
      data: {
        taskNumber: buildTaskNumber(count + 1),
        objectId: input.objectId,
        taskTemplateId: input.taskTemplateId,
        recurringTaskId: input.recurringTaskId,
        sourceType: input.sourceType as any,
        taskType: input.taskType as any,
        title: input.title,
        description: input.description,
        areaLabel: input.areaLabel,
        plannedFor: input.plannedFor ?? undefined,
        dueAt: input.dueAt ?? undefined,
        assignedPersonId: input.assignedPersonId ?? undefined,
        assignedUserId: input.assignedUserId ?? undefined,
        requiresReview: input.requiresReview ?? false,
        status: initialStatus as any,
      },
    });

    await this.prisma.client.taskStatusHistory.create({
      data: {
        taskInstanceId: task.id,
        toStatus: initialStatus as any,
        changedByUserId: input.actor?.userId ?? undefined,
        changedByPersonId: input.actor?.personId ?? undefined,
        reasonCode: "task.created",
      },
    });

    await this.auditLogger.log({
      actorUserId: input.actor?.userId,
      actorPersonId: input.actor?.personId,
      objectId: task.objectId,
      entityType: "task_instance",
      entityId: task.id,
      action: "task.created",
      afterJson: {
        status: initialStatus,
        title: task.title,
        taskNumber: task.taskNumber,
      },
    });

    return task;
  }

  async startTask(taskId: string, actor?: ActorContext) {
    const task = await this.loadTask(taskId);
    this.assertTransition(task.status, TaskStatus.IN_PROGRESS, "task.start");
    return this.transitionTask(task, TaskStatus.IN_PROGRESS, actor, "task.started");
  }

  async addEvidence(
    taskId: string,
    input: {
      evidenceType: string;
      photoKind?: string;
      checklistItemKey?: string;
      commentText?: string;
      valueJson?: Record<string, unknown>;
      documentId?: string;
      storageKey?: string;
      fileName?: string;
      mimeType?: string;
      fileSizeBytes?: number;
      capturedAt?: Date | null;
      contentBase64?: string;
    },
    actor?: ActorContext,
  ) {
    const task = await this.loadTask(taskId);
    if (
      [TaskStatus.COMPLETED, TaskStatus.CANCELLED, TaskStatus.SUBMITTED_FOR_REVIEW].includes(
        task.status as TaskStatus,
      )
    ) {
      throw new BadRequestException(
        "Evidence cannot be added while the task is completed, cancelled or waiting for review",
      );
    }

    let storageKey = input.storageKey;
    let fileName = input.fileName;
    let fileSizeBytes = input.fileSizeBytes;
    let documentId = input.documentId;

    if (input.contentBase64) {
      fileName =
        fileName ??
        `${input.evidenceType}-${new Date().toISOString().replace(/[:.]/g, "-")}.bin`;
      storageKey =
        storageKey ??
        this.storage.buildTaskEvidenceKey(task.object.objectNumber, task.taskNumber, fileName);

      const upload = await this.storage.uploadBase64({
        key: storageKey,
        base64Content: input.contentBase64,
        contentType: input.mimeType,
      });

      storageKey = upload.key;
      fileSizeBytes = Buffer.from(input.contentBase64, "base64").byteLength;

      if (input.evidenceType === TaskEvidenceType.DOCUMENT) {
        const storedDocument = await this.prisma.client.document.create({
          data: {
            objectId: task.objectId,
            taskInstanceId: task.id,
            category: "evidence",
            title: fileName,
            storageKey,
            fileName,
            mimeType: input.mimeType,
            fileSizeBytes,
            uploadedByUserId: actor?.userId ?? undefined,
          },
        });
        documentId = storedDocument.id;
      }
    }

    const evidence = await this.prisma.client.taskEvidence.create({
      data: {
        taskInstanceId: task.id,
        objectId: task.objectId,
        evidenceType: input.evidenceType as any,
        photoKind: input.photoKind as any,
        checklistItemKey: input.checklistItemKey,
        commentText: input.commentText,
        valueJson: (input.valueJson ?? null) as any,
        documentId,
        storageKey,
        fileName,
        mimeType: input.mimeType,
        fileSizeBytes,
        capturedAt: input.capturedAt ?? undefined,
        uploadedByUserId: actor?.userId ?? undefined,
        uploadedByPersonId: actor?.personId ?? undefined,
      },
    });

    if ([TaskStatus.PLANNED, TaskStatus.OPEN, TaskStatus.REJECTED, TaskStatus.EVIDENCE_INCOMPLETE].includes(task.status as TaskStatus)) {
      await this.transitionTask(task, TaskStatus.IN_PROGRESS, actor, "task.evidence_added");
    }

    await this.auditLogger.log({
      actorUserId: actor?.userId,
      actorPersonId: actor?.personId,
      objectId: task.objectId,
      entityType: "task_evidence",
      entityId: evidence.id,
      action: "task.evidence_added",
      afterJson: {
        taskInstanceId: task.id,
        evidenceType: evidence.evidenceType,
        photoKind: evidence.photoKind,
        storageKey: evidence.storageKey,
      },
    });

    return {
      ...evidence,
      downloadUrl: evidence.storageKey
        ? await this.storage.getSignedDownloadUrl(evidence.storageKey)
        : null,
      archivePath: evidence.storageKey
        ? this.dataRoom.buildEvidenceArchivePath(
            task.object.objectNumber,
            task.taskNumber,
            fileName ?? "evidence",
          )
        : null,
    };
  }

  async submitTask(taskId: string, input: SubmissionInput, actor?: ActorContext) {
    const task = await this.loadTask(taskId);
    if ([TaskStatus.COMPLETED, TaskStatus.CANCELLED].includes(task.status as TaskStatus)) {
      throw new BadRequestException("Task can no longer be submitted");
    }
    if (task.status === TaskStatus.SUBMITTED_FOR_REVIEW) {
      throw new BadRequestException("Task is already waiting for review");
    }

    const validation = this.validateTaskEvidence(task);
    if (!validation.valid) {
      await this.transitionTask(task, TaskStatus.EVIDENCE_INCOMPLETE, actor, "task.submission_blocked");
      throw new BadRequestException({
        code: "EVIDENCE_VALIDATION_FAILED",
        missing: validation.missing,
      });
    }

    const requiresReview =
      input.submissionType === SubmissionType.REVIEW_REQUEST || task.requiresReview;
    const nextStatus = requiresReview
      ? TaskStatus.SUBMITTED_FOR_REVIEW
      : TaskStatus.COMPLETED;
    const reviewStatus = requiresReview ? ReviewStatus.PENDING : ReviewStatus.NOT_REQUIRED;

    const submission = await this.prisma.client.taskSubmission.create({
      data: {
        taskInstanceId: task.id,
        submittedByUserId: actor?.userId ?? undefined,
        submittedByPersonId: actor?.personId ?? undefined,
        submissionType: input.submissionType as any,
        validationResult: {
          validationPassed: true,
          missingRequirements: [],
          summary: validation.summary,
          submittedAt: new Date().toISOString(),
        } as any,
        comment: input.comment,
        reviewStatus: reviewStatus as any,
        reviewedAt: reviewStatus === ReviewStatus.NOT_REQUIRED ? new Date() : undefined,
      },
    });

    const updatedTask = await this.transitionTask(
      task,
      nextStatus,
      actor,
      nextStatus === TaskStatus.COMPLETED ? "task.completed_direct" : "task.submitted_for_review",
      {
        completedAt: nextStatus === TaskStatus.COMPLETED ? new Date() : undefined,
        actualPersonId: actor?.personId ?? task.actualPersonId ?? undefined,
      },
    );

    const protocol = await this.protocolSnapshots.createTaskSnapshot({
      taskInstanceId: task.id,
      submissionId: submission.id,
      createdByUserId: actor?.userId,
      statusSnapshot: updatedTask.status,
      trigger: "submission_created",
      validation: {
        validationPassed: true,
        missingRequirements: [],
        summary: validation.summary,
      },
    });

    await this.auditLogger.log({
      actorUserId: actor?.userId,
      actorPersonId: actor?.personId,
      objectId: task.objectId,
      entityType: "task_submission",
      entityId: submission.id,
      action:
        nextStatus === TaskStatus.COMPLETED
          ? "task.submission.completed_direct"
          : "task.submission.created",
      afterJson: {
        taskInstanceId: task.id,
        submissionType: submission.submissionType,
        protocolId: protocol.id,
      },
    });

    if (nextStatus === TaskStatus.SUBMITTED_FOR_REVIEW) {
      await this.notifications.notifyAdministrationReviewRequired({
        objectId: task.objectId,
        taskInstanceId: task.id,
        taskNumber: task.taskNumber,
        title: task.title,
      });
    }

    if (nextStatus === TaskStatus.COMPLETED && actor?.userId) {
      await this.notifications.notifyTaskCompleted({
        objectId: task.objectId,
        taskInstanceId: task.id,
        taskNumber: task.taskNumber,
        title: task.title,
        recipientUserIds: [actor.userId],
      });
    }

    return this.prisma.client.taskSubmission.findUniqueOrThrow({
      where: { id: submission.id },
      include: {
        taskInstance: {
          include: {
            object: true,
          },
        },
        protocols: true,
      },
    });
  }

  async approveSubmission(submissionId: string, actor: ActorContext, comment?: string) {
    this.assertReviewRole(actor);
    const submission = await this.prisma.client.taskSubmission.findUniqueOrThrow({
      where: { id: submissionId },
      include: {
        taskInstance: {
          include: {
            taskTemplate: true,
            evidence: true,
            object: true,
          },
        },
      },
    });

    if (submission.reviewStatus !== ReviewStatus.PENDING) {
      throw new BadRequestException("Submission is not pending");
    }

    const validation = this.validateTaskEvidence(submission.taskInstance);
    if (!validation.valid) {
      await this.transitionTask(
        submission.taskInstance,
        TaskStatus.EVIDENCE_INCOMPLETE,
        actor,
        "task.review_approval_blocked",
      );
      throw new BadRequestException({
        code: "EVIDENCE_VALIDATION_FAILED",
        missing: validation.missing,
      });
    }

    const updatedSubmission = await this.prisma.client.taskSubmission.update({
      where: { id: submissionId },
      data: {
        reviewStatus: ReviewStatus.APPROVED as any,
        reviewedByUserId: actor.userId ?? undefined,
        reviewedAt: new Date(),
        validationResult: {
          ...((submission.validationResult as Record<string, unknown> | null) ?? {}),
          reviewDecision: "approved",
          reviewComment: comment ?? null,
          reviewDecisionAt: new Date().toISOString(),
        } as any,
      },
    });

    const updatedTask = await this.transitionTask(
      submission.taskInstance,
      TaskStatus.COMPLETED,
      actor,
      "task.review_approved",
      {
        completedAt: new Date(),
        actualPersonId:
          submission.submittedByPersonId ?? submission.taskInstance.actualPersonId ?? undefined,
      },
    );

    const protocol = await this.protocolSnapshots.createTaskSnapshot({
      taskInstanceId: submission.taskInstanceId,
      submissionId,
      createdByUserId: actor.userId,
      statusSnapshot: updatedTask.status,
      trigger: "submission_approved",
      validation: {
        validationPassed: true,
        reviewStatus: ReviewStatus.APPROVED,
        reviewComment: comment ?? null,
      },
    });

    await this.auditLogger.log({
      actorUserId: actor.userId,
      actorPersonId: actor.personId,
      objectId: submission.taskInstance.objectId,
      entityType: "task_submission",
      entityId: submissionId,
      action: "task.submission.approved",
      afterJson: {
        taskInstanceId: submission.taskInstanceId,
        protocolId: protocol.id,
      },
    });

    await this.notifications.notifySubmissionReviewed({
      objectId: submission.taskInstance.objectId,
      taskInstanceId: submission.taskInstanceId,
      taskNumber: submission.taskInstance.taskNumber,
      title: submission.taskInstance.title,
      decision: "approved",
      recipientUserIds: [submission.submittedByUserId].filter(Boolean) as string[],
    });

    return updatedSubmission;
  }

  async rejectSubmission(submissionId: string, actor: ActorContext, comment: string) {
    this.assertReviewRole(actor);
    if (!comment?.trim()) {
      throw new BadRequestException("Review comment is required for rejection");
    }

    const submission = await this.prisma.client.taskSubmission.findUniqueOrThrow({
      where: { id: submissionId },
      include: {
        taskInstance: {
          include: {
            object: true,
          },
        },
      },
    });

    if (submission.reviewStatus !== ReviewStatus.PENDING) {
      throw new BadRequestException("Submission is not pending");
    }

    const updatedSubmission = await this.prisma.client.taskSubmission.update({
      where: { id: submissionId },
      data: {
        reviewStatus: ReviewStatus.REJECTED as any,
        reviewedByUserId: actor.userId ?? undefined,
        reviewedAt: new Date(),
        validationResult: {
          ...((submission.validationResult as Record<string, unknown> | null) ?? {}),
          reviewDecision: "rejected",
          reviewComment: comment,
          reviewDecisionAt: new Date().toISOString(),
        } as any,
      },
    });

    const updatedTask = await this.transitionTask(
      submission.taskInstance,
      TaskStatus.REJECTED,
      actor,
      "task.review_rejected",
    );

    const protocol = await this.protocolSnapshots.createTaskSnapshot({
      taskInstanceId: submission.taskInstanceId,
      submissionId,
      createdByUserId: actor.userId,
      statusSnapshot: updatedTask.status,
      trigger: "submission_rejected",
      validation: {
        validationPassed: false,
        reviewStatus: ReviewStatus.REJECTED,
        reviewComment: comment,
      },
    });

    await this.auditLogger.log({
      actorUserId: actor.userId,
      actorPersonId: actor.personId,
      objectId: submission.taskInstance.objectId,
      entityType: "task_submission",
      entityId: submissionId,
      action: "task.submission.rejected",
      afterJson: {
        taskInstanceId: submission.taskInstanceId,
        protocolId: protocol.id,
        comment,
      },
    });

    await this.notifications.notifySubmissionReviewed({
      objectId: submission.taskInstance.objectId,
      taskInstanceId: submission.taskInstanceId,
      taskNumber: submission.taskInstance.taskNumber,
      title: submission.taskInstance.title,
      decision: "rejected",
      recipientUserIds: [submission.submittedByUserId].filter(Boolean) as string[],
    });

    return updatedSubmission;
  }

  async listReviewQueue() {
    return this.prisma.client.taskSubmission.findMany({
      where: { reviewStatus: ReviewStatus.PENDING as any },
      orderBy: { submittedAt: "asc" },
      include: {
        taskInstance: {
          include: {
            object: true,
            taskTemplate: true,
            evidence: true,
          },
        },
      },
    });
  }

  async materializeRecurringTask(recurringTaskId: string, actor?: ActorContext) {
    const recurringTask = await this.prisma.client.recurringTask.findUniqueOrThrow({
      where: { id: recurringTaskId },
      include: {
        object: true,
        taskTemplate: true,
      },
    });

    const plannedFor = recurringTask.nextRunAt ?? recurringTask.startsAt;
    const task = await this.createTaskInstance({
      objectId: recurringTask.objectId,
      taskTemplateId: recurringTask.taskTemplateId,
      recurringTaskId: recurringTask.id,
      sourceType: this.mapSourceType(recurringTask.sourceModule),
      taskType: recurringTask.taskTemplate.taskType,
      title: recurringTask.titleOverride ?? recurringTask.taskTemplate.defaultTitle,
      description:
        recurringTask.descriptionOverride ??
        recurringTask.taskTemplate.defaultDescription ??
        undefined,
      plannedFor,
      dueAt: plannedFor,
      assignedPersonId: recurringTask.assignedPersonId,
      assignedUserId: recurringTask.assignedUserId,
      requiresReview: recurringTask.taskTemplate.requiresReview,
      actor,
    });

    await this.prisma.client.recurringTask.update({
      where: { id: recurringTaskId },
      data: {
        nextRunAt: this.calculateNextRun(recurringTask.recurrenceRule, plannedFor),
      },
    });

    await this.auditLogger.log({
      actorUserId: actor?.userId,
      actorPersonId: actor?.personId,
      objectId: recurringTask.objectId,
      entityType: "recurring_task",
      entityId: recurringTask.id,
      action: "recurring_task.materialized",
      afterJson: {
        taskInstanceId: task.id,
        plannedFor: plannedFor.toISOString(),
      },
    });

    return task;
  }

  async syncOverdueTasks() {
    const now = new Date();
    const overdueTasks = await this.prisma.client.taskInstance.findMany({
      where: {
        dueAt: { lt: now },
        status: {
          in: [
            TaskStatus.OPEN,
            TaskStatus.IN_PROGRESS,
            TaskStatus.EVIDENCE_INCOMPLETE,
            TaskStatus.REJECTED,
          ] as any,
        },
      },
    });

    for (const task of overdueTasks) {
      await this.transitionTask(task, TaskStatus.OVERDUE, undefined, "task.marked_overdue");
      const recipientUserIds = [task.assignedUserId].filter(Boolean) as string[];
      await this.notifications.notifyTaskOverdue({
        objectId: task.objectId,
        taskInstanceId: task.id,
        taskNumber: task.taskNumber,
        title: task.title,
        recipientUserIds,
      });
    }
  }

  private async loadTask(taskId: string) {
    return this.prisma.client.taskInstance.findUniqueOrThrow({
      where: { id: taskId },
      include: {
        object: true,
        taskTemplate: true,
        evidence: {
          orderBy: { createdAt: "asc" },
        },
        submissions: {
          orderBy: { submittedAt: "asc" },
        },
      },
    });
  }

  private validateTaskEvidence(task: {
    taskTemplate: { evidenceSchema: unknown | null } | null;
    evidence: Array<{
      evidenceType: string;
      photoKind: string | null;
      commentText: string | null;
      checklistItemKey: string | null;
      valueJson: unknown | null;
    }>;
  }) {
    const checklistEvidence = task.evidence.find(
      (item) => item.evidenceType === TaskEvidenceType.CHECKLIST,
    );

    return this.completionValidation.validate({
      schema: (task.taskTemplate?.evidenceSchema as any) ?? undefined,
      checklistResponses:
        (checklistEvidence?.valueJson as Record<string, unknown> | null) ?? null,
      evidence: task.evidence.map((item) => ({
        evidenceType: item.evidenceType as any,
        photoKind: item.photoKind as any,
        commentText: item.commentText,
        checklistItemKey: item.checklistItemKey,
        valueJson: (item.valueJson as Record<string, unknown> | null) ?? null,
      })),
    });
  }

  private assertTransition(current: string, next: TaskStatus, action: string) {
    const allowedTransitions: Record<string, TaskStatus[]> = {
      [TaskStatus.PLANNED]: [TaskStatus.OPEN, TaskStatus.IN_PROGRESS, TaskStatus.CANCELLED],
      [TaskStatus.OPEN]: [
        TaskStatus.IN_PROGRESS,
        TaskStatus.EVIDENCE_INCOMPLETE,
        TaskStatus.SUBMITTED_FOR_REVIEW,
        TaskStatus.COMPLETED,
        TaskStatus.OVERDUE,
        TaskStatus.CANCELLED,
      ],
      [TaskStatus.IN_PROGRESS]: [
        TaskStatus.EVIDENCE_INCOMPLETE,
        TaskStatus.SUBMITTED_FOR_REVIEW,
        TaskStatus.COMPLETED,
        TaskStatus.OVERDUE,
        TaskStatus.CANCELLED,
      ],
      [TaskStatus.EVIDENCE_INCOMPLETE]: [
        TaskStatus.IN_PROGRESS,
        TaskStatus.SUBMITTED_FOR_REVIEW,
        TaskStatus.OVERDUE,
        TaskStatus.CANCELLED,
      ],
      [TaskStatus.SUBMITTED_FOR_REVIEW]: [TaskStatus.COMPLETED, TaskStatus.REJECTED],
      [TaskStatus.REJECTED]: [
        TaskStatus.IN_PROGRESS,
        TaskStatus.EVIDENCE_INCOMPLETE,
        TaskStatus.SUBMITTED_FOR_REVIEW,
        TaskStatus.CANCELLED,
      ],
      [TaskStatus.OVERDUE]: [
        TaskStatus.IN_PROGRESS,
        TaskStatus.EVIDENCE_INCOMPLETE,
        TaskStatus.SUBMITTED_FOR_REVIEW,
        TaskStatus.COMPLETED,
        TaskStatus.CANCELLED,
      ],
      [TaskStatus.COMPLETED]: [],
      [TaskStatus.CANCELLED]: [],
    };

    if (current === next) {
      return;
    }

    if (!(allowedTransitions[current] ?? []).includes(next)) {
      throw new BadRequestException(
        `Invalid task transition from ${current} to ${next} during ${action}`,
      );
    }
  }

  private async transitionTask(
    task: {
      id: string;
      objectId: string;
      status: string;
      actualPersonId?: string | null;
    },
    nextStatus: TaskStatus,
    actor: ActorContext | undefined,
    reasonCode: string,
    extraData?: Record<string, unknown>,
  ) {
    this.assertTransition(task.status, nextStatus, reasonCode);
    const updatedTask = await this.prisma.client.taskInstance.update({
      where: { id: task.id },
      data: {
        status: nextStatus as any,
        ...(extraData ?? {}),
      } as any,
    });

    if (task.status !== nextStatus) {
      await this.prisma.client.taskStatusHistory.create({
        data: {
          taskInstanceId: task.id,
          fromStatus: task.status as any,
          toStatus: nextStatus as any,
          changedByUserId: actor?.userId ?? undefined,
          changedByPersonId: actor?.personId ?? undefined,
          reasonCode,
        },
      });
    }

    return updatedTask;
  }

  private calculateNextRun(recurrenceRule: string, baseDate: Date) {
    const intervalMatch = recurrenceRule.match(/INTERVAL=(\d+)/);
    const interval = intervalMatch ? Number(intervalMatch[1]) : 1;
    if (recurrenceRule.includes("FREQ=DAILY")) {
      return new Date(baseDate.getTime() + interval * 24 * 60 * 60 * 1000);
    }
    if (recurrenceRule.includes("FREQ=WEEKLY")) {
      return new Date(baseDate.getTime() + interval * 7 * 24 * 60 * 60 * 1000);
    }
    if (recurrenceRule.includes("FREQ=MONTHLY")) {
      const next = new Date(baseDate);
      next.setMonth(next.getMonth() + interval);
      return next;
    }
    return new Date(baseDate.getTime() + 24 * 60 * 60 * 1000);
  }

  private mapSourceType(sourceModule: string) {
    if (sourceModule === "CLEANING") return "cleaning_plan";
    if (sourceModule === "MAINTENANCE") return "maintenance_plan";
    if (sourceModule === "WASTE") return "waste_calendar";
    if (sourceModule === "CONTRACTS") return "contracts_deadlines";
    return "manual";
  }

  private assertReviewRole(actor: ActorContext) {
    const roles = actor.roles ?? [];
    if (
      !roles.includes(SystemRoleCode.SUPERADMIN) &&
      !roles.includes(SystemRoleCode.ADMINISTRATION)
    ) {
      throw new BadRequestException("Only administration can review submissions");
    }
  }
}
