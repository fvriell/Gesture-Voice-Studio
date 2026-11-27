import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export class HandLandmarkDetector {
  private handLandmarker: HandLandmarker | null = null;
  private isReady = false;

  public async initialize(maxHands = 1, minDetectionConfidence = 0.7, minTrackingConfidence = 0.7): Promise<void> {
    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );
      this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: maxHands,
        minHandDetectionConfidence: minDetectionConfidence,
        minHandTrackingConfidence: minTrackingConfidence,
      });
      this.isReady = true;
    } catch (error) {
      console.error('Failed to initialize HandLandmarker:', error);
      this.isReady = false;
      throw error;
    }
  }

  public detectForVideo(video: HTMLVideoElement, timestamp: number) {
    if (!this.isReady || !this.handLandmarker) return null;
    return this.handLandmarker.detectForVideo(video, timestamp);
  }

  public drawLandmarks(ctx: CanvasRenderingContext2D, landmarks: { x: number; y: number }[], isMirrored = true): void {
    if (!landmarks || landmarks.length === 0) return;

    const width = ctx.canvas.width;
    const height = ctx.canvas.height;

    const connections = [
      [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
      [0, 5], [5, 6], [6, 7], [7, 8],       // Index
      [5, 9], [9, 10], [10, 11], [11, 12],  // Middle
      [9, 13], [13, 14], [14, 15], [15, 16], // Ring
      [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
      [0, 17]
    ];

    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#6366f1';
    ctx.fillStyle = '#38bdf8';

    // Draw Skeleton
    for (const [startIdx, endIdx] of connections) {
      const p1 = landmarks[startIdx];
      const p2 = landmarks[endIdx];

      const x1 = isMirrored ? (1 - p1.x) * width : p1.x * width;
      const y1 = p1.y * height;
      const x2 = isMirrored ? (1 - p2.x) * width : p2.x * width;
      const y2 = p2.y * height;

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Draw Joint Nodes
    for (const lm of landmarks) {
      const cx = isMirrored ? (1 - lm.x) * width : lm.x * width;
      const cy = lm.y * height;

      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, 2 * Math.PI);
      ctx.fill();
    }

    ctx.restore();
  }

  public destroy(): void {
    if (this.handLandmarker) {
      this.handLandmarker.close();
      this.handLandmarker = null;
    }
    this.isReady = false;
  }
}
