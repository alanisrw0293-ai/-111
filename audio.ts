
// Simple Audio Synth for Jingle Bells
export class ChristmasAudio {
    private ctx: AudioContext | null = null;
    private isPlaying: boolean = false;
  
    constructor() {
      if (typeof window !== 'undefined') {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        this.ctx = new AudioContext();
      }
    }
  
    private playTone(freq: number, startTime: number, duration: number) {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
  
      osc.type = 'sine'; // Smooth sine wave for bell-like tone
      osc.frequency.value = freq;
  
      // Envelope
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
  
      osc.connect(gain);
      gain.connect(this.ctx.destination);
  
      osc.start(startTime);
      osc.stop(startTime + duration);
    }
  
    public playJingleBells() {
      if (!this.ctx || this.isPlaying) return;
      this.isPlaying = true;
      
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
  
      const now = this.ctx.currentTime;
      const beat = 0.3; // Duration of a beat
      
      const E4 = 329.63;
      const G4 = 392.00;
      const C4 = 261.63;
      const D4 = 293.66;
      const F4 = 349.23;
  
      // Jingle Bells Melody
      const melody = [
        { f: E4, t: now }, { f: E4, t: now + beat }, { f: E4, t: now + beat * 2 }, // Jingle bells
        { f: E4, t: now + beat * 4 }, { f: E4, t: now + beat * 5 }, { f: E4, t: now + beat * 6 }, // Jingle bells
        { f: E4, t: now + beat * 8 }, { f: G4, t: now + beat * 9 }, { f: C4, t: now + beat * 10 }, { f: D4, t: now + beat * 11 }, { f: E4, t: now + beat * 12 }, // Jingle all the way
        
        { f: F4, t: now + beat * 14 }, { f: F4, t: now + beat * 15 }, { f: F4, t: now + beat * 16 }, { f: F4, t: now + beat * 17 }, // Oh what fun
        { f: F4, t: now + beat * 18 }, { f: E4, t: now + beat * 19 }, { f: E4, t: now + beat * 20 }, { f: E4, t: now + beat * 21 }, // it is to ride
      ];
  
      melody.forEach(note => {
        this.playTone(note.f, note.t, beat * 0.8);
      });
  
      // Reset flag after song
      setTimeout(() => {
        this.isPlaying = false;
      }, beat * 22 * 1000);
    }
  }