# Rancangan notifikasi pendaftaran

| Peristiwa | Transisi | Pengirim | Penerima | Tujuan |
| --- | --- | --- | --- | --- |
| Pendaftaran masuk antrean | DRAFT → SIAP | Marketing | Administrator | Antrean, tab Siap |
| Pendaftaran dikembalikan | SIAP → DIKEMBALIKAN | Administrator | Marketing | Pendaftaran yang perlu diperbaiki, dengan alasan |
| Pendaftaran dikirim ulang | DIKEMBALIKAN → SIAP | Marketing | Administrator | Antrean, tab Siap |

Setiap event mencatat ID pendaftaran, ID pelaku dari sesi Supabase, jenis, waktu, dan salinan
alasan pengembalian. Alasan dari suatu pengembalian tetap terbaca setelah pendaftaran dikirim ulang.
Tautan memakai ID pendaftaran dan izin diperiksa saat target dibuka.

Skema yang disetujui dan disiapkan dalam migrasi:

- `notifikasi_aktivitas` dengan `id`, `pendaftaran_id`, `aktor_id`, `jenis`, `alasan`,
  dan `created_at`.
- `notifikasi_penerima` dengan `notifikasi_id`, `pengguna_id`, dan `dibaca_at`.
  Kunci gabungan ID notifikasi dan pengguna memastikan satu penerimaan per akun.
  Indeks `pengguna_id, dibaca_at` mendukung hitungan belum dibaca.

Transisi status dan penulisan event berada dalam satu transaksi. Retry yang sudah tidak
memenuhi status asal tidak membuat event baru. Dengan dua akun saat ini, event ditujukan kepada
akun role lawan. Jika ada beberapa orang dalam satu role, aturan penerima perlu ditetapkan sebelum
menambah akun. ZIP tetap privat per pemilik job dan ditampilkan sebagai aktivitas unduhan.

Halaman Notifikasi menampilkan 25 aktivitas terbaru, status baca per akun, dan aksi tandai dibaca.
Jumlah belum dibaca mencakup seluruh riwayat dan dapat direset lewat aksi Tandai semua dibaca.
Ikon lonceng menampilkan jumlah aktivitas belum dibaca dan tetap memberi tanda ketika ZIP
sedang diproses. Event dan status baca diakses dari server berdasarkan sesi.

Uji penerimaan memakai dua akun staging. Uji ketiga transisi berurutan, alasan pengembalian,
retry, tautan target, dan bahwa menandai dibaca hanya memengaruhi akun penerima.

Terapkan migrasi dengan `npx prisma migrate deploy` di staging sebelum deploy kode ini.
Tautan yang statusnya sudah berubah tetap tercatat sebagai riwayat tanpa membuka target lama.
