# Finance Hub

Preview the static site with Node 22 and the same build used by Vercel. Set SITE_URL to https://diwaskhanal.vercel.app and run node scripts/stage-pages.mjs. The generated page is _site/finance-hub.html.

## Daily data

The existing **Update Market Brief** GitHub Actions workflow runs once daily at 00:15 UTC (06:00 Nepal time and 05:45 India time) and supports a manual run on the default branch. It publishes the cached snapshot, Market Brief, and official Federal Reserve calendar together. Each observation carries a source and date. A failed source retains its previous observation with a saved-data label.

- Set repository Actions secret **FRED_API_KEY** to use FRED's JSON API. The public FRED download is used when the key is absent.
- Set repository Actions secret **TWELVE_DATA_API_KEY** for market data. Set the market symbol variables in .env.example to identifiers your plan permits displaying publicly. Gold uses XAU/USD by default. The other market symbols require explicit identifiers so the dashboard never substitutes a different instrument. Until configured, market cards show dated, cited observations. A Nepal 91-day rate can be entered from its dated official publication or supplied through an entitled matching symbol.
- Nepal's FX observations come from the NRB API. NEPSE uses the existing source verifier, running without browser-side data calls. India and Nepal macro series come from the World Bank annually. US figures come from FRED at each series' published frequency.
- RBI and NRB rates are maintained from official releases in data/rates.json. The schedule updater checks the Fed calendar, RBI's published MPC schedule and NRB's Monetary Policy RSS feed. NRB feed dates are publication dates for completed reviews. Record future NRB dates in data/calendar.json once their announcement confirms a date.
- To run a sync locally with an environment file, use node --env-file=.env scripts/update-finance-hub.mjs. On a Linux environment with npm ci completed, add --verify-nepse to run the NEPSE verifier. Review the diff in data/finance-hub.json.

## Newsletter

Create or select the Weekly Macro Brief newsletter in Buttondown and enable its normal double opt-in. Set **BUTTONDOWN_API_KEY** as a Vercel server-side environment variable. For another production domain, set **SUBSCRIBE_SITE_ORIGIN** to its HTTPS origin. The form receives subscribers from the website. The weekly email itself is written and sent through Buttondown. The GitHub Pages copy shows the form but requires Vercel to serve the signup endpoint.
