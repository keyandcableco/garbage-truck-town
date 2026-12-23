"""Records every spoken line into js/voice.mp3 (one short MP3 per line, end to end) and js/voice.js
(where each one starts).

Run: PYTHON tools/make-voice.py            with the python of the engine picked below
     PYTHON tools/make-voice.py 1/4        records only that quarter, so four can run side by side
Offline. Engines: Phonon 31M (Apache 2.0) or Kokoro (Apache 2.0). To use a person's voice instead,
put a WAV named after the line (for example tools/takes/hi.wav) in tools/takes and rerun.
"""
import hashlib, json, pathlib, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHARE = pathlib.Path.home() / ".local/share"
CACHE = ROOT / "tools/.cache"
CACHE.mkdir(exist_ok=True)
ENGINE, VOICE, SPEED, RATE = "phonon", "Juniper", 1.0, 24000      # or "kokoro", "af_heart", 1.0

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
    paint="Paint!", wheels="Wheels!", number="Number!", sticker="Sticker!", horn="Honk the horn!", wash="Wash the truck!", mud="Mud! Splat!",
    star="Star!", dino="A dinosaur!", banana="Banana!", heart="Heart!", bolt="Lightning!",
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
    night="Good night, truck. Good night, Arjun.", nightstar="Good night, truck. Good night, Star. Good night, Arjun.",
    histar="Hi, Star!", grownups="That one is for grown-ups.", morning="Good morning! Time to go to work.",
)

# ---------- maths. Whole phrases, one for each number: words glued together sound like a robot.
def bags(n): return f"{NUM[n]} bag{'' if n == 1 else 's'}"
def cap(t): return t[0].upper() + t[1:]
L |= dict(
    math="Math!", mathgo="Let's do some trash can math!", mathdone="You did it! Great job, Arjun!",
    howmany="How many bags are in the can?", hownow="How many are in the can now?", howleft="How many are left in the can?",
    howeach="How many bags are in each can?", howall="How many bags is that in all?", howcans="How many cans did we fill?",
    howin="How many went in?", howout="How many came out?", howhid="How many were hiding?", whatn="What number is n?",
    splitup="Put some in each can.", shareup="Share them, so every can gets the same.", notsame="Those aren't the same yet. Share them again!",
    somein="Now watch. Some more are going in!", someout="Now watch. Some are coming out!", hiding="Some bags are hiding in this can.",
    letter="The letter n is hiding a number.", letscount="Let's count them and see.", bothsides="Let's take the same from both sides.",
    yes1="Yes!", yes2="That's right!", yes3="You got it!", yes4="Good thinking!",
)
L |= {f"have{i}": cap(f"{bags(i)} {'is' if i == 1 else 'are'} in the can.") for i in range(1, 19)}
L |= {f"put{i}": f"Put {NUM[i]} more in." for i in range(1, 10)}
L |= {f"take{i}": f"Take {NUM[i]} out." for i in range(1, 9)}
L |= {f"now{i}": f"Now there {'is' if i == 1 else 'are'} {NUM[i]}." for i in range(1, 11)}
L |= {f"bags{i}": f"Here {'is' if i == 1 else 'are'} {bags(i)}." for i in range(4, 13)}
L |= {f"cans{i}": f"Here are {NUM[i]} cans." for i in range(2, 6)}
L |= {f"each{i}": f"Tap each can, to put {bags(i)} in it." for i in (2, 3)}
L |= {f"fit{i}": f"{cap(NUM[i])} bags fit in each can. Fill the cans!" for i in (2, 3)}
L |= {f"itis{i}": f"It's {NUM[i]}! Tap the {NUM[i]}." for i in range(1, 21)}
L |= {f"nis{i}": f"The letter n is {NUM[i]}!" for i in range(1, 10)}
L |= {f"add{a}_{b}": cap(f"{NUM[a]} plus {NUM[b]} is {NUM[a + b]}.") for a in range(1, 10) for b in range(1, 11 - a)}
L |= {f"sub{a}_{b}": cap(f"{NUM[a]} take away {NUM[b]} is {NUM[a - b]}.") for a in range(2, 11) for b in range(1, a)}
L |= {f"split{n}_{a}": cap(f"{NUM[n]} is the same as {NUM[a]} plus {NUM[n - a]}.") for n in range(4, 11) for a in range(1, n)}
L |= {f"eq{b}_{c}": f"N plus {NUM[b]} is the same as {NUM[c]}." for c in range(3, 11) for b in range(1, min(6, c))}
L |= {f"mul{k}_{m}": cap(f"{NUM[k]} groups of {NUM[m]} is {NUM[k * m]}.") for k in range(2, 6) for m in (2, 3)}
L |= {f"div{n}_{k}": cap(f"{NUM[n]} bags, shared by {NUM[k]} cans, is {NUM[n // k]} in each.") for n, k in [(4, 2), (6, 2), (8, 2), (10, 2), (12, 2), (6, 3), (9, 3), (12, 3)]}
L |= {f"pack{n}_{m}": cap(f"{NUM[n]} bags fill {NUM[n // m]} cans.") for n, m in [(4, 2), (6, 2), (8, 2), (10, 2), (6, 3), (9, 3), (12, 3)]}

