# Portfolio motion

Enable Reduce Motion in your operating system or emulate prefers-reduced-motion: reduce in browser developer tools. Motion is optional and the text, links and experience entries remain visible.

| Effect | Purpose | Where to disable it |
|---|---|---|
| Hero reveal and glow | Guide the eye from Diwas's name and focus to the case study. The last reveal finishes at 440 ms. | Remove the portfolio-hero animation declarations in assets/css/site.css. |
| One-time section and card reveals | Give headings and grouped cards a clear entrance as they first enter view. | Disable the reveals observer in assets/js/site.js. |
| Experience timeline draw | Show the order of internship entries. The line draws vertically on mobile and horizontally at desktop widths. | Remove the career-map.is-drawing animation in assets/css/site.css. |
| Hover lift and disclosure arrows | Signal which experience, toolkit and credential cards can be opened and whether their details are expanded. | Remove the guarded transform transitions in assets/css/site.css. Keep the native details and summary elements. |
| Smooth anchor scrolling | Preserve context when jumping to a section. | Remove scroll-behavior: smooth in assets/css/site.css. |
| Reading progress | Show position in the document using a scaled strip. Reduced motion hides the strip. | Remove the has-reading-progress pseudo-element style. Scroll-spy still highlights the active link. |
| Optional counters | Legacy enhancement for elements marked data-count. The current homepage has no counter elements. | Keep data-count off the markup or remove the observer for it in assets/js/site.js. |

The portfolio uses no intro overlay, particle canvas, marquee, autoplay media or scroll-jacking. Compounding results update directly when inputs change.

## GitHub Pages readiness

Local staging passed for both pages, page-specific canonical and Open Graph URLs, sitemap, robots, generated contact script, and the output root allowlist. Source data and documentation are outside the public staging directory. The staged HTML has no direct phone or email links.

The Pages workflow stages and uploads _site from the default branch. This review branch does not deploy. Before merging, close the browser checks in QUALITY.md and confirm the source and publication clearance for the Coca-Cola pricing figures.
