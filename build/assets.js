import { cp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { transform } from 'esbuild';
import pngToIco from 'png-to-ico';
import sharp from 'sharp';

const SRC = 'src';
const DIST = 'dist';

/* Cascade-significant order — must match the documented order in base.css */
const CSS_ORDER = [
  'base.css',
  'chrome.css',
  'layout.css',
  'scene.css',
  'components.css',
  'complaints.css',
  'footer.css',
  'responsive.css',
];

const STATIC_ASSETS = [
  'fonts',
  'img',
  'favicon.svg',
  'og-image.png',
  'CNAME',
  '.nojekyll',
];

export async function buildCss() {
  const parts = await Promise.all(
    CSS_ORDER.map(f => readFile(path.join(SRC, 'css', f), 'utf8'))
  );
  const { code } = await transform(parts.join('\n'), { loader: 'css', minify: true });
  return code;
}

async function buildJs(file) {
  const source = await readFile(path.join(SRC, file), 'utf8');
  const { code } = await transform(source, { loader: 'js', minify: true });
  await writeFile(path.join(DIST, file), code);
}

async function copyStatic() {
  await Promise.all(
    STATIC_ASSETS.map(asset =>
      cp(path.join(SRC, asset), path.join(DIST, asset), { recursive: true })
    )
  );
}

/* Rasterize favicon.svg → transparent .ico and apple-touch-icon.png.
   Safari ignores SVG favicons; the old .ico had an opaque white matte. */
async function buildFavicons() {
  const svg = await readFile(path.join(SRC, 'favicon.svg'));
  const pngs = await Promise.all(
    [16, 32, 48].map(size =>
      sharp(svg, { density: 288 }).resize(size, size).png().toBuffer()
    )
  );
  const ico = await pngToIco(pngs);
  const apple = await sharp(svg, { density: 288 }).resize(180, 180).png().toBuffer();
  await Promise.all([
    writeFile(path.join(DIST, 'favicon.ico'), ico),
    writeFile(path.join(DIST, 'apple-touch-icon.png'), apple),
  ]);
}

export async function buildAssets() {
  const scripts = ['head.js', 'script.js', 'scene.js', 'faq.js', 'complaints.js', 'sources.js'];
  await Promise.all([...scripts.map(buildJs), buildFavicons(), copyStatic()]);
}
