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
| State complaint routes, phone numbers and filing instructions | [src/data/complaints.json](src/data/complaints.json) |
| Complaint guide | [English](src/partials/complaints.html), [Spanish](src/partials/es/complaints.html), [browser behavior](src/complaints.js) and [styles](src/css/complaints.css) |
| Navigation, footer, wordmark and page layout | [src/partials/](src/partials/) |
| Illustrations and social previews | [src/img/](src/img/) and [artwork notes](ARTWORK.md) |
| Homepage animation | [SVG layers](src/partials/scene.html), [timeline and playback](src/scene.js), [styles](src/css/scene.css) and [translated labels](build/render.js) |
| Curated summary and source list | [src/llms.txt](src/llms.txt) |
| Domain and favicon | [src/CNAME](src/CNAME) and [src/favicon.svg](src/favicon.svg) |

Keep the prose in each language independently editable. Use the same section and story IDs in both versions. The validator checks structure and links locally. Translation quality and external source accuracy still need editorial review.

### Shared content

Use `{{fact.managedStores}}` for a shared figure and `href="{{cite.nycComplaint}}"` for a citation. A citation can be one HTTPS URL or an object with `en` and `es` URLs. Store dates as `YYYY-MM-DD`. The build formats `{{date.claimDeadline}}`, `{{date.claimDeadline.short}}`, `{{date.storeReport.month}}` and `{{date.storeReport.abbr}}` in the page language.

Edit FAQ text directly in both homepages. Each topic link points to a `.faq-topic` section. Keep topic and question IDs the same in both languages so readers can share an answer or switch languages. Each `.faq-item` needs a `.faq-q` and a `.faq-a` for JSON-LD. The sample message in `.faq-note p` stays separate. Without JavaScript, the links jump to the full sections. With JavaScript, [the FAQ script](src/faq.js) turns the links into tabs and adds a copy button to each message.

The Stories index comes from each `article.story-file` ID and its `h2`. Keep the same IDs in both editions so readers can switch languages while reading an account.

The homepage calculator starts with the two Harlem rents from `facts.json`. Changes are calculated in cents in the browser. The annual figure is the monthly difference multiplied by 12, assuming both rates stay constant for a year.

The complaint guide uses the same [static directory](build/complaints.js) with and without JavaScript. Review the official filing page and contact details before changing a record’s `checked` date. Keep the official agency name, update both instruction strings and use `urlEs` for a Spanish filing page or `formEs` for a printable Spanish form. Prefer stable agency instructions when a form requires a session. The tests check local structure and coverage. They do not contact agencies.

The guide prepares drafts in memory. Keep personal details out of URLs, storage and network requests. The renter must enter both calculator amounts and choose to copy them into the draft. The site never files complaints.

Issue checkboxes control the draft questions, evidence list and suggested requests through matching `data-for` values. Include only selected issues and visible answers in the description and requested resolution. The rent comparison uses the original monthly rent and the new rate. Only full months the renter reports paying at the new rate count toward the total difference. The advertised price and damage estimates stay separate.

The silent illustration plays once when it comes into view. A six-stage strip below the artwork follows the renter from the advertised rate to the return of the same offer for the next renter. The entire sequence lasts about 30.4 seconds. Selecting “Rent Today” on the ad starts the animation from the beginning whenever the offer is visible. The animation pauses out of view, in a hidden tab or while the CBS report is open. With reduced motion enabled, it waits for the reader to select “Rent Today” or “Move in”. Switching to reduced motion during playback pauses the cycle until the reader resumes it. Without JavaScript, the illustration shows the rent change.

The sequence opens with a green and black ad for a special online rate. A renter moves in, with a teddy bear peeking out of the last box. Half a second after the renter’s lock settles, a hand holds up an unstamped rent increase postcard as a red marker scribbles over “Special Online Rate.” A mailbox fades in with one envelope sticking out. The hand tosses the postcard toward the opening as the marker crosses out the advertised rent. The card falls short and flutters to the ground while the marker writes in the higher rent.

Two seconds after the marker circles the new rent, the renter holds up a wallet with three bills. Each bill flies to the receipt and a PAID stamp lands on that month’s payment. In the fourth month the renter tips the wallet over. Only a penny drops out. The UNPAID stamp lands as it hits the ground. A past-due notice covers the receipt, then a red lock appears alongside the renter’s lock.

When the auction notice appears, the ad peels away. Four bidders in dark suits gather on the left. Two raise numbered paddles in turn. The last paddle stays up until a red SOLD stamp lands diagonally across the door. All four bidders then leave together.

After the sale, the two locks come off in turn. The notices rise with the door, revealing the same belongings. The winning bidder reaches in from the left as the door finishes opening, takes the camera, then reaches in from the right for the toolbox. The dark suit sleeve and white shirt cuff match on both sides. A framed photo falls into a trash bag. The bear lands on the floor. The bidder reaches in from the right, drops it into the bag, pulls the drawstring shut and drags the bag away. The animation pauses on the empty unit before the original offer returns. The final frame holds until the reader restarts the illustration. Only the two rent amounts come from the Harlem example. The payment history, auction, cleanout and return of the offer are illustrative.

### Pages and publication

Register each slug once in [build/pages.js](build/pages.js), add both HTML files and set `modified` to the editorial update date. Each file contains the page body with one `<!-- include nav -->` marker. The article follows it. The build supplies the surrounding layout, main landmark, language switch, alternate links and footer.

- `indexable` controls the robots tag and sitemap inclusion in both languages.
- The optional `llms` field adds an indexable page to the English and Spanish lists in `llms.txt` and its English content to `llms-full.txt`.
- Both Stories pages allow search indexing and appear in the sitemap. The curated AI page lists and full-text export omit the reader accounts.

Generated files, including the sitemap and raster icons, belong in `dist/`. Use `node build/validate.js` to inspect an existing build without regenerating it.
