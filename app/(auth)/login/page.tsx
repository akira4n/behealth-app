import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk — BeHealth",
  description:
    "Masuk ke akun BeHealth untuk melanjutkan ritme sehat harianmu.",
};

export default function LoginPage() {
  return <LoginForm />;
}
