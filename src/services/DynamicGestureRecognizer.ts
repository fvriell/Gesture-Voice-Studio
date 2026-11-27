import { GestureFeatureExtractor } from './GestureFeatureExtractor';

export class DynamicGestureRecognizer {
  /**
   * Dynamic Time Warping (DTW) untuk mencocokkan urutan trajektori gesture dinamis
   */
  public static computeDTWDistance(seqA: number[][], seqB: number[][]): number {
    const n = seqA.length;
    const m = seqB.length;
    if (n === 0 || m === 0) return Infinity;

    const dtw: number[][] = Array.from({ length: n + 1 }, () =>
      Array(m + 1).fill(Infinity)
    );

    dtw[0][0] = 0;

    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const cost = GestureFeatureExtractor.euclideanDistance(seqA[i - 1], seqB[j - 1]);
        dtw[i][j] = cost + Math.min(dtw[i - 1][j], dtw[i][j - 1], dtw[i - 1][j - 1]);
      }
    }

    return dtw[n][m] / Math.max(n, m);
  }
}
