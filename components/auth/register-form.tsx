"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { TactileButton } from "@/components/ui/tactile-button";
import { registerAction } from "@/lib/actions/auth";
import type { Gender } from "@/lib/types/dashboard";
import { cn, resolveDashboardTheme } from "@/lib/utils";
import { registerSchema } from "@/lib/validators/auth";

type RegisterField =
  | "name"
  | "email"
  | "gender"
  | "password"
  | "confirmPassword";

const GENDER_OPTIONS: readonly {
  value: Gender;
  label: string;
  hint: string;
}[] = [
  { value: "male", label: "Laki-laki", hint: "Tema Mint" },
  { value: "female", label: "Perempuan", hint: "Tema Lavender" },
];

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState<Gender>("male");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<RegisterField, string>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const theme = resolveDashboardTheme(gender);

  function clearFieldError(field: RegisterField) {
    if (formError) setFormError(null);
    if (!fieldErrors[field]) return;
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = registerSchema.safeParse({
      name,
      email,
      gender,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      const nextErrors: Partial<Record<RegisterField, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          (key === "name" ||
            key === "email" ||
            key === "gender" ||
            key === "password" ||
            key === "confirmPassword") &&
          !nextErrors[key]
        ) {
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
      const result = await registerAction(parsed.data);
      if (result) {
        setIsSubmitting(false);
        if (result.fieldErrors) {
          setFieldErrors(
            result.fieldErrors as Partial<Record<RegisterField, string>>
          );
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
      setFormError("Terjadi kesalahan saat mendaftar. Coba lagi sebentar.");
    }
  }

  return (
    <AuthShell
      theme={theme}
      maxWidthClass="max-w-[480px]"
      title="Buat Akun BeHealth"
      subtitle="Atur profil singkatmu untuk memulai ritme harian yang seimbang."
    >
      <form onSubmit={handleSubmit} className="auth-form space-y-4" noValidate>
        <div>
          <label htmlFor="register-name" className="auth-field-label">
            Nama Lengkap
          </label>
          <input
            id="register-name"
            type="text"
            value={name}
            maxLength={40}
            onChange={(event) => {
              setName(event.target.value);
              clearFieldError("name");
            }}
            placeholder={gender === "female" ? "Jane Doe" : "John Doe"}
            autoComplete="name"
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={
              fieldErrors.name ? "register-name-error" : undefined
            }
            className={cn(
              "dash-input",
              fieldErrors.name && "auth-input-error"
            )}
          />
          {fieldErrors.name ? (
            <p id="register-name-error" className="auth-error-text">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-email" className="auth-field-label">
            Email
          </label>
          <input
            id="register-email"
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
              fieldErrors.email ? "register-email-error" : undefined
            }
            className={cn(
              "dash-input",
              fieldErrors.email && "auth-input-error"
            )}
          />
          {fieldErrors.email ? (
            <p id="register-email-error" className="auth-error-text">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div>
          <span id="register-gender-label" className="auth-field-label">
            Gender
          </span>
          <div
            className="auth-gender-grid"
            role="radiogroup"
            aria-labelledby="register-gender-label"
          >
            {GENDER_OPTIONS.map((opt) => {
              const isSelected = gender === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setGender(opt.value);
                    clearFieldError("gender");
                  }}
                  className={cn(
                    "auth-gender-option",
                    isSelected && opt.value === "male" && "is-male-active",
                    isSelected && opt.value === "female" && "is-female-active"
                  )}
                >
                  <span
                    className={cn(
                      "auth-gender-dot",
                      opt.value === "male" ? "is-male" : "is-female"
                    )}
                    aria-hidden="true"
                  />
                  <span className="auth-gender-copy">
                    <strong>{opt.label}</strong>
                    <small>{opt.hint}</small>
                  </span>
                </button>
              );
            })}
          </div>
          {fieldErrors.gender ? (
            <p className="auth-error-text">{fieldErrors.gender}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-password" className="auth-field-label">
            Kata Sandi
          </label>
          <div className="dash-password-field">
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              value={password}
              maxLength={72}
              onChange={(event) => {
                setPassword(event.target.value);
                clearFieldError("password");
              }}
              placeholder="Minimal 8 karakter"
              autoComplete="new-password"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "register-password-error" : undefined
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
            <p id="register-password-error" className="auth-error-text">
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="register-confirm-password"
            className="auth-field-label"
          >
            Konfirmasi Kata Sandi
          </label>
          <div className="dash-password-field">
            <input
              id="register-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              maxLength={72}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                clearFieldError("confirmPassword");
              }}
              placeholder="Ulangi kata sandi"
              autoComplete="new-password"
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              aria-describedby={
                fieldErrors.confirmPassword
                  ? "register-confirm-password-error"
                  : undefined
              }
              className={cn(
                "dash-input",
                fieldErrors.confirmPassword && "auth-input-error"
              )}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword
                  ? "Sembunyikan konfirmasi kata sandi"
                  : "Lihat konfirmasi kata sandi"
              }
              className="dash-password-toggle"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {fieldErrors.confirmPassword ? (
            <p id="register-confirm-password-error" className="auth-error-text">
              {fieldErrors.confirmPassword}
            </p>
          ) : null}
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
          <span>{isSubmitting ? "Membuat akun..." : "Daftar Sekarang"}</span>
        </TactileButton>
      </form>

      <p className="auth-footer mt-5 text-center text-sm font-semibold text-slate-body">
        Sudah punya akun?{" "}
        <Link href="/login" className="auth-switch-link">
          Masuk
        </Link>
      </p>
    </AuthShell>
  );
}
