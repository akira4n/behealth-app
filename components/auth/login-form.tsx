"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { TactileButton } from "@/components/ui/tactile-button";
import { loginAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";
import { loginSchema } from "@/lib/validators/auth";

type LoginField = "email" | "password";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<LoginField, string>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function clearFieldError(field: LoginField) {
    if (formError) setFormError(null);
    if (!fieldErrors[field]) return;
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = loginSchema.safeParse({
      email,
      password,
      rememberMe,
    });

    if (!parsed.success) {
      const nextErrors: Partial<Record<LoginField, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if ((key === "email" || key === "password") && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);

    try {
      const result = await loginAction(parsed.data);
      if (result) {
        setIsSubmitting(false);
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors as Partial<Record<LoginField, string>>);
        }
        if (result.error) {
          setFormError(result.error);
        }
      }
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "digest" in error &&
        typeof (error as { digest?: unknown }).digest === "string" &&
        (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
      ) {
        throw error;
      }
      setIsSubmitting(false);
      setFormError("Terjadi kesalahan saat masuk. Coba lagi sebentar.");
    }
  }

  return (
    <AuthShell
      maxWidthClass="max-w-[440px]"
      title="Masuk ke BeHealth"
      subtitle="Lanjutkan ritme sehat harianmu dari tempat terakhir."
    >
      <form onSubmit={handleSubmit} className="auth-form space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="auth-field-label">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearFieldError("email");
            }}
            placeholder="nama@email.com"
            autoComplete="email"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? "login-email-error" : undefined
            }
            className={cn(
              "dash-input",
              fieldErrors.email && "auth-input-error"
            )}
          />
          {fieldErrors.email ? (
            <p id="login-email-error" className="auth-error-text">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="login-password" className="auth-field-label">
            Kata Sandi
          </label>
          <div className="dash-password-field">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearFieldError("password");
              }}
              placeholder="Masukkan kata sandi"
              autoComplete="current-password"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "login-password-error" : undefined
              }
              className={cn(
                "dash-input",
                fieldErrors.password && "auth-input-error"
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
              }
              className="dash-password-toggle"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {fieldErrors.password ? (
            <p id="login-password-error" className="auth-error-text">
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        <div className="pt-0.5">
          <label htmlFor="login-remember" className="auth-checkbox-label">
            <input
              id="login-remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="auth-checkbox"
            />
            <span>Ingat saya</span>
          </label>
        </div>

        {formError ? (
          <p className="auth-error-text" role="alert">
            {formError}
          </p>
        ) : null}

        <TactileButton
          type="submit"
          disabled={isSubmitting}
          className="auth-submit-btn mt-2 w-full py-3 text-sm"
        >
          <span>{isSubmitting ? "Memproses..." : "Masuk"}</span>
        </TactileButton>
      </form>

      <p className="auth-footer mt-5 text-center text-sm font-semibold text-slate-body">
        Belum punya akun?{" "}
        <Link href="/register" className="auth-switch-link">
          Daftar gratis
        </Link>
      </p>
    </AuthShell>
  );
}
