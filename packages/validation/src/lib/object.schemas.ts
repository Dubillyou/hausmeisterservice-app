import { z } from "zod";

export const createObjectSchema = z.object({
  name: z.string().min(2),
  objectNumber: z.string().min(3),
  address: z.string().min(5),
  type: z.string().min(2),
  notes: z.string().optional(),
});
