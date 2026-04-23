import { describe, expect, it } from "vitest";
import { CompletionValidationService } from "./completion-validation.service";
import { PhotoKind, TaskEvidenceType } from "@hausmeisterservice/types";

describe("CompletionValidationService", () => {
  const service = new CompletionValidationService();

  it("detects missing required photo and checklist fields", () => {
    const result = service.validate({
      schema: {
        requiredFields: [
          { type: TaskEvidenceType.PHOTO, photoKind: PhotoKind.PROOF, minCount: 2 },
          { type: TaskEvidenceType.CHECKLIST, checklistItemKeys: ["stairs_clean", "issues_found"] },
        ],
      },
      checklistResponses: { stairs_clean: true },
      evidence: [
        { evidenceType: TaskEvidenceType.PHOTO, photoKind: PhotoKind.PROOF },
      ],
    });

    expect(result.valid).toBe(false);
    expect(result.missing).toContain("photo:proof:2");
    expect(result.missing).toContain("checklist:issues_found");
  });

  it("enforces conditional comment requirements", () => {
    const result = service.validate({
      schema: {
        requiredFields: [],
        conditionalFields: [
          {
            when: { checklistItemKey: "issues_found", equals: true },
            require: [{ type: TaskEvidenceType.COMMENT, role: "issue_comment" }],
          },
        ],
      },
      checklistResponses: { issues_found: true },
      evidence: [],
    });

    expect(result.valid).toBe(false);
    expect(result.missing).toEqual(["comment:issue_comment"]);
  });
});
