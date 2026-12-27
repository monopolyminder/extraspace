# Site illustrations

The homepage illustration and the four section illustrations were generated with the built-in ImageGen tool and encoded as WebP with alpha transparency. The site serves these files locally.

- [Small](src/img/storage-640.webp), [medium](src/img/storage-1040.webp) and [large](src/img/storage-1402.webp) versions show the same Harlem rent example from [paragraph 57 of the NYC complaint](https://www.nyc.gov/assets/dca/downloads/pdf/media/Complaint-DCWP-v-Extra-Space-Storage-2026.pdf#page=17). The prices are part of the artwork. If this example changes, update the images and both share cards alongside `facts.json`.
- The animated homepage uses a separate background in [640](src/img/lockup-640.webp), [1040](src/img/lockup-1040.webp) and [1402](src/img/lockup-1402.webp) pixel widths. The [SVG layers](src/partials/scene.html) use the same 1402 × 1122 coordinates. The shutter, cartons, bear, locks and papers are drawn in SVG. The illustrated flyer prints the original rent from `facts.json`. The higher rent is drawn with marker paths that must be updated by hand if the example changes.
- [The illustration sheet](src/img/illustrations.webp) holds four spots for How It Works, Stories, About and Sources. CSS selects each quadrant with `background-position`.
- [English](src/img/share-en.jpg) and [Spanish](src/img/share-es.jpg) social cards are 1200 × 630 JPEG compositions using the homepage artwork, the local Anton typeface and the SVG textures.
- The [original wordmark](src/partials/wordmark.html) uses SVG pen strokes and a Kalam fallback. The favicon, icons, highlight and paper grain are SVGs. [Anton](src/fonts/anton-LICENSE.txt) is distributed under the SIL Open Font License.

## Editing the animation

The [timeline](src/scene.js) pairs the four `.stack` groups with `loads` and the five `.digit` strokes with `strokes` in document order. The dollar sign takes two pen strokes. Each stroke uses a normalized path length of 1, including the thin marks along the edge of the pen.

The latch appears after the shutter settles and disappears before it rises again. The monthly rate flyer clears first. Both notices rise with the shutter. The transform on `.posted-notices` compensates for the shutter’s position and tilt when closed. Check the [narrow-screen notice positions and Spanish type sizes](src/css/scene.css) when changing the paper shapes or lettering.

The door opens fully and pauses before the first hand reaches in. In `sortBelongings`, times are relative to `sortingAt`. The move-in and foreground layers share SVG drawings so the cutouts can move beyond the doorway clip. The camera and toolbox use their handle positions as pivots. The loose bear pivots around its right paw. Keep the photo, papers and bear between the two bag layers so they pass behind the front rim. Both halves of the rim draw together as the knot appears, after the bear has fallen inside.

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