# ---------- spelling. The words come from SPELL in js/spell.js.
SHORT = "can bag bin cup box lid jug jar mud".split()
WORDS = SHORT + "sock leaf peel core dump junk trash truck chips bottle diaper paper garbage recycle compost".split() + ["trash can", "trash bag", "garbage truck"]
key = lambda w: w.replace(" ", "")
L |= dict(spell="Spell!", spellgo="Let's spell some trash words!", matchit="Put each letter in its can.", spelldone="You did it! You're a super speller, Arjun!")
for q in "ABCDEFGHIJKLMNOPQRSTUVWXYZ":
    L |= {f"l_{q.lower()}": f"{q}!", f"not_{q.lower()}": f"That's the letter {q}. Try another one!", f"find_{q.lower()}": f"Look for the letter {q}!"}
for w in WORDS:
    L[f"sp_{key(w)}"] = f"Let's spell {w}!"
    L[f"did_{key(w)}"] = f"{', '.join(w.upper())}, spells {w}!" if len(w) < 7 else f"You spelled {w}!"
# These sound like other words on their own (bag like back, bin like Ben), so they get some company.
for w, like in dict(bag="a trash bag", bin="a trash bin", lid="the lid on a can", peel="a banana peel", leaf="a leaf on a tree").items():
    L |= {f"sp_{w}": f"Let's spell {w}, like {like}!", f"did_{w}": f"{', '.join(w.upper())}, spells {w}, like {like}!"}
for w in SHORT + ["sock", "leaf", "dump", "junk"]:
    L |= {f"start_{w}": f"What letter does {w} start with?", f"starts_{w}": f"Yes! {cap(w)} starts with {w[0].upper()}."}
    L |= {f"end_{w}": f"What letter does {w} end with?", f"ends_{w}": f"Yes! {cap(w)} ends with {w[-1].upper()}."}

# ---------- the scavenger hunt: keys as in FINDS and MOVES in js/hunt.js. What to say after "find", and after "you found" if different.
FINDS = dict(
    sock="a sock", cup="a plastic cup", box="a box", paper="a piece of paper", spoon="a spoon", shoes="two shoes that match", book="a book",
    trashcan="a trash can", recyclebin="a recycling bin", crayons="three crayons", red="something red", blue="something blue",
    round="something round", soft="something soft", leaf="a leaf", sticks="three sticks", rocks="two rocks",
    flower=("a flower! Just look, don't pick it", "a flower"), tree="a tree", bird=("a bird! You can use your ears, too", "a bird"),
    cloud=("a cloud! Look way up in the sky", "a cloud"), bug=("a bug! Just look, don't touch", "a bug"), mailbox="a mailbox",
    litter=("some litter! Don't touch it. Show a grown-up", "some litter! Thanks for helping"), green="something green", brown="something brown", shadow="your shadow",
)
for k, v in FINDS.items():
    ask, got = v if isinstance(v, tuple) else (v, v)
    L |= {f"find_{k}_": f"Find {ask}!", f"got_{k}": f"You found {got}!"}
