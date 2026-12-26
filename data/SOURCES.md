# ParkBench numbers and where they come from (collected 2026-12-24)

Confidence: **H** read from a filing or release page · **M** search summary, secondary source or our arithmetic · **L** weak or old · **A** our own assumption.
Pages were read by a helper model through a fetch tool. Check the H rows by hand before anything is published.

## Attendance by quarter (million guests, operating days in brackets)
| | Q1 | Q2 | Q3 | Q4 | Year | |
|---|---|---|---|---|---|---|
| Six Flags Entertainment 2025 | 2.82 (393) | 14.19 (1,993) | 21.11 (2,573) | 9.27 (779) | 47.39 (5,738) | H |
| Cedar Fair 2019 | 1.18 | 8.50 | 13.19 | 5.07 | 27.94 (2,224) | H, Q1 and Q3 derived |
| Cedar Fair 2023 | 1.06 (161) | 7.40 (736) | 12.43 (1,091) | 5.77 (377) | 26.67 (2,365) | H, Q4 derived |

2025: [Q1](https://www.sec.gov/Archives/edgar/data/1999001/000199900125000100/sixflags-exh991xq12025.htm) [Q2](https://www.sec.gov/Archives/edgar/data/1999001/000199900125000152/sixflags-exh991xq22025.htm) [Q3](https://www.sec.gov/Archives/edgar/data/1999001/000199900125000171/sixflags-exh991xq32025.htm) [Q4](https://www.sec.gov/Archives/edgar/data/1999001/000199900126000022/sixflags-exh991xq42025.htm). 2019: [Q2](https://www.sec.gov/Archives/edgar/data/811532/000081153219000083/cedarfair-exh991xq22019.htm) [Q3](https://www.sec.gov/Archives/edgar/data/811532/000081153219000107/cedarfair-exh991xq32019.htm) [Q4](https://www.sec.gov/Archives/edgar/data/811532/000081153220000027/cedarfair-exh991xq42019.htm). 2023: [Q1](https://www.sec.gov/Archives/edgar/data/811532/000081153223000078/cedarfair-exh991xq12023.htm) [Q2](https://www.sec.gov/Archives/edgar/data/811532/000081153223000089/cedarfair-exh991xq22023.htm) [Q3](https://www.sec.gov/Archives/edgar/data/811532/000081153223000100/cedarfair-exh991xq32023.htm)

## Month shares used for a purely seasonal park (%)
Apr 2 · May 10 · Jun 20 · Jul 25 · Aug 21 · Sep 8 · Oct 12 · Nov 1 · Dec 1. **A**, shaped on the quarters above and on two measured five-week blocks:
the July block was 22 to 24 % of the year and the October block 11 to 12 % (Cedar Fair 2019 and 2023, Six Flags 2025).

## Weekdays, weather
Saturday = 2 x an average weekday (**A**; Tokyo Disney has 40 to 50 % of a week's guests on weekends, [ParkDB](https://www.theparkdb.com/blog/peaking-theme-park/), M). Rain day -30 %, above 95 °F -15 % (**A**; a [Korean study](https://www.tandfonline.com/doi/abs/10.1080/10941665.2012.724020) finds the direction).

## Spending per guest
| | Admission | Food, goods, games | |
|---|---|---|---|
| Cedar Fair 2019 / 2023 | $28.47 / $33.55 | $16.95 / $23.02 | derived from filings |
| Six Flags Entertainment 2025 | $33.41 | $28.49 | H |

## Costs, share of sales
Operating 43.5 to 55.5 % · overhead with advertising 14.2 to 17.4 % · advertising 3.3 to 4.6 % · goods sold 26 % of in-park sales · building and buying 12 to 15 %. H, from the
[2019](https://www.sec.gov/Archives/edgar/data/811532/000081153220000029/cedarfair-10kx2019.htm), [2023](https://www.sec.gov/Archives/edgar/data/811532/000081153224000035/fun-20231231.htm) and [2025](https://www.sec.gov/Archives/edgar/data/1999001/000199900126000048/fun-20251231.htm) annual reports. Labour 30 %, upkeep 6 % (**A**, not disclosed).

## A new ride, prices, crowding
New ride: +7 % guests in year one, +3 % in year two, then nothing (**A**; [European studies](https://www.emerald.com/insight/content/doi/10.1108/17554211011052203/full/html) found 2 to 23 % and at most two years, M). Price elasticity -0.3 to -0.6 (**A**, no study found).
Busiest normal day about 1.2 % of the year (**A**). Stay 6 to 7 h (**A**). Space 6 to 12 m² a guest ([FORREC](https://forrec.com/theme-parks-by-the-numbers/), L).

## Single parks, million guests in 2023
Knott's 4.23 · Cedar Point 4.05 · Kings Island 3.49 ([TEA/AECOM](https://aecom.com/wp-content/uploads/documents/reports/AECOM-Theme-Index-2023.pdf), M).

## Ride costs
54 real coasters with announced costs: `coasters.csv` (Wikipedia, **M**; announced costs are not audited and differ in scope; inflation by approximate CPI).
Fitted, 2026 $M: `2.21 x height^0.275 x length^0.168 x type` in feet; steel 1, launched 0.94, steel-on-wood hybrid 0.50, family 0.41, wood 0.39. Recomputed by us, see the design for its limits.
**Limit:** the fit is flat in height (at 4,000 ft of track it prices a 1,500 ft tall coaster at $67M against $38M for a 200 ft one) and must never be used alone beyond the rides it was fitted on (about 460 ft). The bill of parts from the ride's geometry is the second floor.
Other rides: Seattle wheel 175 ft $20M (2012) · Navy Pier wheel 200 ft $26.5M (2016) · Falcon's Fury drop tower 335 ft $5 to 6M (2014) · WindSeeker about $5M (2011) · Aviktas 138 ft £8.72M ([2026](https://www.lancashirebusinessview.co.uk/latest-news-and-features/pleasure-beach-resort-is-getting-a-huge-872m-ride-and-work-has-started)) · Symbolica dark ride €35M (2017) · Valhalla water ride £15M (2000) · carousel about $1M plus building. M to L.

## Parts, upkeep, breakdowns
Steel erected $3,500 to 6,500 a ton, footings $300 to 700 a cubic yard, engineering 5 to 12 %, contingency 10 to 15 % (all L). Fury 325 used about 2,100 tons of steel. Upkeep about 3.5 to 4 % of ride value a year (our arithmetic from the Six Flags 2025 annual report, M).
Out of order: 3 to 5 % of Walt Disney World's attractions unexpectedly down in a week ([TouringPlans](https://touringplans.com/blog/disney-data-dump-december-4-2024/), M), Disneyland's worst rides about 8 to 10 % of the day ([2026](https://mickeyblog.com/2026/12/18/disneylands-most-and-least-reliable-rides-of-2026-revealed), M). Ride book life 10 to 20 years (M).
**Not found, so our own assumptions:** staff per ride, breakdowns by ride type, track cost per foot, treated timber, path costs, train life.
