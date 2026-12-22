# Garbage truck town

A gentle browser game for a kid who loves garbage trucks. No timers, no scores, no way to lose.
Works with touch on a tablet or phone, either way up. Every word on screen is also spoken.

- **Street**: drive, grab each can with the arm, crush the load, tip it out. Counts to 5, then to 10.
- **Park**: pick up litter; a flower grows where each piece was.
- **Sort**: things into bins by kind, then color, then shape.
- **Garage**: paint, wheels, number, sticker, horn, and a wash.
- **Dump**: push trash into the hole with a bulldozer; twenty fill it and a tree grows.
- **Moon button**: the truck goes to bed, which makes a good place to stop.

## Changing things

Plain scripts, no build step: `index.html` and `js/`. Serve the folder with any web server to try it.

- The painted name is `NAME` in `js/core.js`. The spoken lines are in `tools/make-voice.py`; rerun it after
  changing any. A WAV in `tools/takes/` named after a line (`hi.wav`) replaces the computer voice for that line.
- `js/street.js`, `park.js`, `sort.js`, `garage.js` and `dump.js` are the five modes; `town.js` is the map and bedtime.
- `tools/icon.html` draws the home-screen icon (screenshot it at 512 x 512).

The only thing saved is how the truck looks, in the browser on that device. Nothing is sent anywhere;
the two typefaces load from Google Fonts.

## License

GPL-3.0. Copyright © 2026 Greg Miller. The voice was made with Kokoro (Apache 2.0). Andika and Overpass are under the SIL Open Font License.
