#!/usr/bin/env python3
"""Spelar in allt som spelet säger (fraser.py) och packar det i en enda fil, assets/rost.bin, som js/voice.js spelar upp.

Behövs bara när en text eller ett uttal har ändrats. Körs på en Mac (afconvert gör ljudfilerna, och Macens egen röst Alva är facit
när programmet väljer bland tagningarna; hennes röst hamnar aldrig i spelet):

    python3 -m venv rostmiljo && rostmiljo/bin/pip install piper-tts
    # hämta sv_SE-nst-medium.onnx och sv_SE-nst-medium.onnx.json från huggingface.co/rhasspy/piper-voices (sv/sv_SE/nst/medium)
    rostmiljo/bin/python verktyg/rost.py sökväg/till/sv_SE-nst-medium.onnx               # allt, tar ett par minuter
    rostmiljo/bin/python verktyg/rost.py sökväg/till/sv_SE-nst-medium.onnx --bara nova,echo   # bara fraser med de orden i

Rösten är Kungliga bibliotekets (KBLab), tränad på NST:s svenska inspelningar (fri att använda, CC0).
"""
import argparse, json, os, re, struct, subprocess, sys, tempfile, wave
from multiprocessing import Pool
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fraser import FRASER, UTTAL, SIST

SR = 22050
HOJD, KROPP, MELODI = 1.5, 1.12, 1.3  # så mycket ljusare ton, så mycket "mindre" röst, så mycket livligare melodi
TEMPO, SNABBT = 1.15, .8               # så mycket långsammare än vanligt tal, och tempot för det som räknas upp i takt (slutar med komma: "En,")
TAGNINGAR = 8                         # av varje fras; den bästa används
PAUS = {',': .1, '.': .2}             # sekunder efter komma och mellan meningar
STYRKA, TAK = -16.5, .89              # medelstyrka (dB) i det som sägs, och högsta topp

key = lambda t: re.sub(r'[.!]+$', '', re.sub(r'\s+', ' ', t).strip())  # samma som i js/voice.js

# Ljuden som rösten har lärt sig. Andra tecken finns i dess tabell men är otränade: då blir "garnet" till "ga-et", och en punkt på slutet gör "kanin" till "kanine".
KAN = set('ɪøyuhɛɑkɵjpesʉɔdaˌbliɡmofvtxœŋˈnʂʊɕəʃrːʌʒwɹɒzɜ ')
BYT = {'ɳ': 'rn', 'ʈ': 'rt', 'ɖ': 'rd', 'ɭ': 'rl', 'ɧ': 'ʃx', 'ʲ': 'j', 'æ': 'ɛ'}

# ---------- text till ljud ----------
rost = None
def ladda(modell):
    global rost
    import warnings; warnings.filterwarnings('ignore')
    import onnxruntime as ort
    from piper_tts import PiperVoice
    rost = PiperVoice.load(modell)
    o = ort.SessionOptions(); o.intra_op_num_threads = o.inter_op_num_threads = 1; o.log_severity_level = 3
    rost.session = ort.InferenceSession(modell, sess_options=o, providers=['CPUExecutionProvider'])

def ljudskrift(text):
    """[(delens text, ljudskrift, paus efteråt)], delat vid komma och mellan meningar, med orden i UTTAL utbytta"""
    ut = []
    for mening in re.findall(r'[^,.!?]+[,.!?]*', text):
        paus = PAUS[',' if ',' in mening else '.']; mening = mening.strip().replace(',', '!'); ord_ = re.findall(r'[A-Za-zÅÄÖåäöé]+', mening); P = ''.join(sum(rost.phonemize(mening), [])).split(' ')
        if len(ord_) != len(P): raise ValueError(f'hittar inte orden i "{mening}": {P}')
        for i, o in enumerate(ord_):
            P[i] = UTTAL.get(o.lower()) or (SIST.get(o.lower()) if i == len(ord_) - 1 else None) or ''.join(BYT.get(c, c) for c in re.sub(r'[,!?.]+$', '', P[i]))
            if set(P[i]) - KAN: raise ValueError(f'rösten kan inte ljuden {set(P[i]) - KAN} i "{o}" ({P[i]}): skriv ett annat uttal i UTTAL')
        if P[0][0] in 'sfh': P[0] = P[0][0] + P[0]  # annars sväljs de ljuden först i en mening ("pöket leker")
        ut.append((mening, ' '.join(P), paus))
    return ut

