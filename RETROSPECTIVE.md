# The Shape of Home · Project retrospective

13–19 December 2026 · Through `1bbc59f` · Includes story and ending spoilers

**Keep the fast route tests. Move the first silent playtest much earlier.** The first 20-stage build passed 60 automated stage and shape combinations. The next request was about being unable to see the playing field. Two days later, the designer reported that people struggled to understand what to do and questioned why the adventure continued. Those observations changed the game more than another successful crossing could.

The strongest division of work was the designer deciding what players should understand, the agent building and comparing alternatives, and the simulation checking their consequences. The weakest handoff was from “the game shows this” to “a new player understood this.”

[Design decisions](#what-changed-the-design) · [Test evidence](#what-the-tests-actually-bought) · [Time and tokens](#where-the-time-and-tokens-went) · [Skills and prompts](#skills-agents-and-prompts) · [Playtesting](#the-playtest-i-would-schedule-first-next-time)

## What changed the design

| Decision | What happened | Lesson for the next game |
| --- | --- | --- |
| Make coming home playable | The rescue originally left little reason to go out again. Bringing the child back through familiar neighbours gave Act I a finish. The dry river then gave the player a fresh reason to leave. The same village later shows what has changed in the welcome. | Prototype the first return and one changed return together. They test the emotional premise with the same scenery and controls. |
| Give each shape a distinct way through | The early idea was that every transformation would make play easier. In [Stepping Stones](GAME_DESIGN.md#one-crossing-three-solutions) the demonstrated solutions take 1.8 s with Dash, 3.4 s with crate bridges and 5.2 s walking the triangle around the gaps. | The stronger design is a tradeoff. Losing a familiar power can make the transformation meaningful. Test whether a struggling player can discover the replacement route. |
| Separate enjoyment from confusion | The [scorecard](OBSTACLE_SCORECARD.html) and [37 personal ratings](shape-of-home-ratings.csv) gave a clear decision rule. Eight confusing, low-fun ideas were cut. Eight confusing, high-fun ideas earned teaching time. Explosive plants scored 1 for fun and 4 for confusion. Crate bridges scored 4 on both and got a playable lesson. | Let the designer rank the ideas before generating more rooms. Treat the scores as editorial judgment. Collect player observations separately. |
| Make the hero form the plan | The agent initially suggested adding emotional material about the triangles. The designer pointed out that becoming one already does that work. Act III needed a problem the hero could recognize and solve. Floodgates shows the loss, Quarry connects the diamond to the drill, and the repeated panorama shows the result. | Ask for the missing cause, decision and payoff before commissioning stages. The interim build reached 31 boards. The final 27 kept the opening images and folded the Overlook introduction into Floodgates. |

The most useful question about a tutorial was **“Where will the player use this again?”** The single-use lever became the bell and drawbridge used in Orchard, the Garden and Shrine. The [second obstacle audit](OBSTACLE_AUDIT2.md) went further. A player can learn crate bridging after the last campaign opportunity to use it. Count the opportunities *after the lesson on that player's route*. The final inventory has 22 returning obstacle types out of 23, yet placement alone cannot answer that question.

## What the tests actually bought

### Expensive mistakes they prevented

| Evidence from development | Decision or correction |
| --- | --- |
| A temporary Web Worker experiment measured one busy preview at 0.62 ms locally and 0.79 ms through the worker. The worker also lost on the two lighter samples. | Dropped a proposed architecture change. A short benchmark saved an ongoing synchronization problem. |
| The first collision optimization helped light boards while slowing projectile-heavy boards. The revised comparison checked 53,911 simulation ticks for equivalence. Median JavaScript time for 2,160 simulated steps with DOM updates fell from 51.9 to 40.2 ms in the recorded Chrome run. | Kept the revision that helped busy scenes. The measured improvement is about 23% for that workload. A player's frame rate was outside the measurement. |
| Browser checks caught a collapsed mobile board, a Skip button covering the hero, and reduced-motion scenes stuck before the river returned. | These changed the layout and the still poses used to convey story information. Node route tests could all pass with those defects present. |
| The designer reported that shots warped before hitting someone on a portal. A second Watermill shot later broke an existing route. | The portal needed a collision fix. Watermill needed a 0.2 s wait in the recorded solution. The different remedies are the point of replaying the failure. |
| A Firefox report traced lost persistence to an older save. Five [save regressions](tests/save.test.mjs) and a Firefox reload check followed. | Keep one previous-version profile in the test set. Even an unpublished game has returning testers. Separate unreadable data from unavailable storage. |

## Where the time and tokens went

The Codex history covers **201 turns in 45 threads**, including the original implementation thread in the earlier workspace. Recorded turn durations sum to **7 h 45 min**. This measures agent turns, including tool work and some waiting. It excludes time between turns, can include overlapping work and cannot measure the designer's hours.

| Work grouped by milestone | Turns | Minutes | Uncached input | Output |
| --- | ---: | ---: | ---: | ---: |
| Original brief, 20-stage build and early changes | 20 | 50 | 323k | 108k |
| Performance, mobile, powers and initial tests | 29 | 48 | 444k | 82k |
| Design document, ratings, three acts and ending rewards | 11 | 69 | 566k | 143k |
| Shared browser setup and stage-by-stage direction | 63 | 111 | 1,151k | 182k |
| Endings, controls, movement, survey and saves | 50 | 98 | 1,025k | 179k |
| Act III redesign, stage picker and obstacle audits | 21 | 62 | 682k | 127k |
| Optimization, route repairs and documentation | 7 | 27 | 340k | 59k |

Across 2,696 unique Codex responses, **251.55 million tokens** comprised 246.14M cached input, 4.53M uncached input and 0.88M output. About 98.2% of input came from cache. These counts describe repeated processing of context. They are unsuitable for estimating a bill without the applicable pricing and accounting rules.

- **Review large decisions first.** The 27 turns lasting at least five minutes consumed 230 minutes. The 95 under a minute consumed 49 minutes combined. Four design turns about the rescue, motivation and final act took under nine minutes altogether. They set the direction for much larger implementation passes.
- **Keep a thread while the visual reference is useful.** Two small removals in a long shared-browser conversation processed 1.13M tokens, but only 2,945 input tokens were uncached. Resuming that thread after an overnight break for a pause icon adjustment took roughly 200k input tokens with only 9.5k cached on the first response. When changing tasks, carry forward a short decision record and a reproducible stage location. Avoid restarting after every small edit.
- **Distinguish exploration from authorization.** In the earlier Copilot concept session, a discussion of the grid led to a 13-stage prototype before the designer wanted implementation. That turn took almost nine minutes elapsed and processed 2.15M input plus output tokens. Some of it became useful reference material. A one-room sketch could have answered the immediate question.

## Skills, agents and prompts

The record shows a Copilot concept and prototype session, then Codex implementation and iteration. I found no delegated gameplay, design or QA subagents in those Codex sessions. The 43 additional workspace threads were automated approval reviews. Calling several skills in one implementation turn still gave one agent responsibility for the result.

| What the skill contributed | What to carry forward |
| --- | --- |
| **Game design and bullet hell design** helped organize the acts, obstacle inventory and teaching sequence. The designer's ratings gave the agent a way to resolve competing ideas. | Ask for the player's next prediction and where the rule returns. A longer list of hazards was useful for brainstorming and expensive to maintain. |
| **CSS illustration and game animation** supported reusable art and visual experiments. The Battlefield mirror passed screen-size checks with an altered scarf. The designer wanted the original scarf clipped by the glass. | State what must stay identical. Check the impact, recovery and loop restart as well as the final frame. The project skill now records the mirror rule. |
| **Playwright Interactive and Web Component Design** supported live direction, browser comparisons and profiling. “Where the hero stands” became ambiguous when the agent could no longer see the same tab. A ground arrow was initially treated as a UI marker. | Build the local stage picker early. Give feedback using a stage ID, tile, game state and object type. Keep a disposable profile for automated runs. |
| **The Shape of Home** preserved narrative decisions across threads. Stage counts, route order and endings changed repeatedly. Across all skills I counted 31 replies asking about updates, including repeated questions about the same changing facts. | Keep settled intent in the skill. Derive counts and route order from the game. Review volatile details together at milestones. |
| **Game Playtester** supplied short simulation replays, but its external helper still caps stages at 20, calls a removed tactical preview and fails its own opening example. Six right moves finish the current first room. | Should the project own the replay helper and test its examples alongside the campaign, leaving the global skill to explain the method? |

**When to generalize a fix.** The Garden, Outpost and Shrine each received a separate request to draw lower trees in front of buildings. The fourth request made depth depend on the base of each object everywhere. The agent then checked 1,920 tree and building comparisons at four screen sizes. On the second occurrence, ask whether the same rule should govern every scene and check for deliberate exceptions.

**Where a second agent might help.** Give an independent reviewer only the playable build and ask what the next action appears to be and what the last scene implied. Compare that account with the intended beat before revealing the design document. Keep one editor responsible for the map and its route tests. The history offers no measured speedup from parallel agents, and a model review still leaves human comprehension open.

## The playtest I would schedule first next time

The designer's hands-on feedback found real problems, including confusing pause movement, weak direction cues and a missing story motivation. The [questionnaire](PlaytestForm.gs) exists, but I found no completed responses, timed newcomer sessions or final comprehension results in the reviewed materials. The planned [four correct predictions out of five](GAME_DESIGN.md#review-and-playtests) is a proposed decision rule.

1. **Before building the campaign**, give five newcomers the opening, one rescue and the return. Use sound off, include phone and keyboard, and avoid coaching. Observe the first input, ask where the child went and record why they think the hero leaves again.
2. **Before balancing**, show an escort crossing and a transformation. Ask the player to predict who gets hit and where they can wait. A wrong prediction points to the cue. A correct prediction followed by repeated misses points to timing. Start with Whispering Forest and Aqueduct.
3. **Before polishing the ending**, ask what the traveller intends to do after Quarry, then why the traveller waits at the final panorama. Record the answer before offering choices. Time a complete first run separately, including pauses and retries.

The form thoughtfully shields early quitters from ending spoilers, but it also routes them past the detailed difficulty and improvement questions. Ask everyone **“Where did you stop, what did you expect to happen, and what happened instead?”** before branching. The three affectionate art choices are a playful sign-off. Use a neutral question if the art feedback will guide a decision.

**For the next project, keep the order simple.** Agree on the player prediction, build the smallest playable sequence, watch someone try it, then automate the behaviour worth keeping. Commit the rule, map and replay together. Add the next room once it has a reason to exist.