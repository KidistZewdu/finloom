<p align="center">
  <img src="docs/media/finloom.png" alt="Finloom, two fish weaving a loop of light around a golden seed" width="100%">
</p>

<p align="center">
  <strong>How much coral can two fish grow in a minute?</strong><br>
  Guide a pair of reef fish through 50 floating seeds and 20 prickly urchins.
</p>

<p align="center">
  <a href="https://kidistzewdu.github.io/finloom/"><strong>Play now</strong></a> &nbsp; ✦ &nbsp;
  <a href="https://github.com/KidistZewdu/finloom/releases/latest/download/Finloom.html">Download for offline play</a> &nbsp; ✦ &nbsp;
  <a href="#your-first-loop">Your first loop</a> &nbsp; ✦ &nbsp;
  <a href="#keep-your-reef">Keep your reef</a>
</p>

## Your first loop

[Open Finloom](https://kidistzewdu.github.io/finloom/) on your phone or computer and press **Play**. To play offline, [download Finloom.html](https://github.com/KidistZewdu/finloom/releases/latest/download/Finloom.html) once and open the file in your browser. The game needs no account or installation.

1. **Hold** the screen, the mouse button, or <kbd>Space</kbd>. The fish swim apart. The dotted line between them catches seeds.
2. **Wait for two seeds** to cross the line, then **release**. The glowing trails close around your catch, and two new corals take root.
3. **Stay together** until the purple urchin passes. Then open the next loop.

Each seed scores **100 points**. Each extra seed in the same loop adds **50 bonus points**. A pair earns 250, a trio earns 400, and a loop of four earns 550. A sting costs one of your three hearts and drops any seeds still inside the open loop.

<p align="center">
  <img src="docs/media/weave.png" width="49%" alt="Three seeds in the loop with an urchin approaching">
  <img src="docs/media/reef.png" width="49%" alt="A finished reef with all 50 coral blooms">
</p>

## Keep your reef

Press **Save reef picture** after a round to download a PNG of your reef. **My reef** on the title screen brings back the reef from your highest score. The browser keeps your personal best and sound preference locally when storage is available.

| Shortcut | Action |
| --- | --- |
| <kbd>P</kbd> | Pause or resume |
| <kbd>M</kbd> | Toggle sound |
| <kbd>F</kbd> | Toggle fullscreen on supported browsers |

<details>
<summary><strong>Build and customize Finloom</strong></summary>

The game uses Astra2D scenes written in Lua. Fengari runs the scenes in the browser. Canvas draws the fish, trails and coral, and Web Audio plays each chime.

| Change | File |
| --- | --- |
| Course timing, points, and collisions | [Play.lua](game/scenes/Play.lua) |
| Fish, seeds, and urchins | [art.js](art.js) |
| Reef, rocks, and sea | [water.js](water.js) |
| Input, interface, and saved pictures | [app.js](app.js) |
| Underwater sounds | [audio.js](audio.js) |

Run `python3 build.py` from this folder to rebuild the self-contained game in `docs/index.html`. The build uses only the Python standard library. To run the gameplay tests with Lua 5.3, use `lua tests/play.lua`.

The Astra2D license is in [engine/LICENSE](engine/LICENSE). Licenses for the runtime and fonts are in [vendor](vendor/). The build embeds these notices in the game.

</details>

<p align="center">
  ✦ &nbsp; <a href="https://damet24.github.io/Astra2D/"><strong>Astra did it</strong></a> &nbsp; ✦
</p>
