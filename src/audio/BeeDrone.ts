/**
 * Bee Drone Ambiance Generator
 * Creates a layered, buzzing drone sound using multiple oscillators
 */

import { audioEngine } from './AudioEngine';

interface Oscillator {
  osc: OscillatorNode;
  gain: GainNode;
  filter: BiquadFilterNode;
}

export class BeeDrone {
  private oscillators: Oscillator[] = [];
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private isPlaying = false;

  /**
   * Start the bee drone ambiance
   * Creates multiple layered oscillators for a rich swarm sound
   */
  start(): void {
    if (this.isPlaying) return;

    const context = audioEngine.getContext();
    const masterGain = audioEngine.getMasterGain();
    if (!context || !masterGain) {
      console.warn('AudioEngine not initialized');
      return;
    }

    // Create LFO (Low Frequency Oscillator) for vibrato effect
    this.lfo = context.createOscillator();
    this.lfoGain = context.createGain();
    this.lfo.frequency.value = 4.5; // Vibrato speed (Hz)
    this.lfoGain.gain.value = 8; // Vibrato depth
    this.lfo.connect(this.lfoGain);

    // Create multiple drone oscillators for a rich, layered sound
    const droneFrequencies = [
      220, // A3 - Base drone
      223, // Slightly detuned for beating effect
      330, // E4 - Fifth above
      334, // Slightly detuned
      440, // A4 - Octave above
      443, // Slightly detuned
    ];

    droneFrequencies.forEach((freq, index) => {
      // Create oscillator
      const osc = context.createOscillator();
      osc.type = 'sawtooth'; // Buzzy timbre
      osc.frequency.value = freq;

      // Connect LFO for vibrato
      this.lfoGain!.connect(osc.frequency);

      // Create filter to shape the sound
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1200 + (index * 200); // Vary filter per layer
      filter.Q.value = 1;

      // Create gain for this oscillator
      const gain = context.createGain();
      // Vary volume per layer - higher frequencies quieter
      gain.gain.value = 0.15 / (1 + index * 0.3);

      // Connect: oscillator -> filter -> gain -> master
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      // Start oscillator
      osc.start();

      // Store for cleanup
      this.oscillators.push({ osc, gain, filter });
    });

    // Start LFO
    this.lfo.start();

    this.isPlaying = true;
  }

  /**
   * Stop the drone with a fade out
   */
  stop(fadeTime = 1.0): void {
    if (!this.isPlaying) return;

    const context = audioEngine.getContext();
    if (!context) return;

    const now = context.currentTime;

    // Fade out all oscillators
    this.oscillators.forEach(({ osc, gain }) => {
      gain.gain.exponentialRampToValueAtTime(0.001, now + fadeTime);
      osc.stop(now + fadeTime);
    });

    // Stop LFO
    if (this.lfo) {
      this.lfo.stop(now + fadeTime);
    }

    // Cleanup after fade
    setTimeout(() => {
      this.oscillators = [];
      this.lfo = null;
      this.lfoGain = null;
      this.isPlaying = false;
    }, fadeTime * 1000 + 100);
  }

  /**
   * Adjust the intensity of the drone (0.0 to 1.0)
   */
  setIntensity(intensity: number): void {
    const clampedIntensity = Math.max(0, Math.min(1, intensity));

    this.oscillators.forEach(({ gain }, index) => {
      const baseVolume = 0.15 / (1 + index * 0.3);
      gain.gain.value = baseVolume * clampedIntensity;
    });
  }

  /**
   * Adjust the base frequency (affects the pitch of the drone)
   */
  setBaseFrequency(freq: number): void {
    const ratios = [1, 1.014, 1.5, 1.518, 2, 2.014];

    this.oscillators.forEach(({ osc }, index) => {
      osc.frequency.value = freq * ratios[index];
    });
  }

  isActive(): boolean {
    return this.isPlaying;
  }
}
