# The Shape of Home

*Game design document · 16 December 2026 · Three-act browser build · Includes all five endings*

> Home is waiting. For anyone who’s ever come back a little different and wondered if they still belong.

A little yellow circle ties on a red scarf to find a boy who disappeared through a teleportation hole. **The player brings him home in the first act.** The neighbours giggle, the family is reunited and the river suddenly runs dry. The traveller sets out again with an old warrior who knows where the water went. By the time the river flows again, the traveller may look like the very strangers the village fears.

A wordless, single-player bullet hell puzzle adventure for the browser. Each handcrafted stage fits on one screen. Aim for a **20–30 minute journey**, with free pauses and no global countdown. Reassess the duration after testing the new opening and escort.

**Playable scope.** The browser build contains [28 main stages](#the-journey), three conditional [power lessons](#required-power-stages) and five endings. The [route tests](tests/campaign.test.mjs) exercise every board. The duration target, difficulty curve and wordless comprehension still need newcomer playtests.

[Ratings](#obstacle-decisions) · [Controls](#movement-and-pause) · [Goals](#reading-a-stage) · [Damage](#what-a-hit-changes) · [Stages](#the-journey) · [Teaching puzzles](#teaching-the-hard-parts) · [Endings](#homecoming) · [Playtests](#review-and-playtests) · [Simulation](#simulation-checks) · [Obstacle reference](#reading-the-field)

## What the player does

1. **Look.** A gesture or a short scene establishes a destination. The board opens paused. Locate the destination, the first required action and somewhere safe to wait.
2. **Read the pattern.** Inspect a threat in isolation or resume and watch. Work out where it will be when the party reaches it.
3. **Choose a crossing.** Walk or use the current power. Decide whether to take the opening now or let another cycle pass so a companion can clear it too.
4. **Adapt.** A hit can change the solution immediately. A gap the circle could jump may now need a crate or a detour.
5. **Leave.** Finish any rescues, switches and plates. Reach a place that advances the journey. Carry the consequences into the next scene.

The pleasure is in seeing a route emerge from apparent chaos. The cost of learning is visible on the traveller. More power can help a struggling player while changing the welcome that awaits them. A player who understands the patterns should be able to keep the warrior safe and stay a circle without taking a hit. Automated replays demonstrate this route. Check whether new players can discover it.

## Movement and pause

Movement is smooth along four directions on an invisible grid. Hold to keep walking. A **click** in this document is the time to walk one normal tile, 12 ticks at 60 ticks per second, or 0.2 seconds. It describes simulation timing.

| Action | Keyboard | Touch or pointer |
| --- | --- | --- |
| Resume or pause | Space or Esc | Bottom-left play or pause button |
| Walk during play | Arrows or WASD | Bottom-right directional pad |
| Use the current power during play | Shift | Dash, Force or Shatter above pause |
| Inspect while paused | Esc closes the demonstration first | Select an enemy or emitter. Select again or tap the field to close |
| Advance the comic | Space or Enter | Tap the panel or next arrow |
| Skip the introduction | Esc | Skip button when shown |

**Pause is for looking.** Require an explicit resume. Ignore directions and power presses while paused. Never store them for later. Clear held inputs on pause or loss of focus. Freeze movement, hazards, immunity, charge and cooldown clocks together. Scenery can keep moving. In Sleeping Quarters, pulse the play control first. After resume, animate the direction towards the door on the pad or show the matching key.

**Inspection** isolates an actor’s movement, aim and effects in a separate demonstration. Hide other shots during the example. A stand-in can trigger a dormant behaviour. Dismissal restores the frozen view exactly. Keep the same controls throughout all three acts.

## Reading a stage

| What the player needs to know | Wordless cue | What happens when they act |
| --- | --- | --- |
| Where am I going? | A large animated ring contracts around the destination on the paused opening. | Use a real door indoors, a path through trees, a bridge, a waiting person, a lift or a machine socket. |
| What comes first? | If locked, the ring starts on the first required person or switch. The ring keeps pulsing and moving between targets during pause. Show the obstruction at the destination. | Finish a move on the marked tile. Flying over it leaves the ring in place. A large checkmark stays where a rescued person stood. |
| What did that change? | Match a switch to a visible latch. Give a plate a broad raised pedal silhouette. | A switch sinks and a latch pulls back. Light the next switch. A plate can latch in any order under the hero or a crate. It stays down. A follower alone cannot press it. |
| Can I leave? | When the last requirement clears, open the way and repeat the large ring at the destination. | Reaching it with the hero finishes the crossing. An early visit to a blocked destination repeats the missing objective cue. |
| Where would I restart? | Briefly show the stage entrance as the camera settles after a retry. | Only a stage entrance is a saved checkpoint. Switches, plates and rescue checks belong to this attempt. |

Show the next required action even if the introduction was skipped. The ring marks a goal, never a safe route through danger. Keep it visually distinct from a portal’s paired rims, a circular projectile pattern and the angular mechanical diamond. Reserve the diamond silhouette for the object and its socket.

### Companions

A follower retraces the preceding character’s path one tile behind. Turning a corner can leave the follower exposed. Dash gathers the party at the landing tile. A paired portal gathers them at its destination. Ordinary walking unfolds the line again. Show the whole party leaving in the closing animation.

**Act I.** The boy joins at the Stream. Contact with a patrol in the early lessons restarts the crossing unharmed. Show which character was caught. If he joined during this stage, return him to his pickup position. If he started alongside the hero, restart together. At the reunion he runs to his parent and stays in the village.

**Act II.** The old warrior joins with two large cracks. The first damaging contact with either character spends his protection. Freeze just before a hit on the hero and show him intercepting it. On a direct follower hit, keep the impact on him. In both cases the hero takes no wound, the warrior changes into a triangle and a cutscene shows him using a familiar portal to go home. Resume from the crossing, alone, with a brief protection window. Count a simultaneous hit only once.

**If protected**, he leaves as a square at the city gates. Show the farewell only if he is still present. Keep the diamond with the traveller on both paths. No mandatory switch, plate or cutscene may require his presence after the first possible hit. Act III is solo.

## What a hit changes

Introduce permanent damage at the Outpost, after the player has seen it happen to another circle. Keep the existing thresholds as the starting balance. Count only damage actually taken by the hero.

| Form | Total damage on the journey | Wounds the player can see | Consequence of the next hit at the limit |
| --- | --- | --- | --- |
| Circle | 0–1 | Up to one crack | Hit 2 makes a healed square |
| Square | 2–4 | Up to two cracks | Hit 3 as a square makes a healed triangle |
| Triangle | 5 or more | Up to three cracks this attempt | Hit 4 as a triangle restarts the stage as a healed triangle |

**Shape and colour persist. Wounds depend on the form.** Circle and square wounds carry between stages. Growing corners clears the old cracks and immediately replaces the power. A new triangle is vermilion. Each further hit brings it closer to the cold blue of the guards, reaching blue after six more hits across attempts. On a nonfatal hit, pieces separate and snap back together on the spot. Reserve full collapse for a retry. Triangle cracks remain through the closing comic and clear when the next stage or retry starts.

For example, a square with two cracks takes a hit, becomes a triangle and has zero cracks. Three more hits leave it visibly fractured. If it reaches the exit now, the next stage starts with the same colour and no wounds. One more hit before escaping would instead reset this stage. From an intact circle the earliest fatal hit is the ninth unprotected hit in one attempt.

A hit briefly stops the action, scatters fragments, drops a held crate, cancels charging and clears the power cooldown. The group gets nine clicks of immunity (1.8 seconds). Simultaneous contacts therefore produce a single wound. If a fatal collision coincides with reaching the exit, the retry takes priority.

### One power per shape

**Circle · Dash.** In one click, travel to the farthest valid landing up to three tiles ahead. Fly over holes, moving enemies and shots. Solid obstacles cut the jump short. With no valid landing, the dash cannot start. Protection ends on landing, so check the destination as well as the gap. The next dash is available four clicks after launch.

**Square · Force.** Face the problem before acting. One press opens a one-click parry in front of the square and can also grab a crate or shove a nearby moving enemy one tile. The cooldown is four clicks.

- Shots up to 1.5 tiles ahead in a narrow strip turn red, grow a broad tail and fly in the facing direction at their original speed. Side and rear shots remain dangerous. A redirected shot can take out a guard or its own emitter. Split descendants inherit the redirection.
- Grab an adjacent crate and walk to push, pull or sidestep. The grip stays on the same side even if the traveller turns. Press again to drop it, including during cooldown. A blocked crate releases on its last clear tile. A sideways step may still succeed, but the traveller cannot walk through the crate.
- A crate fills a pit to make a bridge. A shoved enemy falls in and leaves the pit open. Crates can provide cover and activate plates, but cannot occupy the exit, a route marker or a companion’s tile.

**Triangle · Shatter.** Start charging two clicks before the desired strike. Keep moving and choose the direction by facing it at release. The burst clears shots, moving enemies, emitters, crates and fragile walls in a narrow area roughly two tiles ahead. Permanent walls and gates remain. A hit before release interrupts the charge. Recovery lasts three clicks after release.

### Teaching a transformation

Freeze the campaign board at the change. Animate the transformation and a short isolated example. Immediately open the corresponding [required power stage](#required-power-stages). The warrior may already be gone. A new crack, a colour shift or the warrior’s own transformation never triggers a hero lesson.

- **Circle to square.** The circle squashes and springs back with one corner sticking out. The eyes follow it. A faster and faster tremble pops out the other three. Land heavily. Show a square grabbing a crate, backing up, sliding it sideways and letting go. In a separate beat it faces a shot and sends it back. Use a single ability icon for both actions.
- **Square to triangle.** The upper corners pull together. The square strains to hold them apart, then snaps into a triangle. Let the scarf settle in silence. In the example, the triangle charges facing a solid wall, turns towards a cracked one and breaks it on release. The solid wall remains.
- **Back in the puzzle.** Once the player completes the lesson, restore the frozen board with the new silhouette and power icon. Wait for explicit resume. Keep the impact’s protection window intact. A reduced-motion version uses held silhouettes, a clear impact and the same result.

## Obstacle decisions

Apply both conditions to each row of the [reviewer’s ratings](shape-of-home-ratings.csv). Scores below read **fun / difficulty understanding**. Higher difficulty means more confusing. All 37 items are rated, including the follow-up score for pressure plates.

**Remove eight** with fun 1–2 and difficulty 3–4. Retire these from the stage pool, demonstrations, required solutions and finale.

| Removed | Score | Replacement in the journey |
| --- | --- | --- |
| Pulse tiles | 2/4 | Outpost uses a single sentinel lane. |
| Explosive plants | 1/4 | Quarry uses the charger to break the slab. |
| Crumbling ground | 2/3 | Lost Settlement uses a mimic and a permanent loop. |
| Shepherd | 2/3 | Construction Yard combines cover and splitting shots. |
| Curtain | 2/3 | The railway introduces the ring’s moving opening. |
| Bomb | 1/3 | The Yard and escape use visible firing lanes. |
| Bouncing shots | 2/3 | The Tower uses fixed mirrors only. |
| Returning shots | 2/4 | The Aqueduct sends a straight shot through paired portals. |

Teach obstacles that players will use again. When two obstacles call for the same action and produce the same result, reuse the familiar one.

**Build around eight** with fun 3–4 and difficulty 3–4. Each gets a clear first problem before appearing alongside other threats.

| Teaching priority | Score | First problem | Later proof of understanding |
| --- | --- | --- | --- |
| Locked exits | 4/3 | 3 · Orchard. Release the latch on the bridge. | Recognise an outstanding lock at the Yard. |
| Portals | 3/4 | 4–5 · Rabbit Hole and Twin Wells. Predict the destination. | Read a shot emerging at the Aqueduct. |
| Rescues and escorts | 4/3 | 6–7 · Stream and The Way Back. Pick up the boy and clear a lane together. | Protect the warrior at the Outpost. |
| Ordered switches | 4/3 | 12 · Shrine. Reach the bells in the order they light. | Engage the three controls at the Heart. |
| Guardian | 4/3 | 17 · Hilltop. Draw it out and break pursuit by leaving its territory. | Choose a route past a second post at the city gates. |
| Cracked walls | 4/3 | 22 · Quarry. Recognise a breakable slab and exploit a charge. | The triangle must break one alone in the Breach, whenever it first transforms. |
| Crates | 3/4 | F1 · Storehouse. Move a box out of the passage and release it. | Reposition cover in a later crossing if still square. |
| Crate bridges | 4/4 | F2 · Missing Span. Push the box into a pit and cross on it. | Recognise the same shortcut at Stepping Stones or in the Yard. |

**Keep the other 21.** Radial burst (2/1) stays because it was easy to understand. Pressure plates (4/2) stay with direct latch feedback. The original [scorecard](OBSTACLE_SCORECARD.html) remains a record of what was available for review.

## Required power stages

Every player must use Dash. The first time the hero gains Force, play F1 and F2 in order. The first time the hero gains Shatter, play S1. These are short, playable stages with their own frozen opening, explicit resume and safe restart. A perfect circle run plays 28 stages, a square finish plays 30 and a triangle finish plays 31. No one needs to take damage to progress.

Keep the world that triggered a lesson suspended. Play the lesson in a separate space with only the new power available. Give each obstacle the full width of the crossing. No enemy, second route, timed bypass or other power can solve it. A demonstration never completes the task. The player has to reach the far side. In ordinary levels, retain alternate routes for a mid-crossing change of form.

```text
9    .H.~~..~BDE   ~ river       H hero   E destination   B bell   D drawbridge
F1   ##..#####     # solid wall  . floor
     .H.C...E.     C crate
F2   .H.C.O.E.     O pit
S1   .H..X..E.     X cracked wall
```

These are walkable strips with impassable borders. Only F1 has two rows. Enlarge the artwork around them without adding lanes.

| Stage | What the player sees | Required action and feedback |
| --- | --- | --- |
| **9 · Warrior’s Garden** | The green warrior looks across a two-tile river. A leap silhouette reaches the far bank. The hero is still a circle because permanent damage starts later. | Step right to the brink. Dash right three tiles. Gather the warrior, walk to the next brink and Dash again. The raised drawbridge shortens the second leap to two tiles. Landing on the bell lowers the bridge. A normal step stops at either gap. |
| **F1 · Storehouse** | A crate blocks a narrow passage. A two-tile recess directly above the hero’s approach and the crate leaves room for both to move sideways. | Face the crate, use Force to grab it, move up together, release it in the recess and walk back down. A straight shove leaves the box in the way. Let the player pull it back or restart this room. |
| **F2 · Missing Span** | The same crate sits one floor tile before a pit. The opposite bank is empty. The demonstration ends before the box falls. | Grab the crate and push twice. It drops, the grip releases and the top settles flush with the path. Walk over the new bridge. There is no space to take the crate around the pit. |
| **S1 · The Breach** | A cracked slab seals the corridor. Its split matches the one on the hero’s transformation panel. No charger or other moving object is present. | Approach within two tiles, face the slab and activate Shatter. Hold the facing through the charge. The crack widens and the slab breaks on release. Walk through. A miss leaves the slab intact for another try. |

If the power changes on the last move of a stage, complete its lesson before advancing. Record the pending lesson and completed lessons with the saved form. Resume an interrupted lesson at its entrance. On a fresh load, return afterwards to the saved campaign entrance. Within one session restore the exact suspended position. Never spend the campaign’s cooldown, immunity or companion protection inside a lesson.

## The journey

The three acts contain eight, eleven and nine main stages. The power lessons interrupt a crossing without changing its number. The same village layout appears in stages 2, 8 and 28.

### Act I · The lost child

Give the player a small world worth saving. The first return is playable, unhurried and happy. The boy’s disappearance teaches the rule that eventually brings the warrior home.

| # | Stage | What the player sees and does |
| --- | --- | --- |
| 1 | Sleeping Quarters | Wake, tie on the red scarf and walk in a straight line to the only door. No turns, hazards, switches or powers. |
| 2 | Village | Turn between familiar neighbours. Each answers the approach with a giggle and a bounce. Find a distressed parent at the orchard path. Establish the river, the parent and the hero’s home in one view. |
| 3 | Orchard | Follow the ring to the bell. Step onto it and watch the connected drawbridge lower. Cross to the orchard path. |
| 4 | Rabbit Hole | A ball drops into one portal and bounces out of the other. The hero watches the boy jump through, pick up the ball and run off to the right. Follow him across the ravine. |
| 5 | Twin Wells | Two pairs link three banks. Match the rims to reach the boy’s ball. An exploratory trip to the wrong bank always has a way back. |
| 6 | Stream | Find the boy playing with a blue mechanical diamond. Reach him to trigger the wave, pickup checkmark and new destination. Round a bend together. |
| 7 | The Way Back | Guide the boy through an orchard patrol lane and a portal. Keep walking until he clears the lane. Watch both emerge together beside the village path. |
| 8 | Home Again | Walk the original village in reverse with the boy following. Hear the same giggles. Reach the parent and let the boy run the last few steps. Rest before anything goes wrong. |

**The second departure.** In successive large panels, the boy offers the diamond. The moss-green warrior recoils and a picture of the mechanical city fills his speech bubble. The waterline behind them drops to bare stones. The warrior holds the diamond over a matching empty socket in a picture of the city’s machine. The traveller takes it, tightens the scarf and walks upstream with him. Let the home melody fall silent as the river drains.

### Act II · The old warrior

The warrior appears to be the stronger companion. Let the player discover why he needs protecting. The city grows from a picture into an impressive working place. Follow the missing water all the way there.

| # | Stage | What the player sees and does |
| --- | --- | --- |
| 9 | Warrior’s Garden | Complete the [required Dash crossing](#required-power-stages). The warrior gathers on landing. A raised drawbridge beyond a second narrow gap shows how solid obstacles shorten a jump. |
| 10 | Outpost | Among square warriors a cheerful circle gets caught twice by a sentinel. First a crack, then corners. Watch the same lane from cover before crossing it with the scarred warrior. The first real danger begins here. |
| 11 | Stepping Stones | Cross two gaps around a sentinel lane. A shot passes through the middle while the party waits safely. Jump together if the warrior is still present. After a transformation use a bridge or the long way around. |
| 12 | Shrine | Two bells release a stone bridge in sequence. The nearer bell is silent until the far one rings. Read the changing marker and return through the open passage. |
| 13 | Whispering Forest | Pass a sleeping creature on a wide path. Beyond the trees a hunter follows by sight. Move away from the last place it saw you. Reach the clearing. |
| 14 | Watermill | Admire the great wheel diverting the river. Ride a current into a sheltered bay. Watch a slow spinner turn between volleys and see the flow bend a shot before steering across to the millrace. |
| 15 | Aqueduct | A sentinel fires into one of the familiar holes. Read where the shot reappears before crossing the far channel. The portal remains usable by the party. |
| 16 | Battlefield | A monument triggers the green warrior’s history. Cross a timed gate and a patch of sticky ground between ruined posts. Learn where to wait before committing. |
| 17 | Hilltop | Draw a guardian away from its post to reach a switch. Retreat beyond its boundary. Take the ridge to the summit and reveal the city, towers and railway together. |
| 18 | Mountain Railway | Watch an expanding ring from a sheltered platform. Move through the opening, then find it again after it rotates. Leave room for the warrior if present. |
| 19 | City Gates | Skirt the familiar guardian boundary. Beyond it, pass a sweeping beam from one shelter to the next. If the warrior is still here, he recognises the skyline, touches the hero’s shoulder and steps through the last portal home. Enter alone. |

**The green circle.** Echo the sleeping quarters, wave and giggling village with a young green circle. Show it leaving for war, the same impact seen at the Outpost, then a green square standing in the smoke. Match the pose to a portrait on the monument. If the warrior is present, let him turn away. If he has already gone, let the traveller recognise the portrait. Both paths reveal that war changed him.

### Act III · The shape of home

Enter alone. Survey Station is intended as the first sustained difficulty spike. Build pressure by combining familiar rules. Leave the sharpest story beats enough space to register.

| # | Stage | What the player sees and does |
| --- | --- | --- |
| 20 | Survey Station | An eye sounds the alarm. Read a ring while crossing between two pieces of hunter cover. Reach the lift. The gap solves the crossing and the walls solve pursuit. |
| 21 | Terraced Fields | See flourishing crops fed by the missing water. Watch alternating fans sweep an empty terrace from the shelter of the lift. The first stretch combines a gate and sticky ground. Cross the fans on the next terrace, out of reach of the gate. |
| 22 | Quarry | A charger marks a position and breaks a cracked wall on its way there. Lure it through a second obstruction to reach the quarry track. |
| 23 | Construction Yard | Use cover to study a splitting shot. Pass two floor pedals on the way to the freight lift. A crate can bridge a pit for a shortcut. Keep a longer walking path open to everyone. |
| 24 | Cartographer’s Tower | Follow a reflected shot around a mirror while a separate lane stays dangerous. Trace the river on a large map from the valley to the central building. Recognise the warrior’s socket. |
| 25 | Lost Settlement | A discarded toy recalls the boy. A mimic follows the route just taken. Lead it around a loop of intact houses to reach the switch, then leave by the other side. |
| 26 | Heart of the City | Carry the diamond to its matching socket. Engage three mechanisms in order. Each moves the drill and removes one familiar hazard pattern. The final action starts the drill. |
| 27 | Last Passage | Escape past cycling gates, sentinel lanes and a last sweeping beam. Follow the restored river towards daylight. End with a wide view of the valley. |
| 28 | Home | Walk the original village in safety. Let the reactions play out as the player approaches. Finish at the place where the journey began. |

**The climax.** Repeat the warrior’s picture at full size. Let the player complete it by walking onto the socket. Keep the diamond visibly seated. The first control spins up the drive and stops the waves. The second engages the feed and extinguishes the beams. The third releases the drill and clears the hunter and spinner. Keep the mechanism mandatory even if a threat has already been cleared. Let any remaining shots resolve before the closing scene. Show the central building breaking apart, whole districts losing power, then water rushing back into the dry riverbed. Hold on the dark city before the escape.

## Teaching the hard parts

**Spend a stage when the obvious interpretation is wrong.** A pit blocks walking. A similar-looking portal transports both friends and danger. A lit floor may be warning, hurting or about to disappear. A creature that looks like a pursuer can be a tool for opening the route. These distinctions deserve space before the player has to react quickly.

Use **Kishōtenketsu** within a board or across several short ones. **Ki** introduces the rule where the player can watch safely. **Shō** lets them act on a clear example. **Ten** changes one assumption. **Ketsu** belongs to the player. The final column below describes what a designer should observe. Never show that solution as a path or a closing tutorial.

### Teaching sequences

#### Rabbit Hole → Twin Wells → Aqueduct

**What could be misread?** A swirling hole could mean death, an exit or a shortcut. Make the first pair unmistakable. Keep quiet dark pits visually separate from animated, raised portal rims.

- **Ki.** Show the boy’s ball disappearing on the near side and bouncing out of the far rim. Frame both banks together. Repeat the same composition on the board.
- **Shō.** The player can walk only to the near rim. On arrival, the far rim expands and the traveller lands beside the ball. Leave an open tile to step off and re-enter.
- **Ten.** On Twin Wells put a round rim and a square rim on the start bank. The round pair links a small island with room to turn. The square pair reaches the ball on the far bank. Animate each matching pair together on the paused opening. Approach from the opposite bank on the return so the player reads the pairing. Each pair has its own link for travellers and shots.
- **Ketsu.** The player picks a pair, recovers from a wrong turn and later brings the boy through. At the Aqueduct repeat the ball’s path with a slow shot. The player chooses when to cross without being shown the answer.

**Aqueduct layout.** Face a single sentinel down into the near rim. Put the far rim above the path. Leave a waiting bay beside the crossing. Show one full transfer during inspection or the opening cutscene. Keep the shot’s heading and harmful silhouette through both rims. See the [timing check](#simulation-checks).

#### The Way Back → Outpost

**What could be misread?** A player who has cleared a lane may stop while the follower is still inside it. Teach the extra step while mistakes are harmless.

- **Ki.** At the Stream, a bend lets the player see the boy occupy the tile they just left. At the next crossing a patrol passes an empty path and turns away.
- **Shō.** Put the crossing between two clear stretches of path. Leave two full tiles beyond it before the turn. Show the boy getting caught if the hero stops one tile short. Retry together.
- **Ten.** At the Outpost a sentinel replaces the patrol. Its warning shows the firing lane. The other circle gets struck, recovers, then gets struck again and changes. The warrior has two cracks already.
- **Ketsu.** Let the player wait behind cover, cross behind the shot with room for two, or gather the warrior with Dash. Keep the goal at least two tiles beyond the lane. If he is hit, let his sacrifice stand.

#### Orchard → Shrine

**What could be misread?** A closed path can look like scenery. Two switches can look interchangeable.

- **Ki.** Start on the near bank facing a raised bridge. Show the rope connecting the bridge to a single bell. The ring marks the bell.
- **Shō.** The player walks onto the bell. A checkmark appears, the bridge drops and the ring moves to the far bank. In the Garden, the player lands on the same kind of bell with Dash.
- **Ten.** At the Shrine, put a silent bell beside the start and a ringing bell across a courtyard. The near bell cannot move its catch yet. Landing on the far switch draws back one bar, checks off that bell and wakes the near one.
- **Ketsu.** The player returns to the near bell and opens the bridge. Dashing over a bell leaves it lit. Use the same handoff between the three controls in the city.

#### Hilltop

**What could be misread?** A guardian resembles a hunter, but its allegiance is to a place. A tree can hide the hero from a hunter. Leaving the guardian’s territory brings it home.

- **Ki.** Start outside a broad band of pale ground around a fixed post. Show the guard turning back as a small animal leaves the band. Keep the boundary tied to the post.
- **Shō.** Place the switch just inside the near edge. The post flares and the guard moves when the traveller enters.
- **Ten.** The direct path to the exit crosses the post. Back out past the same edge and watch the guard turn even while the traveller remains in sight.
- **Ketsu.** The player follows an outer ridge to the exit. At the City Gates, invite them to recognise the same boundary without the animal demonstration. Keep the beam beyond this first choice.

#### Quarry

**What could be misread?** Running from a charger seems sensible. The trick is choosing where it will go before stepping aside.

- **Ki.** Show one charger smashing through a cracked slab towards a fixed mark. A solid slab beside it stays intact. The broad targeting line stays fixed on the position chosen at the start of the warning.
- **Shō.** Start the traveller opposite a second cracked slab. Leave a recess immediately above the traveller. Put the exit behind the charger. Give no other threats this screen.
- **Ten.** The safe recess is on the wrong side of the partition. Stepping up saves the hero but the charger is still moving through the only opening.
- **Ketsu.** The player waits until it passes, slips behind it and exits through the breach. A triangle may break the slab earlier. Every form can use the charger. The following footprint is the [checked example](#simulation-checks). The earlier demonstration is off the live board.

```text
...#.....     # solid partition
...#.....     X cracked slab
...#.o...     o recess on open floor
EC.X.H...     H hero, C charger, E exit
...#.....     . walkable floor
...#.....
...#.....
```

### Lessons taught by placement

| Stage and misunderstanding | Introduction and development | Twist and player’s conclusion |
| --- | --- | --- |
| **Garden** · Dash always lands exactly three tiles away | Give the first jump a clear landing three tiles ahead. Compress the character against the ground, then gather both travellers on landing. | Put a bell across a one-tile pit and a raised drawbridge just beyond the bell. From the brink the bridge limits the jump to two tiles. Leave space to back up and try again. |
| **Stepping Stones** · Losing Dash strands the traveller | Make the long way around visible from the start. In the Force example a crate settles flush with a pit. | The second gap is reversed. The player chooses a takeoff, a crate approach or a walking route. Never put the only return behind a destructible crate. |
| **Forest** · Breaking sight stops pursuit instantly | From safety, show a hunter tracking a stand-in. When a tree cuts the sightline, leave the last sighting marked. | Put the first hiding corner on the hunter’s search path. The player moves deeper behind cover, waits for it to turn home and crosses behind it. |
| **Watermill** · Arrows force one-way travel | A broad current sweeps the idle traveller into a safe pocket. The only path out goes against the arrows. | A second flow bends a slow shot. The player steers across it and waits on dry land. |
| **Battlefield** · Every warning tile hurts | Show a gate closing across an empty passage. Give mud a deep sinking animation in an open stretch before the gate. | Place the next patch just before a gate. The player waits on firm ground or leaves the mud early. The gate blocks entry when closed and holds for an occupant. |
| **Railway** · The opening stays put | Look down from a sheltered platform as a ring expands past the track. | The next opening rotates. Choose a new crossing and let the follower clear it. |
| **City Gates** · A beam’s warning is already lethal | A faint broken line sweeps past a sheltered bay, then becomes a thick continuous bar. Put the first waiting bay outside its reach. | The next path enters the sweep. The player follows behind the bar or waits out of range. Keep the full sweep visible. Ordinary walls do not stop the beam. |
| **Yard** · Every floor object needs a permanent weight | On first contact a pressure plate sinks and one large lift latch slides away. Both stay put when the hero walks off. | The second plate works under a crate or the hero. Either order opens the lift. On approach, show a shot splitting in an empty lane before the player leaves cover. |
| **Tower** · Every redirected shot is dangerous | Send a shot into a fixed mirror while the player stands off its path. On reflection the shot becomes hollow. Show a stand-in crossing it safely. | A second lane remains solid and harmful. The player crosses the hollow path to wait out the other. |
| **Lost Settlement** · The mimic heads directly for the hero | Walk around an intact house while the mimic follows the earlier route. | Turn back and see the paths converge. The player completes the loop to keep a lead. |

Use a short radial burst in a separate bay before the rotating ring at the railway. At the Tower introduce a sniper mark from cover before crossing its lane. Keep these familiar patterns separate from the first mirror demonstration.

## Homecoming

Keep the four neighbours, paths, trees and river in their original positions on all three visits. Enter from the far side on both returns. On the first two visits, entering a neighbour’s one-tile neighbourhood triggers one giggle and a bounce. Give the player time to approach again. Use the same walk and familiar wave on the last visit. Let the villagers’ movement make the difference apparent with the sound off.

| Traveller and warrior | The walk | The closing scene |
| --- | --- | --- |
| Circle and green square | The neighbours approach and giggle as before. A circle who returns to a triangular warrior also gets this welcome. | The boy runs up and greets the hero. He offers a flower. If there is a crack, let the flower cover it briefly before falling away. Rest beneath the tree. |
| Square and green square | After the neighbours hesitate, the warrior hurries over, delighted. | The boy greets the traveller. The warrior reveals his old scars. Share tea by the river. |
| Square and green triangle | The scarred warrior gives the same delighted wave in his new triangular form. | The triangular warrior and the square traveller share tea and watch the sunset. |
| Triangle alone | Neighbours back away. A basket drops and shutters close. Suppress the ordinary proximity giggle throughout this walk. | The boy recognises the scarf and starts to greet the hero. The parent draws him inside. Leave the traveller alone beside the flowing river. |
| Triangle and green triangle | Neighbours back away. The parent draws the boy inside. | The old warrior joins the traveller by the river. They leave the village together and settle beside a fire in the ruins of the city. |

## Presentation

**First impression.** Open on the village palette, a quiet meadow and swaying flowers. Save the traveller’s entrance for the title screen, where a tap makes the circle giggle. Show the local-server link only if loading fails. The traveller favicon and the line “Home is waiting” introduce the character and the emotional invitation.

**Silhouettes and scenery.** Draw the world and cast in CSS. Frame simple shapes with layered, painterly cartoon scenery. Give each warm-coloured villager a recognisable detail or rhythm, from the child’s sprig to the elder’s sleepy pose. The scarred warrior is a moss-green square. Cold triangles move with precision. Distinguish the old warrior by his moss green and scars in either form. Use small creatures for early patrols. Carry the traveller’s eyes, scarf and wave through every form.

**Motion and clarity.** Let grass, water, smoke and machinery establish place without competing with warnings. Use anticipation, squash, follow-through and landing compression to distinguish a dash from a walk. Give growing corners and shattering different silhouettes. Cracks carry the health information. Use aiming lines, marked tiles, fading demonstrations and changes of pose so players can read danger without relying on colour or sound alone.


**Comics.** Use short animated panels off the playfield, usually one to four per scene. Give the player control of the pace. One large action per panel. Frame the cause and consequence together or cut between matching compositions. Prefer a picture bubble over dialogue. Reserve visible words for the title and essential controls. Only reconsider dialogue if a critical beat still fails after visual revisions.

**Small screens.** Keep the whole board visible. Start with a short corridor, then expand only when another lane earns its space. Check the densest room on a phone before adding rows. Keep both thumbs outside the field and touch targets at least 40 CSS pixels across. Hide the ability button until the Garden and during the final walk. Use the corresponding touch icons in demonstrations. Support portrait, landscape and reduced motion. A static outline can replace the contracting ring. Never make a rule depend on a hairline crack, colour or sound alone.

**Sound.** Let the first two village walks share a melody. Take it away when the river drains. Birdsong, water and wind give way to mechanical pulses and lower registers. Slow the melody on the final walk. Add a harmony for the square. For the triangle, leave only the water at the end. Separate the cues for a latch, a completed route, charging, a wound and a change of shape. Music mute preserves ambience and effects. Master mute silences everything.

## Retries, saves and replay

| Event | Intended result |
| --- | --- |
| Early patrol catch | Close around the point of contact. Rebuild the stage, its initial party and objectives. Reopen paused and unharmed. |
| Warrior departs | Remember his form and absence. Never replay a spent interception. Preserve an accessible solo starting route. |
| Triangle death | Show the pieces falling apart, close around the impact and reopen upright at the stage start. Reset hazards, pickups, switches and plates. Keep cumulative damage, colour and warrior outcome. Clear triangle wounds. |
| Clear a stage | Keep the current condition through any closing panels. Save the next stage entrance. Clear triangle wounds on entry. |
| Reload or continue | Rebuild the saved stage at its entrance. Keep the saved party state and skip any introduction already seen. Normal movement and switches during an unfinished attempt are unsaved. |
| Start a new journey | Confirm replacement of an existing journey. Start in Sleeping Quarters as an intact circle. Keep finish totals and sound preferences. |
| Complete Home | Count one finish for the ending and retire the checkpoint. Play its closing panels and return to the title. Fade a newly earned picture from grey to colour and show the number of finishes for that ending. |

The title starts with four grey tiles in two rows. The circle gains a crowd of villagers when earned. The two versions of the tea scene have separate counts. Keep the two triangles by the campfire hidden until their first finish, then add a wide tile beneath the other four. Earlier saves recorded only the traveller’s shape, so carry those totals over to the circle, two squares and lone triangle.

**Save boundary.** The game records a spent interception as the departure sequence opens. The protected farewell records a square when City Gates clears. Reloading during the panels keeps that outcome. Each stage clear saves the next entrance before its closing panels. Reloading skips those panels. Within an attempt, damage and pending or completed lessons persist. The route, plate state, projectiles and triangle cracks reset on reload. Restarting a lesson keeps the suspended crossing in memory.

**Older saves.** Named stage identifiers take precedence over their position in the sequence. Numeric saves from the 20-stage build resume at the corresponding named stage. A square or triangle saved at or before the old Garden rejoins at the Outpost because the new Garden requires Dash. A changed form receives its current power lesson. For saves mapped to Act III, the warrior is assumed to have returned safely as a square. Earlier saves had no warrior outcome.

**Open story question.** The warrior can save the hero once. What explains a later solo triangle reforming at the entrance? The retry rule is playable without settling the fiction. Keep that event visibly distinct from both a wound and the warrior’s farewell.

## Review and playtests

The [ratings](shape-of-home-ratings.csv) determine the [obstacle decisions](#obstacle-decisions). Use the same scales after playtesting the new lessons. Keep comprehension separate from execution failures.

| Personal rating | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| How much fun did I have? | No fun | A little fun | Fun | A favourite |
| How hard was it to understand? | Clear immediately | Needed a moment | Needed a few tries | Still confusing |

For a first wordless test, invite five newcomers to play without coaching. Ask for predictions before revealing the consequence. Use four correct predictions out of five as a provisional threshold to keep a cue. These are design targets.

| Test | Evidence to collect |
| --- | --- |
| First minute | Can the player resume, find the actual door and point to the next required action before reaching a locked path? Observe both touch and keyboard. Pause during motion. Try a direction and a power while frozen, then resume. Neither should have queued. |
| Rules that look alike | Ask where a portal exits, which hole blocks walking, whether the next pedal needs a weight and what a retry resets. Repeat after changing the layout. |
| Protective play | Ask when the last character is clear and who took a hit. Try a hit on each party member and both at once. Check early separation, a protected farewell and reloading after each. |
| Form changes | Transform during Stepping Stones and the Yard. Include a dropped crate, lost Dash and an interrupted charge. Can the player demonstrate the new power immediately and still reach the destination? |
| Timing and difficulty | Ask where the opening will be before adjusting speed. Wrong predictions suggest a cue problem. Correct predictions followed by misses suggest a timing problem. Record first attempts, hits, retries and total journey time. |
| Whole journey | Check a damage-free circle route with both escorts protected, then replay each reachable square and triangle branch. Verify every ending with both warrior outcomes. A stranded form or a forced injury invalidates the route. |
| Silent story | With sound off, ask how the boy vanished, why the hero left again, what changed the warrior, what the diamond did and who recognised the traveller. If the second departure is unclear, revise the river and socket sequence first. |

## Simulation checks

The [campaign replays](tests/campaign.test.mjs) use the actual stage layouts. Each begins at the entrance. A route fails on any new wound, spent interception, retry or missed goal. The same routes work for solo squares and triangles from the Outpost onwards. Positions count from zero at the top left. One wait tick advances the simulation once. These checks cover known solutions and selected timing boundaries. First-time recognition, comfort and typical completion time remain unmeasured.

| Example | Reproducible crossing | Result and design consequence |
| --- | --- | --- |
| Hilltop | On an 11 × 9 board start (0,3), switch (3,3), guardian post (5,3), exit (10,3). Walk right three, left three, down four, right ten, up four. | The protected circle and both solo forms clear in 4.8 s. The detour leaves the post’s radius. |
| Aqueduct | Start (1,3), exit (7,3), party together. A slow southbound sentinel with zero offset at (2,0) fires into (2,2), paired with (6,1). Walk right six tiles. | The first shot launches at tick 120 and transfers at 184. Starting after 192 ticks catches the follower. Waiting 240 ticks clears. The tested interval from 228 through 300 ticks allows the party to cross. Preserve a safe place to watch the far rim. |
| Quarry | Use the diagram. Start (5,3), aim locked on the start, exit (0,3). Wait 36 ticks, step up, wait three clicks, walk left once, down once and left four times. | All forms clear in 2.6 s. Initial waits of 0–58 ticks succeed for that sequence. Starting after 59 ticks is too late. Moving up immediately but waiting only one click in the recess causes contact on the way back. Widen the recess or lengthen the warning if players understand the lock but cannot act. |

The first patrol has its own check. Starting The Way Back immediately clears the lane with the boy. Waiting 35 ticks catches him. Waiting 52 ticks catches the traveller. Both restart together without a wound.

### Power room checks

The [power replays](tests/campaign.test.mjs) start facing right. Times exclude reading and pauses. The Garden check uses the warrior. Force and Shatter use the matching solo forms.

| Room | Inputs in sequence | Result |
| --- | --- | --- |
| Garden | Right, Dash, right, wait two clicks, Dash, right twice | Crossed in 1.6 s. Walking stops at the near bank. |
| Storehouse | Right, Force, up, Force, down, right five | Crossed in 1.6 s. The box remains in the recess. The recess ends above the starting crate tile so it cannot bypass the box. |
| Missing Span | Right, Force, right five | Crossed in 1.2 s. The pit became a bridge. |
| Breach | Right, Shatter, wait two clicks, right five | Crossed in 1.6 s. The slab disappeared. |

Holding right without using a power failed in each room. The lesson restart button restores that room’s entrance and leaves the suspended encounter intact.

## One crossing, three solutions

In **Stepping Stones** (stage 11), the warrior accompanies an unhurt traveller. Two long gaps open at opposite ends of the field. A sentinel fires up the middle column towards the switch. The circle can gather the warrior by jumping. A solo square can build a path. A triangle without a jump has a way through.

Coordinates count from zero at the upper left. Times assume consecutive inputs except the stated wait and measure simulation time.

| Form | Route from (0, 4) to (10, 4) | Time |
| --- | --- | --- |
| Circle | Walk right twice. Dash right to (5, 4) with the warrior. Step up to the switch at (5, 3), then right. Wait one click for Dash to recover. Dash right to (9, 3), walk right and down. | 1.8 s |
| Square | Walk down and right. Grab the crate to the right and walk right four times, bridging the first gap. Go up twice to the switch, then down once. Face right, grab the second crate and walk right five times. | 2.8 s |
| Triangle | Go down four and right four around the bottom of the first gap. Go up five, then right onto the switch. Go up three and right five around the top of the second gap. Walk down four to the exit. | 5.2 s |

The second Dash fails if pressed immediately after the step right. Waiting one click brings the power back. That distinction matters when diagnosing a missed crossing. The triangle’s longer route also shows why greater power need not make every individual puzzle faster.


## Implementation baseline

- [Layouts](js/levels.js) group named stages by act. A single shared layout keeps the three village walks aligned. The largest board is the 17 × 13 Heart of the City.
- [Scenes](js/scenes.js) select introductions, interruptions, closing panels and endings. The same warrior outcome governs the flashback, farewell, final walk, tea scene and return to the ruins.
- [The game loop](js/app.js) suspends an encounter for the warrior’s departure or a change of shape. [Inspection](js/simulation.js) demonstrates a selected threat on a copy. Movement and powers require explicit resume.

- The game runs from a static server using native Web Components, plain JavaScript modules, CSS and Web Audio. Progress stays in the current browser. Web Crypto seals the profile, with an IndexedDB copy and a local storage record. If encrypted storage is unavailable, the game warns that progress lasts for the tab.

## Reading the field

Moving enemies act continuously. Contact with a moving enemy or an emitter is dangerous even between volleys. Moving enemies can fall into pits. This reference lists only the retained obstacles.

### Moving enemies

| Enemy | Pattern and counterplay |
| --- | --- |
| Patrol | Walks between fixed endpoints at 1.85 tiles per second in Act I and 3.8 in later acts. Cross behind the turn. |
| Hunter | Pursues at 2.4 tiles per second only while it can see the traveller. Behind cover it follows the last sighting for up to 1.6 seconds, searches briefly on arrival and retraces its path. New sight restores pursuit. |
| Sleeper | Wakes within three tiles and keeps following at 1.8 tiles per second. Take a wider route to leave it asleep. |
| Guardian | Defends a radius of 3.5 tiles around its post. Leaves pursuit to return when the traveller exits that area. |
| Charger | Marks a position for 0.6 seconds, rushes towards it for up to 1.2 seconds, then recovers for 0.2 seconds. Step aside after the lock. A charge can break fragile walls. |
| Mimic | Moves towards the oldest of the last six recorded destinations once the history fills. Consider where a loop will bring it. |

### Emitters and patterns

Each projectile source has a **two-second cycle** with a 0.4-second warning. Sources can be staggered by up to 0.4 seconds. Standard shots travel at 1.4 tiles per second at Stepping Stones, Watermill and Aqueduct, and 2.3 elsewhere. The beam has its own cycle.

| Source | What to watch |
| --- | --- |
| Sentinel | One shot down a fixed lane. |
| Spinner | Each volley turns 0.46 radians. Watermill uses a single shot. The Heart adds a second shot in the opposite direction. |
| Sniper | Locks the traveller’s tile at the warning and fires at triple speed. Move after the mark appears. |
| Radial | Ten evenly spaced spokes. The next burst rotates. |
| Waves | Five-shot fans alternate between vertical and horizontal axes. |
| Ring | An expanding ring leaves three adjacent positions empty out of eighteen. The opening rotates. |
| Split | Four shots, each branching into three after 1.2 seconds. |
| Beam | A rotating line reaches 5.3 tiles on either side. Each 2.4-second cycle begins with roughly 0.6 seconds of warning. |

### Terrain and interactions

| Feature | Rule |
| --- | --- |
| Walls, trees, crates, mirrors and fragile walls | Block walking, Dash and hunter sight. A closed gate also blocks them. Crates can move. Fragile walls can break. |
| Mirror | Turns a shot according to the mirror’s angle and makes it safe for the party. Only a shot redirected by the square can damage an enemy or emitter. |
| Hole and bridge | Walk round a pit, dash across or fill it with a crate. Destroying a crate removes that possible bridge. |
| Current and sticky ground | A current moves an idle traveller and bends shots. Directional input takes priority. Walking off sticky ground takes two clicks. |
| Timed gate | A nine-click cycle includes two warning clicks before four closed clicks. A traveller occupying or entering the tile, or a crate on it, holds it open. |
| Portal | Transfers the party or a passing projectile to the paired portal. A carried crate is released. |
| Pressure plate | The traveller or a crate latches it for the rest of the attempt. A follower alone cannot press it. |


## Design record

The three-act revision and current project skill supersede conflicting details in the earlier notes. Earlier sources include the [original design and implementation conversation](codex://threads/01a2763d-7d3e-7931-ae07-5ee1741e78e5) and project chats through 16 December 2026. Historical design discussions cover [mobile controls and presentation](codex://threads/01a2789c-2a64-7780-a30e-77d7d655a41e), [the shared jump](codex://threads/01a27938-a560-7672-bd26-60d639e75b75), [Push](codex://threads/01a27944-4678-7900-ba85-fe68411c0b13), [enemy interactions, healing and village reactions](codex://threads/01a2794b-b34a-7fb2-824e-22125950ba20), [volley timing and hit thresholds](codex://threads/01a2795d-1e7e-7690-93e1-87b2255d1c63) and [warrior lessons](codex://threads/01a2796b-5bed-7360-87b6-4cd945536529).

The earlier 20-stage reference is revision `b0fdc09`. Check [forms](js/forms.js), [simulation](js/simulation.js), [layouts](js/levels.js), [panel order](js/scenes.js), [story art](js/story.js), [field feedback](js/stage.js), [input and transitions](js/app.js), [audio](js/platform.js) and [saves](js/save.js) when revising the corresponding rules. See the [README](README.md) to run the game and [tests](tests/) for automated checks. The ratings file includes the reviewer’s follow-up score for pressure plates.
