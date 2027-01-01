# Catatan Pengeluaran

Aplikasi web statis dengan HTML, CSS, dan JavaScript tanpa build tool. Data akun
disimpan di Supabase; Supabase JS dimuat dari CDN.

Menu **Laporan Bulanan** merangkum pemasukan bruto, potongan, pengeluaran, sisa
uang, kategori pengeluaran, serta pengeluaran rutin dan tidak rutin untuk bulan
yang dipilih. Tab **Mini PDB** menampilkan simulasi PKRT dan tabungan ruta
berdasarkan pemetaan subkategori.

## Persiapan Supabase

1. Buat proyek di Supabase.
2. Buka **SQL Editor**, tempel isi `supabase/schema.sql`, lalu jalankan. Skrip ini
   membuat tabel pengeluaran, mengaktifkan Row Level Security (RLS), dan membatasi
   akses setiap pengguna ke datanya sendiri. Setelah itu, jalankan
   `supabase/002_kategori_jenis.sql` dan `supabase/003_pemasukan_subkategori.sql`
   secara berurutan untuk menambahkan kategori, jenis, subkategori, dan tabel
   pemasukan beserta kebijakan aksesnya.
3. Buka `supabase-config.js`. Jika memakai proyek sendiri, isi Project URL dan
   publishable key dari pengaturan proyek Supabase. Publishable key boleh digunakan
   di browser; jangan pernah menaruh password, secret key, atau `service_role` key
   di file aplikasi.
4. Di pengaturan **Authentication**, pastikan penyedia **Email** aktif. Pada
   **URL Configuration**, atur Site URL dan Redirect URLs agar sesuai dengan alamat
   yang akan dipakai untuk membuka aplikasi (lihat bagian menjalankan aplikasi).
   Jika konfirmasi email aktif, selesaikan verifikasi dari email sebelum masuk.
5. Setelah aplikasi terbuka, pilih **Daftar** untuk membuat akun, lalu masuk dengan
   email dan password akun tersebut.

## Menjalankan aplikasi

Jalankan server HTTP dari folder proyek. Jangan membuka `index.html` langsung
dengan alamat `file://`.

### Dengan VS Code Live Server

1. Buka folder proyek di VS Code dan pasang ekstensi **Live Server** bila belum ada.
2. Klik kanan `index.html`, lalu pilih **Open with Live Server**.
3. Buka alamat yang ditampilkan Live Server, biasanya `http://127.0.0.1:5500`.
   Tambahkan alamat tersebut ke Site URL atau Redirect URLs Supabase.

### Dengan Python di Windows

1. Buka PowerShell di folder proyek.
2. Jalankan:

   ```powershell
   py -m http.server 8000
   ```

3. Buka `http://localhost:8000` di browser. Tambahkan alamat ini ke Site URL atau
   Redirect URLs Supabase. Biarkan jendela PowerShell tetap terbuka selama aplikasi
   digunakan.

### Membuka dari HP Android di jaringan Wi-Fi yang sama

Jalankan server yang dapat menerima koneksi dari jaringan lokal, misalnya:

```powershell
py -m http.server 8000 --bind 0.0.0.0
```

Cari alamat IP lokal laptop, lalu buka `http://ALAMAT-IP-LAPTOP:8000` di browser
HP. Ganti `ALAMAT-IP-LAPTOP` dengan IP laptop, dan tambahkan alamat yang sama ke
Redirect URLs Supabase. Jika diminta, izinkan koneksi pada Windows Firewall.

## Data lama

Setelah masuk, aplikasi dapat menawarkan untuk menyalin catatan lama dari
`localStorage` ke akun. Penyalinan hanya dilakukan setelah tombol ditekan dan tidak
menghapus data lokal. `localStorage` terpisah untuk setiap alamat situs; jika data
lama tersimpan pada alamat lain, buka aplikasi dari alamat lama untuk menyalinnya,
atau ekspor JSON di sana lalu impor file tersebut di aplikasi ini.