L |= dict(
    hunt="Scavenger hunt!", huntgo="Let's go on a scavenger hunt! When you find it, press the green button.", huntmore="Here's another hunt!",
    huntout="This hunt is outside! Go get a grown-up first, and stay with them.", huntswap="Okay, let's try a different one.",
    huntdone="You found everything! You're a super explorer, Arjun!", huntwash="Now go wash your hands!",
    move_stomp="Time to move! Stomp your feet, like a big garbage truck!", move_hop="Time to move! Can you hop five times?", move_jump="Time to move! Can you jump three times?",
    move_squash="Time to move! Squash down small, like crushed trash. Then pop up tall!", move_arms="Time to move! Reach up high, like the truck's big arm!",
    move_roll="Time to move! Roll your arms around, like truck wheels!", move_circle="Time to move! Turn around slowly, and say beep, beep, beep!",
    move_tiptoe="Time to move! Tiptoe quietly, like Star the cat!", move_march="Time to move! March, march, march! And stop!", move_wiggle="Time to move! Wiggle like a big bag of trash!",
    moved1="Great moving!", moved2="Wow, look at you go!", moved3="That was awesome!",
)

# ---------- the story between places (js/story.js), shown on screen too. Odd days, then even days; each with Star and without her.
STORY = dict(
    street=[("The trash cans on the street are full, and Star can smell them! Let's go empty them.", "The trash cans on the street are full! Let's go empty them."),
            ("Star hears the neighbors rolling out their cans. Let's go to the street and help!", "The neighbors are rolling out their cans. Let's go to the street and help!")],
    park=[("The wind blew litter all over the park! Star wants to help clean it up.", "The wind blew litter all over the park! Let's go clean it up."),
          ("Star wants to nap in the park, but there's litter on the grass. Let's pick it up!", "The ducks want to play in the park, but there's litter on the grass. Let's pick it up!")],
    sort=[("Uh oh! Star knocked over a pile of trash, and now it's all mixed up. Let's go sort it!", "Uh oh! The trash got all mixed up. Let's go sort it!"),
          ("Star found a bottle in the trash can, but it can be recycled. Let's go help sort!", "There's a bottle in the trash can, but it can be recycled. Let's go help sort!")],
    dump=[("There's a big hole at the dump. Star wants to ride the bulldozer and fill it up!", "There's a big hole at the dump. Let's drive the bulldozer and fill it up!"),
          ("Star wants a new tree to climb. Let's fill the hole at the dump, so a tree can grow!", "The birds want a new tree. Let's fill the hole at the dump, so a tree can grow!")],
    math=[("How many bags fit in the trash can? Star wants to know. Let's go count!", "How many bags fit in the trash can? Let's go count!"),
          ("There are trash bags everywhere! Star needs your help to count them.", "There are trash bags everywhere! Let's go count them.")],
    hunt=[("Star is looking for treasure! Let's go on a hunt and help her look.", "There are treasures all around! Let's go on a hunt and look for them."),
          ("Star wants to stretch her legs. Let's go on a scavenger hunt with her!", "It's time to stretch our legs. Let's go on a scavenger hunt!")],
    spell=[("The new trash cans need their letters. Star can't spell, but you can help!", "The new trash cans need their letters. Let's go help!"),
           ("Star wants to make a sign for the trash. Let's go help her spell it!", "The trash needs a sign. Let's go spell it!")],
    garage=[("Star left paw prints all over the truck! Let's take it to the garage and wash it.", "The truck worked so hard! Let's go fix it up at the garage."),
            ("Star wants to ride in a shiny truck. Let's go to the garage!", "A hard-working truck needs a wash. Let's go to the garage!")],
)
W = {f"story_{k}{i + 1}{end}": pair[j] for k, days in STORY.items() for i, pair in enumerate(days) for j, end in enumerate(["", "_"])}
W |= dict(story_end="We helped the whole town! Star is sleepy. When you're ready, tap the moon, and the truck can go to bed.",
          story_end_="We helped the whole town! When you're ready, tap the moon, and the truck can go to bed.")
