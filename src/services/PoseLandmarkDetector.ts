import { PoseLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export class PoseLandmarkDetector {
  private poseLandmarker: PoseLandmarker | null = null;
  public isReady = false;

  public async initialize(): Promise<void> {
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
    );
    this.poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numPoses: 1,
      minPoseDetectionConfidence: 0.5,
      minPosePresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
    this.isReady = true;
  }

  public detectForVideo(video: HTMLVideoElement, timestamp: number) {
    if (!this.isReady || !this.poseLandmarker) return null;
    return this.poseLandmarker.detectForVideo(video, timestamp);
  }

  public drawPose(
    ctx: CanvasRenderingContext2D,
    landmarks: { x: number; y: number; visibility?: number }[],
    isMirrored = true
  ): void {
    if (!landmarks || landmarks.length < 25) return;
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;

    const connections = [
      [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
      [11, 23], [12, 24], [23, 24], [15, 19], [16, 20],
    ];
    const px = (x: number) => (isMirrored ? (1 - x) * width : x * width);
    const visible = (i: number) => (landmarks[i].visibility ?? 1) > 0.5;

    ctx.save();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#f59e0b';
    ctx.fillStyle = '#fde68a';

    for (const [a, b] of connections) {
      if (!visible(a) || !visible(b)) continue;
      ctx.beginPath();
      ctx.moveTo(px(landmarks[a].x), landmarks[a].y * height);
      ctx.lineTo(px(landmarks[b].x), landmarks[b].y * height);
      ctx.stroke();
    }
    for (const i of [0, 11, 12, 13, 14, 15, 16, 19, 20]) {
      if (!visible(i)) continue;
      ctx.beginPath();
      ctx.arc(px(landmarks[i].x), landmarks[i].y * height, 6, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }

  public destroy(): void {
    if (this.poseLandmarker) {
      this.poseLandmarker.close();
      this.poseLandmarker = null;
    }
    this.isReady = false;
  }
}
