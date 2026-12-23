// Generates the wordmark outlines, fonts and placeholder garment art. Run once: npm run art
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import sharp from 'sharp';

const root = new URL('..', import.meta.url);
const at = (p) => new URL(p, root);

copyFileSync(at('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'), at('assets/archivo.woff2'));
copyFileSync(at('node_modules/@fontsource/pinyon-script/files/pinyon-script-latin-400-normal.woff2'), at('assets/pinyon-script.woff2'));

const buf = readFileSync(at('node_modules/@fontsource/pinyon-script/files/pinyon-script-latin-400-normal.woff'));
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const glyphs = font.getPaths('Valenzo', 0, 200, 200).map((p) => p.toPathData(1));
const box = font.getPath('Valenzo', 0, 200, 200).getBoundingBox();
const view = [box.x1 - 4, box.y1 - 4, box.x2 - box.x1 + 8, box.y2 - box.y1 + 8].map(Math.round);
writeFileSync(at('src/stage/wordmark.js'), `export const viewBox = ${JSON.stringify(view)};\nexport const glyphs = ${JSON.stringify(glyphs)};\n`);
writeFileSync(
  at('snippets/wordmark.liquid'),
  `{% doc %}\n  Valenzo script wordmark, drawn in the current text colour.\n\n  @example\n  {% render 'wordmark' %}\n{% enddoc %}\n<svg class="wordmark" viewBox="${view.join(' ')}" fill="currentColor" aria-hidden="true" focusable="false"><path d="${glyphs.join('')}"/></svg>\n`,
);

const mirror = (inner) => `${inner}<g transform="matrix(-1 0 0 1 800 0)">${inner}</g>`;
const body = 'M300 232C255 246 212 262 190 288L204 500Q205 524 226 526L574 526Q595 524 596 500L610 288C588 262 545 246 500 232C480 262 440 276 400 276C360 276 320 262 300 232Z';
const sleeve = 'M212 268C164 290 138 362 118 442C104 496 112 524 138 534L196 540C218 520 226 468 232 420L244 300Z';
const legs = 'M268 604L532 604C548 760 594 980 614 1150Q512 1178 424 1158C420 1000 408 850 400 752C392 850 380 1000 376 1158Q288 1178 186 1150C206 980 252 760 268 604Z';

const hoodie = `
  ${mirror(`<path d="${sleeve}" fill="url(#s)"/>
    <path d="M150 420C160 470 178 500 200 512M136 470C150 500 168 516 186 524M176 330C186 380 200 410 224 430" class="d"/>
    <path d="M128 440C132 400 150 350 172 318" class="l"/>
    <path d="M134 530L200 538L196 572Q164 580 136 568Z" fill="url(#c)"/><path d="M146 536v34M158 537v36M170 538v37M182 539v34" class="r"/>`)}
  <path d="${body}" fill="url(#c)"/>
  ${mirror(`<path d="M232 300C226 370 236 440 226 500M300 300C280 330 262 350 236 366M262 520C270 490 262 470 250 452" class="d"/>
    <path d="M262 330C252 390 262 430 254 480" class="l"/>
    <path d="M392 400L306 400L262 496L268 522L392 522Z" fill="#000" fill-opacity=".07"/><path d="M306 400L262 496" class="e"/><path d="M306 400L392 400" class="t"/>
    <path d="M214 270C236 330 238 420 230 500" class="t"/>`)}
  <path d="M212 520L588 520L584 560Q400 572 216 560Z" fill="url(#c)"/>
  <path d="${Array.from({ length: 30 }, (_, i) => `M${224 + i * 12} 524v36`).join('')}" class="r"/>
  <path d="M400 56C326 56 286 122 292 192C295 230 330 270 400 284C470 270 505 230 508 192C514 122 474 56 400 56Z" fill="url(#h)"/>
  <path d="M400 96C350 96 326 142 332 188C337 228 372 256 400 266C428 256 463 228 468 188C474 142 450 96 400 96Z" fill="url(#i)"/>
  <path d="M400 96C350 96 326 142 332 188C337 228 372 256 400 266C428 256 463 228 468 188C474 142 450 96 400 96Z" class="t"/>
  <path d="M400 266V566" stroke="#0b0b0b" stroke-opacity=".55" stroke-width="9"/><path d="M400 266V566" stroke="#d8d6d0" stroke-width="3.4" stroke-dasharray="3 2.4"/>
  <path d="M396 278h8v22h-8z" fill="#e8e6e0"/>`;

const pants = `
  <path d="${legs}" fill="url(#p)"/>
  ${mirror(`<path d="M300 660C290 780 262 930 246 1120M340 640C344 800 326 960 322 1140M376 700C372 800 356 900 352 1000" class="d"/>
    <path d="M282 720C272 840 236 1000 222 1110M322 760C318 900 300 1010 292 1120" class="l"/>
    <path d="M278 640C296 660 300 690 290 730" class="e"/><path d="M187 1136Q288 1164 377 1144" class="t"/>`)}
  <path d="M400 640V752" class="e"/>
  <path d="M268 578Q400 566 532 578L534 612Q400 622 266 612Z" fill="url(#c)"/>
  <path d="${Array.from({ length: 24 }, (_, i) => `M${276 + i * 10.8} 576v36`).join('')}" class="r"/>
  <path d="M388 606C378 650 384 690 380 716M412 606C424 650 416 680 420 704" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>`;

