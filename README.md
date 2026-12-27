# ExtraSpaceScam.com

The site builds English and Spanish HTML pages for GitHub Pages. Use Node.js 22 (the deployment version) or newer.

```sh
npm ci
npm test
npm run serve
```

Open [the local site](http://localhost:8000/). After edits, run `npm run check` to rebuild and validate the site. `npm test` also runs regression tests against temporary copies of the output. The deployment workflow runs both checks before uploading `dist/`.

## Editing guide

| To change | Edit |
| --- | --- |
| Page content | `src/<slug>.html` and `src/es/<slug>.html` |
| Page titles, descriptions, dates, indexing and text export settings | [build/pages.js](build/pages.js) |
| Shared figures and dates | [src/data/facts.json](src/data/facts.json) |
| Citation URLs and language-specific links | [src/data/citations.json](src/data/citations.json) |
| Navigation, footer, wordmark and page layout | [src/partials/](src/partials/) |
| Illustrations and social previews | [src/img/](src/img/) and [artwork notes](ARTWORK.md) |
| Homepage animation | [SVG layers](src/partials/scene.html), [timeline and playback](src/scene.js), [styles](src/css/scene.css) and [translated labels](build/render.js) |
| Curated summary and source list | [src/llms.txt](src/llms.txt) |
| Domain and favicon | [src/CNAME](src/CNAME) and [src/favicon.svg](src/favicon.svg) |

Keep the prose in each language independently editable. Use the same section and story IDs in both versions. The validator checks structure and links locally. Translation quality and external source accuracy still need editorial review.

### Shared content

Use `{{fact.managedStores}}` for a shared figure and `href="{{cite.nycComplaint}}"` for a citation. A citation can be one HTTPS URL or an object with `en` and `es` URLs. Store dates as `YYYY-MM-DD`. The build formats `{{date.claimDeadline}}`, `{{date.claimDeadline.short}}`, `{{date.storeReport.month}}` and `{{date.storeReport.abbr}}` in the page language.

Edit FAQ text directly in the homepage HTML. Each `.faq-item` needs a `.faq-q` and a `.faq-a`. The build extracts the question and answer for JSON-LD.

The Stories index comes from each `article.story-file` ID and its `h2`. Keep the same IDs in both editions so readers can switch languages while reading an account.

The homepage calculator starts with the two Harlem rents from `facts.json`. Changes are calculated in cents in the browser. The annual figure is the monthly difference multiplied by 12, assuming both rates stay constant for a year.

The silent illustration plays once when it comes into view. Selecting “Rent Today!” on the flyer starts the animation from the beginning whenever the offer is visible. The animation pauses out of view, in a hidden tab or while the CBS report is open. With reduced motion enabled, it waits for the reader to select “Rent Today!” or “Move in”. Switching to reduced motion during playback pauses the cycle until the reader resumes it. Without JavaScript, the illustration shows the rent change.

The sequence opens with a flyer advertising a low monthly rate. A renter moves in, with a teddy bear peeking out of the last box. Half a second after the renter’s lock settles, someone scribbles over “Low Monthly Rate,” crosses out the advertised rent and writes in a higher amount. A red lock snaps shut alongside the renter’s lock as the past-due notice goes up. The auction notice follows.

After the sale, the two locks come off in turn. The notices rise with the door, revealing the same belongings. Gloved hands take the camera and toolbox. A framed photo falls into a trash bag. The bear lands on the floor. A hand drops it into the bag, pulls the drawstring shut and drags the bag away. The empty unit is advertised again at the original rate. “Move in” starts another cycle. Only the two rent amounts refer to the Harlem example. The flyer, auction and disposal are illustrative.

### Pages and publication

Register each slug once in [build/pages.js](build/pages.js), add both HTML files and set `modified` to the editorial update date. Each file contains the page body with one `<!-- include nav -->` marker. The article follows it. The build supplies the surrounding layout, main landmark, language switch, alternate links and footer.

- `indexable` controls the robots tag and sitemap inclusion in both languages.
- The optional `llms` field adds an indexable page to the English and Spanish lists in `llms.txt` and its English content to `llms-full.txt`.
- Both Stories pages allow search indexing and appear in the sitemap. The curated AI page lists and full-text export omit the reader accounts.

Generated files, including the sitemap and raster icons, belong in `dist/`. Use `node build/validate.js` to inspect an existing build without regenerating it.
