# BeHealth — Architecture & Team Conventions

Dokumen ini adalah panduan utama arsitektur, struktur proyek, design system, dan konvensi kode untuk seluruh tim pengembang **BeHealth**.

---

## 1. Gambaran Umum & Tech Stack

**BeHealth** adalah aplikasi web **PWA (Progressive Web App)** untuk menjaga ritme sehat harian pengguna layar (jeda mata 20-20-20, hidrasi, aktivitas tubuh, pemulihan pikiran, streak dengan kuota libur, serta berbagi pencapaian ala Strava).

| Layer | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Framework** | Next.js `16.5.1` (App Router, Turbopack) | Fullstack frontend + backend dalam satu repo |
| **UI Runtime** | React `19.3.1` + TypeScript (`strict: true`) | Gunakan `useOptimistic` untuk interaksi instan |
| **Styling** | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) | Token warna/tipografi dikonsolidasikan di `app/globals.css` |
| **Ikon & Media** | `lucide-react`, `html-to-image` | Ikon konsisten + export kartu/stiker PNG (Share to Story) |
| **PWA & Offline** | `app/manifest.ts`, `public/sw.js`, `idb`, `web-push` | Installable, offline queue (IndexedDB), Web Push notification |
| **Database** | **Neon** (Serverless PostgreSQL) | Wajib gunakan pooled connection string (`-pooler`) |
| **ORM & Validasi** | **Drizzle ORM** + `@neondatabase/serverless` + **Zod** | Query type-safe, cold-start cepat, validasi input wajib |
| **Auth** | **Better Auth** / **Auth.js** (Drizzle Adapter) | Email/Password + Google OAuth + dukungan akun demo juri |
| **Deployment** | Vercel | Preview deployment otomatis per branch/PR |

---

## 2. Struktur Folder

Proyek ini **tidak** menggunakan folder `src/`. Path alias `@/*` di `tsconfig.json` langsung menunjuk ke root proyek (`./*`).

```text
behealth-app/
├── app/
│   ├── (marketing)/             # Landing page publik (referensi: index.html)
│   │   └── page.tsx
│   ├── (app)/                   # Area aplikasi utama (referensi: dashboard.html)
│   │   └── dashboard/
│   │       ├── layout.tsx       # Sidebar rail (desktop) + bottom nav (mobile) + .dash-backdrop
│   │       ├── page.tsx         # Beranda: Ritme Hari Ini
│   │       ├── fokus/page.tsx   # Fokus & Jeda Mata (20-20-20)
│   │       ├── pemulihan/page.tsx # Body, Fuel & Soul
│   │       ├── bagikan/page.tsx # Studio Berbagi Ala Strava
│   │       └── profil/page.tsx  # Heatmap 28 Hari & Kuota Libur
│   ├── api/
│   │   ├── auth/[...all]/route.ts # Auth endpoints
│   │   ├── sync/route.ts          # Endpoint sync antrean offline PWA
│   │   └── push/route.ts          # Subscribe & kirim Web Push notification
│   ├── manifest.ts              # Web App Manifest bawaan Next.js
│   ├── layout.tsx               # Root layout (load font Fredoka & Nunito)
│   └── globals.css              # Design tokens (@theme + CSS variables)
├── components/
│   ├── ui/                      # Komponen reusable (Button tactile, Card, Badge, Modal, ProgressBar)
│   ├── landing/                 # Section landing page + HeroGlobeClient
│   └── dashboard/               # Widget dashboard, timer 20-20-20, heatmap, share studio
├── lib/
│   ├── db/
│   │   ├── index.ts             # Koneksi Neon + Drizzle (WAJIB `import "server-only"`)
│   │   ├── schema.ts            # Skema tabel PostgreSQL (Drizzle)
│   │   └── seed.ts              # Seed data demo (Heatmap 28 hari, streak, log)
│   ├── queries/                 # Fungsi READ-ONLY untuk dipanggil Server Components
│   ├── actions/                 # Server Actions (`"use server"`) untuk WRITE/mutasi
│   ├── validators/              # Skema validasi Zod bersama (client & server)
│   ├── pwa/                     # Helper IndexedDB (`idb`), offline queue, & register SW
│   └── utils.ts                 # Helper umum (format tanggal, cn(), perhitungan streak)
└── public/
    ├── sw.js                    # Custom Service Worker (caching + push + offline fallback)
    └── icons/                   # Ikon PWA (192x192, 512x512, maskable)
```

