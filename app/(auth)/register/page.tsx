import { Suspense } from "react";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";
import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated";

export const metadata: Metadata = {
  title: "Daftar — BeHealth",
  description:
    "Buat akun BeHealth gratis dan mulai jaga keseimbangan hidup digitalmu.",
};

export default function RegisterPage() {
  return (
    <>
      <Suspense fallback={null}>
        <RedirectIfAuthenticated />
      </Suspense>
      <RegisterForm />
    </>
  );
}
