"""Align script text to narration using detected pauses (no ASR needed).

Usage: python3 align.py script.txt narr.wav timing.json
Output: {"duration", "words":[{w,s,e}], "sentences":[{text,s,e}]}
"""
import json, re, subprocess, sys

script, wav, out = sys.argv[1:4]
text = open(script).read().strip()

dur = float(subprocess.check_output(
    ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).decode())
log = subprocess.run(['ffmpeg', '-i', wav, '-af', 'silencedetect=noise=-40dB:d=0.15', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
# speech intervals
sil = list(zip(starts, ends + [dur] * (len(starts) - len(ends))))
speech, cur = [], 0.0
for a, b in sil:
    if a > cur + 0.05:
        speech.append([cur, a])
    cur = b
if cur < dur - 0.05:
    speech.append([cur, dur])
# boundaries between speech chunks = candidate cut points (index into speech)
S = len(speech)

# phrases split on punctuation; keep words with their phrase
words = text.split()
phrases, buf = [], []
for w in words:
    buf.append(w)
    if re.search(r'[.,?!]$', w):
        phrases.append(buf); buf = []
if buf:
    phrases.append(buf)
P = len(phrases)
plen = [sum(len(re.sub(r'[^\w]', '', w)) + 1 for w in p) for p in phrases]
pend = [p[-1][-1] for p in phrases]  # punctuation char

total_speech = sum(b - a for a, b in speech)
rate = total_speech / sum(plen)  # sec per char

INF = 1e18
# dp[s][p]: speech chunks [0,s) aligned to phrases [0,p)
dp = [[INF] * (P + 1) for _ in range(S + 1)]
bk = [[None] * (P + 1) for _ in range(S + 1)]
dp[0][0] = 0
for s in range(S):
    for p in range(P):
        if dp[s][p] >= INF:
            continue
        for s2 in range(s + 1, min(S, s + 5) + 1):
            d = speech[s2 - 1][1] - speech[s][0]
            inner_sil = sum(speech[k + 1][0] - speech[k][1] for k in range(s, s2 - 1))
            sd = d - inner_sil
            for p2 in range(p + 1, min(P, p + 7) + 1):
                exp = rate * sum(plen[p:p2])
                c = (sd - exp) ** 2 / max(exp, 0.3)
                c += 0.8 * inner_sil  # skipping a real pause is bad
                # unvoiced sentence ends inside chunk are slightly bad
                c += sum(0.15 if pend[k] in '.?!' else 0.03 for k in range(p, p2 - 1))
                v = dp[s][p] + c
                if v < dp[s2][p2]:
                    dp[s2][p2] = v
                    bk[s2][p2] = (s, p)
assert dp[S][P] < INF, 'alignment failed'
chunks = []
s, p = S, P
while s:
    s0, p0 = bk[s][p]
    chunks.append((s0, s, p0, p))
    s, p = s0, p0
chunks.reverse()

out_words = []
for s0, s1, p0, p1 in chunks:
    ws = [w for ph in phrases[p0:p1] for w in ph]
    # time map across voiced parts only
    segs = speech[s0:s1]
    voiced = sum(b - a for a, b in segs)
    wl = [len(re.sub(r'[^\w]', '', w)) + 1.5 for w in ws]
    tot = sum(wl)

    def at(x):  # x in [0,voiced] -> absolute time
        for a, b in segs:
            if x <= b - a:
                return a + x
            x -= b - a
        return segs[-1][1]
    acc = 0
    for w, l in zip(ws, wl):
        out_words.append({'w': w, 's': round(at(acc / tot * voiced), 3), 'e': round(at((acc + l) / tot * voiced), 3)})
        acc += l

sent, buf = [], []
for w in out_words:
    buf.append(w)
    if re.search(r'[.?!]$', w['w']):
        sent.append({'text': ' '.join(x['w'] for x in buf), 's': buf[0]['s'], 'e': buf[-1]['e']}); buf = []
if buf:
    sent.append({'text': ' '.join(x['w'] for x in buf), 's': buf[0]['s'], 'e': buf[-1]['e']})
json.dump({'duration': dur, 'words': out_words, 'sentences': sent}, open(out, 'w'), indent=1)
for x in sent:
    print(f"{x['s']:7.2f} {x['e']:7.2f}  {x['text']}")
