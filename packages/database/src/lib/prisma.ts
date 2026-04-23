import { PrismaClient } from "@prisma/client";

declare global {
  var __hausmeisterPrisma__: PrismaClient | undefined;
}

export const prisma =
  global.__hausmeisterPrisma__ ??
  new PrismaClient({
    log: ["warn", "error"],
  });

if (process.env.NODE_ENV !== "production") {
  global.__hausmeisterPrisma__ = prisma;
}
