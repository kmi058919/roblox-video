"""Synthesize an original upbeat background loop (no samples, no third-party music).

Usage: python3 music.py seconds out.wav [bpm]
"""
import sys, wave
import numpy as np

dur = float(sys.argv[1]); out = sys.argv[2]; bpm = float(sys.argv[3]) if len(sys.argv) > 3 else 118
SR = 48000
N = int(dur * SR) + SR
mix = np.zeros(N)
beat = 60 / bpm
rng = np.random.default_rng(4)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def place(sig, t, gain=1.0):
    i = int(t * SR)
    if i >= N:
        return
    j = min(N, i + len(sig))
    mix[i:j] += sig[:j - i] * gain


def env(n, a=0.004, d=0.25):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def pluck(m, length=0.5, d=0.22, bright=0.35):
    n = int(length * SR); t = np.arange(n) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) + bright * np.sin(2 * np.pi * 2 * f * t) + 0.15 * np.sin(2 * np.pi * 4 * f * t)
    return s * env(n, 0.003, d)


def marimba(m, length=0.45):
    n = int(length * SR); t = np.arange(n) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.03)
    return s * env(n, 0.002, 0.18)


def bass(m, length):
    n = int(length * SR); t = np.arange(n) / SR; f = hz(m)
    ph = (f * t) % 1
    tri = 4 * np.abs(ph - 0.5) - 1
    return (0.7 * tri + 0.5 * np.sin(2 * np.pi * f * t)) * env(n, 0.005, length * 0.6)


def kick():
    n = int(0.25 * SR); t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.09)


def noise_hit(d, hp=True):
    n = int(d * 6 * SR); x = rng.standard_normal(n)
    if hp:
        x = np.diff(x, prepend=0)
    return x * np.exp(-np.arange(n) / SR / d)


# C - G - Am - F, one bar each (MIDI roots)
prog = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]
scale = [60, 62, 64, 67, 69, 72, 74, 76]
melody_patterns = [
    [0, None, 2, 4, None, 4, 3, 2], [4, None, 3, 2, 1, None, 2, None],
    [2, 4, 5, 4, None, 2, 3, None], [5, None, 4, 2, 3, None, 1, 0],
]
bars = int(dur / (4 * beat)) + 1
for b in range(bars):
    t0 = b * 4 * beat
    root, chord = prog[b % 4]
    section = 'intro' if b < 2 else ('break' if bars - 6 <= b < bars - 3 else ('outro' if b >= bars - 3 else 'main'))
    drums = section == 'main'
    # bass: root/octave bounce on eighths
    for k, off in enumerate([0, 12, 0, 12, 0, 7, 12, 7]):
        if section != 'intro' or k % 2 == 0:
            place(bass(root + off, beat / 2 * 0.95), t0 + k * beat / 2, 0.32)
    # offbeat chord "skank" plucks
    for k in range(4):
        for n_ in chord:
            place(pluck(n_, 0.3, 0.08), t0 + k * beat + beat / 2 + rng.uniform(0, 0.006), 0.09)
    # melody every bar after intro (lighter in break)
    if section != 'intro':
        pat = melody_patterns[(b // 2) % 4]
        for k, deg in enumerate(pat):
            if deg is not None:
                place(marimba(scale[deg] + 12), t0 + k * beat / 2, 0.16 if section == 'main' else 0.1)
    if drums:
        for k in range(4):
            place(kick(), t0 + k * beat, 0.5 if k % 2 == 0 else 0.25)
            if k % 2 == 1:
                place(noise_hit(0.05), t0 + k * beat, 0.18)
        for k in range(8):
            place(noise_hit(0.012), t0 + k * beat / 2, 0.06 if k % 2 else 0.035)

# final chord
end_t = (bars - 1) * 4 * beat
mix = mix[:int(dur * SR)]
fade = int(1.5 * SR)
mix[-fade:] *= np.linspace(1, 0, fade)
mix /= np.max(np.abs(mix)) * 1.12
with wave.open(out, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('wrote', out, f'{dur:.1f}s, {bars} bars @ {bpm} bpm')
