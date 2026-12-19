# The Shape of Home

> Home is waiting. For anyone who’s ever come back a little different and wondered if they still belong.

A child goes missing. A little yellow circle ties on a red scarf and sets out from the village. The trail leads through orchards and over waterfalls, all the way to a city of machines.

*The Shape of Home* is a wordless puzzle adventure told across three acts. Each journey visits 26 of the 27 main stages. The first rescue brings the boy home. When the river dries up, the traveller sets out again with an old warrior. The journey leaves its mark on the traveller. Take enough hits and the circle grows corners. Each new shape changes what you can do, and the shape you bring home changes how the story ends.

## Play locally

The game runs in a browser with no build step or package installation. From the project folder, start a local web server. If you have Python 3, run

```sh
python3 -m http.server 8419 --bind 127.0.0.1
```

Open [The Shape of Home](http://127.0.0.1:8419/) to start the journey. The [playing field](http://127.0.0.1:8419/#play) skips straight to the current stage.

On localhost, right-click the stage name at the top of the game to choose any of the 27 stages. Choosing a stage replaces the current checkpoint and starts you as an undamaged circle. Press Esc to cancel. Left-click the name to go back one stage. Act III starts at **19 · Floodgates**.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Pause or resume | Space or Esc | Play or pause button |
| Move | Arrow keys or WASD | Directional pad |
| Use your shape’s power | Shift | 💨 Dash, ✋ Force or 💥 Shatter |
| Inspect while paused | Esc closes the demonstration | Select an enemy or emitter, then tap again or tap the field |
| Previous panel | ← or A | — |
| Next panel | →, D, Space or Enter | Tap the panel or next arrow |
| Skip a stage introduction | Esc | Skip button when shown |

Each crossing starts paused. The glowing ring marks your next objective. Move or use your power to start playing immediately. If you pause the game yourself, press Space or Esc or tap Play to resume. Movement and power inputs during a manual pause are ignored.

While paused, every enemy has a dashed ring. Hover to highlight one or select it to keep the highlight and dim other enemy types. During play, a stone gate that closes on anyone in the party stops everyone until it opens again. Standing on a portal offers no protection from enemies or shots.

Walking off sticky ground takes twice as long as a normal step. Ground arrows carry you forward and block the way back. Early rivers are safe barriers. In dangerous stages, walking into a dark pit or a stationary enemy costs a hit and returns you to the last safe tile.

- **Dash** becomes available in the Warrior’s Garden. Face a gap and leap up to three tiles. Your companion lands with you.
- **Force** lets a square grab an adjacent crate. Push, pull or sidestep with it, then use Force again to let go. Crates can cross open exits. Only the traveller can finish the stage. Facing a shot and using Force sends it back.
- **Shatter** shows a dashed bar as the triangle charges. Move and turn to aim, then rush up to two squares along the ground. Break the first fragile wall, crate, enemy or emitter in your path. Gaps stop you and shots can still hit you.

A change of shape pauses your crossing for a demonstration and a short playable lesson. There are two rooms for Force and one for Shatter. The circular arrow in a lesson restarts that room. After the lessons, you restart the stage paused at its entrance with your new shape. If the old warrior transforms, you restart alone after his cutscene.

The grey pictures at the top left of the title screen hint at possible endings. Each picture fades into colour the first time you reach that ending. Its number shows how often you’ve reached it. Select a numbered picture to replay the ending without changing your totals or saved journey. Finish the panels or press Esc to return to the title. On localhost you can also select grey pictures to preview every ending.

Finish as a **circle** to unlock the clapperboard below Fullscreen. Tap it to skip all cutscenes and stage exit animations. A red X appears over the clapperboard while skipping is on. Tap again to turn it off. You still play the power lessons and can replay endings from the title.

Progress is saved in this browser. Continue resumes the current stage with your form and the warrior’s fate intact. The circular arrow on the title starts a new journey after confirmation and preserves finish totals, sound settings and the clapperboard setting.

## Design and verification

The [obstacle inventory](OBSTACLE_AUDIT.md) lists stage placements and explanatory slides. The [game design document](GAME_DESIGN.md) covers the three acts, puzzles and endings, including spoilers. Run `npm test` with Node.js 18 or later to replay the campaign routes and check powers, party state, timing, cutscene branches and checkpoint restoration.

## How it was made

The game uses HTML, CSS and plain JavaScript with native Web Components. CSS draws the world and cast.

- **World and characters** — [art.js](js/art.js) builds the scenery and cast from HTML elements. [CSS](css/) draws and animates them with gradients, shadows, transforms and keyframes. The [traveller favicon](icons/traveller.svg) is an SVG.
- **Story and stages** — [scenes.js](js/scenes.js) chooses the panels and [story.js](js/story.js) draws them. [levels.js](js/levels.js) defines the maps, obstacles and objectives.
- **Movement and puzzles** — [simulation.js](js/simulation.js) advances the world 60 times a second. Enemy inspection runs on a separate copy of the frozen field.
- **Rendering and input** — [app.js](js/app.js) handles the game loop, keyboard and touch input. [stage.js](js/stage.js) updates the playing field and controls.
- **Sound** — [platform.js](js/platform.js) uses the Web Audio API to synthesise the music, effects and ambient sounds.
- **Progress** — [save.js](js/save.js) uses Web Crypto, IndexedDB and local storage to save checkpoints and settings in the current browser. The game replaces unreadable or incompatible saves with a fresh profile, resetting the journey, ending totals and settings. The browser console logs the reason. If storage is unavailable, progress lasts only until you reload or close the tab.
