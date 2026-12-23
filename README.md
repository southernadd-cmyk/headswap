# Headswap

A one-switch or two-switch brawler for the Switch Game Hub. Punch robots, rip their heads off, and wear them.

- Play: https://southernadd-cmyk.github.io/headswap/ (or open `headswap.html` in a browser)
- Rebuild after changing `headswap-source`: `python headswap-source/build.py`
- Test: `python -m unittest discover -s tests` (the simulated players are in `headswap-source/tests`)
- `cover.webp` is made by `python tools/build_cover.py`.
- [README.txt](README.txt) explains each game file and the controls. Art and fonts: [CREDITS.md](CREDITS.md).

A push to `main` runs the tests and publishes the game. The Switch Game Hub lists it only while `hubs.switch` in `hub.config.json` is true.
