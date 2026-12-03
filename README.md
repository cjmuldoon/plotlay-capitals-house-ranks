# Perth went from the cheapest capital to 4th in four years

Australia's eight capital cities ranked by the median price of established houses sold, every quarter from March 2002 to September 2026, by the ABS's Residential Dwellings figures, drawn in [Plotlay](https://www.getplotlay.com): a bump chart of the September ranks with a callout box written from the ranks themselves, racing bars of every quarter with rank numbers, a slope of the medians four years apart and a map of the rise. **Live version, with the video:** [getplotlay.com/showcase/capitals-house-ranks](https://www.getplotlay.com/showcase/capitals-house-ranks/)

![Bump chart of the eight capitals ranked by median house price each September from 2002 to 2026, Perth in amber falling to 8th and climbing to 4th, Brisbane in green rising to 2nd, a callout box at Perth](visuals/bump_16x9.jpg)

**In the September quarter 2022 Greater Perth's median house price was $555,000, the lowest of the eight. In September 2026 it was $938,000, 4th: its highest rank since September 2014, up 69%, the most of the eight.** Brisbane rose from 4th to 2nd, its highest rank since the series starts in 2002. Melbourne fell from 3rd to 6th and its median fell 5%.

[![Open in Plotlay](https://img.shields.io/badge/Open_in-Plotlay-1d4f91)](https://app.plotlay.io/?example=capitals-house-ranks&as=client)

| Rank, Sep 2026 | Capital | Median, Sep 2026 | Rank, Sep 2022 | Median, Sep 2022 | Change |
|---:|---|---:|---:|---:|---:|
| 1 | Sydney | $1,400,000 | 1 | $1,300,000 | +7.7% |
| 2 | Brisbane | $1,075,000 | 4 | $750,000 | +43.3% |
| 3 | Canberra | $990,000 | 2 | $1,000,000 | -1.0% |
| 4 | Perth | $938,000 | 8 | $555,000 | +69.0% |
| 5 | Adelaide | $930,000 | 6 | $654,000 | +42.2% |
| 6 | Melbourne | $807,500 | 3 | $850,000 | -5.0% |
| 7 | Darwin | $760,000 | 7 | $560,000 | +35.7% |
| 8 | Hobart | $740,000 | 5 | $720,000 | +2.8% |

## What's here

| File | What |
|---|---|
| [`data/house_medians.csv`](data/house_medians.csv) | One row per capital and quarter, March 2002 to September 2026: median price of established house transfers (dollars), number of transfers, rank among the eight (1 the dearest) and the ABS status (`r` revised, `p` preliminary) |
| [`data/house_ranks_september.csv`](data/house_ranks_september.csv) | The September quarter of each year: each capital's median and rank |
| [`data/numbers.json`](data/numbers.json) | The figures quoted on the page, and each capital's rank facts as Plotlay writes them |
| [`scripts/01_data.py`](scripts/01_data.py) | Reads the RES_DWELL dataflow from the ABS Data API and writes the tables |
| [`scripts/02_numbers.mjs`](scripts/02_numbers.mjs) | The rank facts and growth figures (run against a Plotlay checkout) |
| [`scripts/03_project.mjs`](scripts/03_project.mjs) | The Plotlay example: the tables, the charts and the map (run against a Plotlay checkout) |
| [`visuals/`](visuals) | The charts (PNG as JPEG, and SVG), the map, and the video |

The tables load as they are into Power BI or pandas. To rebuild: `python3 scripts/01_data.py .` (it writes `data/abs_res_dwell.csv`, the raw API copy, as well).

## Method

- Medians are the ABS's unstratified median price of established house transfers for each Greater Capital City Statistical Area, by quarter. Ranks are among the eight capitals in the same quarter, 1 the highest median; equal medians share a rank.
- Rank facts: for a capital at a step, its highest (or lowest) rank since the last step it ranked as high (or low), and how recently it was two or more places lower (or higher) within the last quarter of the steps, at least three.

## Read it carefully

- Medians of the houses that sold each quarter, not a price index: a quarter with more sales at one end of a market moves the median.
- The September quarter 2026 is preliminary and recent quarters are revised; the ABS updates them as late transfers are recorded.
- Darwin and Hobart record few transfers (352 and 457 in the September quarter 2026), so their medians move more.
- Dollars of the day, not adjusted for inflation. A record of what happened, not a forecast.
