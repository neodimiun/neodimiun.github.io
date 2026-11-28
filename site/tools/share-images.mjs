// tools/share-images.mjs (DS lead): the link-preview card and the Apple touch icon. Run by hand, never by build.mjs:
//   node tools/share-images.mjs          (npm run share-images; Playwright Chromium, no network)
// 1. card: shell/share/card.html filled with the site's own tokens.css and fonts.css (the self-hosted woff2 as data:
//    URLs), the Fig. 1 final-state poster (the page's own render of the simulated micrograph, widest WebP / PNG) and the
//    site.config.mjs name, role and host; rendered at 1200 × 627 and written as shell/share/share-card.png.
// 2. icon: the header mark (shell/icons.svg #i-mark, as in favicon.svg) in ink, centred on a full-bleed paper square,
//    180 × 180, written opaque (RGB, no alpha) as shell/share/apple-touch-icon.png.
// Both PNGs carry a tEXt "inputs" chunk: the sha256 of everything they are drawn from (shareInputs). build.mjs reads
// it back and warns (fails under --strict) when it no longer matches, so a new name, role, poster or token needs a rerun.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { deflateSync, inflateSync, crc32 } from 'node:zlib'

const C = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(C, p), 'utf8')
export const SHARE = { card: 'shell/share/share-card.png', icon: 'shell/share/apple-touch-icon.png', W: 1200, H: 627, ICON: 180 }
const TEMPLATE = 'shell/share/card.html'
const FONTS = ['archivo-c-115-620.woff2', 'newsreader-c-420.woff2', 'ibm-plex-mono-latin-400-normal.woff2']

// the hero figure's (Fig. 1) final-state poster: its widest WebP / PNG / JPEG, the file og:image used before the card
export function heroPoster(chapterDirs) {
  const dir = join(C, 'chapters', chapterDirs[0]), fig = JSON.parse(readFileSync(join(dir, 'chapter.json'), 'utf8')).figures[0]
  const re = new RegExp(`^${fig.id}-${fig.final}-(\\d+)\\.(webp|png|jpe?g)$`)
  const f = existsSync(join(dir, 'posters')) ? readdirSync(join(dir, 'posters')).filter((x) => re.test(x)).sort((a, b) => +b.match(re)[1] - +a.match(re)[1])[0] : null
  return f ? join(dir, 'posters', f) : null
}
const host = (site) => new URL(site.origin).host
export const shareAlt = (site) => `${site.name}, ${site.role}, ${host(site)}, beside Fig. 1: a simulated micrograph of etched stainless steel, labelled as simulated.`
// everything the two PNGs are drawn from: this tool, the template, tokens, fonts, the mark, the poster and the strings
export function shareInputs(site, poster) {
  const h = createHash('sha256')
  for (const p of ['tools/share-images.mjs', TEMPLATE, 'shell/tokens.css', 'shell/fonts.css', 'shell/icons.svg', ...FONTS.map((f) => `fonts/${f}`)]) h.update(readFileSync(join(C, p)))
  h.update(poster ? readFileSync(poster) : 'no poster')
  h.update(JSON.stringify([site.name, site.role, site.origin]))
  return h.digest('hex').slice(0, 32)
}
// the "inputs" tEXt chunk of a PNG (null when absent)
export function pngInputs(buf) {
  for (let o = 8; o + 8 <= buf.length; ) {
    const len = buf.readUInt32BE(o), type = buf.toString('latin1', o + 4, o + 8)
    if (type === 'tEXt') { const t = buf.toString('latin1', o + 8, o + 8 + len).split('\0'); if (t[0] === 'inputs') return t[1] }
    if (type === 'IDAT' || type === 'IEND') return null
    o += 12 + len
  }
  return null
}

