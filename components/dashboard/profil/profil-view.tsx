"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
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
import { updateProfileNameSchema } from "@/lib/validators/dashboard";

export function ProfilView() {
  const router = useRouter();
  const { user, updateUserName } = useDashboard();

  // --- Inline Name Edit ---
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(user.name);
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSuccess, setNameSuccess] = useState<string | null>(null);

  // --- Modal Logout ---
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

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

  function handleConfirmLogout() {
    setLogoutModalOpen(false);
    router.push("/");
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

            {/* Gender (read-only) */}
            <div className="profil-info-row">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="profil-field-icon" aria-hidden="true">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <span className="profil-field-label">Gender</span>
                  <strong className="profil-field-value">{genderLabel}</strong>
                </div>
              </div>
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
              className="btn-logout-confirm"
            >
              <LogOut className="h-4 w-4" />
              <span>Ya, Keluar</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
