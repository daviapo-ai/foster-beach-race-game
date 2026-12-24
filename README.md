# foster-beach-race-game

**Hurdle Hare**: a cartoon bunny races a tricky turtle along Chicago's lakefront, from Foster Beach to Lincoln Park Zoo. Can you beat him to the gate?

**[Play now](https://daviapo-ai.github.io/foster-beach-race-game/)**

## Play

Open `index.html` in a browser. It needs an internet connection, because it loads the three.js library and a font from the web.

| | Keyboard | Touch |
|---|---|---|
| Steer | Hold left or right (or A, D) | Drag |
| Jump red hurdles | Up, W or Space | Tap or swipe up |
| Roll under blue banners | Down or S | Swipe down |
| Pause, mute | P, M | Buttons |

Game controller support is included but untested.

Your five fastest times are saved in your browser, on your device only. Use the Share button after a race to challenge a friend.

## Change it

The whole game is in `index.html`. Speeds and other settings are in `TUNE` near the top of the script.

## Test

Run `npm install` and `npx playwright install chromium`, then:

- `npm run test:balance` simulates 100 races at five skill levels and prints the results
- `npm run test:controls` checks steering, jumping, rolling and pausing
- `npm run test:leaderboard` checks saved times, names and sharing
- `npm run screenshots` saves pictures to `tests/screenshots/`

## Map data

The route's bends and the mini-map come from Overture Maps data. © OpenStreetMap contributors, Overture Maps Foundation. The scripts in `tools/map/` made them: run `get.py` for each data type, then `route.py`, then `bake.py`. They need `pyarrow`, `shapely` and `matplotlib`. Paste the resulting `baked.js` into `index.html`.

## Contribute

Want to make the game better? Please do. Fork the repository, make your change, run the tests above, and open a pull request that says what you changed. New obstacles, new turtle tricks, better scenery and bug fixes are all welcome. If you have an idea but don't want to code it, open an issue.

## License

The code is under the [MIT License](LICENSE). The map data in `tools/map/route.json` and the route data inside `index.html` come from OpenStreetMap, by way of Overture Maps, and stay under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/).
