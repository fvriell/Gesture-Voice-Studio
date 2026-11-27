import React from 'react';

export const HelpPage: React.FC = () => {
  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Bantuan & Tutorial</h2>
        <p className="text-slate-400 text-sm">Panduan penggunaan cepat GestureVoice Studio.</p>
      </div>

      <div className="p-6 bg-dark-900 border border-slate-800 rounded-2xl space-y-4 text-sm text-slate-300">
        <h3 className="font-semibold text-slate-100 text-base">Gesture Jari / Tangan (Statis):</h3>
        <ol className="list-decimal list-inside space-y-2">
          <li>Tunggu indikator <strong>Model AI</strong> di bagian atas berstatus <strong>Siap</strong>.</li>
          <li>Klik <strong>Mulai Kamera</strong> di Dashboard dan izinkan akses kamera.</li>
          <li>Buka <strong>Buat Gesture</strong>, isi nama, pilih <strong>Jari / Tangan</strong> dan tipe <strong>Statis</strong>, lalu tentukan output suara.</li>
          <li>Tekan <strong>Ambil Sampel Frame</strong> dan tahan bentuk tangan. Ulangi 3-5 kali.</li>
          <li>Klik <strong>Simpan Gesture</strong>, lalu uji di <strong>Pengujian Gesture</strong>.</li>
        </ol>
      </div>

      <div className="p-6 bg-dark-900 border border-slate-800 rounded-2xl space-y-4 text-sm text-slate-300">
        <h3 className="font-semibold text-slate-100 text-base">Gesture Lengan / Tubuh dan Gerakan:</h3>
        <ol className="list-decimal list-inside space-y-2">
          <li>Aktifkan <strong>Deteksi Pose</strong> (tombol di halaman Buat Gesture, atau di Pengaturan Umum).</li>
          <li>Mundur dari kamera sampai bahu dan kedua lengan terlihat (garis kuning muncul di Live Camera).</li>
          <li>Di <strong>Buat Gesture</strong> pilih <strong>Lengan / Tubuh</strong> untuk pose diam, atau tipe <strong>Dinamis</strong> untuk gerakan.</li>
          <li>Untuk gerakan: tekan <strong>Rekam Gerakan</strong>, tunggu hitung mundur, lalu lakukan gerakan dalam 1,5 detik. Rekam 3-5 kali.</li>
          <li>Gerakan juga bisa dibuat dengan tangan saja (misalnya melambai): pilih <strong>Jari / Tangan</strong> + <strong>Dinamis</strong>.</li>
        </ol>
      </div>
    </div>
  );
};
