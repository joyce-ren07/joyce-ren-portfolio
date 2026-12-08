# Joyce Ren Portfolio

A simple static portfolio site with a home page and reusable case study template.

## Structure

```
.
├── index.html                      # Home page
├── css/
│   └── main.css                    # Shared styles
├── js/
│   └── main.js                     # Mobile nav toggle
├── assets/
│   └── images/                     # Project images
└── case-studies/
    ├── _template.html              # Copy this to start a new case study
    └── sample-project/
        └── index.html              # Example filled-in case study
```

## Getting started

Open `index.html` in a browser, or serve locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

The live domain [joyceren.com](https://joyceren.com) is a **Vercel production** deploy of `main`. GitHack / raw GitHub previews read the repo directly, so they can show newer commits while the custom domain is still on the last successful production build. After merging to `main`, confirm the Vercel production deployment succeeded (Redeploy with build cache disabled if the domain looks stale). Unused source dumps are listed in `.vercelignore` so production uploads stay under Vercel’s size limits.

## Adding a new case study

1. Copy `case-studies/_template.html` into a new folder, e.g. `case-studies/my-project/index.html`
2. Replace all `[bracketed placeholders]` with your project content
3. Add images to `assets/images/` and swap placeholder divs for `<img>` tags
4. Add a card to the work grid on `index.html` linking to your new case study

## Customization

- Update contact links and bio copy on the home page
- Adjust colors and spacing via CSS variables in `css/main.css`
- The shared portfolio font is Rethink Sans (`--font-sans`)
- Type scale is fixed in `css/main.css` and documented in `DESIGN.md`:
  - Title **64px** (`--text-title-size`)
  - Subheading / secondary **32px** (`--text-secondary-size`)
  - Tertiary / body **16px** (`--text-tertiary-size`)
  - The same roles scale down at ≤1100px and ≤700px (see `DESIGN.md`)
- Spacing scale (also in `DESIGN.md`):
  - Section gap **180px** (`--case-section-gap`)
  - Subsection gap **120px** (`--case-subsection-gap`)
  - Narrow screens use the smaller gaps in `DESIGN.md`
- Remove the Reflection section from the template if you don't need it
