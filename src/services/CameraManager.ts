export class CameraManager {
  private videoElement: HTMLVideoElement | null = null;
  private currentStream: MediaStream | null = null;

  public async initialize(videoElement: HTMLVideoElement, deviceId?: string): Promise<MediaStream> {
    this.stop();
    this.videoElement = videoElement;

    const constraints: MediaStreamConstraints = {
      video: {
        deviceId: deviceId ? { exact: deviceId } : undefined,
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 30 },
      },
      audio: false,
    };

    try {
      this.currentStream = await navigator.mediaDevices.getUserMedia(constraints);
      this.videoElement.srcObject = this.currentStream;
      await this.videoElement.play();
      return this.currentStream;
    } catch (error) {
      console.error('Camera initialization error:', error);
      throw error;
    }
  }

  public stop(): void {
    if (this.currentStream) {
      this.currentStream.getTracks().forEach((track) => track.stop());
      this.currentStream = null;
    }
    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }
  }

  public static async getDevices(): Promise<MediaDeviceInfo[]> {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((d) => d.kind === 'videoinput');
  }
}
