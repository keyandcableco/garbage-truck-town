# Garbage truck town

A gentle browser game for a kid who loves garbage trucks. No timers, no scores, no way to lose.
Works with touch on a tablet or phone, either way up. Every word on screen is also spoken.

- **Street**: drive, grab each can with the arm, crush the load, tip it out. Counts to 5, then to 10.
- **Park**: pick up litter; a flower grows where each piece was.
- **Sort**: things into bins by kind, then color, then shape.
- **Garage**: paint, wheels, number, sticker, horn, and a wash.
- **Dump**: push trash into the hole with a bulldozer; twenty fill it and a tree grows.
- **Math**: bags go in and out of a trash can he can see into. Twelve steps, from counting to 5 up to
  n + 3 = 7, by way of adding, taking away, sharing and equal groups. A step opens when he knows the ones before it.
- **Spell**: letter bags hop into trash cans to spell trash words. Eight steps, from matching letters up to GARBAGE TRUCK.
- **Hunt**: five things to go and find around the house or yard, with moving breaks (stomp, hop, tiptoe) in between.
  Indoors unless a grown-up picks outdoors in the menu; an outdoor hunt starts by fetching a grown-up.
- **Star**, a gray tabby, comes along everywhere. Pet her.
- **Moon button**: the truck goes to bed, which makes a good place to stop.

## For grown-ups

Hold the gray gear on the map for three seconds and give a birth year. The menu sets capital or lowercase
letters, voice, sounds, the cat, and which math and spelling steps are in use, and what the scavenger hunt can ask for.

## Changing things

Plain scripts, no build step: `index.html` and `js/`. Serve the folder with any web server to try it.

- The painted name is `NAME` in `js/core.js`. The spoken lines are in `tools/make-voice.py`; rerun it after
  changing any. A WAV in `tools/takes/` named after a line (`hi.wav`) replaces the computer voice for that line.
- `js/street.js`, `park.js`, `sort.js`, `garage.js` and `dump.js` are the five modes; `town.js` is the map and bedtime.
- `js/math.js` is the math, `spell.js` the spelling (its words are at the top; new ones need lines in `make-voice.py`), `hunt.js` the scavenger hunt, `cat.js` is Star, `grown.js` is the grown-ups' menu.
- `node tools/test.js` plays every math and spelling step in four screen sizes, right and wrong, then pokes at everything.
- `tools/icon.html` draws the home-screen icon (screenshot it at 512 x 512).

How the truck looks, the settings and his math and spelling progress are saved in the browser on that device. Nothing is sent anywhere;
the two typefaces load from Google Fonts.

## License

GPL-3.0. Copyright © 2026 Greg Miller. The voice was made with Phonon 31M (Apache 2.0). Andika and Overpass are under the SIL Open Font License.
