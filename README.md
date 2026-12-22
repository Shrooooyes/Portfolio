# Shreyash Sawant — Developer Portfolio

Personal developer portfolio website for **Shreyash Gangu Sawant**.

Built as a fully static site (no build step, no backend) and deployed on GitHub Pages.

## Live site

After deployment: `https://shrooooyes.github.io/Portfolio/`

## Built with

- HTML5
- CSS3
- Vanilla JavaScript
- Google Fonts (IBM Plex Sans, IBM Plex Mono)

No frameworks. No bundlers. No server required.

## Project structure

```text
Portfolio/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── images/
│   │   └── projects/
│   ├── icons/
│   └── resume.pdf
└── README.md
```

## Features

- Responsive layout (desktop / tablet / mobile)
- Sticky navigation with active section highlighting
- Mobile hamburger menu
- Smooth scrolling with header offset
- Project category filtering
- Subtle scroll-reveal animations (disabled for `prefers-reduced-motion`)
- GitHub profile/repo section powered by public GitHub API
  - Graceful fallback content when API is unavailable/rate-limited
- Downloadable resume (`assets/resume.pdf`)
- Semantic HTML + basic SEO/Open Graph metadata
- Relative asset paths for GitHub Pages compatibility

## Run locally

No install needed.

Option 1: open `index.html` directly in a browser.

Option 2 (recommended, for correct local path behavior):

```bash
# Python 3
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy to GitHub Pages

1. Push this project to a GitHub repository (e.g. `Portfolio`).
2. Open the repository on GitHub.
3. Go to **Settings** -> **Pages**.
4. Under **Build and deployment**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` (or your default branch)
   - **Folder**: `/ (root)`
5. Click **Save**.
6. Wait for deployment, then open the generated URL:
   - `https://shrooooyes.github.io/Portfolio/`

## Updating content

- **Personal info / sections**: edit `index.html`
- **Styles**: edit `css/style.css`
- **Interactions**: edit `js/script.js`
- **Resume**: replace `assets/resume.pdf` with your latest CV (keep same filename)
- **Project screenshots**: add images to `assets/images/projects/` and reference them in `index.html`

## Notes

- All internal asset paths are relative (`./...`) so the site works under a GitHub Pages project subpath.
- Contact uses real `mailto:` and `tel:` links (no fake backend form).
- GitHub API calls are read-only and optional; the site remains usable if they fail.

## Author

**Shreyash Gangu Sawant**  
- GitHub: [@Shrooooyes](https://github.com/Shrooooyes)  
- Email: shreyashsawant37@gmail.com  
- Location: Taleigao, Goa, India
