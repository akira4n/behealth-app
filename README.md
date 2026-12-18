# BeHealth — Lakukan, Biasakan, Pamerkan!

**BeHealth** adalah aplikasi web pelacak ritme sehat harian untuk pengguna layar (*digital workers*, mahasiswa, dan developer). Aplikasi ini menggabungkan manajemen fokus, pemulihan fisik-mental, sistem *streak* fleksibel dengan **Kuota Libur**, **BeHealth Buddy (AI Daily Coach)**, serta **BeHealth Recap** bergaya kartu Story 9:16 yang dapat diunduh menjadi gambar PNG.

---

## Akun Demo (Untuk Juri / Reviewer)

Aplikasi telah menyediakan dua akun demo dengan riwayat aktivitas 27 hari terakhir, kartu Kanban Ruang Fokus, serta tema visual berbeda (dapat langsung digunakan untuk menguji Beranda, Kalender 28 Hari, AI Coach, dan Recap):

| Peran / Tema | Email | Password | Keterangan |
| :--- | :--- | :--- | :--- |
| **Akun Demo 1 (Tema Mint)** | `syawal@behealth.app` | `password123` | Profil Laki-laki + riwayat 27 hari & Kanban |
| **Akun Demo 2 (Tema Lavender)** | `nadia@behealth.app` | `password123` | Profil Perempuan + riwayat 27 hari & Kanban |

> [!TIP]
> Anda juga dapat membuat akun baru melalui halaman **`/register`** untuk menguji pengalaman pengguna baru dari nol.

---

## Fitur Utama

1. **Beranda — Ritme Hari Ini (`/dashboard`)**
   - Ringkasan progres harian, status 4 Pilar (*Digital, Body, Fuel, Soul*), dan indikator *Streak Aman*.
   - **Sistem Streak & Kuota Libur (`2/2` per Minggu)**: Mekanisme *streak* yang menjaga konsistensi tanpa menekan pengguna — saat ada hari yang terlewat di masa lalu, kuota libur (maksimal 2 hari/minggu, reset otomatis setiap hari Minggu) menjaga *streak* tetap aman tanpa penalti.
   - **Kalender Konsistensi 28 Hari**: Memantau riwayat harian dan detail aktivitas yang berhasil diselesaikan per tanggal.

2. **BeHealth Buddy — AI Daily Coach (`/api/ai/coach`)**
   - Asisten harian personal yang menganalisis progres 4 pilar, hidrasi, *streak*, kuota libur, dan evaluasi *burnout* 7 hari terakhir.
   - Didukung **Google Gemini (`gemini-3.5-flash-lite`)** dengan rotasi *multi-API key*, batas kuota **2× refresh/hari** yang tersimpan per user di database, *smart rule-based fallback* (tetap responsif saat API key kosong/limit), serta tombol pintasan langsung ke halaman pilar terkait.

3. **Ruang Fokus (`/dashboard/fokus`)**
   - **Timer Fokus & Detox Layar (20-20-20)**: Mode *Fokus Kerja* dan *Eye Detox* dengan *progress ring*, *overlay* layar penuh yang responsif di desktop maupun ponsel, serta pencatatan otomatis ke pilar *Digital* saat sesi selesai.
   - **Kanban Board Fokus**: Kolom *To Do*, *In Progress*, dan *Done* untuk mengatur tugas kerja/belajar harian (tersimpan di PostgreSQL, terpisah dari perhitungan *streak*).

4. **Ruang Pemulihan (`/dashboard/pemulihan`)**
   - **Body (`/dashboard/pemulihan/body`)**: Kelola daftar target gerak/olahraga harian dengan satuan menit atau repetisi.
   - **Fuel (`/dashboard/pemulihan/fuel`)**: Pelacak hidrasi (`0–8` gelas air) dan catatan makan sehat (`Pagi`, `Siang`, `Malam`).
   - **Soul (`/dashboard/pemulihan/soul`)**: Catatan pemulihan pikiran (*reading/mindfulness log*) lengkap dengan jenis bacaan dan jumlah halaman.

5. **BeHealth Recap (`/dashboard/recap`)**
   - Generator kartu pencapaian **Story 9:16 (`1080×1920px`)** untuk rekap **Harian** (7 hari terakhir) maupun **Mingguan**.
   - Pilihan tema visual kartu, tombol salin *caption*, bagikan langsung (*Web Share API*), dan ekspor gambar **PNG HD** secara *on-demand* (`html-to-image` dimuat dinamis saat ekspor).

6. **Profil & Keamanan Akun (`/dashboard/profil`)**
   - Edit nama tampilan, ganti gender (otomatis mengubah tema Mint ↔ Lavender), ubah kata sandi, dan keluar sesi dengan aman.

---

## Tech Stack

