-- =============================================================================
-- XII KARTINI 8 — INITIAL SEED DATA (100% MURID ONLY)
-- Jalankan setelah 001_initial_schema.sql di Supabase SQL Editor.
-- Untuk menambahkan admin pertama, buat user di Supabase Auth lalu jalankan:
--   INSERT INTO public.admin_users (user_id, display_name) VALUES ('<USER_UUID>', 'Ketua Kelas');
-- =============================================================================

INSERT INTO public.site_settings (id, class_name, cohort_label)
VALUES (1, 'XII Kartini 8', 'Class of 2026')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.timeline_phases (phase_group, phase_label, date_label, title, description, tags, image_url, sort_order)
VALUES
  ('babak_awal', 'Babak Awal · Adaptasi', 'Juli 2024', 'Awal Kenal & Masih Canggung',
   'Masih saling panggil formal, duduk rapi di bangku masing-masing, dan foto kelas perdana dengan ekspresi paling kaku sepanjang masa.',
   ARRAY['Hari Pertama', 'Foto Perdana', 'Kerja Kelompok'],
   'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80', 1),
  ('momen_puncak', 'Momen Puncak · Solidaritas', 'Agustus 2024', 'Classmeet & Pentas Seni',
   'Suara serak bersama demi mendukung tim tarik tambang, dilanjut latihan drama pensi sampai sore di lapangan sekolah.',
   ARRAY['Juara 1', 'Pensi', 'Latihan Sore'],
   'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=80', 2),
  ('momen_puncak', 'Momen Puncak · Petualangan', 'November 2024', 'Study Tour & Karaoke Bus',
   'Bus pariwisata berubah menjadi konser berjalan sepanjang malam, ditutup sunset tak terlupakan di pantai bersama satu kelas.',
   ARRAY['Study Tour', 'Parangtritis', 'Karaoke Bus'],
   'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80', 3),
  ('garis_akhir', 'Garis Akhir · Menuju Lulus', 'Maret 2026', 'Ujian Praktik & Buku Tahunan',
   'Di sela sibuknya try out dan persiapan kuliah, kita menyempatkan sesi foto buku tahunan bertema vintage retro yang penuh tawa.',
   ARRAY['Ujian Praktik', 'Yearbook', 'Vintage'],
   'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80', 4),
  ('garis_akhir', 'Garis Akhir · Perpisahan', 'Mei 2026', 'Malam Perpisahan & Janji Reuni',
   'Semua tampil paling rapi sepanjang sejarah kelas. Ditutup pelukan haru, foto bersama terakhir, dan janji reuni di masa depan.',
   ARRAY['Prom Night', 'Kelulusan', 'Reuni 2031'],
   'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80', 5);

