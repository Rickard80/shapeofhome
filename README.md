# The Shape of Home

> Home is waiting. For anyone who’s ever come back a little different and wondered if they still belong.

[Play The Shape of Home in your browser](https://rickard80.github.io/shapeofhome/)

A child goes missing. A little yellow circle ties on a red scarf and sets out from the village. The trail leads through orchards and over waterfalls, all the way to a city of machines.

*The Shape of Home* is a wordless puzzle adventure told across three acts. The first rescue brings the boy home. When the river dries up, the traveller sets out again with an old warrior. Take enough hits and the circle grows corners. Each new shape changes how you cross the next stage. The shapes the two friends bring home determine which of five endings you see.

Each puzzle fits on one screen. Pause to study the hazards, find a gap and leave enough time for your companion to follow. You can finish the whole journey without taking a hit.

## Play locally

The game runs in a browser with no build step or package installation. From the project folder, start a local web server. If you have Python 3, run

```sh
python3 -m http.server 8419 --bind 127.0.0.1
```

Open [The Shape of Home](http://127.0.0.1:8419/) to start or continue. The [playing field](http://127.0.0.1:8419/#play) opens your current crossing directly. Use the same browser and address each time to keep your progress together.

## Controls

| Action | Keyboard | Touch or pointer |
| --- | --- | --- |
| Start or continue | Enter or Space | Play button on the title screen |
| About the game | Tab to the information button and press Enter. Esc closes the panel. | Tap the **i** on the title screen |
| Pause or resume | Space or Esc | Play or pause button |
| Move | Arrow keys or WASD | Directional pad |
| Use your shape’s power | Shift | 💨 Dash, ✋ Force or 💥 Shatter |
| Inspect while paused | Esc closes the demonstration | Select an enemy or emitter, then tap again or tap the field |
| Previous panel | ← or A | — |
| Next panel | →, D, Space or Enter | Tap the panel or next arrow |
| Skip a stage introduction | Esc | Skip button when shown |

Each crossing starts paused. Move or use your power to begin. If you pause the game yourself, press Space or Esc or tap Play to resume. Movement and power inputs during a manual pause are ignored.

## Reading a crossing

- **Follow the glowing ring.** It marks the next person, switch or exit. Land on the marked tile to advance. Jumping over it leaves it active.
- **Watch a threat in isolation.** While paused, hover over a dashed ring to highlight the enemy or select it to see a demonstration. The crossing stays frozen while you watch.
- **Leave room for two.** A companion follows one tile behind. Wait for a gap wide enough for both of you. Portals gather you together, and shots can travel through them too.
- **Check the ground.** Walking off sticky ground takes twice as long. Arrows carry you forward. Steer sideways to leave the current. Shallow water blocks a step harmlessly. In dangerous stages, a dark pit or stationary emitter costs a hit and returns you to the last safe tile.

## Powers and transformations

- **Dash** becomes available in the Warrior’s Garden. Face a gap and leap up to three tiles. Your companion lands with you.
- **Force** lets a square grab a crate directly ahead. Push, pull or sidestep with it, then use Force again to let go. A crate can fill a pit, provide cover or cross an open exit. A locked exit blocks it. Only the traveller can finish the stage. You can also use Force to shove a moving enemy or send a shot back.
- **Shatter** shows a dashed bar as the triangle charges. Move and turn to aim, then rush up to two squares along the ground. Break the first fragile wall, crate, enemy or emitter in your path. Gaps stop you and shots can still hit you.

The warrior takes the first hit to either of you while he travels with you. If he transforms, you restart the crossing alone. Your own second hit turns you into a square and your fifth turns you into a triangle. Each change brings a demonstration and a playable lesson, then returns you to the stage entrance. Force has two lesson rooms and Shatter has one. The circular arrow in a lesson restarts just that room.

As a triangle, you restart the stage if you take four hits in one attempt. You keep your shape and colour. The visible cracks clear when you retry or enter the next stage.

## Progress and endings

Each journey visits **26 of the 27 main stages**. After Aqueduct, if the green warrior is still with you, you cross Battlefield, Otherwise Watermill alone. Both routes meet at Hilltop. The power lessons are extra stages where you can't get hurt.

The grey pictures at the top left of the title screen hint at possible endings. Each picture fades into colour the first time you reach that ending. Its number shows how often you’ve reached it. Select a numbered picture to replay the ending without changing your totals or saved journey. Finish the panels or press Esc to return to the title. On localhost you can also select grey pictures to preview every ending.

Finish as a **circle** to unlock the clapperboard below Fullscreen. Tap it to skip all cutscenes and stage exit animations. A red X appears over the clapperboard while skipping is on. Tap again to turn it off. You still play the power lessons and can replay endings from the title.

Continue returns you to the entrance of the current stage or unfinished lesson. You keep your form and the warrior’s fate. Switches, crates and enemies reset. The circular arrow on the title starts a new journey after confirmation and preserves finish totals, sound settings and the clapperboard setting.

## Local testing

On localhost, right-click the stage name to open the stage picker. **Choosing a stage replaces your checkpoint** and starts you as an undamaged circle. Press Esc to cancel. Left-click the name to go back along the current route. Act III starts at **19 · Floodgates**. Use a separate browser profile to experiment without affecting your journey.

Run the full suite with Node.js 18 or later from the project folder.

```sh
npm test
```

For a quicker check after changing a layout or the square’s power, run the campaign and Force tests together.

```sh
node --test tests/campaign.test.mjs tests/push.test.mjs
```

## Design and playtesting

- The [game design document](GAME_DESIGN.md) covers the three acts, and all five endings. **Contains spoilers.**
- The [obstacle inventory](OBSTACLE_AUDIT2.md) lists stage placements, repeat appearances and which rules the story panels demonstrate.
- The designer used the [obstacle scorecard](https://rickard80.github.io/shapeofhome/OBSTACLE_SCORECARD.html) to rate 33 obstacles and four puzzles on how fun they were and how hard they were to understand. The ratings helped decide which ideas to cut and which needed clearer introductions.
- The [playtest guide](GAME_DESIGN.md#review-and-playtests) and [questionnaire script](PlaytestForm.gs) support sessions with new players.
- The [project retrospective](RETROSPECTIVE.md) looks at how player feedback shaped the game, what automated tests missed and why playtesting should have started earlier. **Contains spoilers.**

## How it was made

The game uses HTML, CSS and plain JavaScript with native Web Components. CSS draws the world and cast.

- **World and characters** — [art.js](js/art.js) builds the scenery and cast from HTML elements. [CSS](css/) draws and animates them with gradients, shadows, transforms and keyframes. The [traveller favicon](icons/traveller.svg) is an SVG.
- **Story and stages** — [scenes.js](js/scenes.js) chooses the panels and [story.js](js/story.js) draws them. [levels.js](js/levels.js) defines the maps, obstacles and objectives.
- **Movement and puzzles** — [simulation.js](js/simulation.js) advances the world 60 times a second. Enemy inspection runs on a separate copy of the frozen field.
- **Rendering and input** — [app.js](js/app.js) handles the game loop, keyboard and touch input. [stage.js](js/stage.js) reuses the elements for scenery and pieces, updating their positions and appearance as the world changes.
- **Sound** — [platform.js](js/platform.js) uses the Web Audio API to synthesise the music, effects and ambient sounds.
- **Progress** — [save.js](js/save.js) stores the encrypted profile in IndexedDB and keeps a copy in local storage. An unknown stage clears the checkpoint. An unreadable profile resets the journey, ending totals and settings, with a warning in the browser console. If storage is unavailable, progress lasts only until you reload or close the tab.
