// Subtle Web Audio synthesizer for crisp game feedback — no audio assets required.

let audioCtx = null;

function getCtx() {
  if (typeof window === "undefined") return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, startOffset, duration, type = "sine", volume = 0.08) {
  const ctx = getCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startOffset + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

export function playSound(kind, enabled = true) {
  if (!enabled) return;
  try {
    if (kind === "correct") {
      playTone(523.25, 0, 0.14, "triangle", 0.09);
      playTone(659.25, 0.07, 0.16, "triangle", 0.09);
      playTone(783.99, 0.14, 0.24, "triangle", 0.08);
    } else if (kind === "wrong") {
      playTone(260, 0, 0.16, "sawtooth", 0.05);
      playTone(195, 0.1, 0.24, "sawtooth", 0.05);
    } else if (kind === "hint") {
      playTone(698.46, 0, 0.12, "sine", 0.07);
      playTone(880, 0.08, 0.22, "sine", 0.07);
    } else if (kind === "flip") {
      playTone(420, 0, 0.06, "sine", 0.035);
    } else if (kind === "finish") {
      playTone(392, 0, 0.15, "triangle", 0.08);
      playTone(523.25, 0.11, 0.16, "triangle", 0.08);
      playTone(659.25, 0.22, 0.18, "triangle", 0.08);
      playTone(783.99, 0.34, 0.32, "triangle", 0.09);
    }
  } catch {
    // Audio blocked or unsupported
  }
}