// ------------------------------------------------------------------------------------------------ PNG in / out
// Chromium's screenshots are fast-deflated RGBA; re-encode the icon as RGB (opaque, best filter per row) and the card as
// 8-bit indexed (filter 0, as PNG advises for palettes), both at deflate level 9, so the card stays within budgets.json
// shareCardKB.
const chunk = (type, data) => { const b = Buffer.alloc(12 + data.length), t = Buffer.from(type, 'latin1'); b.writeUInt32BE(data.length, 0); t.copy(b, 4); data.copy(b, 8); b.writeUInt32BE(crc32(Buffer.concat([t, data])), 8 + data.length); return b }
function decode(buf) {
  let w, h, ct, idat = []
  for (let o = 8; o < buf.length; ) {
    const len = buf.readUInt32BE(o), type = buf.toString('latin1', o + 4, o + 8), d = buf.subarray(o + 8, o + 8 + len)
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12] !== 0 || (ct !== 2 && ct !== 6)) throw new Error('unexpected PNG format') }
    if (type === 'IDAT') idat.push(d)
    o += 12 + len
  }
  const n = ct === 6 ? 4 : 3, raw = inflateSync(Buffer.concat(idat)), px = Buffer.alloc(w * h * n), st = w * n
  for (let y = 0; y < h; y++) {
    const f = raw[y * (st + 1)], s = y * (st + 1) + 1
    for (let x = 0; x < st; x++) {
      const a = x >= n ? px[y * st + x - n] : 0, b = y ? px[(y - 1) * st + x] : 0, c = x >= n && y ? px[(y - 1) * st + x - n] : 0
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c)
      px[y * st + x] = (raw[s + x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f]) & 255
    }
  }
  const rgb = Buffer.alloc(w * h * 3)
  for (let i = 0; i < w * h; i++) { if (n === 4 && px[i * 4 + 3] !== 255) throw new Error('screenshot is not opaque'); px.copy(rgb, i * 3, i * n, i * n + 3) }
  return { w, h, rgb }
}
function encode(w, h, px, n, inputs, palette) {
  const st = w * n, out = Buffer.alloc(h * (st + 1)), rows = [0, 1, 2, 3, 4].map(() => Buffer.alloc(st))
  for (let y = 0; y < h; y++) {
    let best = 0, cost = Infinity
    rows.forEach((r, f) => {
      if (palette && f) return
      let sum = 0
      for (let x = 0; x < st; x++) {
        const v = px[y * st + x], a = x >= n ? px[y * st + x - n] : 0, b = y ? px[(y - 1) * st + x] : 0, c = x >= n && y ? px[(y - 1) * st + x - n] : 0
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c)
        r[x] = (v - [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f]) & 255
        sum += r[x] < 128 ? r[x] : 256 - r[x]
      }
      if (sum < cost) { cost = sum; best = f }
    })
    out[y * (st + 1)] = best; rows[best].copy(out, y * (st + 1) + 1)
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = palette ? 3 : 2
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('tEXt', Buffer.from(`inputs\0${inputs}`, 'latin1')),
    ...(palette ? [chunk('PLTE', palette)] : []), chunk('IDAT', deflateSync(out, { level: 9, memLevel: 9 })), chunk('IEND', Buffer.alloc(0))])
}
// 256-colour palette by median cut (deterministic), each pixel mapped to its nearest entry (no dither, so flat paper and
// ink stay flat)
function quantize({ w, h, rgb }) {
  const N = w * h, idx = new Uint32Array(N).map((_, i) => i)
  const boxes = [[0, N]]
  while (boxes.length < 256) {
    let bi = -1, bc = 0, br = 0
    boxes.forEach(([s, e], i) => {
      if (e - s < 2) return
      for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (let k = s; k < e; k++) { const v = rgb[idx[k] * 3 + c]; if (v < lo) lo = v; if (v > hi) hi = v } if (hi - lo > br) { br = hi - lo; bi = i; bc = c } }
    })
    if (bi < 0 || br === 0) break
    const [s, e] = boxes[bi], part = Array.from(idx.subarray(s, e)).sort((a, b) => rgb[a * 3 + bc] - rgb[b * 3 + bc] || a - b)
    idx.set(part, s)
    const m = s + (e - s >> 1)
    boxes.splice(bi, 1, [s, m], [m, e])
  }
  const pal = boxes.map(([s, e]) => [0, 1, 2].map((c) => { let t = 0; for (let k = s; k < e; k++) t += rgb[idx[k] * 3 + c]; return Math.round(t / (e - s)) }))
  const out = Buffer.alloc(N), memo = new Map()
  for (let i = 0; i < N; i++) {
    const key = rgb[i * 3] << 16 | rgb[i * 3 + 1] << 8 | rgb[i * 3 + 2]
    let k = memo.get(key)
    if (k === undefined) {
      let d = Infinity
      pal.forEach(([r, g, b], j) => { const dd = (r - rgb[i * 3]) ** 2 + (g - rgb[i * 3 + 1]) ** 2 + (b - rgb[i * 3 + 2]) ** 2; if (dd < d) { d = dd; k = j } })
      memo.set(key, k)
    }
    out[i] = k
  }
  return { px: out, palette: Buffer.from(pal.flat()) }
}

