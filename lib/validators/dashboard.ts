import { z } from "zod";

export const pillarCategorySchema = z.enum(["digital", "body", "fuel", "soul"]);
export const genderSchema = z.enum(["male", "female"]);
export const bodyUnitSchema = z.enum(["menit", "rep"]);
export const soulReadingTypeSchema = z.enum(["buku", "kitab_suci", "artikel"]);

export const bodyTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Nama aktivitas minimal 2 karakter")
    .max(60, "Nama aktivitas maksimal 60 karakter"),
  value: z
    .number()
    .int("Masukkan angka bulat")
    .min(1, "Minimal 1")
    .max(1440, "Maksimal 1440"),
  unit: bodyUnitSchema,
});

export const soulReadingSchema = z.object({
  readingType: soulReadingTypeSchema,
  title: z
    .string()
    .trim()
    .min(2, "Judul minimal 2 karakter")
    .max(80, "Judul maksimal 80 karakter"),
  pages: z
    .number()
    .int("Masukkan angka bulat")
    .min(1, "Minimal 1 halaman")
    .max(2000, "Maksimal 2000 halaman"),
});

export const updateProfileNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter")
    .max(40, "Nama maksimal 40 karakter"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Masukkan kata sandi lama"),
    newPassword: z
      .string()
      .min(8, "Kata sandi baru minimal 8 karakter")
      .max(72, "Kata sandi baru maksimal 72 karakter"),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi baru"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "Kata sandi baru harus berbeda dari kata sandi lama",
    path: ["newPassword"],
  });

export const kanbanCardSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Judul tugas minimal 2 karakter")
    .max(80, "Judul tugas maksimal 80 karakter"),
});

export const completeDigitalSessionSchema = z.object({
  presetKey: z.enum(["eye_detox", "focus_work"]),
  durationMinutes: z.number().int().min(1).max(240),
});

export const setWaterGlassesSchema = z.object({
  glasses: z.number().int().min(0).max(8),
});

export const setMealSlotSchema = z.object({
  slot: z.enum(["pagi", "siang", "malam"]),
  done: z.boolean(),
});

export const kanbanStatusSchema = z.enum(["todo", "in_progress", "done"]);

export const aiCoachMoodSchema = z.enum(["default", "tired", "boost", "gap"]);

export const aiCoachActionSchema = z.object({
  id: z.enum([
    "add_water",
    "add_stretch",
    "add_soul",
    "open_fokus",
    "open_recap",
  ]),
  label: z.string().trim().min(2).max(40),
  variant: z.enum(["emerald", "blue", "amber", "outline"]),
});

export const aiCoachLlmOutputSchema = z.object({
  speech: z.string().trim().min(10).max(260),
  burnoutSummary: z.string().trim().min(10).max(220),
  actions: z.array(aiCoachActionSchema).min(1).max(2),
});

export const aiCoachRequestSchema = z.object({
  mood: aiCoachMoodSchema.optional().default("default"),
});

export type BodyTaskInput = z.infer<typeof bodyTaskSchema>;
export type SoulReadingInput = z.infer<typeof soulReadingSchema>;
export type UpdateProfileNameInput = z.infer<typeof updateProfileNameSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type KanbanCardInput = z.infer<typeof kanbanCardSchema>;
export type AiCoachLlmOutput = z.infer<typeof aiCoachLlmOutputSchema>;