L |= W
L |= dict(
    wrapup="Great job today, Arjun! The truck is getting sleepy. Let's take it home to bed.", shh="Shh! The truck is sleeping. You can play again later.",
    prize="Hooray, you get a coloring page! Ask a grown-up to print it for you.",
)

# These came out unclear as a single word ("jar" sounded like "jartle").
L |= dict(sock="A smelly sock.", jar="A glass jar.", diaper="A baby's diaper.", bag="A trash bag.")

model = None
def speak(text):
    global model
    if ENGINE == "phonon":
        import ptts
        model = model or ptts.TTS(str(SHARE / "phonon"), lang="en", quant="f32")
        assert model.sample_rate == RATE
        return np.asarray(model.synth(text, voice=VOICE))
    from kokoro_onnx import Kokoro
    model = model or Kokoro(str(SHARE / "kokoro/full/kokoro-v1.0.onnx"), str(SHARE / "kokoro/voices-v1.0.bin"))
    a, sr = model.create(text, voice=VOICE, speed=SPEED, lang="en-us")
    assert sr == RATE
    return a
def ffmpeg(*a, **k): return subprocess.run(["/usr/bin/ffmpeg", "-v", "error", *map(str, a), "-"], capture_output=True, check=True, **k).stdout
def take(key, text):
    own = ROOT / f"tools/takes/{key}.wav"
    if own.exists():
        a = np.frombuffer(ffmpeg("-i", own, "-f", "s16le", "-ac", 1, "-ar", RATE), "<i2") / 32768
    else:
        f = CACHE / (hashlib.md5(f"{ENGINE}{VOICE}{SPEED}{text}".encode()).hexdigest() + ".npy")
        if not f.exists():
            np.save(f, speak(text))
        a = np.load(f)
    loud = np.flatnonzero(np.abs(a) > 0.012)
    a = a[max(0, loud[0] - 600): loud[-1] + 2400]
    return a / np.abs(a).max() * 0.85

if __name__ == "__main__":
    if len(sys.argv) > 1:
        i, n = map(int, sys.argv[1].split("/"))
        for key, text in list(L.items())[i - 1::n]:
            take(key, text)
        sys.exit()
    at, reel, secs = {}, b"", 0
    takes = {key: take(key, text) for key, text in L.items()}
    def squeeze(key):
        return ffmpeg("-f", "s16le", "-ar", RATE, "-ac", 1, "-i", "-", "-b:a", "48k", "-id3v2_version", 0, "-write_id3v1", 0, "-f", "mp3", input=(takes[key] * 32767).astype("<i2").tobytes())
    with ThreadPoolExecutor(4) as pool:
        mp3s = list(pool.map(squeeze, L))
    for (key, a), mp3 in zip(takes.items(), mp3s):
        at[key] = [len(reel), len(mp3)]; reel += mp3; secs += len(a) / RATE
    (ROOT / "js/voice.mp3").write_bytes(reel)
    tag = hashlib.md5(reel).hexdigest()[:8]
    (ROOT / "js/voice.js").write_text(
        "// Made by tools/make-voice.py. at: line -> [first byte, length] in voice.mp3. words: lines that are also shown.\n"
        f"const VOICE = {{src: 'js/voice.mp3?v={tag}', at: {json.dumps(at)},\n  words: {json.dumps(W)}}};\n")
    print(len(L), "lines", round(secs), "s", len(reel) // 1024, "KB")