def tala(ljud, langd):
    from piper_tts import SynthesisConfig
    a = rost.phoneme_ids_to_audio(rost.phonemes_to_ids(list(ljud)), SynthesisConfig(length_scale=langd, noise_scale=.55, noise_w_scale=.6, normalize_audio=False))
    return trimma(np.asarray(a[0] if isinstance(a, tuple) else a, dtype=np.float64).reshape(-1))

def alva(text, mapp):
    """Macens uppläsning av samma text, som facit för uttal och tempo (None om rösten inte finns)"""
    f = os.path.join(mapp, re.sub(r'\W+', '_', text.lower()).strip('_') + '.wav')
    if not os.path.exists(f):
        try: subprocess.run(['say', '-v', 'Alva', '-o', f + '~.wav', f'--data-format=LEI16@{SR}', text], check=True, capture_output=True); os.replace(f + '~.wav', f)
        except (OSError, subprocess.CalledProcessError): return None
    with wave.open(f) as w: return trimma(np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768)

def trimma(x, db=-42, fore=.02, efter=.05):
    n = int(SR * .01); e = np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same')); g = np.nonzero(e > e.max() * 10 ** (db / 20))[0]
    return x[max(0, g[0] - int(fore * SR)):g[-1] + int(efter * SR)]

# ---------- välj den bästa tagningen ----------
def _filter(klang=1., n=26):
    mel = np.linspace(2595 * np.log10(1 + 80 / 700), 2595 * np.log10(1 + 7500 / 700), n + 2); b = np.minimum(512, np.round(1024 * 700 * (10 ** (mel / 2595) - 1) * klang / SR)).astype(int); F = np.zeros((n, 513))
    for i in range(n):
        a, m, c = b[i], max(b[i + 1], b[i] + 1), max(b[i + 2], b[i + 1] + 2); F[i, a:m] = np.linspace(0, 1, m - a, endpoint=False); F[i, m:c] = np.linspace(1, 0, c - m, endpoint=False)
    return F
