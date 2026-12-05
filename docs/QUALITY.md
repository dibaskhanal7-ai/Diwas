# Phase 5 quality checks

Baseline revision: b190115ea76f36ab6ee851e32edb3e7b257cee8c.

| Check | Result |
|---|---|
| Static Pages build and browser-script syntax | Passed |
| Internal asset and anchor references | 62 checked against the generated HTML and repository inventory, all matched |
| Heading and ID structure | One H1 per page, no duplicate IDs |
| Compounding controls | Both sliders have explicit labels |
| Contact | Generated homepage contains no phone or email links before JavaScript runs |
| Browser JavaScript | 14,406 bytes uncompressed, including generated contact script |
| Static asset budget | 712,137 bytes across both HTML documents and distinct local non-PDF references. This is a conservative source-size total, not a network measurement. |
| Sampled contrast | Lowest sampled text/background contrast was 5.95:1 across eight pairs; this is not a complete accessibility audit. |

Browser verification is pending. The environment did not provide a runnable local Chromium binary, and the cloud browser could not reach the local preview. No new browser benchmark was recorded.

## Before deployment

- Check desktop and 360px layouts in Chromium, Firefox and WebKit.
- Check keyboard focus, mobile menu, themes, calculator, reduced motion and JavaScript-off reading.
- Record Lighthouse mobile Performance, Accessibility, LCP and CLS using Slow 4G and 4× CPU slowdown. Run axe and check any failures manually.
- Verify deployed download links and review publication clearance for the pricing paper before release.
