# Tallgrass fan-made wiki

Published at https://dr4lera.github.io/tallgrass-wiki/ . Static HTML, CSS and JavaScript; no account connection or game writes.

## Companion 0.1.4 · bundled engine 0.83.1

The wiki covers Tallgrass 0.83.6. The current desktop release blocks team and raid calculations when the installed game is newer than its bundled engine.

Always use the [latest release](https://github.com/dr4lera/tallgrass-wiki/releases/latest). Direct downloads: [Windows x64](https://github.com/dr4lera/tallgrass-wiki/releases/latest/download/Tallgrass-Companion-Windows-x64.exe) · [Mac Apple silicon](https://github.com/dr4lera/tallgrass-wiki/releases/latest/download/Tallgrass-Companion-macOS-arm64.dmg).

The app header displays Companion and engine versions separately. Version 0.1.4 fixes stale cached-folder detection; it checks the installed game package and completed updates. A real game/engine mismatch remains blocked. Use the in-app official update links, close older copies, launch Tallgrass, then press Recheck versions. No save or game-file changes are required.

## New Year Fireworks

The [0.83.0 release notes](https://github.com/SoulStackStudio/tallgrass/releases/tag/v0.83.0) cover the New Year Fireworks event, raid schedule and breeding changes. The wiki includes nine new costumes, updated raid assets and the corrected White-Striped Basculin family. Run `node tests/fireworks.cjs` to check the event dates, launch and raid costumes, inheritance and art.

[Companion downloads and setup](https://dr4lera.github.io/tallgrass-wiki/#/guide/companion) point to the latest GitHub Release files. The separate desktop app reads a local game save. The public wiki needs no save file.

## Refresh through 0.82.1

Official 0.82.0 release notes were checked on December 23, 2026. The Christmas event now lasts through December 31 (UTC); the update also fixes Glitched Nincada → Shedinja inheritance, Genesect Drive displays, and the cleanup Snowflake tooltip. Combat is freshly extracted from the installed 0.82.0 client. All five creature data files are byte-identical to the 0.81.2 assets, and the extracted gameplay constants and Style catalogs are unchanged except future-dated Midnight metadata. The 0.82.1 tools expose Midnight with explicit live-event eligibility, model its exclusion with Gilded/Glitched, and render Midnight breeding previews. Its fallback event date is not a live release announcement. Achievement, bounty, breeding-formula and other separately dated references retain their original verification labels. See evidence/catalog-0.82.0.json and evidence/raid-0.82.0.json.

Breeding supports up to five independently saved pens and one link for the complete setup. The All pens odds section contains variant percentages only, with per-egg columns and the automatic combined chance of at least one matching hatch from one egg per compatible pen. It evaluates each saved pen independently, including its filters and family eligibility. No egg-count inputs are needed.

The main export is a single PNG with an adaptive grid and wrapped labels, showing only possible outcomes for the selected pen, including its baby families, parents, trait filters and per-egg odds. Personalized social link embeds require a server; GitHub Pages only hosts the editable client, so the PNG can be copied/downloaded and attached separately.

## Earlier 0.80.18 refresh

Packaged 0.80.18 assets supply Pokémon/form and costume data, moves with stable wiki IDs, abilities, learnsets, held items, Style metadata, achievements, line titles and bounty templates. Official releases from 0.80.7–0.80.18 support the guide refresh. See evidence/catalog-0.80.18.json for counts and coverage.

Breeding, odds, Safari and the team builder include Mirage and Glitched. The breeding tool handles natural/forged parent bonuses, different origins, a single seasonal slot, eligible family unlocks, 50%/100% event costume inheritance and up to 192 layered look/Alpha previews per outcome, with zero-chance looks hidden. Different baby families can have different Glitched eligibility.

The team builder supports level, effective IVs, Power, battle nature, variants and static held-item stat boosts, plus signature and fallback type Leaders. It is a planner, not a calibrated raid damage simulator. Individual stats exclude ability, team, stage and field effects.

## Boundaries

Live event settings, prices, shop stock, unlock eligibility and ownership stay authoritative in-game. Client event dates are defaults and can be overridden by the server. Full Art cards are a separate card property; layered sprite previews are illustrative effects over official artwork, not pixel-exact card renders. Forge only infuses Shiny/Void/Prismatic and its live server settings can differ.

## Checks and preview

Run node tests/breeding-pens.cjs, node tests/variants.cjs, node tests/features.cjs and node tests/forge.cjs from this directory. Run python3 -m http.server 8768 --bind 127.0.0.1, then visit http://127.0.0.1:8768/#/breeding .

## Raid simulator (combat model 0.82.1)

Open `#/raid-builder` for boss selection, four squad slots, legal moves, six IVs, nature, ability, Power, variants, compatible Mega activation and held items. A dedicated worker runs the extracted native solo raid engine. It reports damage distribution, reward threshold rates, contributions and a sample battle sequence. Drafts remain in browser storage; exported/shared builds contain only planner settings. No game account or player save is read.

The baseline regression fixture matches a live preview exactly at 56,778 average and 49,593–65,015 middle-80% range using its original 60-trial stopping point. The Keldeo example now loads the stronger recommended build: its native 36-trial estimate is 98,427 average, 96,012–99,000 middle-80% range. Standard UI runs use a fixed chosen count; differing counts need not reproduce that rounded preview. A second legal moveset also matches the native engine. See evidence/raid-0.81.2.json. The extracted modules retain native combat declarations and required rarity/form bootstraps, excluding app startup statements. The only adapter hook supplies user-defined genes for hypothetical individuals.

Run `node tests/raid.mjs` and the existing feature/variant/forge tests from this directory. Serve through HTTP(S); module workers do not run from file://. Fusion and multiplayer helpers are explicitly outside this tool. Hypothetical variants, abilities and forms do not establish ownership or obtainability. Reference catalog coverage is recorded separately in data.json.

The recommended Keldeo squad was subsequently equipped through the game UI. All sixteen moves were pinned, the exact held items and Mega Y saved, and the settled in-game preview matched 98,427 (96,012–99,000). The builder includes this setup note; this confirms a preview rather than a completed raid attack.

Alpha inheritance appears automatically as separate Alpha/non-Alpha offspring outcomes and exact-combination percentages in All pens; no Alpha-required filter is needed to see them. One natural Alpha parent gives 1/64, two give 2/64; the outcome grid partitions this chance instead of counting Alpha inside the plain card.

0.82.1 refresh: all creature assets were checked against the installed client; solo combat re-extracted and calibrated fixtures retained. The seasonal ratio conversion is x/8, correcting Spectral and Safari Mirage default odds alongside Midnight. Existing compact v2 pen links retain their positional field schema; new Midnight fields append to it. Run `node tests/midnight.cjs` for the native-formula fixtures and compatibility regressions.
