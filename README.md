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

## Raid simulator (combat model 0.81.2)

Open `#/raid-builder` for boss selection, four squad slots, legal moves, six IVs, nature, ability, Power, variants, compatible Mega activation and held items. A dedicated worker runs the extracted native solo raid engine. It reports damage distribution, reward threshold rates, contributions and a sample battle sequence. Drafts remain in browser storage; exported/shared builds contain only planner settings. No game account or player save is read.

The baseline regression fixture matches a live preview exactly at 56,778 average and 49,593–65,015 middle-80% range using its original 60-trial stopping point. The Keldeo example now loads the stronger recommended build: its native 36-trial estimate is 98,427 average, 96,012–99,000 middle-80% range. Standard UI runs use a fixed chosen count; differing counts need not reproduce that rounded preview. A second legal moveset also matches the native engine. See evidence/raid-0.81.2.json. The extracted modules retain native combat declarations and required rarity/form bootstraps, excluding app startup statements. The only adapter hook supplies user-defined genes for hypothetical individuals.

Run `node tests/raid.mjs` and the existing feature/variant/forge tests from this directory. Serve through HTTP(S); module workers do not run from file://. Fusion and multiplayer helpers are explicitly outside this tool. Hypothetical variants, abilities and forms do not establish ownership or obtainability. Other reference catalogs have not been relabeled as 0.81.2.

The recommended Keldeo squad was subsequently equipped through the game UI. All sixteen moves were pinned, the exact held items and Mega Y saved, and the settled in-game preview matched 98,427 (96,012–99,000). The builder includes this setup note; this confirms a preview rather than a completed raid attack.
