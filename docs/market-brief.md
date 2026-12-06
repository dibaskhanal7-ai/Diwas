# Market Brief feeds

The daily updater checks WeNepal, Global Voices Nepal, Capital Data Wire and Yahoo Finance headline RSS. The five-story list gives priority to two Nepal stories, one India story and two world-market stories. When a region has no eligible stories, other recent stories can fill the available slots. Each publisher can supply at most two. Previously published non-Yahoo stories can fill regional slots with their original dates.

- [WeNepal feed directory](https://wenepal.com/feeds) and [reuse policy](https://wenepal.com/acceptable-use)
- [Global Voices reuse policy](https://globalvoices.org/about/global-voices-attribution-policy/)
- [RBI feed directory](https://rbi.org.in/Scripts/rss.aspx) and [reuse policy](https://www.rbi.org.in/scripts/Disclaimer.aspx)

## Central banks and policy data

- The Central banks list is separate from the five news stories. It shows up to three qualifying headlines from the RBI press-release and notifications RSS feeds and the NRB Notices, Monetary Policy and Reports RSS feeds. Each bank can supply at most two. Routine auctions, Treasury bills and institution-specific co-operative-bank penalties are filtered out of RBI coverage. A variable-rate repo auction can qualify as a liquidity operation.
- Edit `data/rates.json` by hand. Use a numeric `percent` for NRB and RBI, or `lowerPercent` and `upperPercent` for the Fed's target range. Each record has a Gregorian ISO `asOf` date and an official `source` URL. A missing rate displays as unavailable.
- Calendar entries in `data/calendar.json` contain `id`, `bank`, `bankFullName`, `country`, `title`, `dateLabel`, `sortDate`, `endDate`, `status` and `sourceUrl`. Use Gregorian ISO dates for `sortDate` and `endDate` and use the same date for single-day events. Keep RBI and NRB event dates tied to their official publications. The calendar switches an event to **Completed** after its final day in the bank's time zone.
- The daily Market Brief workflow refreshes the current and following years of the [official FOMC schedule](https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm) when published. It retains earlier years and the RBI and NRB entries. To refresh specific years locally, run `node scripts/update-fed-calendar.mjs 2026 2027`. An unavailable or incomplete feed leaves the existing calendar intact.

## Yahoo Finance headlines

The non-commercial Brief fetches the verified S&P 500, Dow and Nasdaq Composite headline feeds once per UTC day with its identified User-Agent. The snapshot records the last check date. Only Yahoo-hosted headlines from the past 48 hours qualify. Each links to its full article with Yahoo Finance attribution. The Nifty 50 and SENSEX feeds returned records, but their newest headlines were older than 48 hours when tested on 7 December 2026 IST. [Yahoo RSS terms](https://legal.yahoo.com/us/en/yahoo/terms/otos/index.html)

Run `node scripts/update-market-brief.mjs` to refresh locally. The workflow commits the snapshot and dispatches the existing Pages deployment. The rates and calendar files are maintained separately from the feed job.

## News APIs

- **NewsData.io** runs once if the repository Actions secret `NEWSDATA_API_KEY` is set. It uses the free v2 news endpoint, requests metadata only, and accepts results only from the existing publishers approved for excerpt reuse. RSS updates continue if the API request fails. See the [API documentation](https://newsdata.io/documentation/news-api) and [terms](https://newsdata.io/terms).
- **Marketaux** is excluded because its [public terms](https://www.marketaux.com/tos) do not grant public republishing rights.
- **Finnhub** is excluded because its [terms](https://finnhub.io/terms-of-service) expressly require written permission to redistribute data or derived results.
