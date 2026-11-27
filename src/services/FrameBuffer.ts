export const GESTURE_WINDOW_MS = 1500; // lama jendela gerakan (rekam & pengenalan)
export const SEQUENCE_LENGTH = 20; // jumlah frame setelah di-resample

export interface TimedFrame {
  t: number;
  vec: number[];
}

export class FrameBuffer {
  private frames: TimedFrame[] = [];

  constructor(private windowMs = GESTURE_WINDOW_MS) {}

  public push(t: number, vec: number[]): void {
    this.frames.push({ t, vec });
    this.prune(t);
  }

  public prune(now: number): void {
    const cutoff = now - this.windowMs;
    while (this.frames.length > 0 && this.frames[0].t < cutoff) {
      this.frames.shift();
    }
  }

  public clear(): void {
    this.frames = [];
  }

  /**
   * Mengembalikan sekuens ter-resample bila buffer cukup terisi dan masih segar, selain itu null.
   */
  public getSequence(tailDims: number, now: number): number[][] | null {
    if (this.frames.length < 8) return null;
    const first = this.frames[0];
    const last = this.frames[this.frames.length - 1];
    if (now - last.t > 300) return null;
    if (last.t - first.t < this.windowMs * 0.6) return null;
    return FrameBuffer.buildSequence(this.frames, tailDims);
  }

  /**
   * Resample frame ke panjang tetap (interpolasi linear terhadap waktu).
   * tailDims = jumlah dimensi di akhir vektor yang di-center (rata-rata dijadikan 0)
   * supaya posisi absolut tangan di layar tidak berpengaruh.
   */
  public static buildSequence(frames: TimedFrame[], tailDims: number, n = SEQUENCE_LENGTH): number[][] | null {
    if (frames.length < 8) return null;
    const t0 = frames[0].t;
    const t1 = frames[frames.length - 1].t;
    if (t1 - t0 <= 0) return null;

    const out: number[][] = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      const t = t0 + ((t1 - t0) * i) / (n - 1);
      while (j < frames.length - 2 && frames[j + 1].t < t) j++;
      const a = frames[j];
      const b = frames[j + 1];
      const span = b.t - a.t || 1;
      const w = Math.min(1, Math.max(0, (t - a.t) / span));
      out.push(a.vec.map((v, k) => v + (b.vec[k] - v) * w));
    }

    if (tailDims > 0) {
      const len = out[0].length;
      for (let k = len - tailDims; k < len; k++) {
        const mean = out.reduce((sum, f) => sum + f[k], 0) / n;
        for (const f of out) f[k] -= mean;
      }
    }
    return out;
  }
}
