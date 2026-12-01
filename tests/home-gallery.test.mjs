import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = (path) => readFileSync(path, 'utf8')

test('homepage puts the verified reviews and rating after the property sections', () => {
  const home = read('src/components/HomeEditorial.jsx')
  const location = home.indexOf('Location, Map, Quick FAQ')
  const contact = home.indexOf('<CtaBanner />')
  const reviews = home.indexOf('aria-label="Guest ratings and reviews"')

  assert.ok(location >= 0 && location < contact && contact < reviews)
  assert.match(home, /currentSite\.reviewRating \?\? 4\.5/)
  assert.match(home, /currentSite\.reviewCountLabel \|\| '379\+'/)
  assert.match(home, /currentReviews\.map/)
  assert.match(home, /currentGallery\.slice\(0, 4\)/)
  assert.match(home, /href="\/gallery"/)
  assert.match(home, /Facilities & experiences/)
  assert.match(home, /Outdoor BBQ/)
  assert.match(home, /Evening bonfire/)
})

test('gallery route reuses property photos and supports filtered keyboard lightbox viewing', () => {
  const page = read('src/_views/GalleryPage.jsx')
  const route = read('src/app/gallery/page.jsx')
  const photos = read('src/data/gallery.js')

  assert.match(route, /GalleryPage/)
  assert.match(page, /backend\?\.home\?\.gallery/)
  assert.match(page, /categoryFor/)
  assert.match(page, /setActiveCategory/)
  assert.match(page, /aria-modal="true"/)
  assert.match(page, /event\.key === 'Escape'/)
  assert.match(page, /event\.key === 'ArrowLeft'/)
  assert.match(page, /event\.key === 'ArrowRight'/)
  assert.match(page, /loading="lazy"/)
  assert.match(photos, /category: 'Rooms'/)
})

test('scroll controls use the branded arrow and avoid long scroll animations', () => {
  const backToTop = read('src/components/BackToTop.jsx')
  const smoothScroll = read('src/lib/smoothScroll.js')
  const site = read('src/data/site.js')

  assert.match(backToTop, /name="arrowUp"/)
  assert.doesNotMatch(backToTop, /name="leaf"/)
  assert.match(backToTop, /scrollToTop/)
  assert.match(smoothScroll, /duration: 0\.8/)
  assert.match(site, /to: '\/gallery', label: 'Gallery'/)
})
