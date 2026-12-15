# The Shape of Home

> Home is waiting. For anyone who’s ever come back a little different and wondered if they still belong.

A child goes missing. A little yellow circle ties on a red scarf and sets out from the village. The trail leads through orchards and over waterfalls, all the way to a city of machines.

*The Shape of Home* is a wordless puzzle adventure told across 20 stages. The journey leaves its mark on the traveller. Take enough hits and the circle grows corners. Each new shape changes what you can do, and the shape you bring home changes how the story ends.

## Play locally

The game runs in a browser with no build step or package installation. From the project folder, start a local web server. If you have Python 3, run

```sh
python3 -m http.server 8419 --bind 127.0.0.1
```

Open [The Shape of Home](http://127.0.0.1:8419/) to start the journey. The [playing field](http://127.0.0.1:8419/#play) skips straight to the current stage.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | Arrow keys or WASD | Bottom-right directional pad |
| Pause or resume | Space | Bottom-left pause or play button |
| Use your shape’s ability | Shift | 💨 Dash, ✋ push or 💥 destroy |
| Confirm a planned move | Enter | ✓ in the centre of the pad |

Abilities appear in stage 4. From stage 6, pause and choose a direction to preview a move. Confirm it or cancel with the pause button. While paused, you can also tap or click an enemy to see what it does.

When you finish a stage in a new shape, the warrior returns before the next comic to show you its ability. If you go from circle to triangle in one stage, you’ll see just the triangle lesson.

As a square, press **Shift** or tap **✋** to send shots in front of you flying in the direction you face. They turn red and can hit enemies.

Face an adjacent crate and use Push to grab it. The crate stays on that side as you walk, so you can push, pull or sidestep. Use Push again to let go. If something blocks the crate, it stays on its last clear tile and releases automatically.

## How it was made

The game uses HTML, CSS and plain JavaScript with native Web Components. All of the artwork are made purely by CSS.

- **World and characters** — [art.js](js/art.js) builds the scenery and cast from HTML elements. [CSS](css/) draws and animates them with gradients, shadows, transforms and keyframes. The [traveller favicon](icons/traveller.svg) is an SVG.
- **Story and stages** — [scenes.js](js/scenes.js) chooses the panels and [story.js](js/story.js) draws them. [levels.js](js/levels.js) defines the maps, obstacles and objectives.
- **Movement and puzzles** — [simulation.js](js/simulation.js) advances the world 60 times a second. A planned move runs the same rules on a copy of the world, so you can see the outcome before committing.
- **Rendering and input** — [app.js](js/app.js) handles the game loop, keyboard and touch input. [stage.js](js/stage.js) updates the playing field and controls.
- **Sound** — [platform.js](js/platform.js) uses the Web Audio API to synthesise the music, effects and ambient sounds.
- **Progress** — [save.js](js/save.js) uses Web Crypto, IndexedDB and local storage to save checkpoints and settings in the current browser. If encrypted storage is unavailable, progress lasts for the tab.
