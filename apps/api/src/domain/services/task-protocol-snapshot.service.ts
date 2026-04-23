import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";
import { buildProtocolNumber } from "@hausmeisterservice/utils";

@Injectable()
export class TaskProtocolSnapshotService {
  constructor(private readonly prisma: PrismaService) {}

  async createTaskSnapshot(input: {
    taskInstanceId: string;
    submissionId?: string;
    createdByUserId?: string | null;
    statusSnapshot: string;
    trigger: "submission_created" | "submission_approved" | "submission_rejected";
    validation?: Record<string, unknown>;
  }) {
    const task = await this.prisma.client.taskInstance.findUniqueOrThrow({
      where: { id: input.taskInstanceId },
      include: {
        object: true,
        taskTemplate: true,
        assignedPerson: true,
        actualPerson: true,
        evidence: {
          orderBy: { createdAt: "asc" },
        },
        submissions: {
          orderBy: { submittedAt: "asc" },
        },
        statusHistory: {
          orderBy: { createdAt: "asc" },
        },
        protocols: {
          orderBy: [{ createdAt: "desc" }, { versionNumber: "desc" }],
          take: 1,
        },
      },
    });

    const previousProtocol = task.protocols[0] ?? null;
    const protocolNumber =
      previousProtocol?.protocolNumber ??
      buildProtocolNumber((await this.prisma.client.taskProtocol.count()) + 1);
    const versionNumber = previousProtocol ? previousProtocol.versionNumber + 1 : 1;

    const checklistEvidence = task.evidence.find((item) => item.evidenceType === "checklist");
    const commentEvidence = task.evidence
      .filter((item) => item.evidenceType === "comment")
      .map((item) => ({
        id: item.id,
        text: item.commentText,
        role: (item.valueJson as Record<string, unknown> | null)?.role ?? null,
        createdAt: item.createdAt.toISOString(),
      }));
    const photoEvidence = task.evidence
      .filter((item) => item.evidenceType === "photo")
      .map((item) => ({
        id: item.id,
        photoKind: item.photoKind,
        fileName: item.fileName,
        storageKey: item.storageKey,
        createdAt: item.createdAt.toISOString(),
      }));

    return this.prisma.client.taskProtocol.create({
      data: {
        objectId: task.objectId,
        taskInstanceId: task.id,
        generatedFromSubmissionId: input.submissionId,
        protocolNumber,
        protocolType: "ticket",
        versionNumber,
        statusSnapshot: input.statusSnapshot as any,
        createdByUserId: input.createdByUserId ?? undefined,
        protocolData: {
          trigger: input.trigger,
          generatedAt: new Date().toISOString(),
          validation: input.validation ?? null,
          object: {
            id: task.object.id,
            objectNumber: task.object.objectNumber,
            name: task.object.name,
            address: task.object.address,
            type: task.object.type,
          },
          task: {
            id: task.id,
            taskNumber: task.taskNumber,
            title: task.title,
            description: task.description,
            taskType: task.taskType,
            sourceType: task.sourceType,
            areaLabel: task.areaLabel,
            status: task.status,
            plannedFor: task.plannedFor?.toISOString() ?? null,
            dueAt: task.dueAt?.toISOString() ?? null,
            requiresReview: task.requiresReview,
            assignedPerson: task.assignedPerson
              ? {
                  id: task.assignedPerson.id,
                  displayName: task.assignedPerson.displayName,
                }
              : null,
            actualPerson: task.actualPerson
              ? {
                  id: task.actualPerson.id,
                  displayName: task.actualPerson.displayName,
                }
              : null,
          },
          checklistResponses:
            (checklistEvidence?.valueJson as Record<string, unknown> | null) ?? {},
          comments: commentEvidence,
          photos: photoEvidence,
          submissions: task.submissions.map((submission) => ({
            id: submission.id,
            submissionType: submission.submissionType,
            reviewStatus: submission.reviewStatus,
            comment: submission.comment,
            submittedAt: submission.submittedAt.toISOString(),
            reviewedAt: submission.reviewedAt?.toISOString() ?? null,
          })),
          statusHistory: task.statusHistory.map((entry) => ({
            fromStatus: entry.fromStatus,
            toStatus: entry.toStatus,
            reasonCode: entry.reasonCode,
            comment: entry.comment,
            createdAt: entry.createdAt.toISOString(),
          })),
        } as any,
      },
    });
  }
}