---

## 3. Arsitektur Data & Query (Next.js 16 + Neon)

Seluruh akses database di-handle langsung oleh Next.js di sisi server.

### 3.1 Pembagian Tanggung Jawab
1. **Read Data Awal → Server Components (`lib/queries/`)**
   - Panggil fungsi query langsung di Server Component (`page.tsx` / async server component), jangan membuat `/api/...` hanya untuk fetch data awal halaman.
2. **Mutasi / Aksi User → Server Actions (`lib/actions/`)**
   - Gunakan `"use server"` untuk aksi seperti `+1 Gelas`, selesai jeda mata, simpan onboarding, atau ubah status kuota libur.
   - Wajib validasi input dengan **Zod** dan cek autentikasi/session user di dalam setiap action.
   - Setelah mutasi berhasil, panggil `revalidatePath()` atau `revalidateTag()` agar UI sinkron.
3. **Offline Sync, Auth, & Push → Route Handlers (`app/api/.../route.ts`)**
   - Gunakan Route Handlers khusus untuk endpoint HTTP/JSON yang dipanggil Service Worker, offline queue (`POST /api/sync`), auth callback, atau push subscription.

### 3.2 Aturan Wajib Next.js 16 di Repo Ini
Perhatikan bahwa `next.config.ts` mengaktifkan `cacheComponents: true` dan `partialPrefetching: true`:
- **Bungkus komponen dinamis per-user dengan `<Suspense>`**: Setiap komponen yang membaca session/cookies atau query data real-time dari Neon harus berada di dalam boundary `<Suspense fallback={...}>` agar shell halaman tetap dapat di-prerender tanpa error saat `next build`.
- **Cache data publik**: Data statis/semi-statis (mis. daftar tips kesehatan atau FAQ) dapat ditandai `'use cache'` + `cacheTag(...)`.
- **Proteksi Server-Only**: File `lib/db/index.ts` dan semua helper yang mengakses `DATABASE_URL` atau secret **wajib** menyertakan `import "server-only";` di baris pertama.
- **Boundary `'use client'`**: Letakkan `'use client'` serendah mungkin (*leaf components*)—hanya untuk komponen yang memakai React hooks, event handler, Canvas (`globe.js`), `html-to-image`, atau browser API (IndexedDB/Push).

---

## 4. Arsitektur PWA & Offline-First

1. **Manifest & Service Worker**
   - Definisikan metadata PWA di `app/manifest.ts`.
   - Gunakan `public/sw.js` custom (hindari plugin PWA berbasis Webpack karena proyek ini memakai **Turbopack**).
2. **Optimistic UI + Offline Queue**
   - Saat user menekan aksi cepat (mis. `+1 Gelas` atau selesai *Eye Break*), UI langsung diperbarui secara optimistik (`useOptimistic`).
   - Jika `navigator.onLine === false` atau request gagal karena jaringan, simpan event ke **IndexedDB** (`lib/pwa/offline-queue.ts`) dengan `clientEventId` (UUID) agar *idempotent*.
   - Saat koneksi kembali online (`window.addEventListener("online", ...)`), kirim antrean ke `POST /api/sync` lalu hapus item yang sudah tersinkron.
3. **Web Push Notification**
   - Mendukung pengiriman pengingat (mis. jeda mata 20-20-20 & hidrasi) melalui Push API + `web-push`.

---

