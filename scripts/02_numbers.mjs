// The showcase's numbers, worked out by Plotlay's own rank facts (src/core/rankfacts.js) from data/: each capital's
// facts at the September quarter 2026 (yearly, September quarters) and at the latest quarter (quarterly), growth since
// September 2022, and where Perth ranked each quarter. Writes numbers.json.
//   node scripts/02_numbers.mjs <plotlay repo> <build dir>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [PL, B] = process.argv.slice(2);
const RF = await import(pathToFileURL(path.join(PL, 'src/core/rankfacts.js')).href);
const csv = (f) => { const [h, ...rs] = fs.readFileSync(path.join(B, f), 'utf8').trim().split(/\r?\n/).map((l) => l.split(',')); return rs.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
const sep = csv('data/house_ranks_september.csv'), q = csv('data/house_medians.csv');
const cities = [...new Set(sep.map((r) => r.city))];
const years = [...new Set(sep.map((r) => r.year))].sort();
const rowsY = RF.rankRows(cities.map((c) => ({ name: c, values: years.map((y) => +(sep.find((r) => r.city === c && r.year === y)?.median_price) || null) })));
const lab = years.map((y) => `Sep ${y}`);
const quarters = [...new Set(q.map((r) => r.quarter))].sort();
const qlab = quarters.map((s) => { const [y, n] = s.split('-Q'); return `${['Mar', 'Jun', 'Sep', 'Dec'][n - 1]} ${y}`; });
const rowsQ = RF.rankRows(cities.map((c) => ({ name: c, values: quarters.map((s) => +(q.find((r) => r.city === c && r.quarter === s)?.median_price) || null) })));
const med = (c, y) => +sep.find((r) => r.city === c && r.year === y).median_price;
const growth = Object.fromEntries(cities.map((c) => [c, Math.round((med(c, '2026') / med(c, '2022') - 1) * 1000) / 10]));
const N = {
    source: 'ABS, Residential Dwellings: unstratified medians and transfer counts by dwelling type, GCCSA and rest of state (RES_DWELL), CC BY 4.0',
    first_quarter: quarters[0], last_quarter: quarters[quarters.length - 1], last_quarter_status: q.find((r) => r.quarter === quarters[quarters.length - 1]).status,
    september: Object.fromEntries(RF.allRankFacts(rowsY, lab).map((f) => [f.name, { rank: f.rank, value: f.value, sentences: f.sentences, callout: f.callout, record: f.record, highestSince: f.highestSince, wasLower: f.wasLower, wasHigher: f.wasHigher, rank2022: rowsY.find((r) => r.name === f.name).ranks[years.indexOf('2022')], median2022: med(f.name, '2022') }])),
    quarterly: Object.fromEntries(RF.allRankFacts(rowsQ, qlab).map((f) => [f.name, { rank: f.rank, sentences: f.sentences, best: f.best, worst: f.worst }])),
    growth_sep2022_sep2026_pct: growth,
    perth_quarters_8th: quarters.filter((s, i) => rowsQ.find((r) => r.name === 'Perth').ranks[i] === 8),
    sydney_first_every_quarter: rowsQ.find((r) => r.name === 'Sydney').ranks.every((r) => r === 1),
    brisbane_ranks_sep: rowsY.find((r) => r.name === 'Brisbane').ranks,
    transfers_latest: Object.fromEntries(cities.map((c) => [c, +q.find((r) => r.city === c && r.quarter === quarters[quarters.length - 1]).transfers])),
};
fs.writeFileSync(path.join(B, 'numbers.json'), JSON.stringify(N, null, 1));
console.log(JSON.stringify({ growth, perth: N.september.Perth, bris: N.september.Brisbane.sentences, q: N.quarterly.Perth.sentences, qb: N.quarterly.Brisbane.sentences, eighth: N.perth_quarters_8th, syd: N.sydney_first_every_quarter, tr: N.transfers_latest }, null, 1));
