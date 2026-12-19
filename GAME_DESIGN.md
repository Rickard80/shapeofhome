# The Shape of Home

*Game design document · 19 December 2026 · Three-act browser build · Includes all five endings*

> Home is waiting. For anyone who’s ever come back a little different and wondered if they still belong.

A little yellow circle ties on a red scarf to find a boy who disappeared through a teleportation hole. **The player brings him home in the first act.** The neighbours giggle, the family is reunited and the river suddenly runs dry. The traveller sets out again with an old warrior who knows where the water went. By the time the river flows again, the traveller may look like the very strangers the village fears.

A wordless, single-player bullet hell puzzle adventure for the browser. Each handcrafted stage fits on one screen. Aim for a **20–30 minute journey**, with free pauses and no global countdown. Reassess the duration after testing the revised solo act.

**Playable scope.** Each journey visits 26 of the [27 main stages](#the-journey). The warrior’s presence at the end of Aqueduct determines which crossing comes next. Transformations can add three [power lessons](#required-power-stages). The traveller’s and warrior’s final shapes determine [five endings](#homecoming). The [route tests](tests/campaign.test.mjs) exercise every board. The duration target, difficulty curve and wordless comprehension still need newcomer playtests.

[Ratings](#obstacle-decisions) · [Controls](#movement-and-pause) · [Goals](#reading-a-stage) · [Damage](#what-a-hit-changes) · [Stages](#the-journey) · [Teaching puzzles](#teaching-the-hard-parts) · [Endings](#homecoming) · [Playtests](#review-and-playtests) · [Simulation](#simulation-checks) · [Obstacle reference](#reading-the-field)

## What the player does

1. **Look.** A gesture or a short scene establishes a destination. The board opens paused. Locate the destination, the first required action and somewhere safe to wait.
2. **Read the pattern.** Inspect a threat in isolation or resume and watch. Work out where it will be when the party reaches it.
3. **Choose a crossing.** Walk or use the current power. Decide whether to take the opening now or let another cycle pass so a companion can clear it too.
4. **Adapt.** A hit can change the solution immediately. A gap the circle could jump may now need a crate or a detour.
5. **Leave.** Complete the rescue or follow the marked checkpoints in order. Reach a place that advances the journey. Carry the consequences into the next scene.

The pleasure is in seeing a route emerge from apparent chaos. The cost of learning is visible on the traveller. More power can help a struggling player while changing the welcome that awaits them. A player who understands the patterns should be able to keep the warrior safe and stay a circle without taking a hit. Automated replays demonstrate this route. Check whether new players can discover it.

## Movement and pause

Movement is smooth along four directions on an invisible grid. Hold to keep walking. A **click** in this document is the time to walk one normal tile, 12 ticks at 60 ticks per second, or 0.2 seconds. It describes simulation timing.

| Action | Keyboard | Touch or pointer |
| --- | --- | --- |
| Start or continue | Enter or Space | Play on the title screen |
| Resume or pause | Space or Esc | Bottom-left play or pause button |
| Walk | Arrows or WASD | Bottom-right directional pad |
| Use the current power | Shift | Dash, Force or Shatter above pause |
| Inspect while paused | Esc closes the demonstration first | Select an enemy or emitter. Select again or tap the field to close |
| Previous panel | ← or A | — |
| Advance the comic | →, D, Space or Enter | Tap the panel or next arrow |
| Skip the introduction | Esc | Skip button when shown |

**Pause is for looking.** Each stage starts frozen. The first direction or power input resumes play and performs the action. After a manual pause, require an explicit resume and ignore hero inputs without queuing them. Losing focus pauses play automatically and preserves any manual pause. Clear held inputs on pause or loss of focus. Freeze movement, hazards, immunity, charge and cooldown clocks together. Scenery can keep moving. In Sleeping Quarters, pulse the play control first. After resume, animate the direction towards the door on the pad or show the matching key.

**Inspection** isolates an actor’s movement, aim and effects in a separate demonstration. While paused, outline each threat with a dashed circle. Highlight on hover. Selection keeps the highlight and dims different threat types. Hide other shots during the example. A stand-in can trigger a dormant behaviour. Dismissal restores the frozen view exactly. Keep the same controls throughout all three acts.

## Reading a stage

| What the player needs to know | Wordless cue | What happens when they act |
| --- | --- | --- |
| Where am I going? | A large animated ring contracts around the destination on the paused opening. | Use a real door indoors, a path through trees, a bridge, a waiting person, a lift or a machine socket. |
| What comes first? | If locked, the ring starts on the first required person or switch. The ring keeps pulsing and moving between targets during pause. Show the obstruction at the destination. | Finish a move on the marked tile. Flying over it leaves the ring in place. A large checkmark stays where a rescued person stood. |
| What did that change? | Match a switch to a visible latch. | A switch sinks and a latch pulls back. Light the next switch. Only the traveller can activate a checkpoint. |
| Can I leave? | When the last requirement clears, open the way and repeat the large ring at the destination. | The traveller must reach the open exit. A crate can cross it without completing the stage. An early visit to a locked exit repeats the missing objective cue. |
| Where would I restart? | Briefly show the stage entrance as the camera settles after a retry. | Only a stage entrance is a saved checkpoint. Switches and rescue checks belong to this attempt. |

Show the next required action even if the introduction was skipped. The ring marks a goal, never a safe route through danger. Keep it visually distinct from a portal’s paired rims, a circular projectile pattern and the angular mechanical diamond. Reserve the diamond silhouette for the object and its socket.

### Companions

A follower retraces the preceding character’s path one tile behind. Turning a corner can leave the follower exposed. Dash gathers the party at the landing tile. A paired portal gathers them at its destination. Ordinary walking unfolds the line again. Show the whole party leaving in the closing animation.

**Act I.** The boy joins at the Stream. On The Way Back a moving square portal can send both travellers to its stationary partner near the start. At the reunion he runs to his parent and stays in the village.

**Act II.** The old warrior joins with two large cracks. The first damaging contact with either character spends his protection. Freeze just before a hit on the hero and show him intercepting it. On a direct follower hit, keep the impact on him. In both cases the hero takes no wound, the warrior changes into a triangle and a cutscene shows him using a familiar portal to go home. Restart the stage paused at the entrance, alone. Count a simultaneous hit only once.

Show what caused the change. The warrior can catch himself at a pit’s edge, collide with an enemy or emitter, or take a shot. Keep the firing pattern and show a portal transfer only if the shot made it through. Carry his reaction into the close-up as his corners fold together. Remember the hit while paging back and forth. Only his resulting form carries into the next attempt.

**If protected**, he leaves as a square after Mountain Railway. Show the farewell only if he is still present. Keep the diamond with the traveller on both paths. No mandatory switch or cutscene may require his presence after the first possible hit. Act III is solo.

## What a hit changes

Introduce permanent damage at the Outpost, after the player has seen it happen to the warrior as a young circle. Keep the existing thresholds as the starting balance. Count only damage actually taken by the hero.

| Form | Total damage on the journey | Wounds the player can see | Consequence of the next hit at the limit |
| --- | --- | --- | --- |
| Circle | 0–1 | Up to one crack | Hit 2 makes a healed square |
| Square | 2–4 | Up to two cracks | Hit 3 as a square makes a healed triangle |
| Triangle | 5 or more | Up to three cracks this attempt | Hit 4 as a triangle restarts the stage as a healed triangle |

**Shape and colour persist. Wounds depend on the form.** Circle and square wounds carry between stages. Growing corners clears the old cracks and immediately replaces the power. A new triangle is vermilion. Each further hit brings it closer to the cold blue of the guards, reaching blue after six more hits across attempts. On a nonfatal hit, pieces separate and snap back together on the spot. Reserve full collapse for a retry. Triangle cracks remain through the closing comic and clear when the next stage or retry starts.

For example, a square with two cracks takes a hit, becomes a triangle and has zero cracks. Three more hits leave it visibly fractured. If it reaches the exit now, the next stage starts with the same colour and no wounds. One more hit before escaping would reset this stage. The earliest fatal hit is the ninth unprotected hit of the journey, including four hits in a single attempt after becoming a triangle.

A hit briefly stops the action, scatters fragments, drops a held crate, cancels charging and clears the power cooldown. The group gets nine clicks of immunity (1.8 seconds). Simultaneous contacts therefore produce a single wound. If a fatal collision coincides with reaching the exit, the retry takes priority.

### One power per shape

**Circle · Dash.** In one click, travel to the farthest valid landing up to three tiles ahead. Fly over holes, moving enemies and shots. Solid obstacles cut the jump short. With no valid landing, the dash cannot start. Protection ends on landing, so check the destination as well as the gap. The next dash is available four clicks after launch.

**Square · Force.** Face the problem before acting. One press opens a one-click parry in front of the square and can also grab a crate or shove a nearby moving enemy one tile. The cooldown is four clicks.

- Shots up to 1.5 tiles ahead in a narrow strip turn red, grow a broad tail and fly in the facing direction at their original speed. Side and rear shots remain dangerous. A redirected shot can take out a guard or its own emitter. Split descendants inherit the redirection.
- Grab an adjacent crate and walk to push, pull or sidestep. The square faces the crate while holding it. Press again to drop it, including during cooldown. On release the square turns in the direction of its current or last step. A blocked crate releases on its last clear tile. A sideways step may still succeed, but the traveller cannot walk through the crate.
- A crate provides cover. A companion blocks its path. Check the destination when a step starts and again as the crate crosses the tile boundary. A gate can close or an enemy can move into the way during that step.

The [Force tests](tests/push.test.mjs) check what can occupy each tile. The same objective state controls the exit artwork and whether the crate can enter.

| Destination | Held crate | Enemy shoved with Force |
| --- | --- | --- |
| Checkpoint or completed checkmark | Crosses without changing the objective or breaking the grip. | Stays in place. |
| Locked exit | Stops on the last clear tile. The grip releases. | Stays in place. |
| Open exit | Can move onto it, across it or back off it. The grip holds. Only the traveller can finish. | Stays in place. |
| Pit | Fills the pit and becomes a bridge. The grip releases. | Falls in. The pit stays open. |

**Triangle · Shatter.** Charge for two clicks. A dashed bar shows the path as the triangle moves and turns. On release, rush up to two tiles along the ground in one click. Break the first fragile wall, crate, enemy or emitter on contact and continue if the second tile is clear. A second target, permanent obstacle, closed gate, pit, shallows or opposing current stops the rush. Floor switches and portals work along the way. Shots remain dangerous. A hit before release interrupts the charge. Recovery lasts three clicks after release.

### Teaching a transformation

Freeze the campaign board at the change. Animate the transformation and a short isolated example. Immediately open the corresponding [required power stage](#required-power-stages). The warrior may already be gone. A new crack, a colour shift or the warrior’s own transformation never triggers a hero lesson.

- **Circle to square.** The circle squashes and springs back with one corner sticking out. The eyes follow it. A faster and faster tremble pops out the other three. Land heavily. Show a square grabbing a crate, backing up, sliding it sideways and letting go. In a separate beat it faces a shot and sends it back. Use a single ability icon for both actions.
- **Square to triangle.** The upper corners pull together. The square strains to hold them apart, then snaps into a triangle. Let the scarf settle in silence. In the example, the triangle looks at a solid wall, turns towards a cracked one and charges into it. The cracked wall breaks on contact. The solid wall remains.
- **Back in the puzzle.** Once the player completes the lesson, restart the stage with the new silhouette and power icon. Let the first hero input resume play. A reduced-motion version uses held silhouettes, a clear impact and the same result.

## Obstacle decisions

Apply both conditions to each row of the [reviewer’s ratings](shape-of-home-ratings.csv). Scores below read **fun / difficulty understanding**. Higher difficulty means more confusing. All 37 original items are rated.

**Remove eight** with fun 1–2 and difficulty 3–4. Retire these from the stage pool, demonstrations, required solutions and finale.

| Removed | Score | Replacement in the journey |
| --- | --- | --- |
| Pulse tiles | 2/4 | Outpost uses a single sentinel lane. |
| Explosive plants | 1/4 | Quarry uses the charger to break the slab. |
| Crumbling ground | 2/3 | The escape uses cracked walls on permanent ground. |
| Shepherd | 2/3 | Construction Yard combines cover and splitting shots. |
| Curtain | 2/3 | The railway introduces the ring’s moving opening. |
| Bomb | 1/3 | The Yard and escape use visible firing lanes. |
| Bouncing shots | 2/3 | The Tower combines aimed shots with splitting volleys. |
| Returning shots | 2/4 | The Aqueduct sends a straight shot through paired portals. |

Teach obstacles that players will use again. When two obstacles call for the same action and produce the same result, reuse the familiar one.

**Build around eight** with fun 3–4 and difficulty 3–4. Each gets a clear first problem before appearing alongside other threats.

| Teaching priority | Score | First problem | Later proof of understanding |
| --- | --- | --- | --- |
| Locked exits | 4/3 | 3 · Orchard. Release the latch on the bridge. | Recognise an outstanding lock at the Yard. |
| Portals | 3/4 | 4 · Rabbit Hole. Predict the destination. | Read a shot emerging at the Aqueduct. |
| Rescues and escorts | 4/3 | 5–6 · Stream and The Way Back. Pick up the boy and cross the orchard together. | Protect the warrior at the Outpost. |
| Ordered switches | 4/3 | 12 · Shrine. Reach the bells in the order they light. | Engage the three controls at the Heart. |
| Guardian | 4/3 | 17 · Hilltop. Draw it out and break pursuit by leaving its territory. | Choose a route past a second post at the city gates. |
| Cracked walls | 4/3 | 16 · Battlefield uses cracked walls as cover. 22 · Quarry teaches both routes to break one with a charge. | Turn the charge downwards at the Yard. A triangle can break the crate and cracked wall in Last Passage. |
| Crates | 3/4 | F1 · Storehouse. Move a box out of the passage and release it. | Reposition cover in a later crossing if still square. |
| Crate bridges | 4/4 | F2 · Missing Span. Push the box into a pit and cross on it. | Recognise the same shortcut at Stepping Stones or in the Yard. |

**Keep 17 of the other 21.** Projectile mirrors and patrols have no current campaign placements. Both Mountain Railway emitters fire rings with a rotating gap. Construction Yard uses ordered checkpoints in place of pressure plates. The original [scorecard](OBSTACLE_SCORECARD.html) records the options considered.

The [obstacle inventory](OBSTACLE_AUDIT2.md) tracks where each rule appears and which panels teach it. Survey Station is the only stage with a mimic. Its opening shows the alarm, leaving the player to discover the delayed pursuit on the board or through inspection. Sticky ground also has no introductory panel. Check whether new players can distinguish a slow departure from a missed input.

## The journey

Each journey crosses seven main stages in Act I, ten in Act II and nine in Act III. The two alternatives in Act II have separate stage numbers. The power lessons interrupt a crossing without changing its number. The same village layout appears in stages 2, 7, 8 and 27.

### Act I · The lost child

Give the player a small world worth saving. The first return is playable, unhurried and happy. The boy’s disappearance teaches the rule that eventually brings the warrior home.

| # | Stage | What the player sees and does |
| --- | --- | --- |
| 1 | Sleeping Quarters | Wake, tie on the red scarf and walk in a straight line to the only door. No turns, hazards, switches or powers. |
| 2 | Village | Turn between familiar neighbours. Each answers the approach with a giggle and a bounce. Find a distressed parent at the orchard path. Establish the river, the parent and the hero’s home in one view. |
| 3 | Orchard | Follow the ring to the bell. Step onto it and watch the connected drawbridge lower. Cross to the orchard path. |
| 4 | Rabbit Hole | The blue diamond drops into one portal and bounces out of the other. The hero watches the boy jump through, pick up the diamond and run off to the right. Follow him across the ravine. |
| 5 | Stream | The boy stops in surprise beside the diamond. When the hero first steps within one tile, including diagonals, he laughs and keeps smiling. Step onto his tile to collect him and reveal the checkmark and new destination. Round a bend together. |
| 6 | The Way Back | Guide the boy carrying the blue diamond past a square portal that sweeps vertically across the orchard path. If it catches either traveller, both reappear unharmed at a matching portal inside a grove near the start. The only exit is a downward arrow. |
| 7 | Home Again | Walk the original village in reverse with the boy still carrying the diamond. Hear the same giggles. Reach the parent and let the boy run the last few steps. Rest before anything goes wrong. |

**The second departure.** The child carries the diamond through the reunion, then offers it to the old warrior. The warrior recognises it and pictures the mechanical city. In a second speech bubble, the drill moves left and snaps back to the right. Let the home melody fall silent as the river drains. The warrior shows how the diamond fits the socket of the left-facing drill. He passes the diamond to the traveller before the two walk right together.

### Act II · The old warrior

The warrior appears to be the stronger companion. Let the player discover why he needs protecting. The city grows from a picture into an impressive working place. Follow the missing water all the way there.

Stage numbers identify layouts in the local picker. After Whispering Forest, both routes go to **15 · Aqueduct**. The warrior’s state when the player clears Aqueduct determines the next crossing.

| Warrior at the Aqueduct exit | Next crossing | Shared route afterwards |
| --- | --- | --- |
| Still following | 16 · Battlefield, with the memorial flashback | 17 · Hilltop → 18 · Mountain Railway |
| Already home as a triangle | 14 · Watermill, alone | 17 · Hilltop → 18 · Mountain Railway |

Both routes reach the same solo act. Keep the clues about the drill and the diamond available even to players who never see the memorial.

| # | Stage | What the player sees and does |
| --- | --- | --- |
| 8 | A New Quest | Walk from home to the orchard path with the old warrior. The hero carries the diamond. The boy and his parent wave from home as the pair pass the familiar villagers. The river along the bottom of the village is now a dry bed of sand and stones. |
| 9 | Warrior’s Garden | Complete the [required Dash crossing](#required-power-stages). The warrior gathers on landing. A raised drawbridge beyond a second narrow gap shows how solid obstacles shorten a jump. |
| 10 | Outpost | The young green warrior waves. A sentinel’s first shot leaves one crack. It stays visible until the second shot turns him into a square. Back in the present, watch the same lane from cover before crossing it with the scarred warrior. |
| 11 | Stepping Stones | Cross two gaps around a sentinel lane. A shot passes through the middle while the party waits safely. Jump together if the warrior is still present. After a transformation use a bridge or the long way around. |
| 12 | Shrine | Two bells release a stone bridge in sequence. The nearer bell is silent until the far one rings. Read the changing marker and return through the open passage. |
| 13 | Whispering Forest | Pass a sleeping creature on a wide path. Beyond the trees a hunter follows by sight. Move away from the last place it saw you. Reach the clearing. |
| 14 | Watermill | Admire the great wheel diverting the river. Ride a current into a sheltered bay. Watch the spinner turn between volleys and see the flow bend a shot before steering across to the millrace. |
| 15 | Aqueduct | A sentinel fires into one of the familiar holes. Read where the shot reappears before crossing the far channel. The portal remains usable by the party. |
| 16 | Battlefield | The memorial frames the warrior’s flashback. Cross a 13 × 9 battlefield between two spinners and two sentinels. Four cracked walls provide cover. Follow a sentinel shot through the portal pair or cross on foot. |
| 17 | Hilltop | Draw a guardian away from its post to reach a switch. Retreat beyond its boundary. Take the ridge to the summit and reveal the city, towers and railway together. |
| 18 | Mountain Railway | Watch an expanding ring from a sheltered platform. Move through the opening, then find it again after it rotates. Leave room for the warrior if present. If he is still with the hero at the exit, show a single panel of them waving as he steps through the portal home. |

**The green circle.** Echo the sleeping quarters, wave and giggling village with a young green circle. Show it leaving for war, the same impact seen at the Outpost, then a green square standing in the smoke. Match the pose to a portrait on the monument. Keep the portrait completely still in both panels. Let the warrior beside the traveller turn away.

### Act III · The shape of home

The traveller enters alone and works out a plan. At the start we see the city divert the last flowing river. At the end we wait with the traveller to see if the gates will close again. This time the water keeps flowing.

**What the traveller sees.** Hold the same view of the power station across two panels. In the first, the left wheel spins, the left gate is closed and the riverbed below is dry. On the right, the wheel is still and water flows through the open gate. In the second, the traveller looks sad as the right wheel starts spinning, the gate drops and the water recedes downstream. With reduced motion, show the final state of each panel.

**What the traveller works out.** The picture bubbles that once belonged to the warrior now belong to the hero. After playing through a breach in solid rock, recall the left-facing drill and the diamond. Recognise the drill beyond the Yard and picture the diamond in its socket at the Heart. Show each discovery even if the warrior left before Battlefield. Let the player experience becoming a triangle through the changes to their own body and powers.

| # | Stage | What the player sees and does |
| --- | --- | --- |
| 19 | Floodgates | Watch the second river run dry. Cross the two gated channels under alternating fans of shots. Nineteen arrows point outwards towards shallows and pits. Slip past the guardian to the switch and steer out of the eastward current before the second gate. |
| 20 | City Gates | Skirt the guardian’s territory. The upper approach delays waking the sleeper until the turn into the gap. Beyond the wall, pass a sweeping beam from one shelter to the next. |
| 21 | Survey Station | A drone with glowing red eyes spots the traveller and sounds the alarm. A mimic waits beside the first switch and follows the traveller’s earlier steps. Use cover to lose the hunter, time the rotating gap and reach the second switch before taking the lift. |
| 22 | Quarry | Step out of the first charge, pass through the breach and turn south. The switch lines up the second charge. After crossing, recall the warrior’s moving drill and imagine the diamond in its socket. |
| 23 | Construction Yard | Dodge splitting shots and reach the west checkpoint before the east one. A crate can bridge the pit. Standing on the eastern checkpoint draws a charger through the cracked wall above it. The outer path stays open. Beyond the yard, reveal the enormous drill and its empty socket. |
| 24 | Cartographer’s Tower | Dodge two snipers. Reach the west switch, cross above the split emitter to the east switch, then take the north lift. The lift leads straight into the opening panels of Heart of the City. |
| 25 | Heart of the City | Lure the hunter into the pit or slip past it. Fit the diamond into the familiar socket near the southwest entrance. Reach the northwest control, the southeast control and finally the launch switch above the spinner. |
| 26 | Last Passage | Escape past a sentinel, a sniper and a sweeping beam. The triangle can shatter a crate and a cracked wall to cross through the middle. Every form can use the timed gates. Follow the restored river back to the opening viewpoint. |
| 27 | Home | Walk the original village in safety. Let the reactions play out as the player approaches. Finish at the place where the journey began. |

**Pacing.** Scatter sticky ground across the eight challenges from Floodgates through Last Passage. Leave firm approaches to the hazards and keep Home clear. Quarry breaks up the firing patterns with two charges. The Yard turns the same puzzle through a right angle.

**The climax.** Keep the diamond visibly seated. The first control spins up the drive and stops the waves. The second feeds the drill left and extinguishes the beam. The last switch clears the hunter and spinner and immediately starts the drill shaking. All controls remain mandatory even if a threat has already been cleared. As the last shots clear, the drill draws back slightly to the right, then shoots off the left edge. In the next panel it enters from the right and bores into the powerhouse at the centre of the screen. Show the powerhouse breaking apart, whole districts losing power, then water rushing back into the dry riverbed. Hold on the dark city before the escape.

**The return to the overlook.** Close Last Passage with one panel, `freerivers`. Repeat the opening panorama with the station in rubble, the city dark and both gates raised. Let the traveller wait through the moment when the second gate closed before. Cut directly to the familiar village greeting that opens Home. The player walks the last stretch.

## Teaching the hard parts

**Spend a stage when the obvious interpretation is wrong.** Stepping into a pit hurts. A similar-looking portal transports both friends and danger. A lit floor may be warning, hurting or about to disappear. A creature that looks like a pursuer can be a tool for opening the route. These distinctions deserve space before the player has to react quickly.

Use **Kishōtenketsu** within a board or across several short ones. **Ki** introduces the rule where the player can watch safely. **Shō** lets them act on a clear example. **Ten** changes one assumption. **Ketsu** belongs to the player. The final column below describes what a designer should observe. Never show that solution as a path or a closing tutorial.

### Lessons taught by placement

| Stage and misunderstanding | Introduction and development | Twist and player’s conclusion |
| --- | --- | --- |
| **Garden** · Dash always lands exactly three tiles away | Give the first jump a clear landing three tiles ahead. Compress the character against the ground, then gather both travellers on landing. | Put a bell across a one-tile pit and a raised drawbridge just beyond the bell. From the brink the bridge limits the jump to two tiles. Leave space to back up and try again. |
| **Stepping Stones** · Losing Dash strands the traveller | Make the long way around visible from the start. In the Force example a crate settles flush with a pit. | The second gap is reversed. The player chooses a takeoff, a crate approach or a walking route. Never put the only return behind a destructible crate. |
| **Forest** · Breaking sight stops pursuit instantly | From safety, show a hunter tracking a stand-in. When a tree cuts the sightline, leave the last sighting marked. | Put the first hiding corner on the hunter’s search path. The player moves deeper behind cover, waits for it to turn home and crosses behind it. |
| **Watermill** · The traveller can walk upstream | A current carries the traveller into a sheltered bay. The way out opens to the right. | A second flow bends a shot. The player waits on dry land before entering the current. |
| **Battlefield** · The portal is safe once the first shot has passed | A southbound sentinel fires through the portal by the memorial. Watch its shot emerge near the upper edge of the battlefield. | Leave time for the warrior to clear the far rim before the next shot arrives. The walking route crosses the other sentinel’s northbound lane. |
| **Railway** · The opening stays put | Look down from a sheltered platform as a ring expands past the track. | The next opening rotates. Choose a new crossing and let the follower clear it. |
| **City Gates** · A beam’s warning is already lethal | A faint broken line sweeps past a sheltered bay, then becomes a thick continuous bar. Put the first waiting bay outside its reach. | The next path enters the sweep. The player follows behind the bar or waits out of range. Keep the full sweep visible. Ordinary walls do not stop the beam. |
| **Yard** · A crate can complete a checkpoint | The ring leads to the western switch. Step onto it to release the first lift latch. | Cross the pit, reach the eastern checkpoint and step aside when the charger locks on. |
| **Tower** · A sniper tracks the traveller until it fires | Show a square stepping off the marked tile. The shot follows the original line. | The two snipers lock at different times after the opening volley. Leave each marked tile and look for a gap in the splitting shots. |

At Mountain Railway, introduce the rotating gap in the first bay at (2, 2). Repeat the pattern at (10, 5) on the far side of the wall.

## Homecoming

Keep the four neighbours, paths, trees and river in their original positions on all four visits. Enter from the far side on both returns. On the first two visits, entering a neighbour’s one-tile neighbourhood triggers one giggle and a bounce. Give the player time to approach again. Use the same walk and familiar wave on the last visit. Let the villagers’ movement make the difference apparent with the sound off.

| Traveller and warrior | The walk | The closing scene |
| --- | --- | --- |
| Circle and either warrior | The neighbours approach and giggle as before. | The boy greets the hero and places a flower on their head. The hero wears it and waves as the whole village celebrates behind them. |
| Square and green square | After the neighbours hesitate, the warrior hurries over, delighted. | The boy greets the traveller. The warrior reveals his old scars. Share tea by the river. |
| Square and green triangle | The scarred warrior gives the same delighted wave in his new triangular form. | After the boy greets them, the two friends wave goodbye. The square traveller stays beside the cottages. The warrior climbs the mountain alone and looks back at the village. |
| Triangle and green square | Neighbours back away. A basket drops and shutters close. Suppress the ordinary proximity giggle throughout this walk. | The boy recognises the scarf and starts to greet the hero. The parent leads him away through the village. Leave the traveller alone beside the flowing river. |
| Triangle and green triangle | Neighbours back away. The parent leads the boy away through the village. | The old warrior joins the traveller by the river. They leave the village together and settle beside a fire in the ruins of the city. |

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
| Pit or stationary enemy | Cancel the stride and return the party to the last safe tile. Resolve a normal hit, including warrior protection and changes of shape. |
| Warrior departs | Remember his form and absence. Never replay a spent interception. Preserve an accessible solo starting route. |
| Triangle death | Show the pieces falling apart, close around the impact and reopen upright at the stage start. Reset hazards, pickups and switches. Keep cumulative damage, colour and warrior outcome. Clear triangle wounds. |
| Clear a stage | Keep the current condition through any closing panels. Save the next stage entrance. Clear triangle wounds on entry. |
| Reload or continue | Rebuild the saved stage at its entrance. Keep the saved party state and skip any introduction already seen. Normal movement and switches during an unfinished attempt are unsaved. |
| Start a new journey | Confirm replacement of an existing journey. Start in Sleeping Quarters as an intact circle. Keep finish totals, sound preferences and the cutscene setting. |
| Complete Home | Count one finish for the ending and retire the checkpoint. Play its closing panels and return to the title. Fade a newly earned picture from grey to colour and show the number of finishes for that ending. |

The title starts with four grey tiles in two rows. The circle gains a crowd of villagers when earned. The riverside tea and the mountain farewell have separate counts. Keep the two triangles by the campfire hidden until their first finish, then add a wide tile beneath the other four. Select an earned tile to replay its panels. Esc returns to the title. Replays preserve the checkpoint and all finish counts. Localhost also exposes all five previews before they are earned.

**Skip cutscenes.** The first circle finish unlocks a clapperboard beneath Fullscreen. Cutscenes stay on until the player selects it. A red X marks the setting that skips automatic panels and stage exit animations, including the ending. Keep playable lessons, checkpoints and finish counts intact. Replays selected from the title always play.

**Older saves.** Restore by stage ID. Resume the Overlook at Floodgates, Terraced Fields at Quarry, Freight Railway at Cartographer’s Tower and Lost Settlement at Heart of the City. Play the new introduction and keep the traveller’s state, warrior outcome and pending lessons. Map a solo Battlefield save to Watermill and an escorted Watermill save to Battlefield. An unrecognised stage ID clears the checkpoint while preserving the rest of a valid profile.

**Save boundary.** The game records a spent interception as the departure sequence opens. The protected farewell records a square when Mountain Railway clears. Reloading during the panels keeps that outcome. Each stage clear saves the next entrance before its closing panels. Reloading skips those panels. Within an attempt, damage and pending or completed lessons persist. The route, projectiles and triangle cracks reset on reload. Restarting a lesson preserves the campaign checkpoint.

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
| Rules that look alike | Ask where a portal exits, which gaps hurt, which checkpoint is active and what a retry resets. Repeat after changing the layout. |
| Protective play | Ask when the last character is clear and who took a hit. Try a hit on each party member and both at once. Check early separation, a protected farewell and reloading after each. |
| Form changes | Transform during Stepping Stones and the Yard. Include a dropped crate, lost Dash and an interrupted charge. Can the player demonstrate the new power immediately and still reach the destination? |
| Timing and difficulty | Ask where the opening will be before adjusting speed. Wrong predictions suggest a cue problem. Correct predictions followed by misses suggest a timing problem. Record first attempts, hits, retries and total journey time. |
| Whole journey | Check a damage-free circle route with both escorts protected. Try each final form with each warrior outcome. The six combinations should produce five endings because both circle routes share one welcome. A stranded form or a forced injury invalidates the route. |
| The traveller’s plan | With sound off, pause after Floodgates, Quarry and the opening panels of Heart of the City. Ask what is holding back the rivers, what the diamond can do and where it fits. At the final panorama, ask what the hero is waiting for. |
| Silent story | With sound off, ask how the boy vanished, why the hero left again, what changed the warrior, what the diamond did and who recognised the traveller. If the second departure is unclear, revise the river and socket sequence first. |

## Simulation checks

The [campaign replays](tests/campaign.test.mjs) start each crossing at its entrance. A route fails on any new wound, spent interception, retry or missed goal. From Outpost onwards the tests also run each layout with a solo square and triangle, even when the story would send that form to the other branch. The [scene tests](tests/scenes.test.mjs) check which stages a journey actually visits. Separate tests put an escort on a timed gate to check party movement. Both campaign stages with timed gates, Floodgates and Last Passage, are solo.

Coordinates count from zero at the top left. In the campaign helper `trace`, each direction is one stride, including both clicks when leaving sticky ground. A dot waits one click and `!` uses the power. The [warrior tests](tests/warrior.test.mjs) use `playClicks`, where each direction lasts one click. At City Gates the same walk therefore needs an extra right input on the sticky tile at (5,2). All times below measure simulation time. First-time recognition, comfort and typical completion time remain unmeasured.

| Example | Reproducible crossing | Result and design consequence |
| --- | --- | --- |
| Hilltop | Start at (0,3). Go right three to the switch, left three, up three, right eight, down three and right twice. | The protected circle and both solo forms clear in 4.6 s. The ridge takes them outside the guardian’s territory. |
| Aqueduct | Start (1,3), exit (7,3), party together. A southbound sentinel at (2,0) fires into (2,2), paired with (6,1). Walk right six tiles. | The first shot launches at tick 1 and transfers at 36. Waiting 12 ticks catches the follower. The party can cross after waiting 35 through 109 ticks. The next shot launches at tick 108 and transfers at 143. Waiting 120 ticks catches the follower again. Waiting 142 through 217 ticks clears. |
| Battlefield | From (1,2) wait ten clicks, go down three and right twice. After the portal, go down twice, right four and down once. | The first shot emerges at (8,1) on tick 109. The party follows on tick 180 and finishes in 4.6 s. Both the portal and walking routes work with additional opening waits of 0, 6 or 12 ticks. |
| Floodgates | From (0,3) go down six and right twice. Dash right, step up, hold right for five clicks, Dash right, then step right and up. | The circle clears both gaps and touches the switch in 3.6 s. All three forms can walk across in 7 s by waiting eight clicks at (2,8), going right six clicks and steering up to (9,7) before the second gate. |
| City Gates | Go up twice, right six, down once and right eight. Wait three clicks before stepping down to the exit. | All forms clear in 4.4 s. Waiting only two clicks leaves the traveller in the beam. |
| Survey Station | Go up eight to the first switch, down twice, right once and down six. Go right eleven through the second switch and up eight to the lift. | All forms clear in 7.4 s. |
| Quarry | Start (12,3). Wait 36 ticks, step up, wait three clicks, go left once, down once and left six. Go down five and right twice to the switch. Wait four clicks, step up, wait three, go left once, down once and left six to (0,8). | All forms clear in 7.6 s. For the first breach alone, starting the sidestep after 58 ticks still works. Waiting 59 ticks is too late. |
| Last Passage | Go right four, down twice and right five through the lower gate. Go up four, down once and right three through the upper gate. Wait one click, go right four and down once. | All forms clear in 5.8 s with the crate and wall intact. An opening delay of up to four ticks works. Five ticks is too late for this route. The triangle can also shatter both obstacles and finish unharmed in 5.8 s. |

On The Way Back, wait four clicks, step left three times, up once, left twice, down once and left twice. Let the current carry the pair down. On this route, waiting five clicks at the start catches the child. Waiting six catches the hero. Both return to the portal at (9,1) without damage or a restart. Step down onto the one-way arrow to reach (9,3). Cross again via the upper gap, follow the current down, walk left and turn up to the exit.

### Power room checks

The [power replays](tests/campaign.test.mjs) start facing right. The Garden check uses the warrior. Force and Shatter use the matching solo forms. The [Storehouse recovery test](tests/push.test.mjs) deliberately pushes the crate to the edge of the room before solving it.

| Room | Inputs in sequence | Result |
| --- | --- | --- |
| Garden | Right, Dash, right, wait two clicks, Dash, right twice | Crossed in 1.6 s. Walking stops at the near bank. |
| Storehouse | Right, Force, up, Force, down, right five | Crossed in 1.6 s. The crate stays in the recess at (3,0). |
| Storehouse recovery | Right, Force, right four, left four, up, Force, down, right five | Crossed in 3.2 s. The crate reaches the open exit at (7,1) and stays in the square’s grip. The player pulls it back and clears the room without a restart. |
| Missing Span | Right, Force, right five | Crossed in 1.2 s. The pit became a bridge. |
| Breach | Right, Shatter, wait three clicks, right three | Crossed in 1.4 s. The triangle stopped on the broken slab’s tile. |

Holding right without using a power failed in each room. The lesson restart button restores that room’s entrance and preserves the campaign checkpoint.

## One crossing, three solutions

In **Stepping Stones** (stage 11), the warrior accompanies an unhurt traveller. Two long gaps open at opposite ends of the field. A sentinel fires up the middle column towards the switch. The circle can gather the warrior by jumping. A solo square can build a path. A triangle without a jump has a way through.

Coordinates count from zero at the upper left. Times assume consecutive inputs except the stated wait and measure simulation time.

| Form | Route from (0, 4) to (10, 4) | Time |
| --- | --- | --- |
| Circle | Walk right twice. Dash right to (5, 4) with the warrior. Step up to the switch at (5, 3), then right. Wait one click for Dash to recover. Dash right to (9, 3), walk right and down. | 1.8 s |
| Square | Wait three clicks, then walk down and right. Grab the crate to the right and walk right four times, bridging the first gap. Go up twice to the switch, then down once. Face right, grab the second crate and walk right five times. | 3.4 s |
| Triangle | Go down four and right four around the bottom of the first gap. Go up five, then right onto the switch. Go up three and right five around the top of the second gap. Walk down four to the exit. | 5.2 s |

The second Dash fails if pressed immediately after the step right. Waiting one click brings the power back. That distinction matters when diagnosing a missed crossing. The triangle’s longer route also shows why greater power need not make every individual puzzle faster.


## Implementation baseline

- [Startup](index.html) shows the meadow while the browser fetches the stylesheets and JavaScript modules in parallel. The stylesheets apply in document order. The game uses native Web Components, CSS and Web Audio on a static server.
- [Layouts](js/levels.js) group stages by act and select the route by stable ID. A single layout keeps the four village walks aligned. The largest board is the 17 × 13 Heart of the City.
- [Scenes](js/scenes.js) select introductions, interruptions and closing panels. [Form rules](js/forms.js) map damage to powers and combine the traveller’s shape with the warrior’s fate to select the ending.
- [The game loop](js/app.js) advances the [simulation](js/simulation.js) in fixed ticks and paints the result once per active frame. Inspection advances a separate copy while the live crossing stays frozen.
- [The playing field](js/stage.js) reuses elements across frames. Unchanged walls and other fixed pieces keep their existing artwork. A change such as a raised drawbridge becoming a bridge updates the affected tile.
- [Saves](js/save.js) keep the encrypted profile in IndexedDB and a copy in local storage. An unreadable profile starts a fresh journey with default settings and empty finish counts. If storage is unavailable, the game warns that progress lasts for the tab.

## Reading the field

Moving enemies act continuously. Contact with a moving enemy or an emitter is dangerous even between volleys. Moving enemies can fall into pits. This reference lists only the retained obstacles.

### Moving enemies

| Enemy | Pattern and counterplay |
| --- | --- |
| Hunter | Pursues at 2.4 tiles per second only while it can see the traveller. Behind cover it follows the last sighting for up to 1.6 seconds, searches briefly on arrival and retraces its path. New sight restores pursuit. |
| Sleeper | Wakes when the traveller or a moving enemy comes within three tiles. Once awake it keeps chasing the traveller at 2.7 tiles per second. Give it room and lead the hunter away from it. |
| Guardian | Defends a radius of 3.5 tiles around its post. Leaves pursuit to return when the traveller exits that area. |
| Mimic | Waits beside the first switch at Survey Station. After six completed moves, it heads for the oldest of the traveller’s last six destinations. Waiting leaves its target unchanged. Watch where your earlier path crosses your next one. |
| Charger | Marks a position for 0.6 seconds, rushes towards it for up to 1.2 seconds, then recovers for 0.2 seconds. Step aside after the lock. A charge can break fragile walls. |

### Emitters and patterns

All projectile sources fire together on the first live tick of each stage or retry. Later volleys follow a **1.8-second cycle** with a 0.4-second warning, staggered by up to 0.4 seconds. Pausing mid-stage preserves the cycle. Standard shots travel at 2.5 tiles per second on every stage. The beam has its own cycle.

| Source | What to watch |
| --- | --- |
| Sentinel | One shot down a fixed lane. |
| Spinner | Fires two shots in opposite directions and rotates 0.46 radians between volleys. |
| Sniper | Aims the opening shot at the traveller’s starting tile. Later shots lock onto the traveller’s tile when the warning appears. Sniper shots travel at 6.9 tiles per second. |
| Waves | Five-shot fans alternate between vertical and horizontal axes. |
| Ring | An expanding ring leaves three adjacent positions empty out of eighteen. The opening rotates. |
| Split | Four shots, each branching into three after one second. |
| Beam | A rotating line reaches 5.3 tiles on either side. Each 2.4-second cycle begins with roughly 0.6 seconds of warning. |

### Terrain and interactions

| Feature | Rule |
| --- | --- |
| Walls, trees, crates and fragile walls | Block walking, Dash and hunter sight. A closed gate also blocks them. When two solid tiles touch diagonally, enemies, shots and hunter sight cannot pass through their shared corner. Crates can move. Fragile walls can break. |
| Water, pits and bridges | Early rivers block walking harmlessly. Dark pits in dangerous stages deal a normal hit and return the hero to safety. Dash across or fill a pit with a crate. |
| Current | With no input, drift one tile per click. Move with the arrow to double that speed. Steer sideways to combine the step with the drift when both paths are clear. Reverse movement is blocked. Currents also bend shots. |
| Sticky ground | Walking off a sticky tile takes two clicks. Entering it from ordinary ground takes one. |
| Timed gate | A nine-click cycle includes two warning clicks before four closed clicks. A crate holds it open. If it closes on the hero or any follower, walking and Dash stop until the gate opens. |
| Moving square portal | Sweeps the orchard lane at 1.8 tiles per second. Touching either traveller sends both to a stationary portal surrounded by trees. Follow the one-way arrow out. |
| Paired portal | Transfers the party or a passing projectile to the paired portal. A hostile shot hits an occupant before transfer. Enemy contact still hurts. A carried crate is released. |