# Site illustrations

The homepage illustration and the four section illustrations were generated with the built-in ImageGen tool and encoded as WebP with alpha transparency. The site serves these files locally.

- [Small](src/img/storage-640.webp), [medium](src/img/storage-1040.webp) and [large](src/img/storage-1402.webp) versions show the same Harlem rent example from [paragraph 57 of the NYC complaint](https://www.nyc.gov/assets/dca/downloads/pdf/media/Complaint-DCWP-v-Extra-Space-Storage-2026.pdf#page=17). The prices are part of the artwork. If this example changes, update the images and both share cards alongside `facts.json`.
- The animated homepage uses a separate background in [640](src/img/lockup-640.webp), [1040](src/img/lockup-1040.webp) and [1402](src/img/lockup-1402.webp) pixel widths. The [SVG layers](src/partials/scene.html) use the same 1402 × 1122 coordinates. The shutter, cartons, bear, locks and papers are drawn in SVG. The printed ad uses the original rent from `facts.json` and a localized monthly suffix. The higher rent is drawn with marker paths that must be updated by hand if the example changes.
- [The illustration sheet](src/img/illustrations.webp) holds four spots for How It Works, Stories, About and Sources. CSS selects each quadrant with `background-position`.
- [English](src/img/share-en.jpg) and [Spanish](src/img/share-es.jpg) social cards are 1200 × 630 JPEG compositions using the homepage artwork, the local Anton typeface and the SVG textures.
- The [original wordmark](src/partials/wordmark.html) uses SVG pen strokes and a Kalam fallback. The favicon, icons, highlight and paper grain are SVGs. [Anton](src/fonts/anton-LICENSE.txt) is distributed under the SIL Open Font License.

## Editing the animation

The [timeline](src/scene.js) pairs the four `.stack` groups with `loads` and the five `.digit` strokes with `strokes` in document order. The dollar sign takes two pen strokes. Each stroke uses a normalized path length of 1, including the thin marks along the edge of the pen.

`sendPostcard` and the first marker stroke over the headline both start at `scribbleAt`. The hand holds the notice still for one second before winding up to toss it. The mailbox fades in with a single stationary envelope resting on its open door. The envelope and landing shadow scale with the mailbox around the foot of the post. The hand and unstamped postcard share the same poses until release. Draw the card in front of the mailbox so it stays visible as it flutters to the ground. Its lettering comes from the English and Spanish templates in [the renderer](build/render.js).

The six labels in each homepage’s `.scene-journey` follow the `stages` array in `makeTimeline`. The labels and their segments share the Web Animations clock with the artwork. “Renters struggle to keep up” stays visible through the missed payment and past-due notice. The red lock starts “Lock them out.”

In `payRent`, two bills leave the wallet from front to back. Each bill represents a month’s payment at the higher rate from `facts.json`. Its path ends at the corresponding receipt amount in the wallet’s local coordinates. Keep the pocket still until the last bill is gone. The sleeve pivots at the wrist as the renter tips the wallet. The penny falls in scene coordinates so it can bounce independently of the hand. Its first impact sets the timing of the unpaid stamp. The past-due notice covers the receipt before the red lock arrives.

The latch appears after the shutter settles and disappears before it rises again. The rate ad clears first. The diagonal sale stamp spans the shutter over both notices. Keep `.sale-stamp` outside `.auction-sheet` so it stays the same size when the paper scales on smaller screens. The stamp and notices rise with the shutter. The transform on `.posted-notices` compensates for the shutter’s position and tilt when closed. Check the [narrow-screen notice positions and Spanish type sizes](src/css/scene.css) when changing the paper shapes or lettering.

The first reach starts 220 ms before the shutter stops. The fingers meet the camera handle 240 ms after it stops. In `sortBelongings`, times are relative to `sortingAt`. The move-in and foreground layers share SVG drawings so the cutouts can move beyond the doorway clip. The camera and tipping carton use `#bidder-arm` and `#fingers` from the left. For the toolbox, bear and bag, mirror the arm and fingers around the grip so they reach in from the right. The white shirt cuff and shared `#suit-buttons` match the raised bidding arm. The camera and toolbox handles sit at the grip origin between the palm and fingers. The loose bear pivots around its right paw. Keep the photo, papers and bear between the two bag layers so they pass behind the front rim. Both halves of the rim draw together as the knot appears, after the bear has fallen inside.

After the bag exits, the empty unit stays fully open for 550 ms. The shutter returns to its starting height and the original ad fades in. The unit stays empty until the viewer replays the animation.

## Auction bidders

The built-in ImageGen tool generated the original sheet and edited it to put the [four bidders in dark suits](src/img/suited-bidders.webp). Each nested SVG selects a 320 × 320 quadrant of the transparent 640 × 640 WebP. The arms, hands and numbered paddles are separate SVG drawings. In `auctionBids`, the four `.bidder` groups enter in document order on the left. A single animation on `.crowd` moves them out together. The two bids follow the `.bid` groups in order. The upper arm and forearm measure 116 and 120 SVG units between pivots.

### Original bidder sheet

```text
Create one square transparent sprite sheet of FOUR ISOLATED cut-paper photographs for a black-and-white investigative zine collage. A precise invisible 2 by 2 grid. One adult per quadrant, each centered in its own box with an empty transparent margin all around. All four figures are the SAME SCALE. Each image is a direct REAR view of the BACK of one adult's head, neck, shoulders and upper back, cropped horizontally across the shoulder blades. Camera at shoulder height, all looking straight away from us. Absolutely no visible faces or profiles. Broad recognizable silhouetted heads with full shoulders in frame. Arms are down at sides, no hands showing. No objects, text, letters, logos, frames, shadows, scenery, furniture or grid lines. Leave a clear transparent vertical and horizontal gutter between the portraits, no overlapping pieces.
Look like genuine photographic clippings from an old B&W newspaper, black ink, rich midtones and white on transparent. Tactile photocopy grain, stark contrast, coarse printed halftone. A small irregular torn white paper outline hugs the silhouette of each separate cutout. Strong, iconic and distinct silhouettes that read at thumbnail size.
Upper left: back of a man's dark weathered baseball cap with a pale adjustable strap and short hair visible in the opening, dark work jacket with a turned up collar.
Upper right: back of a woman's dark curly hair in a loose high bun, white denim jacket.
Lower left: back of a man with very short silver hair and a receding bald spot, black and white plaid flannel shirt.
Lower right: back of a woman with thick shoulder-length dark wavy hair, light gray sweatshirt.
All face completely AWAY, no turning. Strictly monochrome. True transparent background.
```

### Suit edit

```text
Edit the attached bidder sprite sheet for the same black and white newspaper collage animation. Keep its exact invisible 2 by 2 grid, square canvas, scale, back-facing camera, cropped shoulder-blade height, transparent background and four separate silhouettes. One centered figure per quadrant. The 4 people should now look like an anonymous group of nearly interchangeable corporate auction bidders in business suits. All four in matching ink-black tailored suit jackets with squared shoulders, fine center back seam, distinct folded dark jacket collar over a clearly visible crisp white dress-shirt collar at the nape of the neck. Show a narrow white crescent of shirt around each neck. Very subtle grey printed highlights in the dark fabric. Simplify the silhouettes so they read as an anonymous group at thumbnail scale.
Replace all the current hairstyles and hat with tidy, dark, short, neatly groomed office hair. Only very slight variations, like a little gray at the temples on one and small differences in hairline and shoulder width. No hat, no bald spot, no bun, no large hair silhouettes, no plaid, no sportswear or casual clothes. Strict rear view of the BACK of each head, nape, shoulders and upper back only, no face, no cheek or profile. Arms at sides, no hands or objects.
Retain the black and white gritty photographic halftone newsprint, irregular thin torn white cut-paper edge hugging each figure. Keep all four silhouettes isolated with narrow transparent gutters. Shoulders almost fill each quadrant's width and each bust nearly fills its quadrant from crown to the bottom of the jacket crop. No text, lines, shadows or background. True transparent alpha.
```

## Homepage prompt

```text
Create a single original, striking editorial photomontage illustration for an investigative magazine about the soaring cost of self-storage. Isolated cut-paper collage, transparent background. Landscape 5:4 ratio. The whole illustration must fit inside the canvas, small clear margins on every side, with a lively irregular silhouette. NO heading, NO border.
The hero is a chunky, real American self storage lockup building with a vivid acid lime green ribbed metal roll-up door, seen at a dynamic three-quarter perspective from slightly below, front and receding LEFT side visible. The lime door is mostly closed but open a quarter of the way from the bottom revealing stacked cardboard moving boxes in the shadows of the dark space inside. Black-and-white, gritty photocopy walls and roof. The door faces the viewer, realistic bold industrial ridges, deep contrast, the green door is the largest shape by far. Behind the building, artfully layer a few torn black-and-white newspaper scraps with tiny illegible print and a black halftone xerox cutout of the New York City skyline rising above the roof at upper left. A single bold hand-painted black ink zigzag graph arrow swoops up and to the upper right behind the building to symbolize a steep price increase.
Overlapping the lower right of the door at a slight clockwise tilt, large torn off-white paper note taped on with a piece of rough black gaffer tape. On this white scrap the ONLY legible text in the whole image is two large handwritten prices, verbatim: "$120" in black marker crossed out with one rough RED strike, then below it "$320" in chunky black marker circled in red grease pencil. Make both very clear.
Highly designed tactile analog collage made with photographic cutouts, screen print halftone dots, rough torn paper edges and a few scattered ink flecks, crisp and graphic like a contemporary underground investigative zine. Palette strictly black, warm white, grayscale and fluorescent yellow-green (#ACF432) plus the two small red ink marks. No people, no logos, no extra words or numbers. No rectangular background and no cast shadow around the whole composition.
```

## Animation background prompt

The built-in ImageGen tool edited [the original large illustration](src/img/storage-1402.webp) with transparency enabled.

```text
Edit target: this exact transparent 5:4 cut-paper photo montage of a self storage building with green rollup door, skyline, boxes. Prepare a clean background plate for animation. Make ONLY TWO removals:
1. Completely remove the entire taped-on white price note, the black tape, the red marks and both prices on the lower right. Reveal the matching continuation of the ribbed lime-green door, the boxes in the dark opening, the right vertical gray door jamb and the torn base that the note was hiding.
2. Remove the entire black rising zigzag graph arrow at the top. Keep all of the rest of the torn newspaper strip and the city skyline beneath it.
Preserve the exact composition, building geometry, position, size, camera, textures, color and grain including the vivid fluorescent yellow-green. Keep the door partially open at the same height with grayscale cardboard boxes visible inside. Do not zoom out, change angle, or add objects. No words, numbers, price tags or signs. Keep the same transparent background around the irregular cutout.
```

## Illustration sheet prompt

```text
Create ONE square spot illustration sprite sheet for a digital magazine with 4 distinct cut-paper photocollage symbols, transparent background. Square canvas divided into a precise invisible 2 x 2 grid. Each symbol is centered in its own quarter, takes up about 80 percent of the quadrant and is fully isolated with empty margin on all four sides. No gridlines. Each is a small, punchy underground investigative journalism zine collage of 1 or 2 objects at a jaunty angle on a small irregular scrap of torn fluorescent yellow-green paper behind the object. Photographic cutouts, high-contrast black and white xerox, visible print halftone and deeply tactile grain, sharp, simple graphic silhouettes. Colors strictly black, white and electric yellow-lime (#bef536), with a single small hand-drawn red marker accent per object. No words, no letters, no readable text or numbers anywhere, no shadows outside the cutouts, no people, no logos.
TOP LEFT: a black-rimmed magnifying glass laid across a black and white rising bar chart on torn white paper, with red jagged arrow going up.
TOP RIGHT: vintage black typewriter with white paper sheet sticking out, red underline swoosh.
BOTTOM LEFT: a black and white megaphone pointed upward towards the right with three red handdrawn sound rays.
BOTTOM RIGHT: a messy stack of court document pages with small illegible black redaction bars, a big black binder clip on the top and a red marker circle.
```

## Homepage fine print

The built-in ImageGen tool generated the [fine print illustration sheet](src/img/fine-print.webp). Both languages use the same transparent 640 × 640 WebP. The expandable panels select one quadrant each.

```text
Create ONE square spot illustration sprite sheet for a bilingual investigative consumer magazine website with 4 distinct cut-paper photocollage symbols on true transparent background. Square canvas divided into a precise invisible 2 x 2 grid. Each symbol is centered in its own quarter, takes up about 80 percent of the quadrant and is fully isolated with empty margin on all four sides. Leave clear transparent gutters between symbols. No gridlines. Each is a small, punchy underground investigative journalism zine collage of 1 or 2 objects at a jaunty angle on a small irregular scrap of torn fluorescent yellow-green paper behind the object. Photographic cutouts, irregular white contours, high-contrast black and white xerox, visible print halftone and deeply tactile grain, crisp graphic silhouettes to read at thumbnail size. Colors strictly black, white and electric yellow-lime (#bef536), with a single small hand-drawn red marker accent per object. No words, no letters, no readable text or numbers anywhere, no shadows outside the cutouts, no people, no logos.
TOP LEFT: a black and white judge's gavel lying diagonally on a signed contract with illegible horizontal ink strokes, with a red underline.
TOP RIGHT: a large closed steel padlock in front of one taped cardboard moving box, an energetic rough red marker circle around the lock.
BOTTOM LEFT: a black and white open umbrella with a jagged tear in its canopy and a curved black handle, three little red hand-drawn rain marks above the tear.
BOTTOM RIGHT: a black and white vintage round twin bell alarm clock, tick marks only, rising out of an open white mailing envelope. Two short red ringing lines by its bell.
```

## How It Works

The built-in ImageGen tool generated the moving truck. The [small](src/img/moving-truck-600.webp) and [large](src/img/moving-truck-1100.webp) WebP files preserve its transparent background. The [neighborhood diagram](src/img/storage-map.svg) is a fictional map with a separate HTML legend in each language.

```text
Create one original illustration for the top of a bilingual investigative consumer magazine feature about the cost of moving everything twice. Transparent background, wide 5:4 cut-paper photocollage with a lively irregular silhouette. The hero is an American box moving truck, rear cargo door wide open facing toward the viewer at a dramatic three-quarter angle. Cab at the far right. The side of the truck is vivid fluorescent yellow-green with black rivets and deep black tires, the white cab and everything else are high-contrast black and white photocopied cutouts. Inside the dark cargo bay are stacked cardboard moving boxes, a small wooden chair, and a floor lamp. A short loading ramp leads down to the lower left. In the foreground an open moving carton on a hand truck has a small recognizable plush teddy bear peeking out of it. One rough red marker circle around the bear. Behind the truck a few angular scraps of torn newsprint with illegible tiny print and a black halftone xerox city skyline. Crisp, very bold, tactile analog photo montage with rough torn paper edges, visible screen print halftone dots, deep shadows, irregular white outlines and a few scattered ink flecks, like an underground investigative zine. Make it read well at small scale. Palette strictly black, grayscale, warm white, electric lime (#bef536) and the red circle. No words, no numbers, no logos, no people, no background rectangle or border. Keep all the cutouts inside the canvas, small clear margins on all sides.
```

## About

The built-in ImageGen tool generated the postcard collage. Both editions use the same transparent [600px](src/img/postcards-600.webp) and [1200px](src/img/postcards-1200.webp) WebP files. The cards illustrate the founder’s account. They contain no personal details or actual rent figures. The invitation to share a story uses the megaphone from the illustration sheet.

```text
Create a single striking editorial cut-paper photomontage for a consumer advocacy magazine, landscape 5:4, isolated on a genuinely transparent background. A renter holds TWO fanned, slightly overlapping white rectangular postcards toward us in a single large black-and-white photographic hand. The two postcards are the heroes, seen straight on, one tilted left and the other right. An anatomically natural thumb grips their lower edges from the front, fingers behind. End the short wrist in a rough torn paper edge near the lower center. On each card show a small black postal cancellation with wavy lines, chunky black marker redactions where the address would be and a bright red rough marker zigzag arrow rising sharply upward, clearly visible on BOTH postcards. No legible text, numbers, prices, letters, logos or stamps. Behind the cards, one cutout of a real row of self-storage units, strongly foreshortened with the roofline climbing to the right, with bright acid lime green ribbed roll-up metal doors. Let the green doors clearly show above the cards. A few edges of torn newspaper and black halftone dots peek out behind the building.
Underground investigative zine art direction. High contrast photographic clippings with tactile xerox grain, coarse newsprint dot screen and irregular torn white paper edges. Restricted palette of black, warm white, grayscale, vivid fluorescent yellow-green (#bef536) doors and the two red grease pencil arrows only. Bold clean silhouette with a strong graphic read at small size. Keep the whole collage inside the canvas, small clear margins on all sides. No scenery, people beyond the one hand, frame, background rectangle or drop shadow.
```
