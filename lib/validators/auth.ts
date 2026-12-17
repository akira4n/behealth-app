import { z } from "zod";
import { genderSchema } from "@/lib/validators/dashboard";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Masukkan alamat email kamu")
    .email("Format alamat email tidak valid"),
  password: z.string().min(1, "Masukkan kata sandi kamu"),
  rememberMe: z.boolean(),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Nama minimal 2 karakter")
      .max(40, "Nama maksimal 40 karakter"),
    email: z
      .string()
      .trim()
      .min(1, "Masukkan alamat email kamu")
      .email("Format alamat email tidak valid"),
    gender: genderSchema,
    password: z
      .string()
      .min(8, "Kata sandi minimal 8 karakter")
      .max(72, "Kata sandi maksimal 72 karakter"),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi kamu"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi kata sandi tidak cocok",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
