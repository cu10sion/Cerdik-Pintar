let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

export function playApplauseSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.45, now);
    masterGain.connect(ctx.destination);

    // Pre-build a short white-noise buffer for crisp hand-clap bursts
    const noiseDuration = 0.085;
    const bufferSize = Math.floor(ctx.sampleRate * noiseDuration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      channelData[i] = Math.random() * 2 - 1;
    }

    // Bright celebratory chime (C5 - E5 - G5 - C6)
    const chimeNotes = [523.25, 659.25, 783.99, 1046.5];
    chimeNotes.forEach((freq, index) => {
      const start = now + index * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.42);

      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(start);
      osc.stop(start + 0.45);
    });

    // Multi-person applause: ~36 staggered bandpass-filtered clap bursts over ~2.1s
    const totalClaps = 36;
    for (let i = 0; i < totalClaps; i++) {
      const progress = i / (totalClaps - 1);
      // Swell in the middle, taper gently at the end
      const envelopeScale =
        progress < 0.2
          ? 0.65 + progress * 1.75
          : progress > 0.72
          ? Math.max(0.25, 1 - (progress - 0.72) * 2.5)
          : 1;

      const jitter = (Math.random() - 0.5) * 0.045;
      const start = Math.max(now + 0.03, now + 0.04 + progress * 1.95 + jitter);
      const decay = 0.042 + Math.random() * 0.036;

      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(950 + Math.random() * 1250, start);
      filter.Q.setValueAtTime(1.1 + Math.random() * 1.1, start);

      const clapGain = ctx.createGain();
      const peak = (0.28 + Math.random() * 0.24) * envelopeScale;
      clapGain.gain.setValueAtTime(0.001, start);
      clapGain.gain.linearRampToValueAtTime(peak, start + 0.004);
      clapGain.gain.exponentialRampToValueAtTime(0.001, start + decay);

      source.connect(filter);
      filter.connect(clapGain);

      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime((Math.random() - 0.5) * 1.3, start);
        clapGain.connect(panner);
        panner.connect(masterGain);
      } else {
        clapGain.connect(masterGain);
      }

      source.start(start);
      source.stop(start + noiseDuration);
    }
  } catch {
    // Ignore audio playback errors on restricted devices
  }
}
