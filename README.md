# Headswap

**A switch-accessible robot brawler and roguelite. Punch robots, rip their heads off, and wear them.**

[Play Headswap](https://southernadd-cmyk.github.io/headswap/) · [Switch Game Hub](https://southernadd-cmyk.github.io/switch/) · [Hub accessibility guide](https://github.com/southernadd-cmyk/switch/blob/main/accessibility.md)

Fight through robot encounters, combining attacks and upgrades to build a stronger fighter. Choose a robot to strike, a knocked-out head to claim, or a dodge when available. Each stolen head gives you a different attack. Rip a new head while yours has charge remaining and the two fuse: the incoming head determines the attack and the old one contributes its trick. Discover 26 secret remixes and track them in the Remix book.

The arcade-cabinet combat screen keeps the arena central: check your health, equipped head and remaining charges, Overload meter, and the selected attack’s forecast before choosing. Enemy health and attack countdowns are shown beside the robots; spoken target information includes likely damage, blocks, glitches or pops. A glitching robot can be ripped before it reboots; overkill can destroy its head.

Between encounters, choose routes, visit repair shops or remix benches, and pick upgrades. Face bosses including Cool Cat, Eye and Ear and Dead Air. Different difficulty levels and routes provide reasons to replay. How to play and the Remix book explain the attacks and combinations from within the game.

## Track a remix

Open the Remix book from the title or pause menu. Choose **Track a remix** to pin an undiscovered pair on the current page. Wear either head, then rip the other while you still have at least one charge. Look or listen for tracked heads in fights and the matching remix at a bench. The pin does not change which heads turn up.

Choose **Tracking** to change or stop tracking. Each profile keeps its own pin until you discover that remix in the campaign or clear it.

## Remix trials

Choose **Remix book → Remix trials** from the title screen to practise seven short, move-limited challenges.

- **Sonic tsunami:** four moves to combine Wave with another head and hit Shield with the remix.
- **Stampede:** three moves to combine Eruption and Boombox, then pierce two still-raised shields together. Spending either shield too early ends the attempt; keep a charge for the remix.
- **Crystal blade:** choose the line that cuts Boombox and Wave on both passes in a single move, leaving Gato untouched.
- **System crash:** freeze two robots, then finish them with doubled damage in two moves.
- **Cat food:** glitch Wave and Swordy, then collect both heads in three moves without popping them. Do not rip the Boombox.
- **Grow light:** heal a full heart in one shot by lining up two robots. Leave Gato untouched.
- **Everything bagel:** trap all five guards, glitch Gato, then collect its head before they recover in three moves.

Time stops while you choose, even if you normally play with moving enemies. Try the optional hint or restart as often as you like. Each trial has its own fewest-moves record per profile. A trial starts fresh each time and leaves your campaign, discoveries and achievements alone.

## Switch controls and accessibility

- **One switch:** wait for the highlight, then press your switch to choose.
- **Two switches:** press your Next switch to move the highlight; press your Select switch to choose.
- By default, time stops while you choose a target or action. Optional Time settings can slow or continue the action while you decide.
- Options include scan timing, speech, visual effects and sound. The Hub integration shares its supported scan, voice and display preferences, and provides an Exit action. Pressing the same switch repeatedly in a Hub game does not change the chosen mode. In standalone play, the optional switch-mode recovery prompt preserves the current mode unless the player deliberately confirms a change.
- Local run progress and discoveries are saved in the browser. The Hub keeps them separate for each player profile; standalone play has its own storage. Hub achievements include defeating bosses and discovering remixes.

The project maintainer reported testing the then-current version of Headswap with one and two physical switches (Pretorian SimplyWorks, Chrome on Windows 11) on 23 December 2026. [Recorded hardware evidence](https://github.com/southernadd-cmyk/switch/blob/main/accessibility.md#evidence-available) applies to that date, not to later releases.

Browser-based and automated testing does not alone establish physical-switch, speech-audio, screen-reader or WCAG conformance for every device.

## Offline play from the Switch Game Hub

The Hub can download this release as an offline snapshot on browsers that support service workers and Cache Storage. It verifies each file and the release version before enabling offline play. Open the Hub again with the same browser and profile to continue; the normal Headswap save still lives separately in that browser and is not part of the downloaded release. Without a verified download, online play remains unchanged.

## Development

- Play in the browser at the link above, or open `headswap.html` locally.
- Rebuild after changing `headswap-source`: `python headswap-source/build.py`
- Test: `python -m unittest discover -s tests` (needs Node.js 22 and Playwright; the simulated players are in `headswap-source/tests`).
- Build Pages and its hashed offline manifest: `python tools/build_site.py site` (start with a new output directory). Offline tests exercise the actual release worker and a local Hub contract fixture.
- `headswap-source/hub.js` links the game to the Hub. `tests/test_hub.py` plays the game inside a simulated Hub.
- `cover.webp` is made by `python tools/build_cover.py`. The favicon, touch icon and sharing picture are made from it and the game's art by `python tools/build_icons.py`; rebuild the game afterwards.
- [README.txt](README.txt) explains the game files and local keyboard setup. Art and fonts: [CREDITS.md](CREDITS.md).

A push to `main` runs the tests and publishes the game. The Switch Game Hub lists it only while `hubs.switch` in `hub.config.json` is true.

## Licence

The [MIT licence](LICENSE) covers this game's own source code only. The art (CC0) and the fonts (SIL Open Font License) keep their own licences: see [CREDITS.md](CREDITS.md).
