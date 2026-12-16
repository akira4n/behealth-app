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

export type BodyTaskInput = z.infer<typeof bodyTaskSchema>;
export type SoulReadingInput = z.infer<typeof soulReadingSchema>;
export type UpdateProfileNameInput = z.infer<typeof updateProfileNameSchema>;
