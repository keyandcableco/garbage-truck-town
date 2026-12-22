"""Records every spoken line into js/voice.js (one MP3, plus where each line starts).

Run: ~/.local/opt/kokoro-tts/venv/bin/python tools/make-voice.py
Offline, with Kokoro (Apache 2.0). To use a person's voice instead, put a WAV
named after the line (for example tools/takes/hi.wav) in tools/takes and rerun.
"""
import base64, hashlib, json, pathlib, subprocess, sys, tempfile, wave
import numpy as np
from kokoro_onnx import Kokoro

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHARE = pathlib.Path.home() / ".local/share/kokoro"
CACHE = ROOT / "tools/.cache"
CACHE.mkdir(exist_ok=True)
VOICE, SPEED, RATE = "af_heart", 0.88, 24000

NUM = ("zero one two three four five six seven eight nine ten eleven twelve thirteen "
       "fourteen fifteen sixteen seventeen eighteen nineteen twenty").split()
L = {f"n{i}": f"{w.capitalize()}!" for i, w in enumerate(NUM)}
L |= {f"house{i}": f"House number {NUM[i]}." for i in range(1, 11)}
L |= {f"more{i}": f"{NUM[i].capitalize()} more to go." for i in range(1, 10)}
for w in "red orange yellow green blue purple pink circle square triangle trash recycle compost".split():
    L[w] = w.capitalize() + "!"
for w in "can cup box bag lid jug sock bottle newspaper jar diaper leaf".split():
    L[w] = w.capitalize() + "."
L |= dict(
    peel="Banana peel.", core="Apple core.", chips="Chip bag.",
    street="Street!", park="Park!", sort="Sort!", garage="Garage!", dump="Dump!",
    paint="Paint!", wheels="Wheels!", number="Number!", sticker="Sticker!", horn="Horn!", wash="Wash!", mud="Mud! Splat!",
    star="Star!", dino="Dinosaur!", banana="Banana!", heart="Heart!", bolt="Lightning!",
    hi="Hi Arjun! Where should the garbage truck go?",
    streetgo="Let's pick up the trash! Hold the green button to go.",
    grab="Press the button to grab the can!",
    stop="Stop sign! S, T, O, P. Stop!", go="Now, go!",
    pull="So much trash! Pull the lever to crush it.", crush="Crush!",
    atdump="We made it to the dump! Press the button to dump it out.",
    five="Five cans! Great job, Arjun!", ten="Ten cans! Great job, Arjun!",
    thanks="Thank you, Arjun!", thanks2="Thank you, garbage truck!",
    muddy="The truck got muddy! You can wash it in the garage.",
    parkgo="Oh no, litter! Tap the trash to pick it up.",
    bagfull="Your bag is full! Tap the trash can.",
    parkdone="The park is clean! Thank you, Arjun!",
    wind="Whoosh! Here comes the wind.",
    sortkind="Put each thing in the right bin.", sortcolor="Now match the colors.", sortshape="Now match the shapes.",
    oops="Oops! Try another bin.", sorted="All sorted! Nice work, Arjun!",
    garagego="Let's fix up the truck!", scrub="Scrub the mud off!", shiny="So shiny!",
    dumpgo="Push the trash into the big hole!", moretrash="Here comes the truck!",
    holefull="The hole is full! Let's plant a tree.",
    night="Good night, truck. Good night, Arjun.", morning="Good morning! Time to go to work.",
)

k = Kokoro(str(SHARE / "kokoro-v1.0.int8.onnx"), str(next(SHARE.glob("voices*"))))
def take(key, text):
    own = ROOT / f"tools/takes/{key}.wav"
    if own.exists():
        raw = subprocess.run(["/usr/bin/ffmpeg", "-v", "error", "-i", own, "-f", "s16le", "-ac", "1", "-ar", str(RATE), "-"],
                             capture_output=True, check=True).stdout
        a = np.frombuffer(raw, "<i2") / 32768
    else:
        tag = hashlib.md5(f"{VOICE}{SPEED}{text}".encode()).hexdigest()
        f = CACHE / f"{tag}.npy"
        if not f.exists():
            a, sr = k.create(text, voice=VOICE, speed=SPEED, lang="en-us")
            assert sr == RATE
            np.save(f, a)
        a = np.load(f)
    loud = np.flatnonzero(np.abs(a) > 0.012)
    a = a[max(0, loud[0] - 600): loud[-1] + 2400]
    return a / np.abs(a).max() * 0.85

if len(sys.argv) > 1:  # "1/4" records only that quarter, so four can run side by side
    i, n = map(int, sys.argv[1].split("/"))
    for key, text in list(L.items())[i - 1::n]:
        take(key, text)
    sys.exit()
at, parts, pos = {}, [], 0
for key, text in L.items():
    a = take(key, text)
    at[key] = [round(pos / RATE, 3), round(len(a) / RATE, 3)]
    a = np.concatenate([a, np.zeros(int(RATE * 0.25))])
    parts.append(a); pos += len(a)
with tempfile.TemporaryDirectory() as d:
    w = wave.open(f"{d}/a.wav", "wb"); w.setparams((1, 2, RATE, 0, "NONE", ""))
    w.writeframes((np.concatenate(parts) * 32767).astype("<i2").tobytes()); w.close()
    subprocess.run(["/usr/bin/ffmpeg", "-v", "error", "-i", f"{d}/a.wav", "-b:a", "40k", f"{d}/a.mp3"], check=True)
    mp3 = pathlib.Path(f"{d}/a.mp3").read_bytes()
(ROOT / "js/voice.js").write_text(
    "// Made by tools/make-voice.py. at: line -> [start, length] in seconds.\n"
    f"const VOICE={{at:{json.dumps(at)},\nmp3:'{base64.b64encode(mp3).decode()}'}};\n")
print(len(L), "lines", round(pos / RATE), "s", len(mp3) // 1024, "KB")
