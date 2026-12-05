# Diwas Khanal portfolio

Plain HTML, CSS, and JavaScript. The homepage is a single-page portfolio with a separate qualitative case-study page.

## Preview in VS Code

1. Edit the named sections in `data/portfolio.json`. Rich content blocks contain semantic HTML.
2. Set `SITE_URL` to the Pages base URL, then run `node scripts/stage-pages.mjs`.
3. Serve the generated `_site/` directory locally and open its index page. Set `PAGES_OUTPUT` to a fresh path for a second preview build.
4. Check the theme toggle, links, mobile navigation and JavaScript-off view.

The root HTML files are templates. The build fills them with content, and pages are usable without JavaScript. Contact details are revealed on demand, and the interactive calculator requires JavaScript. Store original private PDFs and photos only in the ignored `content/` folder.

## Deploy to GitHub Pages

1. Push the reviewed project to the default branch of your GitHub repository.
2. On GitHub, open the repository and select **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Open **Actions → Deploy portfolio to GitHub Pages → Run workflow**. Choose the default branch and select **Run workflow** again.
5. After the run succeeds, open its deployment link or visit **Settings → Pages** for the live URL.

The workflow runs on pushes to main or by manual dispatch. It stages the two HTML pages, assets, and crawl files. The Pages URL supplies the canonical links, share-image URLs and sitemap. The source files are ready for local preview without that URL.

## Custom domain status

- Requested domain: `diwas-khanal.com.np`.
- Registrar: Nepal's official registry at https://register.com.np/.
- The application was received and is awaiting registry approval. Check **Dashboard → New request/under approval** or **Active domain**.
- DNS provider: Cloudflare Free. The registrar application uses `shubhi.ns.cloudflare.com` and `sterling.ns.cloudflare.com`.
- Current public site: https://dibaskhanal7-ai.github.io/Diwas/.
- After approval: verify the domain in GitHub, set it as the Pages custom domain, configure the Cloudflare DNS records, enforce HTTPS, and verify the new URL.

### Connect the domain after approval

1. On GitHub, open **Settings → Pages → Custom domain**. Enter the domain and save.
2. In your DNS provider, add a CNAME for a subdomain pointing to your GitHub Pages host. For an apex domain, use the record types and values in GitHub's current custom-domain guide.
3. Wait for GitHub's DNS check, then select **Enforce HTTPS**.
4. Run the deployment workflow again and verify the canonical URLs, sitemap, social image, and both pages on the custom domain.

GitHub guide: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## Launch checklist

- Review the public CV and case study and resolve visible FILL placeholders with approved content.
- Test both themes, keyboard navigation, mobile layout, tabs, filters and downloads.
- Check that only approved public files are deployed.
- Run Lighthouse on the live URL. Targets are 90+ Performance and 95+ Accessibility.

## Project status

- [x] Phase 1: Scaffold, navigation, hero and theme toggle.
- [x] Phase 2: Portfolio copy, experience, credentials and public CV.
- [x] Phase 3: Keyboard tabs, reduced-motion counters and social metadata.
- [x] Phase 4: Manual GitHub Pages workflow staged and verified locally.
- [x] Phase 5: Local link, archive and privacy checks.
- [x] Connect the GitHub repository and run the Pages workflow.
- [x] Verify the [live homepage](https://dibaskhanal7-ai.github.io/Diwas/), theme toggle, and case-study page.
- [x] Add the approved portrait.
- [x] Add the NEPSE and UPI research papers.
- [x] Add the public email address and phone number.
- [ ] Add the GitHub profile URL and LinkedIn article links.
- [ ] Verify the live site on mobile and record Lighthouse scores.

Use the GitHub sign-in prompt in your browser or VS Code when prompted. Keep sign-in credentials and tokens out of this repository.
