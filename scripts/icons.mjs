// Génère l'icône de l'appli et les écrans de démarrage iOS (style crème & cobalt).
// Lancer avec : node scripts/icons.mjs
import sharp from 'sharp'
import opentype from 'opentype.js'
import { readFileSync, writeFileSync } from 'node:fs'

const CREAM = '#f6efe2'
const COBALT = '#0b2fa0'
const mascot = readFileSync('src/components/Mascot.tsx', 'utf8').match(/MASCOT_SVG = `([\s\S]*?)`/)[1].replaceAll('currentColor', CREAM)
const display = opentype.parse(readFileSync('node_modules/@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-800-normal.woff').buffer)
const script = opentype.parse(readFileSync('node_modules/@fontsource/caveat/files/caveat-latin-700-normal.woff').buffer)

// Texte → tracé vectoriel centré (pas besoin que la police soit installée).
function text(font, str, cx, baseline, size, letter = 0) {
  let w = 0
  const glyphs = font.stringToGlyphs(str)
  glyphs.forEach((g) => (w += (g.advanceWidth / font.unitsPerEm) * size + letter))
  w -= letter
  let x = cx - w / 2
  let d = ''
  for (const g of glyphs) {
    d += g.getPath(x, baseline, size).toPathData(2)
    x += (g.advanceWidth / font.unitsPerEm) * size + letter
  }
  return `<path d="${d}" fill="${CREAM}"/>`
}

const mascotAt = (x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="20 0 180 180">${mascot}</svg>`

const icon = (size, pad) => {
  const s = size * (1 - pad * 2) * 1.05
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="${COBALT}"/>${mascotAt((size - s) / 2, (size - s) / 2 + size * 0.03, s)}</svg>`
}
const png = (svg, file, w, h) => sharp(Buffer.from(svg)).resize(w, h).png({ palette: true, quality: 95 }).toFile(file)

await png(icon(512, 0.08), 'public/icons/icon-512.png', 512, 512)
await png(icon(512, 0.08), 'public/icons/icon-192.png', 192, 192)
await png(icon(512, 0.2), 'public/icons/maskable-512.png', 512, 512)
await png(icon(512, 0.08), 'public/apple-touch-icon.png', 180, 180)
writeFileSync('public/favicon.svg', icon(64, 0.06))

// Écrans de démarrage iOS (portrait) : [largeur, hauteur, largeur CSS, hauteur CSS, densité]
const screens = [
  [1320, 2868, 440, 956, 3], [1206, 2622, 402, 874, 3], [1290, 2796, 430, 932, 3], [1179, 2556, 393, 852, 3],
  [1284, 2778, 428, 926, 3], [1170, 2532, 390, 844, 3], [1125, 2436, 375, 812, 3], [1242, 2688, 414, 896, 3],
  [828, 1792, 414, 896, 2], [1080, 2340, 360, 780, 3], [750, 1334, 375, 667, 2],
]
const links = []
for (const [w, h, cw, ch, dpr] of screens) {
  const big = w * 0.21
  const m = w * 0.6
  const top = (h - (big * 0.95 + m + w * 0.2)) / 2
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <rect width="${w}" height="${h}" fill="${COBALT}"/>
  ${text(display, 'COACH', w / 2, top + big * 0.72, big, -w * 0.004)}
  ${mascotAt((w - m) / 2, top + big * 0.95, m)}
  ${text(script, 'un peu mieux,', w / 2, top + big * 0.95 + m + w * 0.07, w * 0.075)}
  ${text(script, 'chaque jour', w / 2, top + big * 0.95 + m + w * 0.16, w * 0.075)}
</svg>`
  const name = `splash-${w}x${h}.png`
  await png(svg, `public/splash/${name}`, w, h)
  links.push(`<link rel="apple-touch-startup-image" media="(device-width: ${cw}px) and (device-height: ${ch}px) and (-webkit-device-pixel-ratio: ${dpr}) and (orientation: portrait)" href="%BASE_URL%splash/${name}" />`)
}
writeFileSync('scripts/splash-links.html', links.join('\n    '))
console.log('icônes et écrans de démarrage générés')
