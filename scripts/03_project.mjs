// The showcase's in-app example (templates/capitals-house-ranks), built with Plotlay's own engine from data/ (ABS
// RES_DWELL, CC BY 4.0): two tables (every quarter since March 2002, and the September quarter of each year with its
// rank), a data layer of the eight capitals (a point at each city centre) with their September 2026 median, their
// rank then and in September 2022 and the rise since, and the charts: a bump chart of the ranks (Perth and Brisbane in
// colour, a callout box of Perth's rank facts), racing bars of every quarter with rank numbers, a slope of the medians
// September 2022 to September 2026, and a map picture of the capitals sized by their median and coloured by
// the rise. Square and wide versions of the charts; the map wide only.  node scripts/03_project.mjs <plotlay repo> <build dir>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [PL, B] = process.argv.slice(2);
const imp = (f) => import(pathToFileURL(path.join(PL, f)).href);
const A = await imp('src/core/agent.js'), D = await imp('src/core/datalayers.js'), J = await imp('src/core/datajoin.js'), S = await imp('src/core/datastyle.js'), CS = await imp('src/core/charts.js'), F = await imp('src/core/agentframe.js'), T = await imp('src/core/tables.js');
const csv = (f) => { const [h, ...rs] = fs.readFileSync(path.join(B, f), 'utf8').trim().split(/\r?\n/).map((l) => l.split(',')); return rs.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
const N = JSON.parse(fs.readFileSync(path.join(B, 'numbers.json'), 'utf8'));
const SRC = 'ABS, Residential Dwellings, median price of established house transfers by Greater Capital City, CC BY 4.0';
const CREDIT = `Source: ${SRC}. Sep qtr 2026 preliminary. Made in Plotlay.`;
const q = csv('data/house_medians.csv'), sep = csv('data/house_ranks_september.csv');
const p = A.newProject({ name: 'Capital city house prices, ranked: 2002 to 2026', lat: -28, lng: 134, basemap: 'ink' });
p.settings = { ...(p.settings || {}), origin: { lat: -28, lng: 134 } };
// the quarterly table: month as "2026-09" read as a month (Sep 2026), so a racing bar plays in order and says the month
const MON = { 1: '03', 2: '06', 3: '09', 4: '12' };
const tq = J.tableFromObjects(q.map((r) => ({ city: r.city, quarter: `${r.quarter.slice(0, 4)}-${MON[r.quarter.slice(-1)]}`, median_price: +r.median_price, transfers: +r.transfers, rank: +r.rank, status: r.status === 'p' ? 'preliminary' : r.status === 'r' ? 'revised' : '' })), { name: 'House medians each quarter' });
const qc = tq.columns.find((c) => c.name === 'quarter'); qc.type = 'text'; qc.period = 'month'; qc.label = 'Quarter';
const qi = tq.columns.indexOf(qc); tq.rows.forEach((r) => { r[qi] = String(r[qi]).slice(0, 7); });
tq.columns.find((c) => c.name === 'median_price').label = 'Median house price ($)';
const ts = J.tableFromObjects(sep.map((r) => ({ city: r.city, year: r.year, median_price: +r.median_price, rank: +r.rank })), { name: 'September quarter each year, ranked' });
const yc = ts.columns.find((c) => c.name === 'year'); yc.type = 'date'; ts.rows.forEach((r) => { r[1] = String(r[1]).slice(0, 4) + '-01-01'; });
ts.columns.find((c) => c.name === 'median_price').label = 'Median house price ($)';
const blobs = { b_quarters: 'house-medians-each-quarter-table.txt', b_september: 'september-ranks-table.txt' };
const tbQ = T.addTable(p, { table: tq, blob: 'b_quarters', name: tq.name, credit: SRC }), tbS = T.addTable(p, { table: ts, blob: 'b_september', name: ts.name, credit: SRC });
const refQ = `table:${tbQ.table?.id || tbQ.id}`, refS = `table:${tbS.table?.id || tbS.id}`;
// the eight capitals as points at their city centres
const AT = { Sydney: [-33.8688, 151.2093], Melbourne: [-37.8136, 144.9631], Brisbane: [-27.4698, 153.0251], Perth: [-31.9523, 115.8613], Adelaide: [-34.9285, 138.6007], Hobart: [-42.8821, 147.3272], Darwin: [-12.4634, 130.8456], Canberra: [-35.2809, 149.13] };
const dl = D.createDataLayer(p, { name: 'The eight capitals', prefix: 'C' });
const f = F.frameOf(p), Sp = N.september;
D.addDataShapes(p, { layer: dl.id, order: 'as-is', shapes: Object.keys(AT).map((c) => ({ key: c.slice(0, 3).toUpperCase(), point: f.toM(AT[c]), props: { name: c, median_2026: Sp[c].value, median_2022: Sp[c].median2022, rank_2026: Sp[c].rank, rank_2022: Sp[c].rank2022, places_up: Sp[c].rank2022 - Sp[c].rank, rise_pct: N.growth_sep2022_sep2026_pct[c] } })) });
for (const a of D.shapesOf(p, dl)) a.coords = AT[a.data.props.name];
for (const fl of dl.fields) if (/median|rank|places|rise/.test(fl.name)) fl.type = 'number';
dl.attribution = SRC;
S.setDataStyle(p, { layer: dl.id, by: 'field:rise_pct', method: 'manual', breaks: [0, 20, 40, 60], palette: 'custom', custom: { type: 'seq', colours: ['#9aa7b8', '#f6d9b8', '#eeb07a', '#d9773f', '#a8441b'] }, labels: 'name' });
dl.style.title = 'Rise in the median, Sep 2022 to Sep 2026 (%)';
S.setColumnLabels(p, { layer: dl.id, labels: [{ column: 'median_2026', label: 'Median house price, Sep 2026 ($)' }, { column: 'median_2022', label: 'Median house price, Sep 2022 ($)' }, { column: 'rank_2026', label: 'Rank, Sep 2026' }, { column: 'rank_2022', label: 'Rank, Sep 2022' }, { column: 'places_up', label: 'Places climbed since Sep 2022' }, { column: 'rise_pct', label: 'Rise since Sep 2022 (%)' }] });
// Plotlay's dark Ink paper; Perth in amber and Brisbane in sea green, the rest grey
const LOOK = { style: 'ink', seriesStyle: { Perth: { colour: '#f2a463' }, Brisbane: { colour: '#52cfa0' } } };
const perth = Sp.Perth, bris = Sp.Brisbane;
const title = 'Perth went from the cheapest capital to 4th in four years';
for (const size of ['16:9', '1:1']) {
    // (the square keeps to 2014 on: Perth's highest rank since then, room for the box beside the lines)
    CS.addChart(p, { ...LOOK, size, type: 'bump', source: refS, x: 'year', y: ['median_price'], series: 'city', highlight: ['Perth', 'Brisbane'], title, ...(size === '1:1' ? { filter: 'year >= 2014', subtitle: 'The eight capitals ranked by median house price, September quarter, 2014 to 2026' } : { subtitle: 'The eight capitals ranked by median house price, September quarter each year' }), credit: CREDIT, yLabel: 'Rank (1 the dearest)',
        annotations: [{ id: 'an_perth', kind: 'card', at: { series: 'Perth' }, head: perth.callout.head, text: size === '1:1' ? perth.sentences[1] : perth.callout.text, colour: '#f2a463' }] });
    CS.addChart(p, { ...LOOK, size, type: 'bar', source: refQ, x: 'city', y: ['median_price'], play: 'quarter', playAt: '2026-09', rankNumbers: true, look: { focus: 'Perth' }, catColours: { Perth: '#f2a463' }, top: 8, title: 'The capitals by median house price, each quarter', subtitle: 'Established houses sold, Greater Capital City areas', credit: CREDIT, format: { kind: 'currency', compact: true }, xLabel: '' ,
        annotations: [{ id: 'an_perth_bar', kind: 'card', at: { x: 'Perth' }, head: '+69%', text: `Perth's median since Sep 2022, the most of the eight: $555,000 to $938,000.`, colour: '#f2a463' }] });
    CS.addChart(p, { ...LOOK, size, type: 'slope', source: refS, x: 'year', y: ['median_price'], series: 'city', filter: 'year in (2022, 2026)', highlight: ['Perth', 'Brisbane'], title: 'Perth’s median rose 69% in four years', subtitle: 'Median house price, September quarter 2022 to 2026', credit: CREDIT, format: { kind: 'currency', compact: true } });
}
// (the slope keeps only its two ends)
const MAP = { symbols: { column: 'field:median_2026', max: 26, spread: true }, labels: true, names: 8, legend: true, scale: false, sizeTitle: 'Size: median house price, Sep 2026' };
const CALL = {
    '16:9': [{ key: 'PER', text: 'Perth: 8th to 4th,\n+69% since Sep 2022', dx: 140, dy: -110 }, { key: 'BRI', text: 'Brisbane: 4th to 2nd,\n+43%', dx: 120, dy: -90 }, { key: 'MEL', text: 'Melbourne: 3rd to 6th,\n-5%', dx: -170, dy: 70 }],
    '1:1': [{ key: 'PER', text: 'Perth: 8th to 4th,\n+69%', dx: 30, dy: -120 }, { key: 'BRI', text: 'Brisbane:\n4th to 2nd, +43%', dx: -60, dy: -150 }, { key: 'MEL', text: 'Melbourne:\n3rd to 6th, -5%', dx: -150, dy: 60 }],
};
// (wide only: on a square the eight circles crowd the south east under the keys)
for (const size of ['16:9']) CS.addChart(p, { type: 'map', size, theme: 'dark', source: `layer:${dl.id}`, title: size === '1:1' ? 'Where house medians rose most' : 'Where house medians rose most, 2022 to 2026', subtitle: size === '1:1' ? 'Colour: rise since Sep 2022. Size: median, Sep 2026' : 'Each capital sized by its September 2026 median and coloured by the rise since September 2022', credit: `Source: ${SRC}. Map: Plotlay, OpenStreetMap contributors.`, legendTitle: 'Rise since Sep 2022 (%)',
    map: { ...MAP, callouts: CALL[size], legendAt: size === '1:1' ? 'top-right' : 'bottom-left', view: size === '1:1' ? { center: [-31.5, 136], zoom: 3.3 } : { center: [-28, 134], zoom: 4 } } });
p.view = { center: [-28, 134], zoom: 4 };
delete p.cloud;
const out = path.join(PL, 'templates', 'capitals-house-ranks'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, blobs.b_quarters), J.packTable(tq));
fs.writeFileSync(path.join(out, blobs.b_september), J.packTable(ts));
fs.writeFileSync(path.join(out, 'project.json'), JSON.stringify({ format: 'map-overlay-project', version: 1, project: p, blobs }));
console.log('charts', p.charts.length, 'tables', p.tables.length, 'size', fs.statSync(path.join(out, 'project.json')).size);
