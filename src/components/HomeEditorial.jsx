'use client'

import { lucideByName } from '../lib/lucideByName'
import { useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import {
  ArrowRight, Bath, BedDouble, Car, Check, CheckCircle2, Clock, Coffee, Flame, MapPin, MessageCircle, ShieldCheck, Star, Utensils, Wifi,
} from 'lucide-react'
import { faqs } from '../data/faq.js'
import { rooms } from '../data/rooms.js'
import { reviews } from '../data/reviews.js'
import { directionsLink, mapEmbed, site, stats } from '../data/site.js'
import { gallery } from '../data/gallery.js'
import CtaBanner from './CtaBanner.jsx'
import RoomCard from './RoomCard.jsx'
import { Button, Reveal, StaggerGrid, StaggerItem } from './ui.jsx'
import { backendMediaUrl, useBackendData } from '../lib/backend.jsx'

const trustBadges = [
  { name: 'Google', detail: `${site.reviewRating}★ · ${site.reviewCountLabel} reviews`, href: site.social.tripadvisor },
  { name: 'eSewa Hotels', detail: 'Verified listing', href: site.social.esewa },
  { name: 'MakeMyTrip', detail: 'Listed partner', href: site.social.makemytrip },
]

const directBenefits = [
  { icon: CheckCircle2, label: 'Best direct rate' },
  { icon: MessageCircle, label: 'Instant WhatsApp reply' },
  { icon: ShieldCheck, label: 'Free cancellation (48h)' },
]

const amenities = [
  { icon: Wifi, label: 'Free Wi-Fi' },
  { icon: Bath, label: 'Hot water' },
  { icon: Car, label: 'Free parking' },
  { icon: Coffee, label: 'Breakfast included' },
  { icon: Clock, label: 'Check-in 2 PM' },
  { icon: Utensils, label: 'Pyramid restro & bar' },
]

const stayIds = [
  'mountain-view-room',
  'city-view-room',
  'villa-top-floor',
  'suite',
  'pyramid-dome-house',
  'whole-villa',
]

const pillars = [
  {
    tag: 'Stay',
    title: 'Hilltop rooms & villa floors',
    text: 'Private rooms in the dome, a 2BHK top floor or the whole 7-BHK estate for up to 24 guests.',
    bullets: ['Attached hot-water bathrooms', 'Daily breakfast included on BB'],
    image: '/images/room-couple.webp',
    href: '/rooms',
    link: 'Browse stays',
  },
  {
    tag: 'Dine',
    title: 'Pyramid restro & bottle bar',
    text: 'Slow breakfasts, Nepali & Newari dishes, wood-fired plates and sunset drinks overlooking the valley.',
    bullets: ['Open daily · 7:00 AM – 10:00 PM', 'Optional MAP meal plan (+NPR 550 pp)'],
    image: '/images/pyramid.webp',
    href: '/menu',
    link: 'See the menu',
  },
  {
    tag: 'Gather',
    title: 'Garden lawns & private events',
    text: 'Open lawns, outdoor BBQ fireplace and flexible spaces for birthdays, reunions and retreats.',
    bullets: ['Garden seating & bonfire setup', 'Tailored group & buyout packages'],
    image: '/images/garden.webp',
    href: '/packages',
    link: 'View packages',
  },
]

const facilities = [
  {
    icon: BedDouble,
    title: 'Rooms & private stays',
    text: 'Choose a room, villa floor or a private group stay, with options for couples and larger gatherings.',
    image: '/images/room-couple.webp',
    imageAlt: 'Guest room with a double bed at G’Host Villa',
    href: '/rooms',
    link: 'Explore rooms',
  },
  {
    icon: Flame,
    title: 'Outdoor BBQ',
    text: 'Gather around the outdoor BBQ fireplace in the garden for a relaxed group meal.',
    image: '/images/garden.webp',
    imageAlt: 'Garden lawns at G’Host Villa, where the outdoor BBQ fireplace is set up',
    href: '/packages',
    link: 'Explore group stays',
    featured: true,
  },
  {
    icon: Flame,
    title: 'Evening bonfire',
    text: 'Bonfire setups can be arranged for group stays, celebrations and private events.',
    image: '/images/night-aerial.webp',
    imageAlt: 'G’Host Villa lit up in the evening above Pokhara',
    href: '/packages',
    link: 'Plan a gathering',
    featured: true,
  },
  {
    icon: Utensils,
    title: 'Pyramid restro & bar',
    text: 'Enjoy breakfast, Nepali and Newari dishes, and drinks at the on-site pyramid restaurant and bar.',
    image: '/images/pyramid.webp',
    imageAlt: 'The pyramid-roof restaurant building at G’Host Villa',
    href: '/menu',
    link: 'See the menu',
  },
]

export default function HomeEditorial() {
  const backend = useBackendData()
  const editorial = backend?.home?.editorial
  const currentSite = backend?.site ?? site
  const currentStats = backend?.stats?.length ? backend.stats : stats
  const currentTrustBadges = backend?.trustBadges?.length ? backend.trustBadges : trustBadges
  const currentBenefits = backend?.home?.directBenefits?.length
    ? backend.home.directBenefits.map((item, index) => ({
        ...item,
        icon: lucideByName(item.icon, [CheckCircle2, MessageCircle, ShieldCheck][index] ?? CheckCircle2),
      }))
    : directBenefits
  const currentAmenities = backend?.home?.amenities?.length
    ? backend.home.amenities.map((item, index) => ({
        ...item,
        icon: lucideByName(item.icon, [Wifi, Bath, Car, Coffee, Clock, Utensils][index] ?? CheckCircle2),
      }))
    : amenities
  const currentPillars = backend?.home?.pillars?.length ? backend.home.pillars : pillars
  const currentGallery = backend?.home?.gallery?.length
    ? backend.home.gallery
    : gallery
  const currentReviews = backend?.home?.reviews?.length ? backend.home.reviews : reviews
  const currentFaqs = backend?.faq?.faqs?.length ? backend.faq.faqs : faqs
  const backendRooms = backend?.stays?.rooms
  const featuredStayIds = editorial?.stays?.featuredStayIds?.length
    ? editorial.stays.featuredStayIds
    : stayIds
  const currentDirectionsLink = currentSite.directionsLink ?? directionsLink
  const currentMapEmbed = currentSite.mapEmbed ?? mapEmbed
  const showcaseVideoRef = useRef(null)

  const allFeaturedStays = useMemo(() => {
    const availableRooms = backendRooms?.length ? backendRooms : rooms
    return featuredStayIds.map((id) => availableRooms.find((room) => room.id === id)).filter(Boolean)
  }, [backendRooms, featuredStayIds])
  useEffect(() => {
    const video = showcaseVideoRef.current
    if (!video || !('IntersectionObserver' in window)) return undefined

    let isVisible = false
    const syncPlayback = () => {
      if (isVisible && !document.hidden) video.play().catch(() => {})
      else video.pause()
    }
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      syncPlayback()
    }, { threshold: 0.1 })
    observer.observe(video)
    document.addEventListener('visibilitychange', syncPlayback)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncPlayback)
      video.pause()
    }
  }, [])

  return (
    <div className="bg-white">
      {/* 2 · Editorial Intro: Stay, dine & gather (Collage Left, Content Right) */}
      <section className="bg-white section-y">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-20">
          {/* Left: Asymmetric Curvy Photo Collage + 2 Overlapping Stat Cards */}
          <Reveal>
            <div className="grid grid-cols-2 items-start gap-4 sm:gap-6">
              {/* Left sub-column: Top portrait photo with top-left stat card + Bottom landscape photo */}
              <div className="space-y-4 sm:space-y-6">
                <div className="relative pl-3 pt-4 sm:pl-5 sm:pt-5">
                  <div className="overflow-hidden rounded-[24px] shadow-soft">
                    <img
                      src={backendMediaUrl(editorial?.intro?.imageMain || '/images/day-aerial.webp')}
                      alt={editorial?.intro?.imageMainAlt || 'G’Host Villa buildings on the forested ridge above Pokhara'}
                      className="h-56 w-full object-cover object-[50%_58%] sm:h-68"
                    />
                  </div>
                  <div className="absolute left-0 top-0 rounded-2xl border border-forest/10 bg-white px-5 py-3.5 text-forest shadow-[0_16px_36px_rgba(20,41,29,0.14)] sm:px-6 sm:py-4">
                    <p className="font-display text-2xl font-bold leading-none sm:text-3xl">
                      {(Number(editorial?.intro?.badgeNumber) || 20)}{editorial?.intro?.badgeSuffix || 'm'}
                    </p>
                    <p className="mt-1.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-forest/65">
                      {editorial?.intro?.badgeLabel || 'Above Lakeside'}
                    </p>
                  </div>
                </div>

                <div className="ml-3 overflow-hidden rounded-[24px] shadow-soft sm:ml-5">
                  <img
                    src={backendMediaUrl(editorial?.intro?.imageGarden || '/images/garden.webp')}
                    alt={editorial?.intro?.imageGardenAlt || 'Garden lawns and seating at G’Host Villa'}
                    loading="lazy"
                    className="h-36 w-full object-cover sm:h-44"
                  />
                </div>
              </div>

              {/* Right sub-column: Tall portrait photo with bottom-center stat card */}
              <div className="relative mt-8 pb-8 sm:mt-10 sm:pb-9">
                <div className="overflow-hidden rounded-[24px] shadow-soft">
                  <img
                    src={backendMediaUrl(editorial?.intro?.imagePyramid || '/images/pyramid.webp')}
                    alt={editorial?.intro?.imagePyramidAlt || 'Crystal Pyramid Dome House and restaurant'}
                    loading="lazy"
                    className="h-80 w-full object-cover sm:h-[26rem]"
                  />
                </div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-2xl border border-forest/10 bg-white px-6 py-3.5 text-center text-forest shadow-[0_16px_36px_rgba(20,41,29,0.14)] sm:px-8 sm:py-4">
                  <p className="font-display text-2xl font-bold leading-none sm:text-3xl">
                    24 max
                  </p>
                  <p className="mt-1.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-forest/65">
                    Guest Capacity
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Right: Left-Aligned Editorial Content Matching Reference Image */}
          <Reveal className="max-w-lg">
            <span className="inline-flex items-center rounded-full border border-forest/30 px-4 py-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-forest">
              {editorial?.intro?.eyebrow || 'A hilltop hideaway · Pokhara'}
            </span>
            <h2 className="mt-5 font-display font-semibold uppercase text-forest type-section">
              {editorial?.intro?.title || 'Stay, dine & gather.'}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-forest/75 sm:text-base">
              {editorial?.intro?.paragraph1 || 'G’Host Villa brings crisp mountain air, warm rooms and easy hospitality together along the Sarangkot ridge—just 20 minutes above Lakeside Pokhara.'}
            </p>

            {/* Feature Checklist (from reference image) + Horizontally-Expanding Amenity Icons */}
            <ul className="mt-6 space-y-2.5 text-sm font-medium text-forest/85">
              {currentBenefits.map(({ label }) => (
                <li key={label} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-forest" strokeWidth={2.4} aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>

            <ul
              aria-label="Villa features"
              className="mt-6 flex flex-wrap items-center justify-start gap-2"
            >
              {currentAmenities.map(({ icon: Ico, label }) => (
                <li key={label}>
                  <button
                    type="button"
                    aria-label={label}
                    className="group inline-flex h-10 items-center rounded-full border border-forest/15 bg-white px-3 text-forest shadow-xs transition-all duration-300 hover:border-sun hover:bg-sun hover:px-3.5 hover:text-forest-dark focus-visible:border-sun focus-visible:bg-sun focus-visible:px-3.5 focus-visible:text-forest-dark focus-visible:outline-none"
                  >
                    <Ico className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="max-w-0 overflow-hidden whitespace-nowrap text-xs font-semibold opacity-0 transition-all duration-300 group-hover:ml-2 group-hover:max-w-[11rem] group-hover:opacity-100 group-focus-visible:ml-2 group-focus-visible:max-w-[11rem] group-focus-visible:opacity-100">
                      {label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Button
                variant="solid"
                className="w-full sm:w-auto"
                href={editorial?.intro?.primaryCtaHref || '/rooms'}
              >
                {editorial?.intro?.primaryCtaLabel || 'Explore rooms'}
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3 · Stay Collection */}
      <section className="border-t border-forest/10 bg-white section-y">
        <div className="wrap">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <Reveal>
              <p className="label">{editorial?.stays?.eyebrow || 'Stay collection'}</p>
              <h2 className="mt-2 font-display font-semibold text-forest type-section">
                {editorial?.stays?.title || 'Find a space that fits your plans.'}
              </h2>
            </Reveal>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={editorial?.stays?.viewAllHref || '/rooms'}
                className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 bg-white px-4 py-2 text-xs font-bold text-sun-text transition hover:border-forest hover:text-forest"
              >
                <span>{editorial?.stays?.viewAllLabel || 'View all rooms'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 md:mt-12 lg:grid-cols-3 lg:items-center lg:gap-10">
            {allFeaturedStays.slice(0, 3).map((room, index) => (
              <RoomCard key={room.id} room={room} featured={index === 1} />
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="facilities-title" className="border-t border-forest/10 bg-[#F8F9F6] section-y">
        <div className="wrap">
          <Reveal className="head-gap flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label">Facilities & experiences</p>
              <h2 id="facilities-title" className="mt-2 font-display font-semibold text-forest type-section">
                Make room for a little more.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-forest/70">
              A comfortable stay, meals together and outdoor evenings—set among the gardens of Sarangkot.
            </p>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {facilities.map((facility) => {
              const FacilityIcon = facility.icon
              return (
                <Link
                  key={facility.title}
                  href={facility.href}
                  className={`group overflow-hidden border bg-white transition-colors hover:border-forest/35 ${
                    facility.featured ? 'border-sun/40' : 'border-forest/15'
                  }`}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-forest-dark">
                    <img
                      src={backendMediaUrl(facility.image)}
                      alt={facility.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-4 top-4 grid h-10 w-10 place-items-center bg-white/95 text-forest">
                      <FacilityIcon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-xl font-semibold text-forest">{facility.title}</h3>
                    <p className="mt-2 min-h-[4.5rem] text-sm leading-relaxed text-forest/70">{facility.text}</p>
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest">
                      {facility.link}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Stay, Dine & Gather */}
      <section className="border-t border-forest/10 bg-white section-y">
        <div className="wrap">
          <Reveal className="head-gap flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label">{editorial?.pillarsSection?.eyebrow || 'The G’Host experience'}</p>
              <h2 className="mt-2 font-display font-semibold text-forest type-section">
                {editorial?.pillarsSection?.title || 'Three ways to enjoy the hilltop.'}
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-forest/70">
              {editorial?.pillarsSection?.subtitle || 'Whether you’re here for a quiet night, a table with a view, or a family celebration.'}
            </p>
          </Reveal>

          {/* One tall feature card + two horizontal cards, so it reads differently from the stay collection above */}
          <div className="grid gap-4 sm:gap-5 lg:grid-cols-[1.1fr_1fr] lg:grid-rows-2 lg:gap-6">
            {currentPillars.slice(0, 3).map((item, index) => index === 0 ? (
              <Reveal key={item.tag || item.title} className="h-full lg:row-span-2">
                <Link href={item.href} className="group relative flex h-full min-h-[20rem] flex-col justify-end overflow-hidden rounded-3xl bg-forest-dark sm:min-h-[24rem] lg:min-h-[30rem]">
                  <img src={backendMediaUrl(item.image)} alt={item.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-forest-dark/90 via-forest-dark/30 to-transparent" aria-hidden="true" />
                  <div className="relative p-6 text-white sm:p-8 lg:p-10">
                    {item.tag && <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] backdrop-blur-sm">{item.tag}</span>}
                    <h3 className="mt-5 max-w-md font-display text-2xl font-semibold leading-tight sm:text-3xl">{item.title}</h3>
                    <span className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-sun px-5 py-2.5 text-sm font-semibold text-white transition group-hover:bg-sun-dark">
                      {item.link || 'Explore'} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ) : (
              <Reveal key={item.tag || item.title} className="h-full">
                <Link href={item.href} className="group grid h-full overflow-hidden rounded-3xl border border-forest/15 bg-white shadow-soft transition hover:border-forest/40 sm:grid-cols-[0.85fr_1fr]">
                  <div className="relative aspect-[16/9] overflow-hidden sm:aspect-auto sm:min-h-[11rem]">
                    <img src={backendMediaUrl(item.image)} alt={item.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  </div>
                  <div className="flex flex-col justify-center p-5 sm:p-6 lg:p-8">
                    {item.tag && <p className="text-xs font-bold uppercase tracking-[0.14em] text-sun-text">{item.tag}</p>}
                    <h3 className="mt-2.5 font-display text-xl font-semibold leading-snug text-forest">{item.title}</h3>
                    <span className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest underline decoration-sun decoration-2 underline-offset-4">
                      {item.link || 'Explore'} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-5 flex flex-col items-stretch justify-between gap-5 rounded-3xl border border-forest/15 bg-white p-6 shadow-soft sm:flex-row sm:items-center sm:p-8 md:mt-6 lg:p-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-sun-text">
                {editorial?.pillarsSection?.buyoutEyebrow || 'Group bookings · 8–24 guests'}
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-forest">
                {editorial?.pillarsSection?.buyoutTitle || 'A villa all to yourselves.'}
              </h3>
              <p className="mt-1 text-sm text-forest/70">
                {editorial?.pillarsSection?.buyoutDescription || 'Birthdays, family reunions or team retreats—book a private floor or take over the entire 7-BHK Main Villa.'}
              </p>
            </div>
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              href="/packages"
              arrow={false}
            >
              {editorial?.pillarsSection?.buyoutCtaLabel || 'Explore group packages'}
            </Button>
          </Reveal>
        </div>
      </section>

      {/* Homepage gallery preview */}
      <section className="bg-forest-dark py-16 text-white md:py-24">
        <div className="wrap">
          <Reveal className="head-gap flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label !text-sun">{editorial?.gallerySection?.eyebrow || 'Villa gallery'}</p>
              <h2 className="mt-2 font-display font-semibold text-white type-section">
                {editorial?.gallerySection?.title || 'Inside G’Host Villa.'}
              </h2>
            </div>
            <Link href="/gallery" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white underline decoration-sun decoration-2 underline-offset-4 transition-colors hover:text-sun">
              Explore gallery <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>

          <div
            aria-label="Selected property photographs"
            className="grid auto-rows-[130px] grid-cols-2 gap-3 sm:auto-rows-[180px] sm:gap-4 md:auto-rows-[190px] md:grid-cols-4"
          >
            {currentGallery.slice(0, 4).map((photo, index) => (
              <Link
                key={photo.src}
                href="/gallery"
                aria-label={`View gallery: ${photo.alt}`}
                className={`group relative overflow-hidden ${
                  index === 0 ? 'col-span-2 row-span-2 md:col-span-2 md:row-span-2' : ''
                } ${index === 3 ? 'col-span-2 md:col-span-1' : ''}`}
              >
                <img
                  src={backendMediaUrl(photo.src)}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-100" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Hilltop video" className="bg-white section-y">
        <div className="wrap grid items-center gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-12">
          <Reveal>
            <p className="label">Take a breath</p>
            <h2 className="font-display font-semibold text-forest type-section">
              {editorial?.testimonialsSection?.videoCaption || 'A little more room to breathe'}
            </h2>
          </Reveal>
          <Reveal className="relative min-h-[16rem] overflow-hidden bg-forest-dark sm:min-h-[24rem]">
            <video
              ref={showcaseVideoRef}
              muted
              playsInline
              loop
              preload="metadata"
              poster={backendMediaUrl(editorial?.testimonialsSection?.videoPoster || '/images/day-aerial.webp')}
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
            >
              <source src={backendMediaUrl(editorial?.testimonialsSection?.videoSrc || '/videos/stock-hero.mp4')} type="video/mp4" />
            </video>
          </Reveal>
        </div>
      </section>

      {/* 8 · Location, Map, Quick FAQ & Closing CTA */}
      <section className="border-t border-forest/10 bg-white section-pt">
        <div className="wrap grid items-start gap-12 pb-14 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className="label">{editorial?.locationSection?.eyebrow || 'Location & map'}</p>
            <h2 className="mt-2 font-display font-semibold text-forest type-section">
              {editorial?.locationSection?.title || 'Easy to reach, above it all.'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-forest/75">{currentSite.address}</p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-forest/15 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-sun-text">{editorial?.locationSection?.lakesideLabel || 'Lakeside'}</p>
                <p className="mt-1 font-display text-xl font-semibold text-forest">{editorial?.locationSection?.lakesideTime || '~20 mins'}</p>
              </div>
              <div className="rounded-2xl border border-forest/15 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-sun-text">{editorial?.locationSection?.airportLabel || 'Pokhara Airport'}</p>
                <p className="mt-1 font-display text-xl font-semibold text-forest">{editorial?.locationSection?.airportTime || '~30 mins'}</p>
              </div>
            </div>

            <div className="mt-5 overflow-hidden rounded-2xl border border-forest/15 bg-white">
              <iframe
                title="G'Host Villa location map"
                src={currentMapEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-56 w-full border-0"
              />
            </div>

            <div className="mt-5">
              <Button href={currentDirectionsLink} variant="solid" arrow={false}>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Get Directions</span>
                </span>
              </Button>
            </div>
          </Reveal>

          <Reveal>
            <p className="label">{editorial?.locationSection?.faqEyebrow || 'FAQ'}</p>
            <h2 className="mt-2 font-display font-semibold text-forest type-section">
              {editorial?.locationSection?.faqTitle || 'Quick answers.'}
            </h2>
            <div className="mt-5 divide-y divide-forest/15 border-y border-forest/15">
              {currentFaqs.slice(0, 5).map((faq) => (
                <details key={faq.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-sm font-semibold text-forest">
                    <span>{faq.q}</span>
                    <span className="text-lg text-forest/60 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-2xl pt-3 text-sm leading-relaxed text-forest/75">{faq.a}</p>
                </details>
              ))}
            </div>
            <div className="mt-6">
              <Link
                href={editorial?.locationSection?.faqCtaHref || '/faq'}
                className="inline-flex items-center gap-2 rounded-full border border-forest/20 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-forest transition hover:border-forest hover:bg-forest hover:text-white"
              >
                <span>{editorial?.locationSection?.faqCtaLabel || 'Read all FAQs'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>

        <CtaBanner />
      </section>

      <section aria-label="Guest ratings and reviews" className="border-t border-forest/10 bg-[#F8F9F6] section-y">
        <div className="wrap">
          <Reveal className="mb-8 grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-12">
            <div>
              <p className="label">{editorial?.testimonialsSection?.eyebrow || 'Guest reviews'}</p>
              <h2 className="mt-2 font-display font-semibold text-forest type-section">
                {editorial?.testimonialsSection?.title || 'What guests say.'}
              </h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-8">
              <div className="flex items-center gap-4">
                <Star className="h-10 w-10 shrink-0 fill-sun text-sun" aria-hidden="true" />
                <div>
                  <p className="font-display text-4xl font-semibold leading-none text-forest">
                    {currentSite.reviewRating ?? 4.5}<span className="text-xl text-forest/55"> / 5</span>
                  </p>
                  <p className="mt-2 text-sm text-forest/70">{currentSite.reviewCountLabel || '379+'} Google reviews</p>
                </div>
              </div>
              <div className="grid grid-cols-3 border-y border-forest/15 py-4 sm:border-y-0 sm:border-l sm:py-0 sm:pl-7">
                {currentStats.filter((stat) => !/google|review/i.test(stat.label)).map((stat, index) => (
                  <div key={stat.label} className={`${index > 0 ? 'border-l border-forest/15 pl-3 sm:pl-5' : 'pr-3 sm:pr-5'}`}>
                    <p className="font-display text-xl font-semibold leading-none text-forest sm:text-2xl">
                      {typeof stat.value === 'number' ? stat.value.toLocaleString('en-US') : stat.value}{stat.suffix}
                    </p>
                    <p className="mt-2 text-[0.68rem] font-semibold leading-snug text-forest/65 sm:text-xs">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <StaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {currentReviews.map((review) => (
              <StaggerItem key={review.name} className="h-full">
                <blockquote className="flex h-full flex-col border border-forest/15 bg-white p-5">
                  <div className="flex items-center gap-1 text-sun" role="img" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }, (_, index) => (
                      <Star key={index} className="h-4 w-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-forest/80">“{review.text}”</p>
                  <footer className="mt-5 border-t border-forest/10 pt-3">
                    <p className="text-sm font-semibold text-forest">{review.name}</p>
                    <p className="mt-1 text-xs text-forest/60">{review.trip} · {review.country}</p>
                    <p className="mt-1 text-xs text-forest/55">{review.source}</p>
                  </footer>
                </blockquote>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-forest/15 pt-5">
            <a
              href={currentSite.social?.tripadvisor || site.social.tripadvisor}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-forest underline decoration-sun decoration-2 underline-offset-4"
            >
              Read Google reviews <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <div className="flex flex-wrap gap-3">
              {currentTrustBadges.filter((badge) => badge.name?.toLowerCase() !== 'google').map((badge, index) => {
                const BadgeIcon = badge.icon ? lucideByName(badge.icon, CheckCircle2) : CheckCircle2
                return (
                  <a
                    key={badge.name || index}
                    href={badge.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-forest/15 bg-white px-3 py-2 text-xs font-semibold text-forest/75 transition-colors hover:border-forest/35"
                  >
                    <BadgeIcon className="h-3.5 w-3.5 text-leaf" aria-hidden="true" />
                    {badge.name}
                    {badge.detail && <span className="text-forest/50">· {badge.detail}</span>}
                  </a>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
