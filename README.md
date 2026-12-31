# John Dave Ugay – portfolio

The landing page (`#/`) is a black-and-white studio portrait with a short introduction and a menu into every page. The
portrait appears there and nowhere else. About, Projects, Recommendations, Case studies, Resume, How I work and
Contact are each a plain page of their own, built for reading: a sticky header with every page (a Menu button on
narrower screens), one centred reading column, and previous/next links at the bottom. Projects and case studies
open as cards first; each card has its own page.

React 19 + Vite + Tailwind v4 + three.js. No backend, no API keys.

## Run

```bash
npm install
npm run dev        # http://localhost:3001
npm run build      # static site in dist/
npm run lint       # type-check
```

## Where to edit

Everything a visitor reads lives in `src/data/` (the About page copy is in `src/views/AboutView.tsx`):

| File | What |
|---|---|
| `profile.ts` | Name, tagline, email, and the links on the **Contact** page. A link with `url: ''` stays hidden until it has a URL. |
| `projects.ts` | Project cards, each opening its own page. The Projects page is a timeline: cards are grouped by the year they started (the first year in `year`, so `'2025 – now'` counts as 2025), oldest year first, and keep this file's order within a year. The large cards above the timeline are the ids in `FEATURED`, at the bottom of the file; each needs an `image`. Drop a screenshot in `public/projects/` and set `image: { src, alt, position? }` to replace the generated thumbnail; it also shows on the project's page. Add `video` (an `.mp4` in the same folder) to play a muted clip on the project's page, with `src` as its still. Mark a link `live: true` when it goes to a working site or the work in use: the card gets a "Live" tag and the Contact page lists it under "See my work live". |
| `caseStudies.ts` | Long-form write-ups. Each one lists the project ids it belongs to. |
| `resume.ts` | The on-page resume. Keep it in step with the PDF in `public/resume/`. |
| `howIWork.ts` | The six principles and the toolkit. |
| `reel.ts` | The featured Facebook reel, on the landing page and the Recommendations page: its link, label, title, caption and cover (a frame from the reel in `public/reel/`). Facebook's player loads only when a visitor opens it. `#/reel` opens the landing page with the reel playing; `#/recommendations/reel` jumps to it on the Recommendations page. |
| `recommendations.ts` | Written recommendations, shown under the reel. Empty list = "coming soon" note with an email button. Add entries to show quotes. |

The landing portrait is `public/portrait-photo.webp`: a cut-out photo with a transparent background, placed on a
charcoal studio backdrop drawn in CSS (backdrop, light behind the head, vignette and grain are the `.portrait-*` rules
in `src/index.css`). Any square cut-out can replace it. On desktop the figure centres itself in the space right of
the landing text and runs off the bottom of the screen; on phones the head and shoulders fill the top of the screen.
The picture shown when the site is shared is `public/link-preview.jpg` (1200 × 630; `og:image` in `index.html`, which
needs the site's full address). `public/portrait.jpg` is only used by the old particle portrait.

URLs are hash routes, so every page and item is linkable: `#/projects/command-center` and
`#/case-studies/recipe-audit` open that project or case study, `#/resume` opens the resume, `#/` the portrait. An unknown address shows a "not found"
page. Back returns to the same place on the previous page.

## Layout

```
src/
  App.tsx                 routes: landing page or header + page + footer
  components/
    Landing.tsx           the portrait page: intro and the menu into every page
    PortraitPhoto.tsx     the studio portrait behind the landing page
    BackgroundCanvas.tsx  old three.js particle portrait (no longer used)
    SiteHeader.tsx        sticky header, page links, Menu on narrower screens
    SiteFooter.tsx        previous/next page, contact, back to top
    Brand.tsx             monogram and name, links home
    Thumb.tsx             generated card thumbnails
    ContactCta.tsx        "Want to talk about this?" at the end of projects and case studies
    ui.tsx                page intro, sections, reading text, chips, buttons, link rows
  views/                  one component per page; Projects and Case studies also hold their detail pages
  lib/
    hashRoute.ts          #/page/item routing, the page list and its order
    fluid.ts              GPU fluid simulation for the old particle portrait (no longer used)
    imageParticles.ts     portrait -> dots for the old particle portrait (no longer used)
  data/                   content
```
