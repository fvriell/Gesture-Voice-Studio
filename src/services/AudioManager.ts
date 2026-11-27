export class AudioManager {
  private currentAudio: HTMLAudioElement | null = null;

  public playDataUrl(dataUrl: string, volume = 1.0): Promise<void> {
    return new Promise((resolve, reject) => {
      this.stop();
      const audio = new Audio(dataUrl);
      audio.volume = volume;
      this.currentAudio = audio;

      audio.onended = () => {
        this.currentAudio = null;
        resolve();
      };

      audio.onerror = (err) => {
        this.currentAudio = null;
        reject(err);
      };

      audio.play().catch(reject);
    });
  }

  public stop(): void {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
  }
}
