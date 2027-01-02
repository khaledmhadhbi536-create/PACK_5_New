"""Découpe la prise unique (public/mozon/anglais/prise.wav) en répliques, raccourcit les silences
et assemble deux pistes : voix_complete.wav (17 répliques) et voix_courte.wav (12 répliques), accélérées ×1,1.
Bornes des répliques (s, dans la prise) calées sur les silences détectés (ffmpeg silencedetect -42 dB / 0,3 s)."""
import json, re, subprocess, sys, wave
import numpy as np
P = 'public/mozon/anglais/'
SR = 48000
L = [(0.0, 2.35), (2.35, 7.71), (7.71, 13.51), (13.51, 15.82), (15.82, 20.63), (20.63, 24.05), (24.05, 29.01),
     (29.01, 31.2), (31.2, 36.05), (36.05, 38.26), (38.26, 43.35), (43.35, 50.12), (50.12, 56.3), (56.3, 58.69),
     (58.69, 60.84), (60.84, 70.69), (70.69, 73.59)]
SPK = ['en', 'tn', 'tn', 'en', 'tn', 'en', 'tn', 'en', 'tn', 'en', 'tn', 'tn', 'tn', 'en', 'tn', 'tn', 'tn']
COURTE = [1, 2, 3, 4, 6, 8, 10, 13, 14, 15, 16, 17]
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', P + 'prise.wav', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.int16).astype(np.float32)

def tighten(seg):
    """Silences internes > 0,3 s ramenés à 0,18 s (fenêtres de 10 ms sous -42 dBFS)."""
    w = int(0.01 * SR); n = len(seg) // w
    db = 20 * np.log10(np.sqrt(np.mean(seg[:n * w].reshape(n, w) ** 2, axis=1)) / 32768 + 1e-9)
    quiet = db < -42; out = []; i = 0
    while i < n:
        j = i
        while j < n and quiet[j] == quiet[i]: j += 1
        chunk = seg[i * w:j * w]
        if quiet[i] and (j - i) > 30: chunk = np.concatenate([chunk[:9 * w], chunk[-9 * w:]])
        out.append(chunk); i = j
    out.append(seg[n * w:])
    return np.concatenate(out)

def build(ids, name):
    parts, marks, t = [], [], 0.0
    for k, i in enumerate(ids):
        s, e = L[i - 1]
        seg = tighten(a[int(s * SR):int(e * SR)])
        if k:
            g = 0.32 if SPK[i - 1] != SPK[ids[k - 1] - 1] else 0.22
            parts.append(np.zeros(int(g * SR), np.float32)); t += g
        marks.append({'ligne': i, 'voix': SPK[i - 1], 'debut': round(t / 1.1, 2)})
        parts.append(seg); t += len(seg) / SR
    y = np.concatenate(parts)
    tmp = f'/tmp/claude-0/s/069971526942/scratchpad/{name}_raw.wav'
    with wave.open(tmp, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'atempo=1.1,highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=6:release=120,loudnorm=I=-16:TP=-2,aresample=48000', '-ar', str(SR), P + name + '.wav'], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', P + name + '.wav'], capture_output=True, text=True).stdout)
    json.dump(marks, open(P + name + '.json', 'w'), ensure_ascii=False, indent=1)
    print(name, round(d, 2), 's')

build(list(range(1, 18)), 'voix_complete')
build(COURTE, 'voix_courte')
