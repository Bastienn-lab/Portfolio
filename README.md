# Bastien Labeste — Portfolio

A student portfolio designed like a PlayStation 5 interface: a start screen, a profile
selection, then a home screen where each section is a game tile.

Plain HTML, CSS and JavaScript. No build step and no dependencies: push the files to
GitHub and GitHub Pages serves them as they are.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Start screen ("Press to start", profile selection). The address people land on. |
| `intro.html` | Player card shown after choosing the "Bastien Labeste" profile. |
| `home.html` | Home screen with the section tiles. `home.html#career-plan` opens with that tile selected. |
| `profile.html` | Profile (story + quick facts). |
| `career-path.html` | Career path timeline. |
| `career-plan.html` | Career Evolution Plan (CAM): the 5 slides rebuilt as a page, plus a slide viewer and the PDF. |
| `mobility.html` | International mobility (S9, fall 2027). |
| `civic-engagement.html` | Civic engagement / CSR. |
| `passions.html` | Passions hub, with `passions/sport.html`, `passions/video-games.html`, `passions/webtoons.html`. |
| `projects.html` | Study projects home screen, with the category pages and project pages in `projects/`. |
| `credits.html` | Rolling credits. |
| `404.html` | "Page not found" screen. It also redirects the old addresses (for example `Career-Path.html` or `Qui-suis-je.html`) to the new pages, so old links keep working. |

## Folders

```
assets/
  css/   site.css (shared), home.css (home screens), boot.css (start screen, intro, credits),
         career-plan.css (Career Evolution Plan)
  js/    site.js (menus, viewer, top bar), console.js (home screens), boot.js (start screen),
         story.js (typewriter text)
  img/   ui/ tiles/ covers/ career/ career-plan/ passions/ webtoons/ projects/ civic/ mobility/
  docs/  CVs, the Career Evolution Plan PDF, project reports
  fonts/ Barlow and Barlow Condensed (SIL Open Font License, see OFL.txt)
```

## Common updates

- **Replace a CV**: overwrite `assets/docs/cv-bastien-labeste-fr.pdf` or
  `assets/docs/resume-bastien-labeste-en.pdf` (keep the same file name).
- **Edit a text**: open the page's `.html` file and change the text between the tags.
- **Change a home tile's text**: in `home.html`, each tile is an `<li class="shelf__item">`
  with `data-title`, `data-desc` and `data-href` attributes.
- **Section colour**: each page has `class="theme-…"` on `<body>`; colours are defined at the
  top of `assets/css/site.css`.
- **Home preview pictures** (the "Full section" card): `assets/img/covers/<section>.webp`,
  800 × 500 screenshots of each page.
- **Tile and background pictures**: each section has two files in `assets/img/tiles/`:
  `<section>.webp` (background of the home screen and top of the section page, about
  1920 × 1200) and `<section>-tile.webp` (the square tile, 440 × 440). To use one of your own
  photos, export it at those two sizes with the same names. The titles on the tiles are
  text in `home.html` / `projects.html`, not part of the picture. The Profile section also
  has `profile-mobile.webp` (880 × 1224), the background used on phones and portrait tablets
  so the profile card sits below the row of tiles.
- **Career path photos**: `assets/img/career/<step>.webp`.

Images are WebP. To add one, export it as `.webp` at the size it is shown (roughly 1600 px
wide at most) to keep the site fast.
