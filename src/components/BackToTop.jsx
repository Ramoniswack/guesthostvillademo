'use client'

import { useEffect, useRef, useState } from 'react'
import Icon from './Icons.jsx'
import { scrollToTop } from '../lib/smoothScroll.js'

/** Round "back to top" button; sits above the mobile quick-action bar. */
export default function BackToTop() {
  const [show, setShow] = useState(false)
  const frame = useRef(null)
  useEffect(() => {
    const on = () => {
      if (frame.current !== null) return
      frame.current = requestAnimationFrame(() => {
        frame.current = null
        const next = window.scrollY > 700
        setShow((previous) => previous === next ? previous : next)
      })
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => {
      window.removeEventListener('scroll', on)
      if (frame.current !== null) cancelAnimationFrame(frame.current)
    }
  }, [])
  return (
    <button
      type="button"
      onClick={() => scrollToTop({ immediate: window.matchMedia('(prefers-reduced-motion: reduce)').matches })}
      aria-label="Back to top"
      className={`fixed bottom-24 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-forest text-cream shadow-warm transition-all duration-300 hover:bg-forest-dark md:bottom-6 md:right-6 ${
        show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      <Icon name="arrowUp" className="h-5 w-5" />
    </button>
  )
}