## 5. Rancangan Skema Database (Neon / PostgreSQL)

Skema resmi di `lib/db/schema.ts` menggunakan **Drizzle ORM** + `@neondatabase/serverless` dengan 6 tabel inti:

| Tabel | Fungsi | Kolom Utama |
| :--- | :--- | :--- |
| `users` | Akun pengguna & personalisasi tema | `id` (uuid PK), `name`, `email` (unique), `password_hash`, `gender` (`male` \| `female`), `motto`, `timezone` (`Asia/Jakarta`) |
| `sessions` | Sesi login custom (`HttpOnly` cookie) | `id` (SHA-256 token hash PK), `user_id` (FK), `remember_me`, `expires_at`, `created_at` |
| `daily_fuel_logs` | Tracker hidrasi & 3 slot makan per hari | `id`, `user_id`, `log_date`, `water_glasses` (`0..8`), `meal_pagi`, `meal_siang`, `meal_malam` • Unique `(user_id, log_date)` |
| `daily_activities` | Log harian pilar `digital`, `body`, `soul` | `id`, `user_id`, `log_date`, `category`, `title`, `completed`, `digital_preset`, `duration_minutes`, `body_value`, `body_unit`, `soul_type`, `soul_pages`, `client_event_id` |
| `focus_kanban_cards` | Papan Kanban lintas hari di Ruang Fokus | `id`, `user_id`, `title`, `status` (`todo` \| `in_progress` \| `done`), `position` |
| `holiday_rest_days` | Pelindung streak otomatis (reset tiap Minggu) | `id`, `user_id`, `rest_date`, `week_start_date` • Unique `(user_id, rest_date)` |

### 5.1 Aturan Domain Backend
- **Body & Soul** terikat `log_date` hari ini (timezone user); esok hari daftar hari ini reset bersih, sementara aktivitas `completed = true` tetap tampil pada riwayat 28 hari, kalender, dan Recap.
- **Fuel** disimpan sebagai singleton harian (`daily_fuel_logs`), dan status task `water_2l` serta `healthy_meals_3x` di Beranda di-derive langsung dari tabel ini.
- **Kanban** bersifat independen & lintas hari (tidak terikat `log_date` dan tidak memengaruhi streak).
- **Kuota Libur** dievaluasi secara *lazy* saat dashboard dibuka: maksimal 2 tiket per minggu (reset tiap hari Minggu), otomatis menahan streak tanpa menambah +1 saat hari terlewat, dan tidak memotong tiket apabila streak sudah `0`.

---

## 6. Design System & Token UI

> **Sumber Kebenaran Visual:** Implementasi HTML & CSS di branch `ghalib/feat/ui-design-reference` (`public/design-reference/index.html`, `styles.css`, `dashboard.html`, `dashboard.css`). **Jangan** mengacu pada `duolingo.DESIGN.md`.

Semua token dari `styles.css` (Landing) dan `dashboard.css` (Dashboard) dikonsolidasikan ke `app/globals.css` agar tidak ada duplikasi nama variabel.

### 6.1 Tipografi (via `next/font/google` di `app/layout.tsx`)
- **Display (`h1`, `h2`)**: `Fredoka` (`--font-display`), weight `600`, `700`.
- **Body & UI**: `Nunito` (`--font-sans`), weight `400`, `600`, `700`, `800`.

