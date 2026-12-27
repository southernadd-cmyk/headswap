# Headswap

A one-switch or two-switch brawler for the Switch Game Hub. Punch robots, rip their heads off, and wear them.

- Play: https://southernadd-cmyk.github.io/headswap/ (or open `headswap.html` in a browser)
- Rebuild after changing `headswap-source`: `python headswap-source/build.py`
- Test: `python -m unittest discover -s tests` (needs playwright; the simulated players are in `headswap-source/tests`)
- `headswap-source/hub.js` links the game to the hub: its scan, voice and display settings, a save for each player, and Exit. `tests/test_hub.py` plays the game inside a pretend hub.
- `cover.webp` is made by `python tools/build_cover.py`. The favicon, touch icon and sharing picture are made from it and the game's art by `python tools/build_icons.py`; rebuild the game afterwards.
- [README.txt](README.txt) explains each game file and the controls. Art and fonts: [CREDITS.md](CREDITS.md).

A push to `main` runs the tests and publishes the game. The Switch Game Hub lists it only while `hubs.switch` in `hub.config.json` is true.

## Licence

The [MIT licence](LICENSE) covers this game's own source code only. The art (CC0) and the fonts (SIL Open Font License) keep their own licences: see [CREDITS.md](CREDITS.md).
