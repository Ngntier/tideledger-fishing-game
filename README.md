# tideledger-fishing-game

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Ngntier/tideledger-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Ngntier/tideledger-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Tideledger — One Tide, Twelve Bells: a dawn-to-dusk fishing game on the Brinemere estuary. Aim and charge a cast into four distinct spots, strike on the bite, then hold line tension in the green while countering each fish's runs with the arrow keys. Ten original species keep different hours in different water — Lantern Koi at dawn in the lily cove, Moon Eels and the Pearl Sturgeon toward dusk at the wreck. Every catch is weighed, priced and written into the ledger panel that never leaves the screen: coins, catch count, streak, the catch log, the tackle shop (rod, lure and line upgrades that change the next cast) and the day's quest. Weather turns, bells ring, and at the twelfth bell the harbourmaster grades what the day was worth. All art is canvas-drawn and all sound is synthesised WebAudio; no assets, no network.

Controls: mouse aims, hold/release click or Space casts, click on the "!" to hook, hold to reel, ← → counter the fish, 1–4 choose spot, click shop rows to buy, H help, P pause, M sound, R new day.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in desktop Chrome
```

Hand in / verify the entry bundle with Node 22:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---
<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
