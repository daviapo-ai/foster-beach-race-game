# foster-beach-race-game

**Hurdle Hare**: a cartoon bunny races a cheating turtle along Chicago's lakefront, from Foster Beach to Lincoln Park Zoo. The race is rigged, so the turtle always wins.

## Play

Open `index.html` in a browser. It needs an internet connection, because it loads the three.js library and a font from the web.

| | Keyboard | Touch |
|---|---|---|
| Steer | Hold left or right (or A, D) | Drag |
| Jump red hurdles | Up, W or Space | Tap or swipe up |
| Roll under blue banners | Down or S | Swipe down |
| Pause, mute | P, M | Buttons |

Game controller support is included but untested.

## Change it

The whole game is in `index.html`. Speeds and the rigging are in `TUNE` near the top of the script. Set `rigged` to `false` for a fair race.

## Test

Run `npm install` and `npx playwright install chromium`, then:

- `npm run test:balance` simulates 100 races at five skill levels and prints who won
- `npm run test:controls` checks steering, jumping, rolling and pausing
- `npm run screenshots` saves pictures to `tests/screenshots/`

## Map data

The route's bends and the mini-map come from Overture Maps data. © OpenStreetMap contributors, Overture Maps Foundation. The scripts in `tools/map/` made them: run `get.py` for each data type, then `route.py`, then `bake.py`. They need `pyarrow`, `shapely` and `matplotlib`. Paste the resulting `baked.js` into `index.html`.
