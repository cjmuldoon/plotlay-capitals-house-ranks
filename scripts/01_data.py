"""ABS Residential Dwellings: unstratified medians and transfer counts by dwelling type, GCCSA and rest of state
(dataflow RES_DWELL, CC BY 4.0), read from the ABS Data API, made into the tables the showcase uses:
  data/abs_res_dwell.csv          every observation as the API gives it (the raw copy)
  data/house_medians.csv          the eight Greater Capital City areas, quarterly: median price of established house
                                  transfers (dollars) and the number of transfers, with the ABS status (r revised,
                                  p preliminary)
  data/house_ranks_september.csv  the September quarter of each year, each capital's median and its rank (1 the highest)
python3 scripts/01_data.py <build dir> [--offline]   (--offline reads raw/RES_DWELL.csv instead of the API)"""
import csv, io, os, sys, urllib.request
B = sys.argv[1]
URL = 'https://data.api.abs.gov.au/rest/data/ABS,RES_DWELL/all'
raw = f'{B}/raw/RES_DWELL.csv'
if '--offline' not in sys.argv:
    req = urllib.request.Request(URL, headers={'Accept': 'application/vnd.sdmx.data+csv', 'User-Agent': 'plotlay-showcase'})
    open(raw, 'wb').write(urllib.request.urlopen(req, timeout=120).read())
rows = list(csv.DictReader(open(raw)))
CITY = {'1GSYD': 'Sydney', '2GMEL': 'Melbourne', '3GBRI': 'Brisbane', '4GADE': 'Adelaide', '5GPER': 'Perth', '6GHOB': 'Hobart', '7GDAR': 'Darwin', '8ACTE': 'Canberra'}
END = {'1': '03-31', '2': '06-30', '3': '09-30', '4': '12-31'}
with open(f'{B}/data/abs_res_dwell.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['measure', 'region', 'quarter', 'value', 'unit', 'unit_mult', 'status'])
    for r in sorted(rows, key=lambda r: (r['MEASURE'], r['REGION'], r['TIME_PERIOD'])):
        w.writerow([r['MEASURE'], r['REGION'], r['TIME_PERIOD'], r['OBS_VALUE'], r['UNIT_MEASURE'], r['UNIT_MULT'], r['OBS_STATUS']])
med, num, st = {}, {}, {}
for r in rows:
    if r['REGION'] not in CITY: continue
    k = (CITY[r['REGION']], r['TIME_PERIOD'])
    if r['MEASURE'] == '3': med[k] = round(float(r['OBS_VALUE']) * 10 ** int(r['UNIT_MULT'])); st[k] = r['OBS_STATUS']
    if r['MEASURE'] == '1': num[k] = round(float(r['OBS_VALUE']) * 10 ** int(r['UNIT_MULT']))
qs = sorted({q for _, q in med})
with open(f'{B}/data/house_medians.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['city', 'quarter', 'quarter_end', 'median_price', 'transfers', 'rank', 'status'])
    for q in qs:
        cs = sorted([c for c in CITY.values() if (c, q) in med], key=lambda c: -med[(c, q)])
        for c in sorted(CITY.values()):
            if (c, q) not in med: continue
            y, n = q.split('-Q'); rank = 1 + sum(1 for o in cs if med[(o, q)] > med[(c, q)])
            w.writerow([c, q, f'{y}-{END[n]}', med[(c, q)], num.get((c, q), ''), rank, st.get((c, q), '')])
with open(f'{B}/data/house_ranks_september.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['city', 'year', 'median_price', 'rank'])
    for q in [q for q in qs if q.endswith('Q3')]:
        for c in sorted(CITY.values()):
            if (c, q) not in med: continue
            rank = 1 + sum(1 for o in CITY.values() if (o, q) in med and med[(o, q)] > med[(c, q)])
            w.writerow([c, q[:4], med[(c, q)], rank])
print('quarters', qs[0], 'to', qs[-1], len(qs), 'latest status', {c: st.get((c, qs[-1])) for c in CITY.values()})