const defs = (c) => `<defs>
  <linearGradient id="c" x1="0" x2="1"><stop stop-color="${c.lo}"/><stop offset=".3" stop-color="${c.mid}"/><stop offset=".55" stop-color="${c.hi}"/><stop offset="1" stop-color="${c.lo}"/></linearGradient>
  <linearGradient id="s" x1="0" y1="0" x2="1" y2=".5"><stop stop-color="${c.hi}"/><stop offset=".5" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.lo}"/></linearGradient>
  <linearGradient id="p" x1="0" x2="1"><stop stop-color="${c.lo}"/><stop offset=".22" stop-color="${c.hi}"/><stop offset=".47" stop-color="${c.lo}"/><stop offset=".53" stop-color="${c.lo}"/><stop offset=".76" stop-color="${c.hi}"/><stop offset="1" stop-color="${c.lo}"/></linearGradient>
  <radialGradient id="h" cy=".25"><stop stop-color="${c.hi}"/><stop offset="1" stop-color="${c.lo}"/></radialGradient>
  <radialGradient id="i" cy=".7"><stop stop-color="${c.lo}"/><stop offset="1" stop-color="${c.in}"/></radialGradient>
  <filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
  <filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="4" result="n"/>
    <feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 0 0 0 -.38" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="k"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="k"/></feMerge></filter>
</defs><style>.d,.l,.r,.e,.t{fill:none;stroke-linecap:round}.d{stroke:#000;stroke-opacity:${c.shade};stroke-width:15;filter:url(#b)}.l{stroke:#fff;stroke-opacity:${c.light};stroke-width:13;filter:url(#b)}.r{stroke:#000;stroke-opacity:.16;stroke-width:2}.e{stroke:#000;stroke-opacity:.38;stroke-width:3}.t{stroke:#000;stroke-opacity:.2;stroke-width:1.6;stroke-dasharray:5 3}</style>`;

const colours = {
  chocolate: { hi: '#6d4433', mid: '#583324', lo: '#3a2017', in: '#170b07', shade: 0.42, light: 0.13 },
  pink: { hi: '#f7d6df', mid: '#efc0cd', lo: '#d79fb0', in: '#8a5a68', shade: 0.17, light: 0.4 },
  'off-white': { hi: '#f6f3ea', mid: '#e9e5d9', lo: '#cbc6b8', in: '#837e72', shade: 0.15, light: 0.5 },
  black: { hi: '#303033', mid: '#1c1c1f', lo: '#0d0d0f', in: '#020202', shade: 0.6, light: 0.13 },
  grey: { hi: '#c9cacd', mid: '#b2b4b8', lo: '#8d8f95', in: '#46484d', shade: 0.2, light: 0.35 },
};

const draw = (c, viewBox, art) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${viewBox.split(' ')[2]}" height="${viewBox.split(' ')[3]}">${defs(c)}<g filter="url(#f)">${art}</g></svg>`);
mkdirSync(at('preview/media'), { recursive: true });
const file = (path) => fileURLToPath(at(path));
const save = (svg, path) => sharp(svg).webp({ quality: 84 }).toFile(file(path));

await Promise.all(Object.entries(colours).flatMap(([name, c]) => [
  save(draw(c, '0 0 800 1220', pants + hoodie), `assets/look-${name}.webp`),
  save(draw(c, '50 10 700 620', hoodie), `preview/media/hoodie-${name}.webp`),
  save(draw(c, '100 540 600 660', pants), `preview/media/pants-${name}.webp`),
]));

// Default share image and browser tab icon, used until the merchant uploads their own.
const looks = ['off-white', 'chocolate', 'black', 'grey', 'pink'];
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#2b2c30' } })
  .composite(await Promise.all(looks.map(async (name, i) => ({ input: await sharp(file(`assets/look-${name}.webp`)).resize({ height: 570 }).png().toBuffer(), left: 1200 / 2 - 187 + (i - 2) * 228, top: 45 }))))
  .jpeg({ quality: 86 }).toFile(file('assets/share.jpg'));
const mark = font.getPath('V', 0, 0, 150);
const edge = mark.getBoundingBox();
const [w, h] = [edge.x2 - edge.x1, edge.y2 - edge.y1];
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><rect width="180" height="180" fill="#0a0a0b"/><g transform="translate(90 90) scale(${128 / Math.max(w, h)}) translate(${-edge.x1 - w / 2} ${-edge.y1 - h / 2})"><path d="${mark.toPathData(1)}" fill="#f5f5f4" stroke="#f5f5f4" stroke-width="2"/></g></svg>`)).png().toFile(file('assets/tab-icon.png'));
