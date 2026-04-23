import { z } from "zod";
import { PhotoKind, TaskEvidenceType, TaskStatus, TaskType } from "@hausmeisterservice/types";

export const createTaskTemplateSchema = z.object({
  code: z.string().min(3),
  name: z.string().min(2),
  sourceModule: z.string().min(2),
  taskType: z.nativeEnum(TaskType),
  requiresReview: z.boolean().default(false),
});

export const updateTaskStatusSchema = z.object({
  status: z.nativeEnum(TaskStatus),
});

export const createTaskEvidenceSchema = z.object({
  evidenceType: z.nativeEnum(TaskEvidenceType),
  photoKind: z.nativeEnum(PhotoKind).optional(),
  commentText: z.string().optional(),
  checklistItemKey: z.string().optional(),
  valueJson: z.record(z.any()).optional(),
});
