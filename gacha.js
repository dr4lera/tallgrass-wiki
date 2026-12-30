'use strict';

function gachaWeekStart(now = Date.now()) {
 const day = new Date(now);
 day.setUTCHours(0, 0, 0, 0);
 day.setUTCDate(day.getUTCDate() - (day.getUTCDay() + 6) % 7);
 return day;
}

function gachaInventory(save) {
 if (!Array.isArray(save?.caught)) throw new Error('Choose a Tallgrass save with a Pokémon collection.');
 const owned = new Map();
 for (const mon of save.caught) {
  if (typeof mon?.id !== 'string' || typeof mon.slug !== 'string') continue;
  if (!/(^|-)z[0-9a-z]+\.[0-9a-z]+\.q$/.test(mon.id)) continue;
  owned.set(mon.id, {
   slug: mon.slug,
   costume: typeof mon.costume === 'string' ? mon.costume : '',
   looks: Object.entries({
    Shiny: mon.shiny === true,
    Void: mon.umbral === true,
    Prismatic: mon.prismana === true,
    Perfect: mon.id.startsWith('p6v-')
   }).filter(([, enabled]) => enabled).map(([name]) => name)
  });
 }
 return [...owned.values()];
}

function gachaPage() {
 const week = gachaWeekStart();
 const next = new Date(week);
 next.setUTCDate(next.getUTCDate() + 7);
 const date = value => value.toISOString().slice(0, 10);
 return intro('Game Corner', 'Gacha Lab', 'Check the weekly rules and review the gacha Pokémon still in your save.')
 + section('Weekly rotation', `<p>Current rotation: <strong>${date(week)}</strong> to <strong>${date(next)}</strong> (Monday at 00:00 UTC).</p>
 <p>Each week has two Featured costumes, two Featured Mythicals, five Epics and nine Commons. The game’s binder shows the current lineup.</p>
 ${table(['Tier', 'Base chance'], [['Common', '75.6%'], ['Epic', '22%'], ['Featured', '2.4%']])}
 <p>A Featured pull is 60% costume and 40% Mythical at base. The Featured chance increases with pity, with a guarantee by pull 120 without a Featured. A ten-pull guarantees at least one Epic. Pulls cost 20 Bounty Tickets each, with a limit of 300 per UTC day.</p>
 ${table(['Look', 'Base chance'], [['Shiny', '1 in 15'], ['Void', '1 in 30'], ['Prismatic', '1 in 100'], ['Perfect', '1 in 75']])}`)
 + section('Review a local save', `<p>Choose a copy of your Tallgrass save. The file is read in this tab. The collection identifies retained gacha Pokémon, but lacks the pull dates needed to filter by week. Use the in-game binder for this week’s results.</p>
 <label class="builder-label">Tallgrass save <input id="gacha-save" type="file" accept=".json,application/json"></label>
 <div id="gacha-save-result" aria-live="polite"></div>`)
 + section('Game changes', '<p>Tallgrass 0.83.4 fixed Void, Prismatic and Perfect symbols on gacha cards. The Featured photos and binder now count gacha pulls only.</p><p><a href="https://github.com/SoulStackStudio/tallgrass/releases/tag/v0.83.2">Gacha launch notes</a> · <a href="https://github.com/SoulStackStudio/tallgrass/releases/tag/v0.83.4">0.83.4 release notes</a></p>');
}

function setupGacha() {
 const input = $('#gacha-save');
 const result = $('#gacha-save-result');
 let generation = 0;
 input.onchange = async () => {
  const request = ++generation;
  const file = input.files[0];
  result.textContent = '';
  if (!file) return;
  result.textContent = 'Reading save…';
  try {
   const entries = gachaInventory(JSON.parse(await file.text()));
   if (request !== generation) return;
   if (!entries.length) {
    result.textContent = 'No retained gacha Pokémon found in this save.';
    return;
   }
   const name = slug => mon(slug)?.name || nice(slug);
   result.innerHTML = `<p><strong>${num(entries.length)}</strong> retained gacha Pokémon across all weeks.</p>`
    + table(['Pokémon', 'Costume', 'Looks'], entries.map(entry => [
     esc(name(entry.slug)), entry.costume ? esc(name(entry.costume)) : '—',
     entry.looks.length ? esc(entry.looks.join(' · ')) : '—'
    ]));
  } catch {
   if (request === generation) result.textContent = 'Could not read that file as a Tallgrass save.';
  }
 };
}
