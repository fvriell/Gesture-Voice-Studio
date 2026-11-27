# GestureVoice Studio

SPA client-side murni (React + Vite + MediaPipe) untuk mengubah gesture tangan kustom menjadi suara.
Semua proses berjalan lokal di browser; data disimpan di localStorage.

## Persyaratan
- Node.js 18 atau lebih baru
- Browser Chrome / Edge terbaru (disarankan)
- Koneksi internet saat pertama kali membuka (model MediaPipe dimuat dari CDN)
- Kamera/webcam

## Menjalankan
```
npm install
npm run dev
```
Buka alamat yang tampil (biasanya http://localhost:5173). Kamera hanya bisa dipakai di `localhost` atau HTTPS.

## Build produksi
```
npm run build
npm run preview
```

## Catatan
- Gesture tipe Dinamis belum aktif (hanya Statis).
- File audio kustom disimpan di localStorage (batas sekitar 5 MB total).

## Fitur gesture
- Jari / Tangan: bentuk statis atau gerakan (dinamis).
- Lengan / Tubuh (pose): posisi lengan statis atau gerakan. Aktifkan di Pengaturan Umum atau di halaman Buat Gesture.
- Gerakan direkam dalam jendela 1,5 detik dan dicocokkan dengan Dynamic Time Warping.
