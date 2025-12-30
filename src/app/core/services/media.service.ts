import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class MediaService {
  private mediaStream: MediaStream | null = null;
  private screenStream: MediaStream | null = null;

  constructor() { }

  async getPermissions(): Promise<MediaStream> {
    try {
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      return this.mediaStream;
    } catch (err) {
      console.error('Error accessing media devices:', err);
      throw err;
    }
  }

  async getScreenPermission(): Promise<MediaStream> {
    try {
      this.screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      return this.screenStream;
    } catch (err) {
      console.error('Error accessing screen:', err);
      throw err;
    }
  }

  getStream(): MediaStream | null {
    return this.mediaStream;
  }

  stopTracks() {
    this.mediaStream?.getTracks().forEach(track => track.stop());
    this.screenStream?.getTracks().forEach(track => track.stop());
    this.mediaStream = null;
    this.screenStream = null;
  }
}
