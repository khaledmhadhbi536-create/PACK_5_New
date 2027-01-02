"""Al Mozon · vidéo anglais « Le chemin du zéro au B2 » : deux voix dans UNE seule prise Gemini TTS
(multi-locuteurs) : Tounsi = Fenrir (derja 100 %, puis une phrase en anglais à la fin), Host = Kore (anglais).
Modèle gemini-3.8-flash-tts uniquement, pas de modèle de secours. Sortie : public/mozon/anglais/prise.wav (24 kHz mono)."""
import base64, json, sys, urllib.request, wave
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent / 'public' / 'mozon' / 'anglais' / 'prise.wav'
LINES = [
    ("Host", "So… tell me about yourself."),
    ("Tounsi", "يا ربّي… الكلام الكلّ في مخّي، أما ما يخرجش."),
    ("Tounsi", "الإنقليزية ما تتعلّمش بالصدفة. عندها طريق واضح، من الصفر للبي تو."),
    ("Host", "Step one: A1. The foundations."),
    ("Tounsi", "الكلمات اللي تتعاود أكثر، النطق الصحيح، والجمل اللي تستحقها كل نهار."),
    ("Host", "Step two: A2. Everyday life."),
    ("Tounsi", "تحكي على روحك، على خدمتك، على نهارك… وتفهم اللي يحكي معاك بالشويّة."),
    ("Host", "Step three: B1. Independence."),
    ("Tounsi", "تتصرّف وحدك: في السفر، في التليفون، وفي إيميل الخدمة."),
    ("Host", "Step four: B2. Confidence."),
    ("Tounsi", "تناقش، تدافع على رأيك، وتعدّي مقابلة خدمة بالإنقليزية."),
    ("Tounsi", "والسرّ؟ في كلّ حصّة: تسمع، تحكي، نصلّحولك، وتراجع على فترات باش الكلمة تثبت."),
    ("Tounsi", "من الصفر للبي تو، تلزمك تقريب بين خمسمية وستّمية ساعة تعلّم، في القسم وفي الدار."),
    ("Host", "So… tell me about yourself."),
    ("Tounsi", "I'm ready. Let me tell you."),
    ("Tounsi", "في المزون أكاديمي برادس: اختبار المستوى ببلاش، ونقولولك من وين تبدا. ابعثلنا على الواتساب: تسعة وتسعين، صفر صفر ثمانية، صفر صفر ثمانية."),
    ("Tounsi", "المزون… تنجح ولا تنجح!"),
]
# L'API multi-locuteurs veut une partie de texte par réplique, avec son locuteur (speechMetadata.speaker) ; pas de consignes lues.
parts = [{'text': txt, 'speechMetadata': {'speaker': spk}} for spk, txt in LINES]
body = {'contents': [{'parts': parts}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'multiSpeakerVoiceConfig': {'speakerVoiceConfigs': [
    {'speaker': 'Tounsi', 'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': 'Fenrir'}}},
    {'speaker': 'Host', 'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': 'Kore'}}}]}}}}
url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:streamGenerateContent?alt=sse'
req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
pcm = b''
try:
    with urllib.request.urlopen(req, timeout=900) as r:
        for raw in r:
            line = raw.decode().strip()
            if line.startswith('data:'):
                for c in json.loads(line[5:]).get('candidates', []):
                    for p in c.get('content', {}).get('parts', []):
                        if 'inlineData' in p: pcm += base64.b64decode(p['inlineData']['data'])
except urllib.error.HTTPError as e:
    sys.exit(f'HTTP {e.code} : {e.read().decode()[:400]}')
if not pcm: sys.exit('réponse sans audio')
with wave.open(str(OUT), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(pcm)
print(OUT, round(len(pcm) / 48000, 2), 's')
