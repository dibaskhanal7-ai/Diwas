# Market Brief feeds

The daily updater checks WeNepal, Global Voices Nepal, Capital Data Wire and Yahoo Finance headline RSS. The five-story list gives priority to two Nepal stories, one India story and two world-market stories. When a region has no eligible stories, other recent stories can fill the available slots. Each publisher can supply at most two. Previously published non-Yahoo stories can fill regional slots with their original dates.

- [WeNepal feed directory](https://wenepal.com/feeds) and [reuse policy](https://wenepal.com/acceptable-use)
- [Global Voices reuse policy](https://globalvoices.org/about/global-voices-attribution-policy/)
- [RBI feed directory](https://rbi.org.in/Scripts/rss.aspx) and [reuse policy](https://www.rbi.org.in/scripts/Disclaimer.aspx)

## Central banks and policy data

- The Central banks list is separate from the five news stories. Its daily refresh gives one slot each to NRB, RBI and the Federal Reserve when eligible headlines are available. The remaining slots can go to a second headline from a bank, up to three items in total.
- RBI coverage uses its press-release and notifications feeds. Routine auctions, Treasury bills and institution-specific co-operative-bank penalties are filtered out. A variable-rate repo auction can qualify as a liquidity operation. NRB coverage uses the Notices, Monetary Policy and Reports feeds.
- Fed coverage uses the official press-release, monetary policy, and speeches and testimony [RSS feeds](https://www.federalreserve.gov/feeds/feeds.htm). It selects market-relevant headlines, giving recent monetary policy and financial stability releases priority over routine announcements. If a feed is unavailable or supplies no relevant updates, the previous qualifying headline can remain with its original date.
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
