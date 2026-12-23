HEADSWAP

To play: open headswap.html in any browser. No internet needed.
Switch 1 is Space. Switch 2 is Enter. Clicks, taps and gamepad buttons work too.
Your progress is saved in the browser you play in, not in this folder.

WHAT'S HERE
headswap.html                The game. This one file is all you need to play or share.
blitmap-remix-example.png    The early picture of how Blitmap remixing works.
headswap-source/             The code, for changing the game.
  hub.js                     Links to the Switch Game Hub
  a.js                       Robots, heads, attacks, remixes, difficulty
  b.js                       Switches, menus, help, Remix book, saving
  head.html                  Page layout and styling
  favicon.svg                The tab icon: Blit's grin
  data.json                  Blitmap art and fonts
  build.py                   Rebuilds headswap.html: python3 build.py
  tests/                     Simulated players and screen checks
                             (need Python with playwright and pillow, then:
                             python3 -m playwright install chromium)
  tests/previous-version.html  The version before the new remixes

ART
Blitmap original art is CC0 (public domain). Blitmap is a trademark of Sup Inc.
This game is not made by or connected to them.

FONTS
Bungee and Atkinson Hyperlegible, built into headswap.html.
Both are free to use and share under the SIL Open Font License:
https://openfontlicense.org
