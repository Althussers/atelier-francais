"""Generate indexed, immutable MP3 packs for browsers lacking French TTS.
See docs/AUDIO.md for environment, voice and attribution.
"""
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
import unicodedata
import re

import lameenc
from piper_tts import PiperVoice, SynthesisConfig

corpus = json.loads(subprocess.check_output(["node", "scripts/audio-corpus.mjs"]))
model = Path(sys.argv[1])
voice = PiperVoice.load(model)
sample_rate = voice.config.sample_rate
config = SynthesisConfig(length_scale=1.12, noise_scale=0.5, noise_w_scale=0.45)
base = Path("public/audio")
cache = model.parent / "clips"
cache.mkdir(exist_ok=True)
base.mkdir(parents=True, exist_ok=True)
index = {}
offsets = {}
pack = bytearray()

def save_pack():
    name = sha256(pack).hexdigest()[:16] + ".bin"
    (base / name).write_bytes(pack)
    for key, (start, end) in offsets.items():
        index[key] = [name, start, end]
    pack.clear()
    offsets.clear()

def encode(phrase):
    entry = cache / (sha256(phrase.encode()).hexdigest()+".mp3")
    if not entry.exists():
        encoder = lameenc.Encoder()
        encoder.set_in_sample_rate(sample_rate)
        encoder.set_bit_rate(48)
        encoder.set_channels(1)
        encoder.set_quality(2)
        # Insert a brief pause between utterances in a dialogue.
        pcm = bytes(2*round(.22*sample_rate)).join(
            chunk.audio_int16_bytes for chunk in voice.synthesize(phrase, config)
        )
        if not pcm:
            raise ValueError("No audio for " + phrase)
        entry.write_bytes(encoder.encode(pcm) + encoder.flush())
    return entry.read_bytes()

# eSpeak treats DOS as an acronym and occasionally inserts a liaison after
# singular nouns. Use alternate spelling only for synthesis, never for display.
substitutions = {
    "sac à dos":"sac à do", "deux roues":"deux roue",
    "Le pont est":"Le pon est", "français et anglais":"françai et anglais",
    "français a vingt":"françai a vingt", "roman chinois est":"roman chinoi est",
    "je prends un":"je prend un", "Je prends un":"Je prend un",
    "Je vais à":"Je vai à","Je vais étudier":"Je vai étudier",
    "heures et demie":"heure et demie",
}
for line in corpus:
    key = unicodedata.normalize("NFC", re.sub(r"\s+", " ", line.replace("’","'").lower()))
    if key in offsets or key in index:
        continue
    phrase = line.replace("’", "'")
    for original, replacement in substitutions.items():
        phrase = phrase.replace(original, replacement)
    print(line, " ".join("".join(seq) for seq in voice.phonemize(phrase)), sep="\t")
    data = encode(phrase)
    if pack and len(pack)+len(data)>820000:
        save_pack()
    start = len(pack)
    pack.extend(data)
    offsets[key] = (start, len(pack))
if pack:
    save_pack()
Path("src/components/audioIndex.json").write_text(json.dumps(index,ensure_ascii=False,indent=1)+"\n")
print("Synthesized",len(index),"items",file=sys.stderr)
