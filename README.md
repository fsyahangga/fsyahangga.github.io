# fsyahangga.github.io

Portfolio of **Angga Firmansyah** — ERP Solution Architect & AI Integration Consultant.
Live: [fsyahangga.web.id](https://fsyahangga.web.id/)

Enterprise Systems · Business Process · Integration · AI Automation
ERP platforms: Microsoft Dynamics 365 Finance & Operations, Dynamics 365 Business Central, Dynamics AX, Odoo, Epicor.

## Stack

Static site, no build step, hosted on GitHub Pages (custom domain via `CNAME`).

- `index.html` — all content and sections
- `style.css` — design tokens, layout, responsive rules, reduced-motion handling
- `main.js` — navigation, scroll spy, lazy section backgrounds, hero dashboard, architecture layers, AI workflow
- [GSAP 3.12.5 + ScrollTrigger](https://gsap.com/) from cdnjs for scroll-linked animation (the page stays fully usable if it fails to load)
- `assets/backgrounds/` — section background images (WebP, 1920×600)

## Sections

Hero / About · Solution Architecture (5 layers) · Core Expertise + ERP ecosystem · AI Integration workflow · Selected Projects · Professional Journey · Contact · Footer

## Run locally

```bash
python -m http.server 5520
# open http://localhost:5520
```

## Deploy

Push to `main`; GitHub Pages serves the repository root.

## Contact

- Email: firmansyah.angga@gmail.com
- LinkedIn: https://www.linkedin.com/in/angga-firmansyah
- GitHub: https://github.com/fsyahangga
- WhatsApp: https://wa.me/6285707726256
