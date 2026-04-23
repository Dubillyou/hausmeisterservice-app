import { describe, expect, it } from "vitest";
import { Reflector } from "@nestjs/core";
import { RolesGuard } from "./roles.guard";

describe("RolesGuard", () => {
  it("allows users with matching roles", () => {
    const reflector = {
      getAllAndOverride: () => ["superadmin"],
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    const context = {
      getHandler: () => null,
      getClass: () => null,
      switchToHttp: () => ({
        getRequest: () => ({ user: { roles: ["superadmin"] } }),
      }),
    } as any;

    expect(guard.canActivate(context)).toBe(true);
  });
});
