import { describe, expect, it, vi } from "vitest";
import { BadRequestException } from "@nestjs/common";
import { TaskWorkflowService } from "./task-workflow.service";
import { ReviewStatus, SubmissionType, TaskStatus } from "@hausmeisterservice/types";

describe("TaskWorkflowService", () => {
  it("blocks submission when required evidence is missing", async () => {
    const prisma = {
      client: {
        taskInstance: {
          findUniqueOrThrow: vi.fn().mockResolvedValue({
            id: "task-1",
            objectId: "obj-1",
            object: { objectNumber: "OBJ-1" },
            taskNumber: "TSK-1",
            title: "Treppenhauskontrolle",
            status: TaskStatus.IN_PROGRESS,
            requiresReview: true,
            taskTemplate: { evidenceSchema: { requiredFields: [{ type: "photo", photoKind: "proof", minCount: 1 }] } },
            evidence: [],
            submissions: [],
          }),
          update: vi.fn().mockResolvedValue({ id: "task-1", status: TaskStatus.EVIDENCE_INCOMPLETE }),
        },
        taskStatusHistory: {
          create: vi.fn(),
        },
        taskSubmission: {
          create: vi.fn(),
          findUniqueOrThrow: vi.fn(),
        },
      },
    };

    const completionValidation = {
      validate: vi.fn().mockReturnValue({
        valid: false,
        missing: ["photo:proof:1"],
        summary: { photoCount: 0, commentCount: 0, checklistPresent: false, timestampPresent: false },
      }),
    };
    const auditLogger = { log: vi.fn() };
    const protocols = { createTaskSnapshot: vi.fn() };
    const storage = { buildTaskEvidenceKey: vi.fn(), uploadBase64: vi.fn(), getSignedDownloadUrl: vi.fn() };
    const dataRoom = { buildEvidenceArchivePath: vi.fn() };
    const notifications = {
      notifyAdministrationReviewRequired: vi.fn(),
      notifyTaskCompleted: vi.fn(),
      notifySubmissionReviewed: vi.fn(),
      notifyTaskOverdue: vi.fn(),
    };
    const service = new TaskWorkflowService(
      prisma as never,
      completionValidation as never,
      auditLogger as never,
      protocols as never,
      storage as never,
      dataRoom as never,
      notifications as never,
    );

    await expect(
      service.submitTask("task-1", { submissionType: SubmissionType.REVIEW_REQUEST }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.client.taskSubmission.create).not.toHaveBeenCalled();
    expect(prisma.client.taskInstance.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "task-1" },
        data: expect.objectContaining({ status: TaskStatus.EVIDENCE_INCOMPLETE }),
      }),
    );
  });

  it("creates a direct completion submission and closes the task", async () => {
    const prisma = {
      client: {
        taskInstance: {
          findUniqueOrThrow: vi.fn().mockResolvedValue({
            id: "task-2",
            objectId: "obj-1",
            object: { objectNumber: "OBJ-1" },
            taskNumber: "TSK-2",
            title: "Muelltonnen rausstellen",
            status: TaskStatus.IN_PROGRESS,
            requiresReview: false,
            actualPersonId: null,
            taskTemplate: { evidenceSchema: { requiredFields: [] } },
            evidence: [],
            submissions: [],
          }),
          update: vi.fn().mockResolvedValue({ id: "task-2", status: TaskStatus.COMPLETED }),
        },
        taskStatusHistory: {
          create: vi.fn(),
        },
        taskSubmission: {
          create: vi.fn().mockResolvedValue({
            id: "sub-1",
            submissionType: SubmissionType.DIRECT_COMPLETION,
          }),
          findUniqueOrThrow: vi.fn().mockResolvedValue({
            id: "sub-1",
            reviewStatus: ReviewStatus.NOT_REQUIRED,
            taskInstance: { object: { id: "obj-1" } },
            protocols: [],
          }),
        },
      },
    };

    const completionValidation = {
      validate: vi.fn().mockReturnValue({
        valid: true,
        missing: [],
        summary: { photoCount: 1, commentCount: 0, checklistPresent: false, timestampPresent: true },
      }),
    };
    const auditLogger = { log: vi.fn() };
    const protocols = { createTaskSnapshot: vi.fn().mockResolvedValue({ id: "protocol-1" }) };
    const storage = { buildTaskEvidenceKey: vi.fn(), uploadBase64: vi.fn(), getSignedDownloadUrl: vi.fn() };
    const dataRoom = { buildEvidenceArchivePath: vi.fn() };
    const notifications = {
      notifyAdministrationReviewRequired: vi.fn(),
      notifyTaskCompleted: vi.fn(),
      notifySubmissionReviewed: vi.fn(),
      notifyTaskOverdue: vi.fn(),
    };
    const service = new TaskWorkflowService(
      prisma as never,
      completionValidation as never,
      auditLogger as never,
      protocols as never,
      storage as never,
      dataRoom as never,
      notifications as never,
    );

    const result = await service.submitTask(
      "task-2",
      { submissionType: SubmissionType.DIRECT_COMPLETION },
      { userId: "usr-1", personId: "prs-1", roles: ["object_manager"] },
    );

    expect(prisma.client.taskSubmission.create).toHaveBeenCalled();
    expect(prisma.client.taskInstance.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "task-2" },
        data: expect.objectContaining({ status: TaskStatus.COMPLETED }),
      }),
    );
    expect(result.id).toBe("sub-1");
  });
});
