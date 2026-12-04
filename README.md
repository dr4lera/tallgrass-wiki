# Tallgrass fan-made wiki

Published at https://dr4lera.github.io/tallgrass-wiki/ . Static HTML, CSS and JavaScript; no account connection or game writes.

## Feature refresh through 0.80.6

`updates.json` supplies 41 reviewed guides, including 12 new feature guides. `app.js` merges those entries into the baseline catalog before building routes and search. New coverage includes Glitched, Mirage, Full Art cards/Card Rush/Card Bloom, Live 3v3, Co-op Tower, PC stacks, Community, weekly events, Winter Wonder, the Golden Leaf archive, Mythic/Supporter shops and Blackjack.

Open `#/looks` for the rare-look combination explorer. It counts cosmetic layers and describes source restrictions; it does not estimate encounter probabilities. Spectral and Mirage share one seasonal slot.

Official releases and focused, inert 0.80.6 client inspection support the new guides. `evidence/features-0.80.6.json` records scope and limits. Online event configuration was not queried, so live recipes, prices, dates and rewards remain in the game's own display.

## Reference and calculator boundaries

The complete species/move/item catalog retains its last 0.69.0 extraction. Forge remains a 0.72.2 default-settings planner; it does not read server configuration. The existing odds, breeding and Safari models retain their original formulas and omit newer Mirage, Glitched and costume rules. Visible coverage notices distinguish these tools from current feature guides.

## Local checks

Run `python3 -m http.server 8766 --bind 127.0.0.1`, then visit `http://127.0.0.1:8766/#/looks`.

Run `node tests/features.cjs` for guide links, metadata and cosmetic stack counts. Run `node tests/forge.cjs` for the preserved Forge formulas, Dust transitions and queue checks. Run `node --check app.js` and `node --check looks.js` for syntax.
