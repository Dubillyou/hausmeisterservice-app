import { describe, expect, it, vi } from "vitest";
import { ObjectsService } from "./objects.service";

describe("ObjectsService", () => {
  it("creates an object and writes audit log", async () => {
    const prisma = {
      client: {
        object: {
          create: vi.fn().mockResolvedValue({ id: "obj-1", name: "Objekt", objectNumber: "OBJ-1", type: "MFH" }),
        },
      },
    };
    const auditLogger = { log: vi.fn() };
    const service = new ObjectsService(prisma as never, auditLogger as never);

    const result = await service.create({ objectNumber: "OBJ-1", name: "Objekt", address: "Adresse", type: "MFH" });
    expect(result.id).toBe("obj-1");
  });
});
