# Market Brief feeds

The updater checks the official WeNepal Economy and NEPSE & Markets RSS feeds and the Reserve Bank of India press-release RSS feed, plus Global Voices Nepal and Capital Data Wire’s main finance RSS feed. The brief assigns two slots to Nepal, one to India, and two to world markets. When recent coverage is limited, the most recent published selection for that region remains available with the original publication dates. The two WeNepal feeds share a two-item cap. Links stay on the publisher's own site. Finance relevance is scored from the feed headline and excerpt, with publication time breaking ties and weighting the last 48 hours.

- [WeNepal feed directory](https://wenepal.com/feeds) and [reuse policy](https://wenepal.com/acceptable-use)
- [Global Voices reuse policy](https://globalvoices.org/about/global-voices-attribution-policy/)
- [RBI feed directory](https://rbi.org.in/Scripts/rss.aspx) and [reuse policy](https://www.rbi.org.in/scripts/Disclaimer.aspx)

Run `node scripts/update-market-brief.mjs` to refresh locally. Runs with no usable updates preserve the previous snapshot. The workflow uses the repository token for its commit and explicitly dispatches the existing Pages deployment on change.

## News APIs

- **NewsData.io** runs once after RSS if the repository Actions secret `NEWSDATA_API_KEY` is set. It uses the free v2 news endpoint, requests metadata only, and accepts results only from publishers already approved for excerpt reuse. See the [API documentation](https://newsdata.io/documentation/news-api) and [terms](https://newsdata.io/terms). A failed configured API request leaves the previous brief intact.
- **Marketaux** is excluded because its [public terms](https://www.marketaux.com/tos) do not grant public republishing rights.
- **Finnhub** is excluded because its [terms](https://finnhub.io/terms-of-service) expressly require written permission to redistribute data or derived results.