_F = _filter(); _FA = _filter(1.16); _D = np.cos(np.pi * np.outer(np.arange(1, 13), 2 * np.arange(26) + 1) / 52)
def drag_(x, F=_F):
    """ljudets form över tid (mfcc), oberoende av styrka och klang"""
    x = np.append(x[0], x[1:] - .95 * x[:-1]); n, h = int(SR * .025), int(SR * .01); k = max(1, (len(x) - n) // h); i = np.arange(n) + h * np.arange(k)[:, None]
    c = np.log(np.abs(np.fft.rfft(x[np.minimum(i, len(x) - 1)] * np.hamming(n), 1024)) ** 2 @ F.T + 1e-10) @ _D.T
    return (c - c.mean(0)) / (c.std(0) + 1e-6)
def avstand(a, b):
    C = np.sqrt(np.maximum(0, (a ** 2).sum(1)[:, None] + (b ** 2).sum(1) - 2 * a @ b.T)); D = np.full(len(b) + 2, 1e9); D[2:5] = C[0, :3] + [0, .5, 1][:len(b)]
    for r in C[1:]: N = np.full_like(D, 1e9); N[2:] = r + np.minimum(np.minimum(D[2:] + .6, D[1:-1]), D[:-2] + .6); D = N
    return min(D[-1], D[-2] + 1, D[-3] + 2) / len(a)
def valj(ljud, facit, tempo=TEMPO):
    """Nära facit i uttal och tempo, och lik de andra tagningarna (en tagning som sticker ut är oftast skrapig eller avhuggen)."""
    langd = 1.05 * KROPP; ref = None
    if facit is not None:  # ställ in tempot efter några provtagningar
        ref, mal = drag_(facit, _FA), len(facit) * tempo * KROPP; langd = float(np.clip(langd * mal / np.mean([len(tala(ljud, langd)) for _ in range(2)]), .75 * KROPP, 1.6 * KROPP))
    xs = [tala(ljud, langd) for _ in range(TAGNINGAR)]; f = [drag_(x) for x in xs]; n = len(f)
    p = np.median([[0 if i == j else avstand(f[i], f[j]) + avstand(f[j], f[i]) for j in range(n)] for i in range(n)], 1) / 2
    if ref is not None: p = .5 * p + [avstand(q, ref) for q in f] + 1.5 * abs(np.log(np.array([len(x) for x in xs]) / mal))
    return xs[int(np.argmin(p))]

# ---------- en ljusare och livligare röst ----------
def grundton(x, lo=55, hi=190, hopp=.005):
    """tonhöjd var 5:e millisekund, 0 där rösten är tonlös. Dynamisk programmering ger en jämn kurva utan oktavfel."""
    n, h, L, a = int(SR * .032), int(SR * hopp), int(SR / lo), int(SR / hi); X = np.pad(x, (n // 2, n + L + h)); K = 1 + len(x) // h
    topp = np.sqrt(np.convolve(X ** 2, np.ones(n) / n, 'valid')).max(); C = np.zeros((K, L - a)); en = np.zeros(K)
    for i in range(K):
        w = X[i * h:i * h + n]; en[i] = np.sqrt((w ** 2).mean())
        if en[i] < .04 * topp: continue
        s = X[i * h:i * h + n + L]; q = np.concatenate([[0], np.cumsum(s ** 2)]); C[i] = (np.correlate(s, w, 'valid') / np.sqrt((q[n:] - q[:-n]) * (w ** 2).sum() + 1e-9))[a:L]
    lag = np.arange(a, L); S = C - .10 * (lag - a) / (L - a); V = np.zeros_like(C); B = np.zeros(C.shape, int); V[0] = S[0]
    for i in range(1, K):
        best, arg = V[i - 1].copy(), np.arange(L - a)
        for d in range(1, 7):
            for t in (-d, d):
                r = np.roll(V[i - 1], t) - .012 * d
                if t > 0: r[:d] = -1e9
                else: r[-d:] = -1e9
                m = r > best; best[m] = r[m]; arg[m] = (np.arange(L - a) - t)[m]
        langt = V[i - 1].max() - .35; m = langt > best; best[m] = langt; arg[m] = V[i - 1].argmax(); V[i] = best + S[i]; B[i] = arg
    p = np.zeros(K, int); p[-1] = V[-1].argmax()
    for i in range(K - 1, 0, -1): p[i - 1] = B[i, p[i]]
    f = np.where((C[np.arange(K), p] > .55) & (en > .05 * topp), SR / lag[p], 0.); v = f > 0
    for vill, storst in ((False, 3), (True, 4)):  # fyll små hål, ta bort korta öar
        i = 0
        while i < K:
            j = i
            while j < K and v[j] == vill: j += 1
            if 0 < j - i <= storst and i > 0 and j < K: v[i:j] = not vill
            i = max(j, i + 1)
    ok = v & (f > 0); return (np.where(v, np.interp(np.arange(K), np.nonzero(ok)[0], f[ok]), 0.) if ok.any() else np.zeros(K)), h

def pulser(x, f, h):
    """ett märke per stämbandspuls där rösten är tonande, annars var 5:e millisekund"""
    n, K, M, V, i = len(x), len(f), [], [], 0; at = lambda s: f[min(K - 1, max(0, int(round(s / h))))]; y = x * (-1 if abs(x.min()) > abs(x.max()) else 1)
    while i < K:
        j = i
        while j < K and (f[j] > 0) == (f[i] > 0): j += 1
        s, t = i * h, min(n, j * h)
        if t <= s: break
        if f[i] > 0:
            mitt = s + int(np.argmax(np.abs(y[s:t]))); T = SR / (at(mitt) or 80); a, b = max(s, int(mitt - T / 2)), min(t, int(mitt + T / 2) + 1); m0 = a + int(np.argmax(y[a:b])); rad = [m0]
            for r in (1, -1):
                m = m0
                while True:
                    T = SR / (at(m + r * h) or at(m) or 80); w, d, c = int(T * .5), int(T * .18), int(m + r * T)
                    if c < s or c >= t: break
                    nm = c
                    if min(m, c - d) - w >= 0 and max(m, c + d) + w < n:
                        q = np.correlate(x[c - d - w:c + d + w], x[m - w:m + w], 'valid'); z = y[c - d:c + d + 1][:len(q)]; nm = c - d + int(np.argmax(q / (np.abs(q).max() + 1e-9) + .35 * z / (np.abs(z).max() + 1e-9)))
                    if nm == m or nm < s or nm >= t: break
                    rad.append(nm) if r > 0 else rad.insert(0, nm); m = nm
            M += rad; V += [True] * len(rad)
        else: q = list(range(s, t, int(SR * .005))); M += q; V += [False] * len(q)
        i = j
    return np.array(M), np.array(V)

def ljusare(x, hojd, melodi):
    """höj tonen utan att ändra klangen: varje stämbandspuls klipps ut och läggs tätare (TD-PSOLA)"""
    f, h = grundton(x)
    if not (f > 0).any(): return x
    M, V = pulser(x, f, h); n = len(x); y, g = np.zeros(n + SR), np.zeros(n + SR); med = np.median(f[f > 0]); X = np.pad(x, (SR // 10, SR // 10)); t = float(M[0])
    while t < n:
        k = int(np.argmin(np.abs(M - t))); c = int(round(t))
        if V[k]: F = max(55., f[min(len(f) - 1, int(round(M[k] / h)))] or med); steg = SR / (F * hojd * np.clip((F / med) ** (melodi - 1), .75, 1.35)); L = int(round(steg)); s = M[k]
        else: steg = SR * .005; L = int(steg); s = c
        w = np.hanning(2 * L + 1); bit = X[SR // 10 + s - L:SR // 10 + s + L + 1]
        if len(bit) == len(w) and c >= L: y[c - L:c + L + 1] += bit * w; g[c - L:c + L + 1] += w
        t += steg
    return (y / np.maximum(g, .35))[:n]

def fortare(x, r):
    """som att spela ett band r gånger fortare (bandbegränsad omsampling)"""
    p = np.arange(int(len(x) / r)) * r; i = np.floor(p).astype(int); W = 24; X = np.pad(x, (W, W + 2)); fc = min(1., 1 / r) * .97; y = np.zeros(len(p))
    for k in range(-W + 1, W + 1): d = k - (p - i); y += X[i + k + W] * fc * np.sinc(fc * d) * (.5 + .5 * np.cos(np.pi * d / W))
    return y

def putsa(x):
    """ta bort muller, lägg på lite klarhet för små högtalare, jämna ut styrkan och tona ut kanterna"""
    n = len(x) + SR // 2; f = np.fft.rfftfreq(n, 1 / SR); H = 1 / np.sqrt(1 + (85 / np.maximum(f, 1)) ** 8); H *= 10 ** (3 * (1 / (1 + np.exp(-(f - 1900) / 350))) / 20)
    x = np.fft.irfft(np.fft.rfft(x, n) * H, n)[:len(x)]; m = int(SR * .02); e = np.sqrt(np.convolve(x ** 2, np.ones(m) / m, 'same')); x = x * 10 ** (STYRKA / 20) / np.sqrt((x[e > e.max() * .1] ** 2).mean())
    b = np.abs(x) > .6 * TAK; x[b] = np.sign(x[b]) * (.6 * TAK + .4 * TAK * np.tanh((np.abs(x[b]) - .6 * TAK) / (.4 * TAK)))  # mjukt tak
    a, z = int(SR * .008), int(SR * .03); x[:a] *= np.linspace(0, 1, a); x[-z:] *= np.linspace(1, 0, z); return x

valda = {}  # delar som återkommer: "Hej", "Tittut", "Bravo" ...
def spela_in(text, facit, hojd=HOJD, kropp=KROPP, melodi=MELODI):
    delar, tempo = [], SNABBT if text.endswith(',') else TEMPO
    for mening, ljud, paus in ljudskrift(text):
        if (ljud, tempo) not in valda: valda[ljud, tempo] = valj(ljud, alva(mening, facit), tempo)
        delar += [valda[ljud, tempo], np.zeros(int(SR * paus * kropp))]
    return putsa(fortare(ljusare(np.concatenate(delar[:-1]), hojd, melodi), kropp))

def tatt(b):
    """m4a utan utfyllnad: afconvert lägger 3 kB luft i varje fil"""
    ut, i, bort = b'', 0, 0
    while i < len(b):
        n = struct.unpack('>I', b[i:i + 4])[0]
        if b[i + 4:i + 8] == b'free' and b.find(b'mdat', i) > 0: bort += n
        else: ut += b[i:i + n]
        i += n
    j = ut.index(b'stco') + 8; k = struct.unpack('>I', ut[j:j + 4])[0]; pos = struct.unpack(f'>{k}I', ut[j + 4:j + 4 + 4 * k])  # var ljudet börjar
    return ut[:j + 4] + struct.pack(f'>{k}I', *(p - bort for p in pos)) + ut[j + 4 + 4 * k:]

def m4a(x, mapp, namn):
    wav, ut = f'{mapp}/{namn}.wav', f'{mapp}/{namn}.m4a'
    with wave.open(wav, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '32000', '-q', '127', '-s', '0', '--no-filler', wav, ut], check=True)
    with open(ut, 'rb') as f: b = tatt(f.read())
    with open(ut, 'wb') as f: f.write(b)
    return b

def ett_klipp(jobb):
    i, text, mapp, facit = jobb; return m4a(spela_in(text, facit), mapp, f'{i:03d}')

def las(fil):
    """klippen i en färdig fil: {text: ljud}"""
    with open(fil, 'rb') as f: b = f.read()
    n = 4 + struct.unpack('<I', b[:4])[0]; return {k: b[n + p:n + p + l] for k, (p, l) in json.loads(b[4:n]).items()}

if __name__ == '__main__':
    p = argparse.ArgumentParser(description='Spelar in spelets röst'); p.add_argument('modell'); p.add_argument('--ut', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'rost.bin'))
    p.add_argument('--bara', help='spela bara in fraser som innehåller de här orden (kommatecken mellan), resten är kvar som de var'); p.add_argument('--spara', help='mapp att lägga klippen i, för att lyssna'); p.add_argument('--facit', help='mapp för Macens uppläsningar, så att nästa körning går fortare')
    p.add_argument('--processer', type=int, default=max(1, (os.cpu_count() or 2) * 2 // 3)); a = p.parse_args()
    fraser = {}
    for t in FRASER: fraser.setdefault(key(t), t)
    gamla = las(a.ut) if a.bara else {}
    nya = [(i, k, t) for i, (k, t) in enumerate(fraser.items()) if k not in gamla or any(o and o in t.lower() for o in a.bara.lower().split(','))]
    with tempfile.TemporaryDirectory() as tmp:
        mapp, facit = a.spara or tmp, a.facit or tmp + '/facit'; os.makedirs(mapp, exist_ok=True); os.makedirs(facit, exist_ok=True)
        with Pool(a.processer, ladda, (a.modell,)) as pool: gamla.update(zip([k for _, k, _ in nya], pool.map(ett_klipp, [(i, t, mapp, facit) for i, _, t in nya], chunksize=2)))
    lista, pos = {}, 0
    for k in fraser: lista[k] = [pos, len(gamla[k])]; pos += len(gamla[k])
    huvud = json.dumps(lista, ensure_ascii=False, separators=(',', ':')).encode()
    with open(a.ut, 'wb') as f: f.write(struct.pack('<I', len(huvud)) + huvud + b''.join(gamla[k] for k in fraser))
    print(f'{len(nya)} av {len(fraser)} fraser inspelade, {os.path.getsize(a.ut) / 1e6:.2f} MB -> {os.path.normpath(a.ut)}')
