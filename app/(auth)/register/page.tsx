import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Daftar — BeHealth",
  description:
    "Buat akun BeHealth gratis dan mulai jaga keseimbangan hidup digitalmu.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
