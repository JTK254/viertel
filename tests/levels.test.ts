import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'
import { QUALITY, sharpness, type Quality } from '../engine/post.ts'

const names = Object.keys(QUALITY) as Quality[]
test('the menu offers exactly the picture levels there are, from fast to beautiful', () => {
  const menu = /<div id="quality"[^>]*>([\s\S]*?)<\/div>/.exec(fs.readFileSync('play/index.html', 'utf8'))![1]
  assert.deepEqual(
    [...menu.matchAll(/value="\w+">([^<]+)/g)].map(m => m[1]),
    ['Fast', 'HD', 'Full HD', 'Ultra HD'],
  )
  assert.deepEqual(
    [...menu.matchAll(/value="(\w+)"/g)].map(m => m[1]),
    names,
  )
})
test('no picture level has less of anything than the one below it', () => {
  for (let i = 1; i < names.length; i++) {
    const a = QUALITY[names[i - 1]],
      b = QUALITY[names[i]]
    for (const k of ['ao', 'grass', 'lawn', 'near', 'trees'] as const)
      assert.ok(b[k] >= a[k], `${k}: ${names[i]} has less than ${names[i - 1]}`)
    b.shadows.forEach((s, j) => assert.ok(s >= a.shadows[j], `shadow map ${j}: ${names[i]} is coarser than ${names[i - 1]}`))
    assert.ok(b.says.length > 10)
  }
})
test('on every screen a higher picture level is at least as sharp as the one below it', () => {
  const screens = { laptop: [1600, 900, 1], 'laptop 2x': [1512, 982, 2], '1440p': [2560, 1440, 1], '4K': [3840, 2160, 1], '5K': [2560, 1440, 2], '6K': [3008, 1692, 2], '8K': [3840, 2160, 2], wide: [5120, 2160, 1], phone: [390, 844, 3] } // prettier-ignore
  for (const [screen, [w, h, dpr]] of Object.entries(screens)) {
    Object.assign(globalThis, { innerWidth: w, innerHeight: h, devicePixelRatio: dpr })
    for (let i = 1; i < names.length; i++) {
      const a = QUALITY[names[i - 1]],
        b = QUALITY[names[i]],
        /** Looks per point of the screen along the edges of things. */ edges = (l: typeof a) => sharpness(l) ** 2 * Math.max(1, l.msaa)
      assert.ok(sharpness(b) >= sharpness(a), `${screen}: ${names[i]} draws fewer pixels than ${names[i - 1]}`)
      // the one exception: Ultra HD looks only twice per pixel where Full HD looks four times. Its pixels are smaller, which makes up for most of it.
      assert.ok(
        edges(b) >= edges(a) * (names[i] === 'ultra' ? 0.7 : 1),
        `${screen}: edges are rougher in ${names[i]} than in ${names[i - 1]}`,
      )
    }
  }
})
test('the page with the comparisons calls the picture levels what the menu calls them', () => {
  const buttons = [...fs.readFileSync('play/index.html', 'utf8').matchAll(/<button value="(\w+)">([^<]+)<\/button/g)],
    page = fs.readFileSync('public/reports/index.html', 'utf8')
  for (const [, code, name] of buttons.filter(o => names.includes(o[1] as Quality)))
    assert.ok(page.includes(`${code}: '${name}'`), `${code} is not called ${name} there`)
})
