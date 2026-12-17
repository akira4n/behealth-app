"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Mail,
  Pencil,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Modal } from "@/components/ui/modal";
import { TactileButton } from "@/components/ui/tactile-button";
import { useDashboard } from "@/components/dashboard/dashboard-provider";
import { logoutAction } from "@/lib/actions/auth";
import { changePasswordAction } from "@/lib/actions/profile";
import { cn } from "@/lib/utils";
import {
  changePasswordSchema,
  updateProfileNameSchema,
} from "@/lib/validators/dashboard";
import type { Gender } from "@/lib/types/dashboard";

const GENDER_OPTIONS: readonly { value: Gender; label: string }[] = [
  { value: "male", label: "Laki-laki" },
  { value: "female", label: "Perempuan" },
] as const;

export function ProfilView() {
  const { user, updateUserName, updateUserGender } = useDashboard();

  // --- Inline Name Edit ---
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(user.name);
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSuccess, setNameSuccess] = useState<string | null>(null);

  // --- Inline Gender Edit ---
  const [editingGender, setEditingGender] = useState(false);
  const [genderDraft, setGenderDraft] = useState<Gender>(user.gender);
  const [genderSuccess, setGenderSuccess] = useState<string | null>(null);

  // --- Modal Ubah Password ---
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  // --- Modal Logout ---
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const genderLabel = user.gender === "male" ? "Laki-laki" : "Perempuan";

  function startEditName() {
    setNameDraft(user.name);
    setNameError(null);
    setNameSuccess(null);
    setEditingName(true);
  }

  function handleSaveName(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = updateProfileNameSchema.safeParse({ name: nameDraft });
    if (!parsed.success) {
      setNameError(
        parsed.error.issues[0]?.message ?? "Periksa kembali nama kamu"
      );
      return;
    }

    updateUserName(parsed.data.name);
    setEditingName(false);
    setNameError(null);
    setNameSuccess("Nama berhasil diperbarui!");
  }

  function startEditGender() {
    setGenderDraft(user.gender);
    setGenderSuccess(null);
    setEditingGender(true);
  }

  function handleSaveGender(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateUserGender(genderDraft);
    setEditingGender(false);
    setGenderSuccess("Gender & tema dashboard berhasil diperbarui!");
  }

  function openPasswordModal() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
    setPasswordError(null);
    setPasswordSuccess(null);
    setPasswordModalOpen(true);
  }

  async function handleSavePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = changePasswordSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      setPasswordError(
        parsed.error.issues[0]?.message ?? "Periksa kembali kata sandi kamu"
      );
      return;
    }

    setSavingPassword(true);
    setPasswordError(null);
    try {
      const res = await changePasswordAction(parsed.data);
      if ("error" in res) {
        setPasswordError(res.error);
        return;
      }

      setPasswordModalOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("Kata sandi berhasil diperbarui!");
    } catch {
      setPasswordError("Gagal menyimpan kata sandi baru. Coba lagi.");
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleConfirmLogout() {
    setLoggingOut(true);
    try {
      await logoutAction();
      window.location.assign("/");
    } catch {
      setLoggingOut(false);
    }
  }

  return (
    <div className="profil-single-wrap">
      {/* Container Utama: Informasi Akun & Tombol Logout */}
      <GlassCard className="flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div className="profil-identity-head">
            <div className="profil-avatar-lg" aria-hidden="true">
              {user.initial}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-display text-xl font-bold text-slate-strong">
                {user.name}
              </h3>
              <p className="mt-0.5 truncate text-xs font-bold text-slate-muted">
                {user.email}
              </p>
            </div>
          </div>

          <div className="profil-info-list">
            {/* Nama (bisa diedit) */}
            <div className="profil-info-row">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="profil-field-icon" aria-hidden="true">
                    <UserIcon className="h-4 w-4" />
                  </span>
                  <div>
                    <span className="profil-field-label">Nama Lengkap</span>
                    {!editingName ? (
                      <strong className="profil-field-value">
                        {user.name}
                      </strong>
                    ) : null}
                  </div>
                </div>

                {!editingName ? (
                  <button
                    type="button"
                    className="profil-edit-btn"
                    onClick={startEditName}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit Nama</span>
                  </button>
                ) : null}
              </div>

              {editingName ? (
                <form
                  onSubmit={handleSaveName}
                  className="mt-3 space-y-2.5"
                  noValidate
                >
                  <input
                    id="profil-name-input"
                    type="text"
                    value={nameDraft}
                    onChange={(event) => {
                      setNameDraft(event.target.value);
                      if (nameError) setNameError(null);
                    }}
                    placeholder="Masukkan nama lengkap"
                    maxLength={40}
                    autoFocus
                    className="w-full rounded-xl border border-slate-strong/15 bg-white px-3.5 py-2 text-sm font-bold text-slate-strong outline-none transition-colors focus:border-blue"
                  />
                  {nameError ? (
                    <p className="text-xs font-bold text-amber-ink">
                      {nameError}
                    </p>
                  ) : null}
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingName(false);
                        setNameError(null);
                      }}
                      className="rounded-xl border border-slate-strong/15 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-body transition-colors hover:bg-dash-canvas"
                    >
                      Batal
                    </button>
                    <TactileButton type="submit" className="px-4 py-1.5 text-xs">
                      Simpan Nama
                    </TactileButton>
                  </div>
                </form>
              ) : null}

              {nameSuccess && !editingName ? (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-ink">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{nameSuccess}</span>
                </p>
              ) : null}
            </div>

            {/* Email (read-only) */}
            <div className="profil-info-row">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="profil-field-icon" aria-hidden="true">
                  <Mail className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <span className="profil-field-label">Email</span>
                  <strong className="profil-field-value truncate">
                    {user.email}
                  </strong>
                </div>
              </div>
            </div>

            {/* Gender (bisa diedit) */}
            <div className="profil-info-row">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="profil-field-icon" aria-hidden="true">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="profil-field-label">Gender</span>
                    {!editingGender ? (
                      <strong className="profil-field-value">
                        {genderLabel}
                      </strong>
                    ) : null}
                  </div>
                </div>

                {!editingGender ? (
                  <button
                    type="button"
                    className="profil-edit-btn"
                    onClick={startEditGender}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit Gender</span>
                  </button>
                ) : null}
              </div>

              {editingGender ? (
                <form
                  onSubmit={handleSaveGender}
                  className="mt-3 space-y-2.5"
                >
                  <div
                    className="grid grid-cols-2 gap-2"
                    role="radiogroup"
                    aria-label="Pilih gender"
                  >
                    {GENDER_OPTIONS.map((opt) => {
                      const active = genderDraft === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setGenderDraft(opt.value)}
                          className={cn(
                            "rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors",
                            active
                              ? "border-emerald bg-emerald-tint text-emerald-ink"
                              : "border-slate-strong/15 bg-white text-slate-body hover:bg-dash-canvas"
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingGender(false)}
                      className="rounded-xl border border-slate-strong/15 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-body transition-colors hover:bg-dash-canvas"
                    >
                      Batal
                    </button>
                    <TactileButton type="submit" className="px-4 py-1.5 text-xs">
                      Simpan Gender
                    </TactileButton>
                  </div>
                </form>
              ) : null}

              {genderSuccess && !editingGender ? (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-ink">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{genderSuccess}</span>
                </p>
              ) : null}
            </div>

            {/* Kata Sandi (via Pop-up Modal) */}
            <div className="profil-info-row">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="profil-field-icon" aria-hidden="true">
                    <KeyRound className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="profil-field-label">Kata Sandi</span>
                    <strong className="profil-field-value tracking-widest">
                      ••••••••
                    </strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="profil-edit-btn"
                  onClick={openPasswordModal}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Ubah Password</span>
                </button>
              </div>

              {passwordSuccess ? (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-ink">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{passwordSuccess}</span>
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-strong/10 pt-4">
          <button
            type="button"
            className="btn-logout-danger"
            onClick={() => setLogoutModalOpen(true)}
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </GlassCard>

      {/* Modal Ubah Password */}
      <Modal
        open={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Ubah Kata Sandi"
        description="Masukkan kata sandi lama dan buat kata sandi baru minimal 8 karakter."
      >
        <form onSubmit={handleSavePassword} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="profil-current-password"
              className="block text-xs font-extrabold text-slate-strong"
            >
              Password Lama
            </label>
            <div className="dash-password-field">
              <input
                id="profil-current-password"
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(event) => {
                  setCurrentPassword(event.target.value);
                  if (passwordError) setPasswordError(null);
                }}
                placeholder="Masukkan password lama"
                autoComplete="current-password"
                autoFocus
                className="dash-input"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={
                  showCurrent
                    ? "Sembunyikan password lama"
                    : "Lihat password lama"
                }
                className="dash-password-toggle"
              >
                {showCurrent ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profil-new-password"
              className="block text-xs font-extrabold text-slate-strong"
            >
              Password Baru
            </label>
            <div className="dash-password-field">
              <input
                id="profil-new-password"
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value);
                  if (passwordError) setPasswordError(null);
                }}
                placeholder="Minimal 8 karakter"
                autoComplete="new-password"
                className="dash-input"
              />
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={
                  showNew ? "Sembunyikan password baru" : "Lihat password baru"
                }
                className="dash-password-toggle"
              >
                {showNew ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="profil-confirm-password"
              className="block text-xs font-extrabold text-slate-strong"
            >
              Konfirmasi Password Baru
            </label>
            <div className="dash-password-field">
              <input
                id="profil-confirm-password"
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  if (passwordError) setPasswordError(null);
                }}
                placeholder="Ulangi password baru"
                autoComplete="new-password"
                className="dash-input"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={
                  showConfirm
                    ? "Sembunyikan konfirmasi password"
                    : "Lihat konfirmasi password"
                }
                className="dash-password-toggle"
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {passwordError ? (
            <p className="text-xs font-bold text-amber-ink">{passwordError}</p>
          ) : null}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setPasswordModalOpen(false)}
              className="rounded-xl border border-slate-strong/15 bg-white px-4 py-2 text-sm font-extrabold text-slate-body transition-colors hover:bg-dash-canvas"
            >
              Batal
            </button>
            <TactileButton
              type="submit"
              disabled={savingPassword}
              className="px-4 py-2 text-sm"
            >
              {savingPassword ? "Menyimpan..." : "Simpan Password"}
            </TactileButton>
          </div>
        </form>
      </Modal>

      {/* Modal Konfirmasi Logout */}
      <Modal
        open={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        title="Keluar dari Akun?"
        description="Kamu akan keluar dari sesi dashboard BeHealth saat ini dan diarahkan ke halaman utama."
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-strong/10 bg-dash-canvas px-4 py-3 text-xs font-semibold text-slate-body">
            Masuk sebagai <strong className="text-slate-strong">{user.name}</strong>{" "}
            ({user.email}).
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setLogoutModalOpen(false)}
              className="rounded-xl border border-slate-strong/15 bg-white px-4 py-2 text-sm font-extrabold text-slate-body transition-colors hover:bg-dash-canvas"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmLogout}
              disabled={loggingOut}
              className="btn-logout-confirm"
            >
              <LogOut className="h-4 w-4" />
              <span>{loggingOut ? "Keluar..." : "Ya, Keluar"}</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
