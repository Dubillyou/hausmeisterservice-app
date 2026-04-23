import { describe, expect, it, vi } from "vitest";
import { ObjectAssignmentsService } from "./object-assignments.service";

describe("ObjectAssignmentsService", () => {
  it("creates an assignment", async () => {
    const prisma = {
      client: {
        objectAssignment: {
          create: vi.fn().mockResolvedValue({ id: "asg-1", objectId: "obj-1", roleType: "PRIMARY" }),
        },
      },
    };
    const auditLogger = { log: vi.fn() };
    const service = new ObjectAssignmentsService(prisma as never, auditLogger as never);

    const result = await service.create({ objectId: "obj-1", roleType: "PRIMARY", personId: "prs-1" });
    expect(result.roleType).toBe("PRIMARY");
  });
});
