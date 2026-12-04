# HARMONI — HR PLN ES SBU (PWA · GitHub Pages)

**HARMONI** = Human Administration & Resource Management Online.

Repo ini membuat **HR Portal (Google Apps Script)** bisa dipasang sebagai **aplikasi (PWA)** di HP/laptop:
ikon di layar utama, tampil layar penuh tanpa address bar, layar pembuka, halaman offline, notifikasi versi baru,
dan shortcut langsung ke *Ajukan Cuti / Izin / Evaluasi Absensi / Riwayat*.

Cara kerjanya: GitHub Pages menyajikan "cangkang" PWA (manifest + service worker + ikon), lalu menampilkan
Web App Apps Script di dalamnya (iframe layar penuh). Data tetap 100% di Google Sheets/Supabase seperti sekarang.

```
.
├── index.html               ← cangkang PWA (splash, offline, banner instal, iframe Apps Script)
├── config.js                ← GAS_URL (URL Web App Apps Script)
├── manifest.webmanifest     ← nama, warna, ikon, shortcut aplikasi
├── sw.js                    ← service worker (cache cangkang, versi otomatis per deploy)
├── offline.html
├── icons/                   ← ikon 192/512, maskable, apple-touch, favicon
├── .nojekyll
└── .github/workflows/deploy-pages.yml   ← deploy otomatis ke GitHub Pages
```

---

## 1. Siapkan Apps Script (sekali saja)

1. Buka proyek Apps Script → ganti isi **Code.gs** dan **Index.html** dengan versi baru (folder `apps-script/` di paket ini).
2. **Project Settings → Script Properties → Add property** (kode tidak lagi menyimpan key/password):
   | Property | Isi |
   |---|---|
   | `SUPABASE_KEY` | secret key Supabase **yang baru** (rotate dulu di Supabase → Project Settings → API, karena key lama pernah tertulis di kode) |
   | `ADMIN_DEFAULT_PASSWORD` | password admin untuk `setupDatabase` / `resetAdminPassword` (min. 8 karakter) |
   | `STAFF_DEFAULT_PASSWORD` | password akun demo staff saat `setupDatabase` (min. 8 karakter) |

   Tanpa `SUPABASE_KEY`, sinkron Supabase berhenti dengan pesan jelas; portal tetap jalan normal dari Google Sheets.
3. Jalankan fungsi `getK3Reference` sekali dari editor untuk memberi izin membaca spreadsheet referensi
   `1JVbH__nu-ZdpwwkA2SpcAKnBL3VuqD9ERDtMgSanvZ4` (Sheet1).
4. **Deploy → New deployment → Web app**
   - *Execute as*: **Me**
   - *Who has access*: **Anyone** ← wajib agar bisa tampil di dalam PWA (halaman login Google tidak bisa dibuka di dalam iframe)
5. Salin **URL Web app** (`https://script.google.com/macros/s/.../exec`).

> Saat update kode Apps Script berikutnya: **Deploy → Manage deployments → Edit (✏️) → Version: New version**.
> Dengan begitu URL tetap sama dan PWA tidak perlu diubah.

## 2. Siapkan GitHub

1. Buat repository baru, mis. `hr-portal-sbu`. (GitHub Pages gratis memerlukan repo **Public**. Repo ini aman dipublikasikan karena tidak berisi kode server, password, maupun data karyawan.)
2. Upload **seluruh isi folder ini**, termasuk folder tersembunyi `.github/` dan file `.nojekyll`.
   Lewat terminal:
   ```bash
   git init
   git add .
   git commit -m "PWA HR Portal"
   git branch -M main
   git remote add origin https://github.com/<username>/hr-portal-sbu.git
   git push -u origin main
   ```
   (Upload lewat web GitHub sering melewatkan folder `.github`. Jika begitu, buat file `.github/workflows/deploy-pages.yml` manual lewat **Add file → Create new file** lalu salin isinya.)
3. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. **Settings → Secrets and variables → Actions → tab Variables → New repository variable**
   - Name: `GAS_URL`
   - Value: URL Web app dari langkah 1.5
   (Atau edit langsung `config.js`.)
5. Buka tab **Actions** → workflow *Deploy PWA ke GitHub Pages* → **Run workflow** (atau cukup push ulang).
6. Setelah hijau ✅, aplikasi tersedia di: `https://<username>.github.io/hr-portal-sbu/`

## 3. Pasang di perangkat

| Perangkat | Cara |
|---|---|
| Android (Chrome) | Buka URL → muncul banner **Instal HR Portal** → *Instal* (atau menu ⋮ → *Instal aplikasi*) |
| iPhone/iPad (Safari) | Buka URL → tombol **Bagikan** → **Tambah ke Layar Utama** |
| Laptop (Chrome/Edge) | Ikon instal ⊕ di address bar |

Tekan lama ikon aplikasi untuk shortcut: *Cuti, Izin, Absensi, Riwayat*.

## 4. Update aplikasi

- Ubah file di repo → push ke `main` → workflow men-deploy otomatis dan memberi versi baru pada `sw.js`.
- Pengguna yang sedang membuka aplikasi akan melihat toast **"Versi baru tersedia → Perbarui"**.

## 5. Troubleshooting

| Gejala | Penyebab / solusi |
|---|---|
| Layar "Belum dikonfigurasi" | `GAS_URL` belum diisi (Repository Variable atau `config.js`). |
| Layar putih / "script.google.com menolak tersambung" | Akses Web App bukan **Anyone**, atau `doGet` tidak memakai `XFrameOptionsMode.ALLOWALL` (sudah ada di Code.gs baru). |
| Login terus keluar di iPhone | Safari → Settings → matikan *Prevent Cross-Site Tracking* untuk perangkat tersebut, atau buka langsung URL Apps Script. |
| Workflow gagal "Pages not enabled" | Langkah 2.3 belum dilakukan (Source: GitHub Actions). |
| Perubahan tidak muncul | Tutup penuh aplikasi lalu buka lagi, atau tekan **Perbarui** pada toast versi baru. |

---

## Catatan perbaikan Dashboard Meter K3 (v7)

**Masalah lama:** nilai `#N/A` di kolom *Kepatuhan K3* sheet Karyawan dihitung sebagai **0** sehingga rata-rata turun
(contoh: UP3 Surabaya Utara 15 × 100 + 10 × `#N/A` → tampil **60%**, padahal 100%). Status “TINGGI” juga diberikan untuk semua nilai ≥ 50.

**Perbaikan:**
- Sumber nilai = **Sheet1** (referensi resmi): kolom ringkasan `RATA RATA`, `ULP INDRAPURA` … `HAR UP3`; cadangan otomatis dari KEPATUHAN_SIQ per UNIT, lalu sheet Karyawan.
- `#N/A`/kosong tidak lagi dihitung.
- Gauge baru: jarum + busur gradasi, peringkat seri (nilai sama = peringkat sama), status sesuai target 100%,
  selisih ke target, dan jumlah personel yang sudah 100%.
- Ambang status dapat diubah di `K3_LEVELS` (Index.html): Tercapai 100 · Sangat Baik ≥98 · Baik ≥95 · Perhatian ≥90 · Kritis <90.
- Tombol **Sync Nilai K3** (admin) membaca ulang Sheet1 tanpa menunggu cache 10 menit.