### 6.2 Token Warna Terkonsolidasi
| Peran | Token CSS | Nilai Hex | Pemakaian |
| :--- | :--- | :--- | :--- |
| **Primary (Emerald)** | `--emerald` / `--emerald-hover` / `--emerald-lip` | `#10B981` / `#18C98F` / `#059669` | CTA utama, progress hidrasi, status aman |
| **Primary Tint / Ink** | `--emerald-tint` / `--emerald-ink` | `#DCFCE7` / `#065F46` | Badge, pill aktif, highlight hijau |
| **Accent Blue** | `--blue` / `--blue-lip` / `--blue-tint` / `--blue-ink` | `#1CB0F6` / `#1899D6` / `#E0F2FE` / `#0369A1` | Modul fokus/mata, focus ring |
| **Accent Amber** | `--amber` / `--amber-lip` / `--amber-tint` / `--amber-ink` | `#FF9600` / `#CC7800` / `#FEF3C7` / `#B45309` | Aktivitas tubuh, streak api |
| **Accent Violet** | `--violet` / `--violet-lip` / `--violet-tint` / `--violet-ink` | `#9B51E0` / `#8549BA` / `#F3E8FF` / `#6D28D9` | Modul pikiran/soul, share studio |
| **Surface Landing** | `--canvas` / `--surface-soft` | `#FFFFFF` / `#F7F7F7` | Background section landing page |
| **Surface Dashboard** | `--dash-canvas` + `.dash-backdrop` | `#F5F7FB` + radial pastel ambient | Background halaman dashboard |
| **Text Landing** | `--ink-strong` / `--ink` / `--body` | `#3C3C3C` / `#4B4B4B` / `#6B6B6B` | Heading & teks landing |
| **Text Dashboard** | `--slate` / `--slate-body` / `--slate-muted` | `#0F172A` / `#475569` / `#64748B` | Heading & teks dashboard |

### 6.3 Aturan Styling Komponen
- **Tactile Button**: Radius `12px`, `border-bottom: 4px solid <*-lip>`, efek tekan *translateY* saat `:active` (flat elevation, tanpa drop-shadow berat).
- **Radius Standar**: `sm: 12px` (tombol/input), `md: 16px–18px` (kartu), `lg: 20px–24px` (panel/modal), `pill: 999px` (badge/chip).
- **Dilarang hardcode hex baru** di dalam komponen TSX; gunakan token Tailwind/CSS variable yang sudah terdaftar di `app/globals.css`.

---

## 7. Konvensi Kode & Alur Git Tim

### 7.1 Naming Conventions
- **File & Folder**: `kebab-case` (contoh: `eye-break-modal.tsx`, `offline-queue.ts`).
- **Komponen React & Type/Interface**: `PascalCase` (contoh: `EyeBreakModal`, `DailyLogSummary`).
- **Query (`lib/queries/`)**: prefix `get` (contoh: `getTodayRhythm`, `getHeatmap28Days`).
- **Server Action (`lib/actions/`)**: format `<verb><Noun>Action` (contoh: `addWaterLogAction`, `completeEyeBreakAction`).
- **Zod Schema (`lib/validators/`)**: suffix `Schema` (contoh: `addWaterSchema`).

### 7.2 Branching & Commit
- **Branch utama**:
  - `main` → hanya untuk versi stabil / siap demo.
  - `dev` → branch integrasi harian tim.
  - Feature branch → `<nama>/<tipe>/<topik>` (contoh: `ghalib/feat/dashboard-hydration`, `syawal/fix/sw-cache`).
- **Commit message**: Gunakan Conventional Commits (`feat:`, `fix:`, `refactor:`, `style:`, `chore:`, `docs:`).

### 7.3 Checklist Wajib Sebelum Merge PR ke `dev`
Setiap PR wajib lolos 3 pengecekan berikut di lokal sebelum di-merge:
```bash
npm run lint
npx tsc --noEmit
npm run build
```

---

## 8. Environment Variables (`.env.local`)

Jangan pernah commit `.env.local`. Setiap anggota menyalin dari `.env.example` dengan daftar variabel berikut:

```env
# Neon PostgreSQL (gunakan pooled URL dengan -pooler)
DATABASE_URL="postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require"

# Auth
AUTH_SECRET="generate-random-32-char-secret"
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Web Push (VAPID Keys)
NEXT_PUBLIC_VAPID_PUBLIC_KEY=""
VAPID_PRIVATE_KEY=""
VAPID_SUBJECT="mailto:team@behealth.app"
```
