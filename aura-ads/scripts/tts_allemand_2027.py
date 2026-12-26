"""Al Mozon · vidéo allemand « Nouvelle année 2027 » : voix off derja + français.
Gemini TTS, voix Fenrir, modèle gemini-3.8-flash-tts uniquement, UNE seule prise utilisée dans la vidéo (pas de modèle de secours).
Sortie : public/mozon/allemand2027/prise.wav (24 kHz mono)."""
import base64, json, sys, urllib.request, wave
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent / 'public' / 'mozon' / 'allemand2027' / 'prise.wav'
LINES = [
    "ألفين وستّة وعشرين وفات… وإنتِ مازلت تقول: العام الجاي نبدا الألماني؟",
    "راهو العام الجاي… جا!",
    "في المزون أكاديمي برادس، session جديدة تبدا نهار أربعة جانفي، ونهار عشرة جانفي.",
    "اختار الformule اللي تناسبك:",
    "cours du soir، من ستة لتسعة متاع الليل.",
    "cours week-end، السبت والأحد، من تسعة الصباح لواحد.",
    "ولا cours accéléré، من الاثنين للجمعة، من اثنين لخمسة العشية.",
    "profs عندهم خبرة، groupes صغار، والكتب معاك من النهار الأول.",
    "test de niveau gratuit، والبلايص محدودة.",
    "ابعثلنا message توّا، على تسعة وتسعين، صفر صفر ثمانية، صفر صفر ثمانية.",
    "المزون… تنجح ولا تنجح!",
]
# 1re prise refusée : le modèle avait lu les consignes (en français) à voix haute. Consignes courtes, en anglais.
prompt = ("Read the following Tunisian Arabic (derja) ad script aloud, in a warm, energetic, smiling male voice for a New Year Instagram ad. "
          "Natural Tunisian pronunciation; the few French words are pronounced in French. Leave a clear one-second pause between lines. "
          "The last line is a proud, punchy slogan. Read only the script lines below, nothing else.\n\n" + "\n".join(LINES))
body = {'contents': [{'parts': [{'text': prompt}]}], 'generationConfig': {'responseModalities': ['AUDIO'],
        'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': 'Fenrir'}}}}}
url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:streamGenerateContent?alt=sse'
req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
pcm = b''
with urllib.request.urlopen(req, timeout=900) as r:
    for raw in r:
        line = raw.decode().strip()
        if line.startswith('data:'):
            for c in json.loads(line[5:]).get('candidates', []):
                for p in c.get('content', {}).get('parts', []):
                    if 'inlineData' in p: pcm += base64.b64decode(p['inlineData']['data'])
if not pcm: sys.exit('réponse sans audio')
with wave.open(str(OUT), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
print(OUT, len(pcm) / 48000, 's')
