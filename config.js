// =====================================================================
// KONFIGURASI PWA HR PORTAL
// Ganti GAS_URL dengan URL Web App Apps Script Anda (Deploy > Kelola deployment > URL Web app).
// Alternatif tanpa edit file: isi Repository Variable "GAS_URL" di GitHub
// (Settings > Secrets and variables > Actions > Variables), workflow akan menimpanya otomatis.
// =====================================================================
window.HR_PWA_CONFIG = {
  GAS_URL: 'https://script.google.com/macros/s/GANTI_DENGAN_ID_DEPLOYMENT/exec',
  APP_NAME: 'HARMONI - HR PLN ES SBU',
  // Batas waktu (ms) sebelum menampilkan pesan "koneksi lambat" di layar pembuka
  SLOW_TIMEOUT: 15000
};
