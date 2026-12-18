# Siya Bhardwaj — portfolio

A static site with no build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 4173
```

- `index.html`: the portfolio, with a draggable blueprint canvas plus a list view (phones get the list automatically)
- `resume.html`: the web version of the resume, with a link to `Siya_Bhardwaj_Resume.pdf`
- `assets/` and `photos/`: project screenshots and event photos

## Deploy

**GitHub Pages:** Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`.
**Vercel:** import the repo, framework preset "Other", no build command, output directory `.`.
