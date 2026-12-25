# The Last Lighthouse

You're a fox with one lamp and a lot of ships. Hold the light on a ship until its ring fills and it finds its way home. Lose three and the lamp goes out.

Play it at https://afox.im/experiments/the-last-lighthouse/

- Seven nights, each with something new: speedboats, fog, liners, false lights, smugglers and the Crow King. After that it carries on, busier each week.
- Turning the lamp up is faster and gets through fog, but the beam is narrower and it overheats.
- At dawn you pick one of three things for the lighthouse.
- You can practise the night you lost on. Practice runs don't go on the scoreboard.

## Files

No build step: serve the folder and open it.

- `rules.js`: the whole game without pictures. The scoreboard replays it to check scores and holds a copy, so **if it changes, copy it to `scores/src/rules/the-last-lighthouse.js` in [arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting) and republish the scoreboard first**, or new scores will be refused.
- `scene.js`, `models.js`: the sea, sky, lighthouse and ships, drawn with three.js. `people.js`: the fox and the Crow King, from [The Crow's Deck](https://github.com/OMA-AFOX/crows-deck).
- `main.js`: controls, menus and what's said. `sound.js` makes the effects, and `tune.mp3` is a sea shanty made by `design/tune.py`.
- `design/bots.mjs`: simulated players of different skill. Run `node design/bots.mjs` after changing the difficulty.

Run the tests with `node --test`.

## How hard it is

Measured with the simulated players, not people: a beginner gets to about night 3, a casual player to about night 7 (45% beat the Crow King), and a good player nearly always beats him and lasts until about night 19. Aiming at random loses on night 1, and never turning the lamp up costs a good player more than half their score. Nobody has tuned it by hand yet.

Fonts: Lilita One and Nunito, both under the SIL Open Font License.
