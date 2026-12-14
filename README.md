# Presence Pro website

The marketing site for presencepro.co.uk: AI search intelligence for private clinics and for private and international schools. It is a small static-site generator with no dependencies beyond Python 3.

```
python build.py            # build into public/
python build.py --serve    # build, then preview on http://localhost:8767
```

- `src/pages/*.html` are the pages. Each starts with a few `key: value` lines between `---` marks (`title`, `description`, `nav`, `body`, `css`, `js`, `path`, `noindex`).
- `src/partials/layout.html` is the shared frame (navigation, footer). `src/partials/llms.txt` becomes `/llms.txt`.
- `src/site.json` holds the domain, contact email, business details, the Web3Forms key and the `redirects` list (old addresses that now send visitors to the right page).
- `src/assets/site.css` is the one stylesheet. The `th-health` (teal) and `th-edu` (indigo) classes on `<body>` switch the accent colour.
- `public/` is generated and git-ignored. Pushing to `main` builds and publishes it to GitHub Pages (`.github/workflows/pages.yml`).

## Status

Presence Pro is **coming soon** for private healthcare and for private and international education. Nothing is for sale, so there is no pricing, checkout or chat. The register and contact forms send through Web3Forms (`form_key` in `site.json`).

Fill in `operator.name` and `operator.address` in `site.json` once the trading details are decided: UK online traders must show them. The build prints a reminder until they are set.

When a page is removed, add its old address to `redirects` in `site.json` so existing links and search results keep working.
