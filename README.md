[![Turkey Run on make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/Xutep/makefun-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/Xutep/makefun-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Turkey Run — The Great Thanksgiving Escape

A complete, original turkey escape game for [make.fun's turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01). The farmer wants the turkey for Thanksgiving dinner. Run 1500 metres through the farmyard, the barn and the kitchen to reach the forest — and freedom.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and open http://localhost:8080). No network, no build step, no libraries: plain HTML, CSS and JavaScript with canvas art and synthesised WebAudio sound.

- **SPACE / ↑ / W** — jump (over fences, hay bales, crates and ovens)
- **↓ / S** — slide (duck under the swinging carving knife)
- **← / → / A / D** — nudge left and right to line up a jump
- **E** — hide in a haystack when the farmer gets close
- **P** — pause, **M** — mute

Grab corn 🌽 (+10), pumpkin pie 🥧 (+25 and a life back) and golden feathers 🪶 (+50). Every stumble lets the farmer gain ground — if he catches you, it's dinner time. Three lives, one long run, and a best score saved in your browser.

## The escape

| Stage | Distance | Dangers |
| --- | --- | --- |
| The Farmyard | 0–500 m | Fences, hay bales |
| The Barn | 500–1000 m | Crates, swinging carving knives |
| The Kitchen | 1000–1500 m | Hot ovens, knives, rolling pins |

Hide in a haystack and the farmer stops to search, giving you room to breathe again.

## Layout

- `game/` — the playable game as static files (`index.html` + `src/*.js`)
- `screenshots/` — real renders of the game (title, mid-run, end)
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `serve.ts` — a tiny static server for local playtesting

## License

MIT — see [LICENSE](LICENSE).
