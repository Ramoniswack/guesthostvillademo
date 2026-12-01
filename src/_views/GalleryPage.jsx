'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Icon from '../components/Icons.jsx'
import { PageHero } from '../components/ui.jsx'
import { gallery } from '../data/gallery.js'
import { backendMediaUrl, useBackendData } from '../lib/backend.jsx'
import { lockScroll } from '../lib/smoothScroll.js'

function categoryFor(photo) {
  if (photo.category) return photo.category
  return /room|bed|interior/i.test(`${photo.alt} ${photo.src}`) ? 'Rooms' : 'Villa & grounds'
}

export default function GalleryPage() {
  const backend = useBackendData()
  const photos = backend?.home?.gallery?.length ? backend.home.gallery : gallery
  const categories = useMemo(
    () => ['All photos', ...new Set(photos.map(categoryFor))],
    [photos],
  )
  const [activeCategory, setActiveCategory] = useState('All photos')
  const [activeIndex, setActiveIndex] = useState(null)
  const closeRef = useRef(null)
  const triggerRef = useRef(null)
  const totalRef = useRef(photos.length)
  totalRef.current = photos.length
  const isOpen = activeIndex !== null
  const visiblePhotos = activeCategory === 'All photos'
    ? photos
    : photos.filter((photo) => categoryFor(photo) === activeCategory)

  const close = useCallback(() => setActiveIndex(null), [])
  const move = useCallback((direction) => {
    setActiveIndex((index) => index === null
      ? index
      : (index + direction + totalRef.current) % totalRef.current)
  }, [])

  useEffect(() => {
    if (!isOpen) return undefined

    lockScroll(true)
    closeRef.current?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') close()
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
      if (event.key === 'Tab') {
        const controls = document.querySelectorAll('[data-gallery-dialog] button')
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      lockScroll(false)
      triggerRef.current?.focus()
    }
  }, [isOpen, close, move])

  const photo = activeIndex === null ? null : photos[activeIndex]

  return (
    <>
      <PageHero
        eyebrow="G’Host Villa · Sarangkot"
        title="A closer look around the villa."
        text="Explore the rooms, gardens and hillside setting through photographs of the property."
        image="/images/day-aerial.webp"
        position="50% 58%"
        compact
      />

      <section aria-label="Property photo gallery" className="bg-white section-y">
        <div className="wrap">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
            <p className="max-w-xl text-sm leading-relaxed text-forest/70">
              Browse the spaces at your own pace. Select a photograph to view it full size.
            </p>
            <div role="group" className="flex flex-wrap gap-2" aria-label="Filter photos by category">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  aria-pressed={activeCategory === category}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-10 border px-4 text-sm font-semibold transition-colors ${
                    activeCategory === category
                      ? 'border-forest bg-forest text-white'
                      : 'border-forest/20 bg-white text-forest hover:border-forest'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {visiblePhotos.map((item) => {
              const photoIndex = photos.indexOf(item)
              return (
                <button
                  key={`${item.src}-${photoIndex}`}
                  type="button"
                  aria-label={`Open photo: ${item.alt}`}
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget
                    setActiveIndex(photoIndex)
                  }}
                  className="group mb-4 block w-full break-inside-avoid overflow-hidden bg-forest-dark text-left"
                >
                  <img
                    src={backendMediaUrl(item.src)}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] ${
                      photoIndex % 3 === 0 ? 'aspect-[4/5]' : photoIndex % 3 === 1 ? 'aspect-[5/4]' : 'aspect-[4/3]'
                    }`}
                  />
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {photo && (
        <div
          data-gallery-dialog
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${activeIndex + 1} of ${photos.length}`}
          className="fixed inset-0 z-[60] grid place-items-center bg-forest-dark/95 p-4 sm:p-8"
          onClick={close}
        >
          <figure className="relative flex max-h-full max-w-6xl flex-col items-center" onClick={(event) => event.stopPropagation()}>
            <img
              src={backendMediaUrl(photo.src)}
              alt={photo.alt}
              fetchPriority="high"
              decoding="async"
              className="max-h-[78svh] max-w-full object-contain"
            />
            <figcaption className="mt-4 max-w-3xl text-center text-sm text-white/85">
              {photo.alt} <span className="ml-2 text-white/55">{activeIndex + 1} / {photos.length}</span>
            </figcaption>
          </figure>

          <button
            ref={closeRef}
            type="button"
            aria-label="Close photo"
            onClick={close}
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center bg-white text-forest transition-colors hover:bg-sun"
          >
            <Icon name="close" />
          </button>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={(event) => {
              event.stopPropagation()
              move(-1)
            }}
            className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center bg-white text-forest transition-colors hover:bg-sun sm:left-6"
          >
            <Icon name="chevronL" />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={(event) => {
              event.stopPropagation()
              move(1)
            }}
            className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center bg-white text-forest transition-colors hover:bg-sun sm:right-6"
          >
            <Icon name="chevronR" />
          </button>
        </div>
      )}
    </>
  )
}
