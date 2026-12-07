# Content issues left for review

The following items are outside the technical update. The proposed content edits require owner approval.

| File or content source | Current visible content | Proposed change |
| --- | --- | --- |
| `data/portfolio.json`, hero | “Analytical by nature. Curious by choice. Driven by purpose.” is represented multiple times in the animated hero, including its measurement and accessibility copies. | Confirm whether repetition occurs for sighted users or assistive technology, then retain a single announcement and preserve the intended animation. |
| `scripts/finance-hub-render.mjs` and `scripts/advisory-portfolio.mjs`, NEPSE research | The Hub lists the paper under “4 Dec 2026”. The homepage lists “Capital markets research · 2024”. | Verify whether 2026 is the web publication date and 2024 is the research date. Label both explicitly or use a single verified date. |
| `data/portfolio.json` and `scripts/advisory-portfolio.mjs`, CV links | “Download CV” and “Download Executive CV” link to two distinct PDFs. | Choose one primary CV or give the two documents distinct purposes in their labels. |
| `data/portfolio.json` and `scripts/advisory-portfolio.mjs`, experience | “Experience” and “Experience & Credentials” repeat some of the same internships. | Consolidate the chronology or reserve the credentials section for qualifications and recognition. |
| `data/finance-hub.json` and `data/news.json`, source labels and links | Saved observations or headlines cite Upstox, Ausecure spot quote, RetailBonds.in, and Capital Data Wire, among others. Some are broker/dealer pages or commercial blogs rather than primary feeds. | Review each source against the exact instrument and verify replacements with official exchange, benchmark or issuer publications where available. |
| `scripts/finance-hub-data.mjs`, Brent, Gold and US 10Y | The two views previously treated a futures quote and spot benchmark as interchangeable for Brent and Gold, and displayed separate yield series for US 10Y. The headings remain generic. | Confirm which benchmark should define each instrument long term and label the chosen benchmark explicitly. Until then the common current observation carries its original provider label. |
