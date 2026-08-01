// Web Audio API Synthesizer and Audio Engine for TimeNest

export const BUILTIN_ALARM_SOUNDS = [
  { id: 'aurora', name: 'Aurora', description: 'Ethereal ambient pads with soft shimmer', category: 'Ambient', icon: 'sparkles' },
  { id: 'crystal_peak', name: 'Crystal Peak', description: 'Crystalline chime harmonics', category: 'Chime', icon: 'gem' },
  { id: 'morning_breeze', name: 'Morning Breeze', description: 'Gentle flute-like woodwind chord', category: 'Acoustic', icon: 'wind' },
  { id: 'ocean_dawn', name: 'Ocean Dawn', description: 'Swell waves with warm sub bass', category: 'Ambient', icon: 'waves' },
  { id: 'deep_bell', name: 'Deep Bell', description: 'Resonant Tibetan singing bowl bell', category: 'Zen', icon: 'bell' },
  { id: 'digital_pulse', name: 'Digital Pulse', description: 'Futuristic rhythmic synth pulses', category: 'Electronic', icon: 'activity' },
  { id: 'nebula', name: 'Nebula', description: 'Deep space cosmic harmony', category: 'Ambient', icon: 'disc' },
  { id: 'forest_wind', name: 'Forest Wind', description: 'Nature wind texture with soft tones', category: 'Acoustic', icon: 'trees' },
  { id: 'celestial_echo', name: 'Celestial Echo', description: 'Reverberant star chime arpeggio', category: 'Chime', icon: 'star' },
  { id: 'soft_piano', name: 'Soft Piano', description: 'Warm felt piano triadic chords', category: 'Acoustic', icon: 'music' },
  { id: 'sunrise', name: 'Sunrise', description: 'Major key ascending warm brass pad', category: 'Ambient', icon: 'sun' },
  { id: 'zen_chime', name: 'Zen Chime', description: 'Peaceful temple bell ring', category: 'Zen', icon: 'circle-dot' },
] as const;

let audioCtx: AudioContext | null = null;
let activeSourceNode: AudioNode | null = null;
let activeLoopInterval: number | null = null;
let isPreviewing = false;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playHapticSound(type: 'click' | 'toggle' | 'lap' | 'timer_end') {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.04);
    } else if (type === 'toggle') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(980, now + 0.06);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (type === 'lap') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(1600, now + 0.08);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === 'timer_end') {
      playSynthSound('crystal_peak', 1.0, false);
    }
  } catch (err) {
    console.warn('Audio playback error:', err);
  }
}

export function stopAllSounds() {
  isPreviewing = false;
  if (activeLoopInterval !== null) {
    window.clearInterval(activeLoopInterval);
    activeLoopInterval = null;
  }
  if (activeSourceNode) {
    try {
      if ('stop' in activeSourceNode && typeof (activeSourceNode as AudioBufferSourceNode).stop === 'function') {
        (activeSourceNode as AudioBufferSourceNode).stop();
      }
      activeSourceNode.disconnect();
    } catch {
      // ignore
    }
    activeSourceNode = null;
  }
}

export function playSynthSound(soundId: string, volume = 0.8, loop = false): Promise<void> {
  stopAllSounds();
  isPreviewing = true;
  const ctx = getAudioContext();

  const playPhrase = () => {
    if (!isPreviewing) return;
    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(volume * 0.7, now);
    masterGain.connect(ctx.destination);
    activeSourceNode = masterGain;

    switch (soundId) {
      case 'aurora':
      case 'nebula': {
        const freqs = soundId === 'aurora' ? [261.63, 329.63, 392.00, 523.25] : [130.81, 196.00, 261.63, 392.00];
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + i * 0.2);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.2, now + i * 0.2 + 0.5);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.2 + 3.0);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now + i * 0.2);
          osc.stop(now + i * 0.2 + 3.2);
        });
        break;
      }

      case 'crystal_peak':
      case 'celestial_echo': {
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.15);
          gain.gain.setValueAtTime(0.01, now + idx * 0.15);
          gain.gain.exponentialRampToValueAtTime(0.3, now + idx * 0.15 + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.15 + 1.8);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now + idx * 0.15);
          osc.stop(now + idx * 0.15 + 1.9);
        });
        break;
      }

      case 'deep_bell':
      case 'zen_chime': {
        const baseFreq = soundId === 'deep_bell' ? 146.83 : 220.00;
        const partials = [1, 2.76, 5.4, 8.9];
        partials.forEach((p, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq * p, now);
          const amp = 0.4 / (idx + 1);
          gain.gain.setValueAtTime(amp, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now);
          osc.stop(now + 3.6);
        });
        break;
      }

      case 'digital_pulse': {
        const pattern = [440, 554.37, 659.25, 880];
        pattern.forEach((freq, step) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + step * 0.12);
          gain.gain.setValueAtTime(0.15, now + step * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.001, now + step * 0.12 + 0.1);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now + step * 0.12);
          osc.stop(now + step * 0.12 + 0.11);
        });
        break;
      }

      case 'soft_piano': {
        // Cmaj7 chord
        const chord = [261.63, 329.63, 392.00, 493.88];
        chord.forEach((freq) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now);
          osc.stop(now + 2.6);
        });
        break;
      }

      default: {
        // Morning breeze / default fallback warm triad
        [329.63, 440.00, 554.37, 659.25].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.1);
          gain.gain.setValueAtTime(0.001, now + idx * 0.1);
          gain.gain.linearRampToValueAtTime(0.2, now + idx * 0.1 + 0.1);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 2.2);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now + idx * 0.1);
          osc.stop(now + idx * 0.1 + 2.3);
        });
        break;
      }
    }
  };

  playPhrase();

  if (loop) {
    activeLoopInterval = window.setInterval(() => {
      if (isPreviewing) playPhrase();
    }, 3800);
  }

  return Promise.resolve();
}

export async function playCustomAudio(
  dataUrl: string,
  trimStartSeconds = 0,
  fadeInSeconds = 1,
  volume = 0.8,
  loop = false
): Promise<void> {
  stopAllSounds();
  isPreviewing = true;
  const ctx = getAudioContext();

  try {
    const res = await fetch(dataUrl);
    const arrayBuf = await res.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(arrayBuf);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.loop = loop;

    const gainNode = ctx.createGain();
    const now = ctx.currentTime;

    gainNode.gain.setValueAtTime(fadeInSeconds > 0 ? 0.001 : volume, now);
    if (fadeInSeconds > 0) {
      gainNode.gain.linearRampToValueAtTime(volume, now + fadeInSeconds);
    }

    source.connect(gainNode);
    gainNode.connect(ctx.destination);

    source.start(now, Math.min(trimStartSeconds, audioBuffer.duration - 0.1));
    activeSourceNode = source;
  } catch (err) {
    console.error('Failed to play custom audio:', err);
    // Fallback to synth sound
    playSynthSound('crystal_peak', volume, loop);
  }
}
