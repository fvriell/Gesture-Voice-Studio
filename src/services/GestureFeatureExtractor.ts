import { NormalizedLandmark } from '../types';

export class GestureFeatureExtractor {
  /**
   * Mengekstrak Vektor Fitur Invarian (Skala & Translasi) dari 21 Landmark Tangan.
   */
  public static extractStaticFeatures(landmarks: NormalizedLandmark[]): number[] {
    if (!landmarks || landmarks.length !== 21) return [];

    // 1. Translasi Wrist (Landmark 0) ke origin (0,0,0)
    const wrist = landmarks[0];
    const centered = landmarks.map((lm) => ({
      x: lm.x - wrist.x,
      y: lm.y - wrist.y,
      z: lm.z - wrist.z,
    }));

    // 2. Normalisasi skala berdasarkan jarak Wrist (0) ke MCP Jari Tengah (9)
    const scale = Math.hypot(centered[9].x, centered[9].y, centered[9].z) || 1.0;
    const normalized = centered.map((lm) => ({
      x: lm.x / scale,
      y: lm.y / scale,
      z: lm.z / scale,
    }));

    // 3. Hitung Jarak Pasangan Landmark Kunci terhadap Wrist & Finger Tips
    const keyIndices = [4, 8, 12, 16, 20]; // Fingertips
    const features: number[] = [];

    // Tambahkan posisi normalisasi koordinat x, y, z dari setiap titik
    for (const lm of normalized) {
      features.push(lm.x, lm.y, lm.z);
    }

    // Tambahkan jarak antar fingertip
    for (let i = 0; i < keyIndices.length; i++) {
      for (let j = i + 1; j < keyIndices.length; j++) {
        const p1 = normalized[keyIndices[i]];
        const p2 = normalized[keyIndices[j]];
        const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y, p1.z - p2.z);
        features.push(dist);
      }
    }

    return features;
  }

  /**
   * Fitur frame untuk gesture dinamis tangan: bentuk tangan (73 dim) + posisi pergelangan (2 dim,
   * dinormalisasi dengan ukuran tangan). Dua nilai terakhir di-center per sekuens di FrameBuffer.
   */
  public static extractHandFrameFeatures(landmarks: NormalizedLandmark[]): number[] {
    const shape = this.extractStaticFeatures(landmarks);
    if (shape.length === 0) return [];
    const wrist = landmarks[0];
    const mcp = landmarks[9];
    const size = Math.hypot(wrist.x - mcp.x, wrist.y - mcp.y) || 0.1;
    return [...shape, wrist.x / size, wrist.y / size];
  }

  /**
   * Fitur pose lengan/tubuh bagian atas. Pusat = tengah bahu, skala = lebar bahu.
   * Landmark: hidung(0), bahu(11,12), siku(13,14), pergelangan(15,16), telunjuk(19,20).
   * Mengembalikan [] jika bahu tidak terlihat jelas.
   */
  public static extractPoseFeatures(landmarks: NormalizedLandmark[]): number[] {
    if (!landmarks || landmarks.length < 25) return [];
    const ls = landmarks[11];
    const rs = landmarks[12];
    if ((ls.visibility ?? 1) < 0.5 || (rs.visibility ?? 1) < 0.5) return [];

    const cx = (ls.x + rs.x) / 2;
    const cy = (ls.y + rs.y) / 2;
    const scale = Math.max(Math.hypot(ls.x - rs.x, ls.y - rs.y), 0.01);

    const features: number[] = [];
    for (const idx of [0, 11, 12, 13, 14, 15, 16, 19, 20]) {
      const lm = landmarks[idx];
      features.push((lm.x - cx) / scale, (lm.y - cy) / scale);
    }
    return features;
  }

  /**
   * Menghitung Euclidian Distance antara dua vektor fitur.
   */
  public static euclideanDistance(v1: number[], v2: number[]): number {
    if (v1.length !== v2.length) return Infinity;
    let sum = 0;
    for (let i = 0; i < v1.length; i++) {
      const diff = v1[i] - v2[i];
      sum += diff * diff;
    }
    return Math.sqrt(sum);
  }
}
