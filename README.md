# Tallgrass fan-made wiki

Published at https://dr4lera.github.io/tallgrass-wiki/ . Static HTML, CSS and JavaScript; no account connection or game writes.

## Refresh through 0.80.18

Packaged 0.80.18 assets supply Pokémon/form and costume data, moves with stable wiki IDs, abilities, learnsets, held items, Style metadata, achievements, line titles and bounty templates. Official releases from 0.80.7–0.80.18 support the guide refresh. See evidence/catalog-0.80.18.json for counts and coverage.

Breeding, odds, Safari and the team builder include Mirage and Glitched. The breeding tool handles natural/forged parent bonuses, different origins, a single seasonal slot, eligible family unlocks, 50%/100% event costume inheritance and 96 layered cosmetic previews per outcome. Different baby families can have different Glitched eligibility.

The team builder supports level, effective IVs, Power, battle nature, variants and static held-item stat boosts, plus signature and fallback type Leaders. It is a planner, not a calibrated raid damage simulator. Individual stats exclude ability, team, stage and field effects.

## Boundaries

Live event settings, prices, shop stock, unlock eligibility and ownership stay authoritative in-game. Client event dates are defaults and can be overridden by the server. Full Art cards are a separate card property; layered sprite previews are illustrative effects over official artwork, not pixel-exact card renders. Forge only infuses Shiny/Void/Prismatic and its live server settings can differ.

## Checks and preview

Run node tests/variants.cjs, node tests/features.cjs and node tests/forge.cjs from this directory. Run python3 -m http.server 8768 --bind 127.0.0.1, then visit http://127.0.0.1:8768/#/breeding .
