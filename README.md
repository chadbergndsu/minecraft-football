# Minecraft Football

**Sheep ball · Villager squad · Creeper bombs**

A browser football mini-game: kick a **sheep** into the goal with **villagers**. You command the whole blue squad; red is role-based AI. Charge kicks, sprint, pass, and lob a **creeper bomb** to clear the lane.

## Play live

**https://chadbergndsu.github.io/minecraft-football/**

## What's new (v2)

- Charged kicks (hold Space) with aim line
- Sprint + stamina
- Pass to nearest teammate (`Q`)
- Blue teammates auto-support (they don't stand frozen)
- Smarter red AI with striker / mid / keeper roles
- Easy / Normal / Hard difficulty
- Sudden-death overtime on draws
- Pause (`P`)
- Web Audio sound effects (no asset pack)
- Touch controls on phones
- Daytime blocky pitch + Silkscreen UI
- Unit-tested core logic (`lib/core.mjs`)

## Controls

| Action | Keys |
|--------|------|
| Move | `WASD` or arrows |
| Sprint | `Shift` |
| Charge kick | Hold `Space`, release to strike |
| Pass | `Q` |
| Creeper bomb | `E` or click (meter full) |
| Switch villager | `1` / `2` / `3`, `Tab`, or click teammate |
| Pause | `P` |
| Restart | `R` |

On touch devices: virtual stick + Kick / Pass / Bomb / Swap.

## How to play

- Control **all blue villagers** (switch who is active; others support).
- **Red** is AI-only with positions.
- Score by putting the sheep in the **red goal** (right).
- Creeper bombs charge over a few seconds — stun reds and launch the sheep.
- Tied at full time → **60s sudden death**.

## Run locally

ES modules need a local server (opening the file directly may fail):

```bash
npm run serve
# or: npx serve .
```

Then open the URL it prints (usually `http://localhost:3000`).

## Tests

```bash
npm test
```

CI runs smoke checks + unit tests on every PR.

## Architecture

- `index.html` — UI, canvas render, input, audio, game loop
- `lib/core.mjs` — pure helpers (goals, kick math, AI targets, stamina)
- `test/core.test.mjs` — Node test runner coverage for core rules
- `health.json` — static health payload for uptime checks

## License

MIT — free to play and remix.