// ------------------------------------------------------------------------------------------------ render
async function main() {
  const { chromium } = await import('playwright')
  const cfg = await import(pathToFileURL(join(C, 'site.config.mjs')).href)
  const site = cfg.site, poster = heroPoster(cfg.chapters)
  if (!poster) throw new Error('no Fig. 1 final-state poster (WebP / PNG) to draw the card from')
  const inputs = shareInputs(site, poster)
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  const data = (p, type) => `data:${type};base64,${readFileSync(p).toString('base64')}`
  // the page's own @font-face rules (self-hosted woff2 inlined) and tokens; the Google family names are dropped as the
  // self-hosted build drops them (build.mjs css())
  const fonts = read('shell/fonts.css').replace(/\{\{asset:\.\.\/fonts\/([\w.-]+)\}\}/g, (_, f) => data(join(C, 'fonts', f), 'font/woff2'))
  const tokens = read('shell/tokens.css').replace(/(--(?:display|serif|mono):)'(?:Archivo|Newsreader|IBM Plex Mono)',\s*/g, '$1')
  const sym = read('shell/icons.svg').match(/<symbol id="i-mark" viewBox="([^"]+)">([\s\S]*?)<\/symbol>/)
  const fill = { fonts, tokens, poster: data(poster, poster.endsWith('.png') ? 'image/png' : poster.endsWith('.webp') ? 'image/webp' : 'image/jpeg'),
    name: esc(site.name), role: esc(site.role), host: esc(host(site)), markViewBox: sym[1], mark: sym[2] }
  const card = read(TEMPLATE).replace(/%%(\w+)%%/g, (all, k) => { if (!(k in fill)) throw new Error(`card.html: unknown slot ${all}`); return fill[k] })
  const glyphs = JSON.parse(read('tools/glyphs.json'))
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: SHARE.W, height: SHARE.H }, deviceScaleFactor: 1 })
    await page.setContent(card, { waitUntil: 'load' })
    // every face the card uses must have loaded, and every character must be in its face (no system fallback)
    const res = await page.evaluate(async () => {
      await document.fonts.ready
      const faces = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family.replace(/"/g, '')} ${f.weight} ${f.style}`)
      const text = [...document.querySelectorAll('body *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()))
        .map((e) => { const c = getComputedStyle(e); return { t: c.textTransform === 'uppercase' ? e.textContent.toUpperCase() : e.textContent, fam: c.fontFamily, w: c.fontWeight } })
      const img = document.querySelector('img')
      return { faces, text, img: img.complete && img.naturalWidth }
    })
    for (const f of ['Archivo C 620 normal', 'Newsreader C 420 normal', 'Plex Mono C 400 normal']) if (!res.faces.includes(f)) throw new Error(`card: face not loaded: ${f} (loaded: ${res.faces.join(', ')})`)
    if (!res.img) throw new Error('card: the poster did not load')
    for (const { t, fam, w } of res.text) {
      const set = new Set(fam.includes('Plex Mono') ? glyphs[+w >= 500 ? 'mono500' : 'mono'] : fam.includes('Newsreader') ? glyphs.serif : glyphs.display)
      const miss = [...t].filter((ch) => ch.trim() && !set.has(ch.codePointAt(0)))
      if (miss.length) throw new Error(`card: "${miss.join('')}" not in the ${fam.split(',')[0]} cmap (tools/glyphs.json)`)
    }
    const shot = decode(await page.screenshot({ type: 'png' }))
    const q = quantize(shot)
    const cardPng = encode(shot.w, shot.h, q.px, 1, inputs, q.palette)
    const maxKB = JSON.parse(read('tools/budgets.json')).shareCardKB
    if (cardPng.length > maxKB * 1024) throw new Error(`card: ${(cardPng.length / 1024).toFixed(1)} KB > ${maxKB} KB (tools/budgets.json shareCardKB)`)
    writeFileSync(join(C, SHARE.card), cardPng)
    console.log(`${SHARE.card}: ${shot.w} × ${shot.h}, ${q.palette.length / 3} colours, ${(cardPng.length / 1024).toFixed(1)} KB`)
    // the touch icon: opaque paper square (iOS rounds the corners itself), the mark at 70 % of the side
    const tok = (k) => tokens.match(new RegExp(`--${k}:(#[0-9A-Fa-f]{3,8})`))[1]
    await page.setViewportSize({ width: SHARE.ICON, height: SHARE.ICON })
    await page.setContent(`<!doctype html><style>html,body{margin:0;width:${SHARE.ICON}px;height:${SHARE.ICON}px;background:${tok('paper')}}svg{display:block;position:absolute;inset:15%;width:70%;height:70%;color:${tok('ink')}}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="${sym[1]}">${sym[2]}</svg>`)
    const icon = decode(await page.screenshot({ type: 'png' }))
    const iconPng = encode(icon.w, icon.h, icon.rgb, 3, inputs)
    writeFileSync(join(C, SHARE.icon), iconPng)
    console.log(`${SHARE.icon}: ${icon.w} × ${icon.h}, RGB, ${(iconPng.length / 1024).toFixed(1)} KB`)
  } finally { await browser.close() }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main()
