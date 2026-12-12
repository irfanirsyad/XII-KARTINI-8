# XII Kartini 8 — Class of 2026

Website arsip kenangan digital interaktif dan **Admin CMS Pengurus Kelas** untuk murid **XII Kartini 8 — Class of 2026**. Dibangun dengan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Supabase**, **React Bits**, serta koreografi full-scroll **GSAP ScrollTrigger + Lenis**.

---

## Fitur Utama

### 1. Landing Page Arsip Murid (12 Section Full-Scroll)
- **Hero 3-Layer Sandwich Parallax:** Foto sekolah (Layer 1), tipografi masif `Fraunces` (Layer 2), dan foto *cutout* PNG transparan siswa (Layer 3) yang sejajar *pixel-for-pixel* saat di-scroll.
- **Tentang Kelas:** Manifesto *word-by-word scroll highlight* + kartu statistik asimetris (`CountUp` `tabular-nums`).
- **Timeline Perjalanan (Berbasis Fase):** Panggung WebGL2 `<FlexCarousel />` (*Liquid, Ribbon, Vortex, Arch*) dengan *SVG tracing progress line* dan transisi *sticky overlapping*.
- **Galeri Arsip Fullscreen (`#060010`):** Dinding foto 3D miring `<DriftWall />` tanpa tab filter + Lightbox jernih dengan navigasi keyboard (`←`, `→`, `Esc`).
- **Anggota Kelas (36 Murid):** Kartu profil `<FlipCard />` (geser/klik untuk membalik foto formal ↔ candid + quotes + Instagram), pencarian instan, `ScrollTrigger.batch()`, dan *staggered column parallax* khusus desktop.
- **Wall of Memories:** Dual marquee *velocity-sensitive* (bereaksi terhadap kecepatan scroll) + form kirim pesan publik yang masuk ke antrean moderasi pengurus.
- **Class Awards:** Layout Bento asimetris dengan `<TiltedCard />` & `<SpotlightCard />`.
- **Struktur Pengurus (100% Murid):** Layout *split-screen sticky* + garis penghubung vertikal (*Pengurus Inti* & *Seksi Bidang*).
- **Class Soundtrack:** Pemutar audio MP3/OGG dari Supabase Storage (dengan fallback Web Audio Lo-Fi Synth) + `<AnimatedList />` & `<GlareHover />`.
- **Kamus Kelas:** Glosarium *inside jokes* dengan `<DecryptedText />` dan *fan-out deck spread*.
- **Time Capsule & Countdown Reuni:** Hitung mundur mekanik `<Counter />` + surat masa depan dengan status tersegel/terbuka dari Admin.
- **Bottom Floating Dock & Circular Reveal Dark Mode:** Navigasi tunggal melayang (`<Dock />`) tanpa top navbar, lengkap dengan tombol bulat **Light ↔ Dark Mode** beranimasi *Circular Reveal* (`View Transitions API`, 1100ms).

### 2. Admin Dashboard (`/admin`)
- **Autentikasi Pengurus Inti** berbasis Supabase Auth + Row Level Security (RLS) & Next.js `proxy.ts`.
- **Pengaturan Situs (`/admin/settings`):** Ubah nama kelas, angkatan, foto Background Hero, foto Cutout PNG transparan, manifesto, dan tanggal reuni.
- **Bulk Import 36 Murid (`/admin/students`):** Unduh template CSV, pratinjau validasi, dan impor massal CSV/JSON.
- **Multi-Upload Galeri + Auto WebP (`/admin/gallery`):** Kompresi gambar otomatis ke `.webp` di browser sebelum diunggah ke Supabase Storage + *drag-and-drop reorder* (`@dnd-kit`).
- **Moderasi Wall of Memories (`/admin/memories`):** Tab *Menunggu*, *Disetujui*, dan *Ditolak* untuk menjaga pesan publik bebas spam.
- **On-Demand ISR (`Publish & Sync Cache`):** Memicu `revalidatePath('/')` langsung dari header dashboard agar landing page tetap cepat.

---

## Tech Stack

- **Framework:** [Next.js 16 (App Router)](https://nextjs.org/) · React 19 · TypeScript
- **Styling & Tipografi:** Tailwind CSS v4 (`@tailwindcss/turbopack`) · `Fraunces` · `DM Sans` · `IBM Plex Mono`
- **Animasi & Komponen Interaktif:** [GSAP 3 + ScrollTrigger](https://gsap.com/) · [Lenis](https://lenis.darkroom.engineering/) · [Motion](https://motion.dev/) · [React Bits](https://reactbits.dev/) · OGL WebGL2 · Lucide Icons
- **Backend, Auth & Storage:** [Supabase](https://supabase.com/) (PostgreSQL, RLS, Auth, Storage) · Zod · `@dnd-kit`

---

## Cara Menjalankan Secara Lokal

### 1. Clone & Instal Dependensi
```bash
git clone https://github.com/<username>/xii-kartini-8.git
cd xii-kartini-8
npm install
```

### 2. Jalankan Mode Demo Lokal (Tanpa Supabase)
Tanpa konfigurasi `.env.local`, landing page dan pratinjau `/admin` otomatis berjalan menggunakan data seed bawaan:
```bash
npm run dev
```
Buka `http://localhost:3000` (Landing Page) atau `http://localhost:3000/admin` (Admin Dashboard).

### 3. Hubungkan ke Supabase (Produksi / Live CMS)
1. Salin `.env.example` menjadi `.env.local` dan isi kredensial project Supabase Anda:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
   ```
2. Jalankan migrasi SQL di **Supabase SQL Editor** secara berurutan:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/seed.sql`
3. Buat akun pengurus di **Supabase Dashboard → Authentication → Users → Add User**, lalu daftarkan UUID-nya ke tabel `public.admin_users`:
   ```sql
   INSERT INTO public.admin_users (user_id, display_name)
   VALUES ('<UUID_USER_ANDA>', 'Pengurus Kelas');
   ```
4. Restart `npm run dev` dan masuk melalui `http://localhost:3000/login`.

---

## Scripts

| Perintah | Keterangan |
|---|---|
| `npm run dev` | Menjalankan server pengembangan lokal (`localhost:3000`) |
| `npm run build` | Build produksi Next.js + pengecekan TypeScript |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run lint` | Menjalankan ESLint |

---

## Kredit & Lisensi

- Proyek ini dilisensikan di bawah **[MIT License](./LICENSE)**.
- Komponen UI interaktif menggunakan [React Bits](https://reactbits.dev/) melalui shadcn registry (`@react-bits`).
- Prinsip *anti-slop* & craft desain mengadaptasi panduan `unslop` oleh Damir Sokolovsky ([@heydamir](https://x.com/heydamir), CC BY 4.0).
# XII-KARTINI-8
