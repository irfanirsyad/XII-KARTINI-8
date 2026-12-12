# Panduan Kontribusi

Terima kasih ingin ikut memperkaya arsip **XII Kartini 8 — Class of 2026**.

## Alur Pengembangan
1. Fork repositori ini atau buat branch baru dari `main`:
   ```bash
   git checkout -b feat/nama-fitur
   ```
2. Pastikan seluruh perubahan mematuhi aturan proyek:
   - **100% Khusus Murid** (tanpa profil/kutipan guru atau wali kelas).
   - **Alur Berbasis Fase** (*Babak Awal*, *Momen Puncak*, *Garis Akhir*), tanpa membagi bab Kelas 10/11/12.
   - **Navigasi Tunggal** melalui Bottom Floating Dock (tanpa Top Sticky Navbar di landing page).
   - Hormati `prefers-reduced-motion` dan target sentuh minimal `44×44px`.
3. Pastikan build & TypeScript bersih sebelum membuka Pull Request:
   ```bash
   npx tsc --noEmit
   npm run build
   ```
4. Jangan pernah meng-commit file `.env` atau `.env.local` berisi kunci rahasia Supabase.
