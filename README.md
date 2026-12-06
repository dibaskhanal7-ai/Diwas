# Diwas Khanal portfolio

The site uses plain HTML, CSS, and JavaScript. Serve the repository over HTTP to preview it. Opening index.html as a local file cannot load JSON in most browsers.

## Edit the content

- Edit `data/content.json` for the name, portrait, biography, education, experience, projects, toolkit, certifications, and contact details.
- Reorder `sections` to reorder both the page and the navigation. Keep IDs unique and preserve existing IDs for shared links.
- Use `title`, `subtitle`, `period`, `description`, and optional `link` fields for cards. Keep internship descriptions to one general line.
- Replace bracketed placeholders with approved details. To enable a contact link, add its `href` using `mailto:`, `tel:`, or an HTTPS URL.
- When you change SEO fields, mirror them in the static metadata in `index.html`, which link previews read before JavaScript runs. Update the sitemap, robots file, and 404 home link if the canonical domain changes.

## Publish

In the repository, open **Settings → Pages → Source → GitHub Actions**. Push to `main` or run **Deploy portfolio to GitHub Pages** manually. The workflow copies the public files unchanged. If you link a new local asset, add it to the workflow's copy list and the legacy Vercel copy script.

Leave `CNAME` empty until you configure a custom domain in Pages settings. The default address is https://dibaskhanal7-ai.github.io/Diwas/.
