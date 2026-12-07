# Technical site update

## Newsletter failure

The handler checked the request origin against the old Vercel hostname by default. A request from the custom domain could return HTTP 403 before any Buttondown call. The same frontend message is also used for missing configuration and upstream failures. Production credential presence and actual confirmation-email delivery were not established.

The proposed function accepts the custom origin, validates and bounds the request, drops submissions with the hidden honeypot populated, and uses an atomic Redis counter for five attempts per client per 15 minutes across function instances. It submits `type: unactivated` to Buttondown for confirmation. Configuration and provider failures use the existing message. See [Buttondown’s subscriber creation documentation](https://docs.buttondown.com/api-subscribers-create).

## Domain and market data

- All three staged pages use the custom HTTPS origin in canonical and social metadata. The build emits sitemap.xml and robots.txt. Vercel redirects requests for the old production hostname with HTTP 301, preserving the URL path and query.
- Nifty’s dated Hub record came from a saved observation. The Hub updater silently skipped market metrics with no configured provider key and symbol, even when the separately fetched ticker had a newer Nifty reading. The hourly run now starts at minute 24, giving the NSE close time to publish, and persists the exchange quote refresh alongside the Hub snapshot. Installation and updater failures now surface in the job, while each failed quote keeps its last verified observation with the stale flag. The Yahoo reader stops trying the alternate host on a rate-limit response and tries again at the next refresh.
- Both views read the same common instrument records for NEPSE, Nifty, S&P 500, Brent, Gold and US 10Y. The newest available as-of wins, with a timestamped observation preferred to an undated-in-time daily value on the same session date. Prices and source identifiers travel together. Display labels and formatting pipelines remain in place. Percentage movement is omitted when the selected record has no usable comparable prior observation. Non-overlapping Hub metrics keep their existing pipeline.
- Freshness compares exchange-local session dates to the last expected close, with a 15-minute publication window, weekend schedules, verified NSE/NYSE holiday dates and NYSE early closes. Provider session times take precedence when valid. The [NSE circular](https://nsearchives.nseindia.com/content/circulars/CMTR71775.pdf) covers 2026 and the [NYSE calendar](https://www.nyse.com/trade/hours-calendars) covers the programmed 2026–27 exceptions. Beyond the programmed dates, or for Nepalese and futures exchange holidays without upstream session metadata, the fallback uses regular trading weekdays. Unscheduled closures may need calendar updates.

### Shared values affected

Paired comparison against the checked-in observations used for the static render. Runtime quotes will vary with the newest verified provider observation. The baseline live ticker also exposed the Nifty and futures observations noted below.

| Instrument | Previous bundled Hub display | Proposed bundled Hub display | Observation on the live baseline ticker |
| --- | --- | --- | --- |
| Nifty 50 | 25,698.90 · Upstox | 25,698.90 · Yahoo Finance on 4 Dec, replaced by the newest verified feed observation at runtime | 25,921.20 · Yahoo Finance on 7 Dec |
| S&P 500 | 7,297.07 · Associated Press | 7,297.07 · Yahoo Finance on 4 Dec | 7,297.07 · Yahoo Finance on 4 Dec |
| NEPSE | 2,596.16 · NEPSE | 2,596.16 · Nepal Stock Exchange on 7 Dec | 2,596.16 · Nepal Stock Exchange on 7 Dec |
| Brent crude | 98.28 USD/bbl · FRED on 1 Dec | 91.63 USD/bbl · Yahoo Finance on 4 Dec | 91.80 · Yahoo Finance on 7 Dec |
| Gold | 3,795.55 USD/oz · Ausecure spot quote | 3,783.30 USD/oz · Yahoo Finance on 4 Dec | 3,783.20 · Yahoo Finance on 7 Dec |
| US 10Y Treasury | 5.08% · FRED on 3 Dec | 5.02% · Yahoo Finance on 4 Dec | 5.02% · Yahoo Finance on 4 Dec |

### Observed on the Vercel preview

At the time of the check, the shared endpoint returned Nifty 25,921.20 (7 Dec), Brent 92.06 (7 Dec), Gold 3,784.10 (7 Dec), US 10Y 5.02% (4 Dec), S&P 500 7,297.07 (4 Dec) and NEPSE 2,596.16 (7 Dec). Yahoo Finance supplied the first five. Nepal Stock Exchange supplied NEPSE, with a stale flag because the latest exchange fetch failed. The preview used the same record for both views. Against the live ticker baseline, Brent changed from 91.80 to 92.06 and Gold from 3,783.20 to 3,784.10 as later observations arrived. No change in the other four displayed ticker prices was observed.

The related observation dates, provider links, up/down indicators and stale tags follow the selected record. Where the common quote was already the bundled ticker reading its ticker price is unchanged; market updates can naturally change all six values and their associated movement fields.

## Verification

- Captured full-page production screenshots for all three pages at 1440 px and 390 px before changes. No horizontal overflow or missing local hash anchors at either width. EN/NE/HI, Toolkit disclosures, calculator, research and case-study dialogs, and Copy link passed live checks, so those handlers and their text were left in place.
- Re-captured all six full-page screenshots on the Vercel preview and confirmed that the three canonicals use the custom HTTPS domain. No horizontal overflow or missing local anchors at either width.
- Local staging and calendar, shared-record parity, origin, honeypot, rate limit and Buttondown request tests passed. Provider calls in those tests used test doubles.
- The first complete audit found five pairs with zero differing pixels outside dynamic fields. The desktop Hub’s market cards lost 28 px when a shorter provider/status line stopped wrapping. The follow-up preserves the existing card height using the original source row’s invisible measurement. The surrounding page sections and styles are unchanged.
- Mobile Lighthouse completed on all three staged pages. Performance scores were homepage 73 → 73, case study 100 → 100, and Finance Hub 82 → 97 in that run. These are single-run measurements.
- The PR workflow generates before/after full-page screenshots, a pixel diff outside dynamic market/form regions, and six mobile Lighthouse reports from the base and proposed builds. Local Lighthouse could not install because registry DNS was unavailable in this workspace. Review the workflow artifacts and preview before merging.