INSERT INTO public.gallery_items (tag, title, date_label, location, story, image_url, sort_order)
VALUES
  ('Study Tour', 'Sunset di Pantai Parangtritis', '14 Nov 2024', 'Yogyakarta', 'Sepatu basah semua kena ombak, tapi tidak ada satu pun yang peduli karena sibuk ketawa menunggu matahari tenggelam.', 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80', 1),
  ('Classmeet', 'Juara 1 Tarik Tambang', '17 Agu 2024', 'Lapangan Sekolah', 'Kemenangan paling dramatis sepanjang sejarah classmeet angkatan.', 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=900&q=80', 2),
  ('Candid', 'Konser Akustik Jam Kosong', '08 Feb 2025', 'Sudut Kelas', 'Begitu ada jam kosong, gitar langsung keluar dari belakang lemari.', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80', 3),
  ('Buku Tahunan', 'Sesi Foto Yearbook Vintage', '22 Mar 2026', 'Taman Kota', 'Konsep retro yang direncanakan berbulan-bulan akhirnya terwujud sempurna.', 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=80', 4),
  ('Candid', 'Eksperimen Lab Kimia', '19 Okt 2024', 'Laboratorium', 'Panik takut tabung reaksi pecah tapi tetap sempat foto.', 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80', 5),
  ('Buku Tahunan', 'Malam Prom & Perpisahan', '18 Mei 2026', 'Ballroom', 'Malam paling meriah sekaligus paling mengharukan sebelum berpisah.', 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1000&q=80', 6),
  ('Study Tour', 'Jalan Sore Malioboro', '15 Nov 2024', 'Malioboro', 'Borong batik dan oleh-oleh sebelum bus berangkat pulang.', 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80', 7);

INSERT INTO public.students (absen_no, name, role, nickname, instagram, quote, formal_photo_url, candid_photo_url, sort_order)
VALUES
  (1, 'Raka Pratama', 'Ketua Kelas', 'Si Paling Tegas', '@rakapratama', 'Absen aman, kas aman, hati belum tentu.', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=80', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=500&q=80', 1),
  (2, 'Nadia Kusuma', 'Sekretaris', 'Ratu Catatan', '@nadiaksm', 'Tolong tulisannya yang rapi ya teman-teman.', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=500&q=80', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80', 2),
  (3, 'Bima Sakti', 'Dokumentasi', 'Kameramen Resmi', '@bima.lens', 'Gaya dulu, tugas belakangan.', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80', 3),
  (4, 'Aulia Rahma', 'Bendahara', 'Penagih Kas', '@auliarahma_', 'Bayar uang kas sebelum aku tagih sampai gerbang.', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=500&q=80', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80', 4),
  (5, 'Dimas Anggara', 'Gitaris Kelas', 'Musisi Jamkos', '@dimas.chords', 'Jam kosong adalah panggung kita.', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=500&q=80', 5),
  (6, 'Salsabila Putri', 'Koord. Pensi', 'EO Angkatan', '@salsaputri', 'Capek latihan, tapi hasilnya pecah.', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=500&q=80', 6),
  (7, 'Fajar Nugroho', 'Komedian', 'Bangku Belakang', '@fajarnug', 'Yang penting hadir dan menghibur.', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=500&q=80', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80', 7),
  (8, 'Tiara Dewi', 'Desainer', 'Tim Revisi', '@tiaradewi.art', 'Revisi ke-12 akhirnya ACC juga.', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=500&q=80', 8)
ON CONFLICT (absen_no) DO NOTHING;

INSERT INTO public.wall_memories (author_name, category, message, status, row_group)
VALUES
  ('Raka', 'PERPISAHAN', 'Terima kasih sudah jadi kelas paling kompak walau sering mepet deadline.', 'approved', 1),
  ('Nadia', 'HARAPAN', 'Semoga 5 tahun lagi kita semua ketemu dengan versi terbaik masing-masing.', 'approved', 1),
  ('Dimas', 'INSIDE JOKE', 'Jangan lupakan legenda spidol kelas yang selalu hilang sebelum jam pertama.', 'approved', 1),
  ('Aulia', 'PERPISAHAN', 'Uang kas resmi lunas. Bakal kangen nagih kalian tiap hari Senin.', 'approved', 1),
  ('Fajar', 'INSIDE JOKE', 'Kantin belakang saksi bisu strategi kita pas istirahat cuma 15 menit.', 'approved', 2),
  ('Salsa', 'PERPISAHAN', 'Latihan pensi sampai sore bakal jadi memori paling hangat di kepala.', 'approved', 2),
  ('Bima', 'HARAPAN', 'Jangan sombong kalau sudah sukses nanti, grup WA jangan sampai sepi.', 'approved', 2),
  ('Tiara', 'PERPISAHAN', 'Beruntung banget bisa satu kelas dan lulus bareng kalian semua.', 'approved', 2);

INSERT INTO public.class_awards (category, winner_name, reason, icon_name, is_featured, sort_order)
VALUES
  ('Paling Solid', 'Tim Bangku Belakang', 'Satu kena masalah, satu baris ikut maju pasang badan.', 'shield', TRUE, 1),
  ('Ter-Sibuk', 'Salsabila Putri', 'Organisasi, panitia pensi, sampai urusan yearbook semua dipegang.', 'zap', FALSE, 2),
  ('Ter-Absurd', 'Fajar Nugroho', 'Selalu punya celetukan tak terduga yang bikin satu kelas ngakak.', 'laugh', FALSE, 3),
  ('Paling Sering Telat', 'Dimas Anggara', 'Datang tepat 10 detik sebelum gerbang ditutup adalah keahliannya.', 'alarm-clock', FALSE, 4),
  ('Duo Terkompak', 'Raka & Nadia', 'Duo ketua-sekretaris paling kompak dari awal sampai lulus.', 'heart', TRUE, 5),
  ('Konten Kreator', 'Bima Sakti', 'Semua foto candid memalukan tersimpan rapi di galeri kameranya.', 'camera', FALSE, 6);

INSERT INTO public.org_structure (role_title, member_name, duty, tier, sort_order)
VALUES
  ('Ketua Kelas', 'Raka Pratama', 'Koordinator utama & juru bicara kelas', 'inti', 1),
  ('Wakil Ketua', 'Fajar Nugroho', 'Pendamping & pencair suasana', 'inti', 2),
  ('Sekretaris', 'Nadia Kusuma', 'Absensi, jadwal piket & notulensi', 'inti', 3),
  ('Bendahara', 'Aulia Rahma', 'Pengelola kas & dana kegiatan', 'inti', 4),
  ('Seksi Dokumentasi', 'Bima Sakti', 'Arsip foto, video & yearbook', 'seksi', 5),
  ('Seksi Kreatif', 'Tiara Dewi', 'Dekorasi kelas & desain mading', 'seksi', 6),
  ('Seksi Olahraga', 'Dimas Anggara', 'Koordinator tim classmeet', 'seksi', 7),
  ('Seksi Acara', 'Salsabila Putri', 'Pensi, study tour & perpisahan', 'seksi', 8);

INSERT INTO public.soundtrack_tracks (title, artist_credit, duration_label, fallback_freqs, sort_order)
VALUES
  ('Kisah Klasik — Akustik Kelas', 'Dipilih oleh Dimas & Anak Belakang', '03:45', ARRAY[261.63, 329.63, 392.00, 493.88], 1),
  ('Ingatlah Hari Ini — Bus Karaoke', 'Anthem Study Tour Yogyakarta', '04:12', ARRAY[220.00, 261.63, 329.63, 392.00], 2),
  ('Monokrom — Malam Perpisahan', 'Soundtrack Video Aftermovie', '03:34', ARRAY[174.61, 220.00, 261.63, 349.23], 3);

INSERT INTO public.kamus_entries (term, category, definition, sort_order)
VALUES
  ('Jamkos', 'Seruan', 'Kode rahasia paling membahagiakan yang otomatis mengubah kelas menjadi ruang konser akustik.', 1),
  ('Pinjam Tip-X', 'Mitos', 'Kalimat yang diucapkan sebelum alat tulis tersebut berpindah kepemilikan secara permanen.', 2),
  ('Barisan Pojok', 'Lokasi', 'Zona strategis bangku belakang tempat lahirnya ide brilian sekaligus tidur siang terselubung.', 3),
  ('Besok Aja', 'Slogan', 'Mantra penundaan tugas kelompok yang ujung-ujungnya dikerjakan dua jam sebelum dikumpulkan.', 4),
  ('Titip Gorengan', 'Transaksi', 'Misi berbahaya menitip jajanan ke teman yang izin ke kantin saat jam istirahat mepet.', 5),
  ('Foto Dulu Woy', 'Ritual', 'Kewajiban dokumentasi setiap kali seluruh anggota kelas kebetulan memakai baju rapi bersamaan.', 6);

INSERT INTO public.time_capsules (author_name, target_year, front_title, letter_content, is_locked, sort_order)
VALUES
  ('Raka', '2031', 'Untuk diriku 5 tahun lagi', 'Semoga sudah lulus kuliah tepat waktu, kerja di bidang yang disukai, dan masih sering nongkrong bareng anak XII Kartini 8.', FALSE, 1),
  ('Nadia', '2031', 'Pesan untuk Nadia 2031', 'Jangan lupa istirahat ya. Kalau lagi capek, buka lagi foto-foto kita waktu masih ketawa lepas di sekolah.', FALSE, 2),
  ('Bima', '2031', 'Target Kameramen Kelas', 'Semoga studio fotoku sudah buka dan aku yang jadi fotografer resmi pas reuni akbar nanti.', FALSE, 3),
  ('Tiara', '2031', 'Surat Masa Depan', 'Terima kasih sudah bertahan sejauh ini. Semoga semua impian yang dulu kita tulis di buku tahunan satu per satu terwujud.', TRUE, 4);
