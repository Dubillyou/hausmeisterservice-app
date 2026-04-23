import { Injectable } from "@nestjs/common";
import { EvidenceSchemaDefinition, PhotoKind, TaskEvidenceType } from "@hausmeisterservice/types";

export interface CompletionValidationInput {
  schema?: EvidenceSchemaDefinition | null;
  checklistResponses?: Record<string, unknown> | null;
  evidence: Array<{
    evidenceType: TaskEvidenceType;
    photoKind?: PhotoKind | null;
    commentText?: string | null;
    checklistItemKey?: string | null;
    valueJson?: Record<string, unknown> | null;
  }>;
}

export interface CompletionValidationResult {
  valid: boolean;
  missing: string[];
  summary: {
    photoCount: number;
    commentCount: number;
    checklistPresent: boolean;
    timestampPresent: boolean;
  };
}

@Injectable()
export class CompletionValidationService {
  validate(input: CompletionValidationInput): CompletionValidationResult {
    if (!input.schema) {
      return {
        valid: true,
        missing: [],
        summary: {
          photoCount: input.evidence.filter((item) => item.evidenceType === TaskEvidenceType.PHOTO).length,
          commentCount: input.evidence.filter((item) => item.evidenceType === TaskEvidenceType.COMMENT).length,
          checklistPresent: input.evidence.some((item) => item.evidenceType === TaskEvidenceType.CHECKLIST),
          timestampPresent: input.evidence.some((item) => item.evidenceType === TaskEvidenceType.TIMESTAMP),
        },
      };
    }

    const missing: string[] = [];
    const checklistResponses = input.checklistResponses ?? {};

    for (const rule of input.schema.requiredFields) {
      if (rule.type === TaskEvidenceType.PHOTO) {
        const count = input.evidence.filter(
          (item) => item.evidenceType === TaskEvidenceType.PHOTO && item.photoKind === rule.photoKind,
        ).length;
        if (count < (rule.minCount ?? 1)) {
          missing.push(`photo:${rule.photoKind ?? "proof"}:${rule.minCount ?? 1}`);
        }
      }

      if (rule.type === TaskEvidenceType.CHECKLIST) {
        for (const itemKey of rule.checklistItemKeys ?? []) {
          const value = checklistResponses[itemKey];
          if (value === undefined || value === null || value === "") {
            missing.push(`checklist:${itemKey}`);
          }
        }
      }

      if (rule.type === TaskEvidenceType.COMMENT) {
        const comment = input.evidence.find(
          (item) =>
            item.evidenceType === TaskEvidenceType.COMMENT &&
            (rule.role ? item.valueJson?.role === rule.role : true) &&
            item.commentText?.trim(),
        );
        if (!comment) {
          missing.push(`comment:${rule.role ?? "default"}`);
        }
      }

      if (rule.type === TaskEvidenceType.TIMESTAMP) {
        const timestamp = input.evidence.find((item) => item.evidenceType === TaskEvidenceType.TIMESTAMP);
        if (!timestamp) {
          missing.push("timestamp:actual");
        }
      }
    }

    for (const conditional of input.schema.conditionalFields ?? []) {
      if (checklistResponses[conditional.when.checklistItemKey] === conditional.when.equals) {
        for (const extra of conditional.require) {
          if (extra.type === TaskEvidenceType.COMMENT) {
            const comment = input.evidence.find(
              (item) =>
                item.evidenceType === TaskEvidenceType.COMMENT &&
                item.valueJson?.role === extra.role &&
                item.commentText?.trim(),
            );
            if (!comment) {
              missing.push(`comment:${extra.role ?? "conditional"}`);
            }
          }
        }
      }
    }

    return {
      valid: missing.length === 0,
      missing,
      summary: {
        photoCount: input.evidence.filter((item) => item.evidenceType === TaskEvidenceType.PHOTO).length,
        commentCount: input.evidence.filter((item) => item.evidenceType === TaskEvidenceType.COMMENT).length,
        checklistPresent: input.evidence.some((item) => item.evidenceType === TaskEvidenceType.CHECKLIST),
        timestampPresent: input.evidence.some((item) => item.evidenceType === TaskEvidenceType.TIMESTAMP),
      },
    };
  }
}
