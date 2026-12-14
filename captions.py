"""Word-by-word captions + PROBLEM/FIX banners as an .ass file.

Usage: python3 captions.py timing.json beats.json out.ass
beats.json: {"hook": ["LINE 1", "LINE 2"], "keywords": [...],
             "banners": [[start_phrase, end_phrase_or_null, kind, text], ...]}
kind: problem | fix | loop.  Phrases are matched against sentence text.
"""
import json, re, sys

timing, beats, out = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3]
words, sents, dur = timing['words'], timing['sentences'], timing['duration']
KW = set(k.lower() for k in beats['keywords'])
STORY = beats.get('style') == 'story'
SKETCH = beats.get('style') == 'sketch' or STORY


def ts(t):
    t = max(0, t)
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f'{h}:{m:02d}:{s:05.2f}'


def sent_start(q):
    for s in sents:
        if q in s['text']:
            return s['s']
    raise SystemExit('no sentence: ' + q)


head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Word,Lilita One,150,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,11,6,5,40,40,0,1
Style: Banner,Lilita One,78,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,1,0,3,0,0,8,40,40,0,1
Style: Hook,Lilita One,96,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,9,5,8,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
if SKETCH:  # smaller white words with a soft ink shadow, muted banner colors
    head = head.replace('Style: Word,Lilita One,150,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,11,6',
                        'Style: Word,Lilita One,112,&H00FFFFFF,&H00FFFFFF,&H00121D2A,&H60121D2A,0,0,0,0,100,100,1,0,1,7,4')
    head = head.replace('Style: Banner,Lilita One,78', 'Style: Banner,Lilita One,64')
if STORY:  # small white lowercase words (Poppins) with a soft ink shadow; no banners
    head = re.sub(r'Style: Word,[^\n]*', 'Style: Word,Poppins SemiBold,88,&H00FFFFFF,&H00FFFFFF,&H002B1D1D,&H702B1D1D,0,0,0,0,100,100,0,0,1,3,5,5,40,40,0,1', head)
    head = head.replace('Style: Hook,Lilita One,96,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,9,5', 'Style: Hook,Poppins,78,&H00FFFFFF,&H00FFFFFF,&H002B1D1D,&H702B1D1D,-1,0,0,0,100,100,0,0,1,4,5')
    beats['banners'] = []
ev = []
# one word at a time, slightly lower than center so the action stays visible
for i, w in enumerate(words):
    nxt = words[i + 1]['s'] if i + 1 < len(words) else dur
    end = min(nxt, w['e'] + 0.45)
    raw = w['w']
    txt = re.sub(r'[,.;]$', '', raw)
    txt = txt if SKETCH else txt.upper()
    key = re.sub(r"[^\w']", '', raw).lower()
    col = (r'{\c&H4DD8FF&}' if SKETCH else r'{\c&H00D7FF&}') if key in KW or key.rstrip('s') in KW else ''
    pop = r'{\an5\pos(540,1330)\fscx118\fscy118\t(0,90,\fscx100\fscy100)}' if not STORY else r'{\an5\pos(540,1325)\fscx108\fscy108\t(0,80,\fscx100\fscy100)}'
    ev.append(f'Dialogue: 2,{ts(w["s"])},{ts(end)},Word,,0,0,0,,{pop}{col}{txt}')

# hook title over the first sentence(s)
h1, h2 = beats['hook']
hook_end = sent_start(beats.get('hook_until', 'Wrong.'))
if STORY: h1, h2 = h1.capitalize(), h2.lower()
ev.append(f'Dialogue: 3,{ts(0)},{ts(hook_end)},Hook,,0,0,250,,{{\\fad(0,200)}}{h1}\\N{{\\c&H4AD8FF&}}{h2}')

# banners: boxed label at top (BorderStyle 3 = opaque box; box color = OutlineColour)
COL = {'problem': '&H004F63D9&', 'fix': '&H005AA37F&', 'loop': '&H0040A8E0&'} if SKETCH else {'problem': '&H003935E5&', 'fix': '&H0050AF4C&', 'loop': '&H0000A5FF&'}
for b0, b1, kind, text in beats['banners']:
    a = sent_start(b0)
    e = sent_start(b1) if b1 else dur
    ev.append(f'Dialogue: 1,{ts(a)},{ts(e)},Banner,,0,0,230,,{{\\3c{COL[kind]}\\bord18\\fad(120,0)}} {text} ')

open(out, 'w').write(head + '\n'.join(ev) + '\n')
print(f'{len(ev)} events -> {out}')
