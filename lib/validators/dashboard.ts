import { z } from "zod";

export const pillarCategorySchema = z.enum(["digital", "body", "fuel", "soul"]);
export const personaSchema = z.enum(["cowok", "cewek"]);

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Nama task minimal 2 karakter")
    .max(60, "Nama task maksimal 60 karakter"),
  category: pillarCategorySchema,
  meta: z
    .string()
    .trim()
    .min(1, "Isi durasi atau target (mis. 15m)")
    .max(30, "Target maksimal 30 karakter"),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
