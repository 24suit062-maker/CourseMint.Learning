/**
 * Real-time sound effects generator using the Web Audio API.
 * This guarantees zero network dependencies, perfect reliability, and ultra-low latency.
 */

class SoundEffectsManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    // Initialized lazily on first user interaction to satisfy browser policies
  }

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
  }

  public getMuted() {
    return this.isMuted;
  }

  private createOscillator(
    type: OscillatorType,
    freq: number,
    duration: number,
    gainStart: number
  ): { osc: OscillatorNode; gain: GainNode } | null {
    this.initContext();
    if (!this.ctx || this.isMuted) return null;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(gainStart, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    return { osc, gain };
  }

  // Sound 1: Simple high-frequency button click
  public playClick() {
    try {
      const synth = this.createOscillator('sine', 1200, 0.08, 0.15);
      if (!synth || !this.ctx) return;
      
      synth.osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.08);
      synth.osc.start();
      synth.osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) {
      console.warn('Audio error:', e);
    }
  }

  // Sound 2: General uplifting success sound (arpeggio)
  public playSuccess() {
    try {
      this.initContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.15, now + idx * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.1 + 0.3);
        
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        
        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.3);
      });
    } catch (e) {
      console.warn('Audio error:', e);
    }
  }

  // Sound 3: High pleasant ding for a correct quiz answer
  public playQuizCorrect() {
    try {
      this.initContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      const notes = [587.33, 880.00]; // D5, A5
      
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        
        gain.gain.setValueAtTime(0.2, now + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.4);
        
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.4);
      });
    } catch (e) {
      console.warn('Audio error:', e);
    }
  }

  // Sound 4: Short sliding low buzz for a wrong quiz answer
  public playQuizWrong() {
    try {
      const synth = this.createOscillator('sawtooth', 180, 0.35, 0.12);
      if (!synth || !this.ctx) return;
      
      synth.osc.frequency.linearRampToValueAtTime(90, this.ctx.currentTime + 0.35);
      synth.osc.start();
      synth.osc.stop(this.ctx.currentTime + 0.35);
    } catch (e) {
      console.warn('Audio error:', e);
    }
  }

  // Sound 5: Beautiful ascending triumphant fanfare
  public playCertificateUnlock() {
    try {
      this.initContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      // C4, E4, G4, C5, E5, G5, C6 in a fast triumphant arpeggio
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
      
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        
        osc.type = idx === notes.length - 1 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.07 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 0.5);
        
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.5);
      });
    } catch (e) {
      console.warn('Audio error:', e);
    }
  }

  // Sound 6: Polite double ding for notification
  public playNotification() {
    try {
      this.initContext();
      if (!this.ctx || this.isMuted) return;

      const now = this.ctx.currentTime;
      const notes = [659.25, 783.99]; // E5, G5
      
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        
        gain.gain.setValueAtTime(0.15, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.3);
        
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.3);
      });
    } catch (e) {
      console.warn('Audio error:', e);
    }
  }

  // Sound 7: Smooth gentle swoosh transition
  public playPageTransition() {
    try {
      const synth = this.createOscillator('triangle', 180, 0.4, 0.08);
      if (!synth || !this.ctx) return;
      
      synth.osc.frequency.exponentialRampToValueAtTime(450, this.ctx.currentTime + 0.2);
      synth.osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.4);
      synth.osc.start();
      synth.osc.stop(this.ctx.currentTime + 0.4);
    } catch (e) {
      console.warn('Audio error:', e);
    }
  }
}

export const sounds = new SoundEffectsManager();
export default sounds;
