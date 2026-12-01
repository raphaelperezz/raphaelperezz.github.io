# raphaelperezz.github.io

Portfolio site for Raphael Perez, mechanical engineer.
Plain HTML, CSS and JavaScript. No build step, no frameworks.

## Files
- `index.html` – all page content (experience, capabilities, projects, seven case studies, about, contact)
- `style.css` – the design system (engineering-drawing theme: print in light mode, blueprint in dark)
- `app.js` – interactions: engine drawing callouts, print/blueprint theme toggle, Rocket Lab
  workflow, PSD envelope builder, capability matrix, project filters, gasket before/after slider,
  mesh switcher, binder-force toggle, walker FOS gauge, pump head budget, heater sizing, figure viewer
- `assets/` – figures, fonts (`assets/fonts`) and a local copy of KaTeX (`assets/vendor/katex`);
  the site loads nothing from outside the repo
- `files/` – résumé (PDF, DOCX) and portfolio PDF

## Preview locally
    python3 -m http.server 8000
Open http://localhost:8000

## Deploy (GitHub Pages)
1. Replace the contents of the `raphaelperezz.github.io` repository with this folder
   (delete the old `app.js`, `style.css`, `index.html` and `assets/js/` first).
2. Commit and push to `main`. Settings > Pages: deploy from branch `main`, folder `/ (root)`.

## Updating
- Résumé: replace `files/Perez_Raphael_ME_Resume.pdf` and `.docx`, keeping the names.
- A case study: each one is an `<article class="cs" id="...">` block in `index.html`.
- Capability evidence: edit the `CAPS` list near the middle of `app.js`.
