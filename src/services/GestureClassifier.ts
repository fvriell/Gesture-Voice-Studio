import { GestureTemplate, DetectionResult, NormalizedLandmark } from '../types';
import { GestureFeatureExtractor } from './GestureFeatureExtractor';
import { DynamicGestureRecognizer } from './DynamicGestureRecognizer';

export interface ClassifyInput {
  hand: NormalizedLandmark[]; // landmark tangan frame ini ([] jika tidak ada)
  pose: NormalizedLandmark[]; // landmark pose frame ini ([] jika tidak ada)
  handSeq: number[][] | null; // sekuens gerakan tangan (sudah di-resample)
  poseSeq: number[][] | null; // sekuens gerakan pose (sudah di-resample)
}

// Skala konversi jarak -> kemiripan (0..1). Nilai ini perlu disetel lewat pengujian.
const STATIC_HAND_SCALE = 4.5;
const STATIC_POSE_SCALE = 3.0;
const DYNAMIC_HAND_SCALE = 5.0;
const DYNAMIC_POSE_SCALE = 2.5;

function motionEnergy(seq: number[][]): number {
  if (seq.length < 2) return 0;
  let sum = 0;
  for (let i = 1; i < seq.length; i++) {
    sum += GestureFeatureExtractor.euclideanDistance(seq[i], seq[i - 1]);
  }
  return sum / (seq.length - 1);
}

export class GestureClassifier {
  /**
   * Mengklasifikasikan frame saat ini terhadap template gesture (tangan/pose, statis/dinamis).
   */
  public static classify(input: ClassifyInput, templates: GestureTemplate[], threshold = 0.75): DetectionResult {
    const poseVec = input.pose.length > 0 ? GestureFeatureExtractor.extractPoseFeatures(input.pose) : [];
    const hasHand = input.hand.length > 0;
    const hasPose = poseVec.length > 0;

    if (!hasHand && !hasPose) {
      return {
        gestureId: null,
        gestureName: 'Tidak Ada Hand Signal',
        confidence: 0,
        handType: 'Unknown',
        landmarks: [],
        isStable: false,
        reason: 'Tangan atau tubuh tidak terdeteksi dalam frame.',
      };
    }

    const activeTemplates = templates.filter((t) => t.enabled);
    if (activeTemplates.length === 0) {
      return {
        gestureId: null,
        gestureName: 'Belum Ada Gesture Aktif',
        confidence: 0,
        handType: 'Unknown',
        landmarks: input.hand,
        isStable: false,
        reason: 'Belum ada gesture aktif. Buat atau aktifkan gesture di Library.',
      };
    }

    const handVec = hasHand ? GestureFeatureExtractor.extractStaticFeatures(input.hand) : [];
    let bestMatch: GestureTemplate | null = null;
    let highestScore = 0;

    for (const template of activeTemplates) {
      const source = template.source ?? 'hand';
      let score = 0;

      if (template.type === 'static') {
        const current = source === 'pose' ? poseVec : handVec;
        if (current.length === 0) continue;
        const scale = source === 'pose' ? STATIC_POSE_SCALE : STATIC_HAND_SCALE;

        for (const sample of template.samples) {
          const dist = GestureFeatureExtractor.euclideanDistance(current, sample[0]);
          score = Math.max(score, Math.max(0, 1 - dist / scale));
        }
      } else {
        const seq = source === 'pose' ? input.poseSeq : input.handSeq;
        if (!seq) continue;
        const scale = source === 'pose' ? DYNAMIC_POSE_SCALE : DYNAMIC_HAND_SCALE;

        // Abaikan jika hampir tidak ada gerakan (mencegah salah picu saat diam)
        const templateEnergy =
          template.samples.reduce((sum, s) => sum + motionEnergy(s), 0) / Math.max(template.samples.length, 1);
        if (motionEnergy(seq) < templateEnergy * 0.4) continue;

        let minDtw = Infinity;
        for (const sample of template.samples) {
          minDtw = Math.min(minDtw, DynamicGestureRecognizer.computeDTWDistance(seq, sample));
        }
        score = Math.max(0, 1 - minDtw / scale);
      }

      if (score > highestScore) {
        highestScore = score;
        bestMatch = template;
      }
    }

    if (bestMatch && highestScore >= threshold) {
      return {
        gestureId: bestMatch.id,
        gestureName: bestMatch.name,
        confidence: Math.round(highestScore * 100) / 100,
        handType: 'Unknown',
        landmarks: input.hand,
        isStable: true,
      };
    }

    return {
      gestureId: null,
      gestureName: 'Tidak Dikenali',
      confidence: Math.round(highestScore * 100) / 100,
      handType: 'Unknown',
      landmarks: input.hand,
      isStable: false,
      reason: `Skor kemiripan (${Math.round(highestScore * 100)}%) di bawah threshold (${Math.round(threshold * 100)}%).`,
    };
  }
}
