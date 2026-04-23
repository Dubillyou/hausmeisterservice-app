import { describe, expect, it, vi } from "vitest";
import { PersonsService } from "./persons.service";

describe("PersonsService", () => {
  it("creates a person without login", async () => {
    const prisma = {
      client: {
        person: {
          create: vi.fn().mockResolvedValue({ id: "prs-1", displayName: "Ines Intern", kind: "internal_no_login" }),
        },
      },
    };
    const auditLogger = { log: vi.fn() };
    const service = new PersonsService(prisma as never, auditLogger as never);

    const result = await service.create({
      personNumber: "PRS-9",
      kind: "internal_no_login" as never,
      firstName: "Ines",
      lastName: "Intern",
      displayName: "Ines Intern",
    });
    expect(result.displayName).toBe("Ines Intern");
  });
});