| Layer | Teknologi |
| :--- | :--- |
| **Framework** | Next.js `16.5.1` (App Router, Turbopack, Cache Components) |
| **UI Runtime** | React `19.3.1`, TypeScript (`strict`) |
| **Styling & Ikon** | Tailwind CSS `4.3.3`, Custom Design Tokens (`app/globals.css`), `lucide-react` |
| **Database & ORM** | Neon Serverless PostgreSQL (`@neondatabase/serverless`), Drizzle ORM (`drizzle-orm`, `drizzle-kit`) |
| **Autentikasi** | Custom Session Auth (`node:crypto` `scrypt` + token SHA-256 di cookie HTTP-only & route protection via `proxy.ts`) |
| **Validasi & Ekspor** | Zod `4.x`, `html-to-image` |
| **AI Coach** | Gemini REST API (`gemini-3.5-flash-lite`) + Smart Rule-Based Fallback |

---

## Struktur Proyek

```text
behealth-app/
├── app/
│   ├── (marketing)/              # Halaman landing page publik (/)
│   ├── (auth)/                   # Halaman /login dan /register
│   ├── (app)/dashboard/          # Aplikasi utama terproteksi sesi
│   │   ├── page.tsx              # Beranda (Ritme Hari Ini)
│   │   ├── fokus/page.tsx        # Ruang Fokus (Timer & Kanban)
│   │   ├── pemulihan/            # Sub-rute Body, Fuel, Soul
│   │   ├── recap/page.tsx        # BeHealth Recap Studio (9:16 PNG)
│   │   └── profil/page.tsx       # Pengaturan Profil & Akun
│   ├── api/ai/coach/route.ts     # Endpoint POST BeHealth Buddy AI Coach
│   └── globals.css               # Design tokens & styling aplikasi
├── components/                   # Komponen UI (landing, auth, dashboard, ui)
├── lib/
│   ├── actions/                  # Server Actions (auth, body, fuel, soul, focus, kanban, profile)
│   ├── ai/coach.ts               # Integrasi Gemini multi-key & smart fallback
│   ├── auth/                     # Password hashing (scrypt) & manajemen sesi
│   ├── dashboard/                # Utilitas timezone & streak evaluation engine
│   ├── db/                       # Koneksi Neon, skema Drizzle, dan seed akun demo
│   ├── queries/dashboard.ts      # Query snapshot dashboard (split 28-hari + streak tak terbatas)
│   ├── types/                    # Definisi tipe TypeScript
│   └── validators/               # Skema validasi Zod
├── proxy.ts                      # Proteksi rute /dashboard* dan /api/ai/*
├── drizzle.config.ts             # Konfigurasi Drizzle Kit
└── .env.example                  # Template environment variables
```

---

## Menjalankan Secara Lokal

### 1. Prasyarat
- **Node.js** `20+` dan `npm`
- Database **PostgreSQL / Neon** (gunakan *pooled connection string* yang mengandung `-pooler`)

### 2. Instalasi & Konfigurasi Environment
```bash
git clone https://github.com/akira4n/behealth-app
cd behealth-app
npm install
```

Salin file `.env.example` menjadi `.env.local`:
```env
# Neon Serverless PostgreSQL (gunakan pooled URL yang mengandung -pooler)
DATABASE_URL="postgresql://USER:PASSWORD@ep-xxx-pooler.REGION.aws.neon.tech/neondb?sslmode=require"

# Gemini API Key (opsional — dukung 1 key atau banyak key dipisah koma; jika kosong/limit otomatis pakai smart fallback)
GEMINI_API_KEY=""
GEMINI_API_KEYS=""
```

### 3. Push Skema & Seed Akun Demo
```bash
npm run db:push
npm run db:seed
```
Perintah `npm run db:seed` bersifat *idempotent* dan akan mengisi ulang dua akun demo (`syawal@behealth.app` dan `nadia@behealth.app` dengan password `password123`).

### 4. Jalankan Development Server
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## Daftar Perintah Penting

| Perintah | Kegunaan |
| :--- | :--- |
| `npm run dev` | Menjalankan server development Next.js (Turbopack) |
| `npm run build` | Membangun bundle produksi (`next build`) |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run lint` | Menjalankan ESLint |
| `npx tsc --noEmit` | Pemeriksaan tipe TypeScript |
| `npm run db:push` | Sinkronisasi skema Drizzle ke database Neon |
| `npm run db:seed` | Mengisi database dengan akun demo & riwayat 27 hari |
| `npm run db:studio` | Membuka Drizzle Studio untuk inspeksi database |

---

## Deployment (Vercel)

1. Hubungkan repository ke **Vercel** (Framework Preset: `Next.js`).
2. Tambahkan Environment Variables di **Project Settings → Environment Variables**:
   - `DATABASE_URL` *(wajib, pooled Neon URL)*
   - `GEMINI_API_KEY` atau `GEMINI_API_KEYS` *(opsional)*
3. Pastikan `npm run db:push` (dan `npm run db:seed` bila perlu akun demo di database target) sudah dijalankan ke database production.
4. Deploy branch `main`.
