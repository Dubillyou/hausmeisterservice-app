import { describe, expect, it, vi } from "vitest";
import { AuthService } from "./auth.service";
import { createHash } from "crypto";

describe("AuthService", () => {
  it("logs in with valid credentials", async () => {
    const prisma = {
      client: {
        user: {
          findUnique: vi.fn().mockResolvedValue({
            id: "usr-1",
            email: "superadmin@example.com",
            passwordHash: createHash("sha256").update("ChangeMe123!").digest("hex"),
            personId: "prs-1",
            userRoles: [{ role: { code: "superadmin" } }],
          }),
          update: vi.fn(),
        },
      },
    };
    const jwtService = {
      signAsync: vi.fn().mockResolvedValue("token"),
    };
    const auditLogger = { log: vi.fn() };
    const service = new AuthService(prisma as never, jwtService as never, auditLogger as never);

    const result = await service.login("superadmin@example.com", "ChangeMe123!");
    expect(result.accessToken).toBe("token");
  });
});
