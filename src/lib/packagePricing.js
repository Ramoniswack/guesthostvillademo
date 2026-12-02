const isPositiveInteger = (value) => Number.isSafeInteger(value) && value > 0

export function getPackageGuestLimits(pkg) {
  const configured = pkg?.guestLimits
  if (
    isPositiveInteger(configured?.minGuests) &&
    (configured.maxGuests === null ||
      (isPositiveInteger(configured.maxGuests) && configured.maxGuests >= configured.minGuests))
  ) {
    return { minGuests: configured.minGuests, maxGuests: configured.maxGuests }
  }

  const range = String(pkg?.guestsRange ?? '').match(/(\d+)\s*[–-]\s*(\d+)(\+)?/)
  if (!range) return null

  const minGuests = Number(range[1])
  const upperNote = String(pkg.guestsRange).match(/\bup to\s*(\d+)/i)
  const maxGuests = upperNote
    ? Number(upperNote[1])
    : range[3]
      ? null
      : Number(range[2])

  if (!isPositiveInteger(minGuests)) return null
  if (maxGuests !== null && (!isPositiveInteger(maxGuests) || maxGuests < minGuests)) return null
  return { minGuests, maxGuests }
}

export function normalizePackageGuestCount(pkg, value) {
  if (value === null || value === undefined || value === '') return null
  const guests = typeof value === 'number' ? value : Number(value)
  const limits = getPackageGuestLimits(pkg)
  if (!limits || !isPositiveInteger(guests)) return null

  return limits.maxGuests === null
    ? Math.max(limits.minGuests, guests)
    : Math.min(limits.maxGuests, Math.max(limits.minGuests, guests))
}

export function getDefaultPackageGuestCount(pkg) {
  const limits = getPackageGuestLimits(pkg)
  if (!limits) return null
  return normalizePackageGuestCount(pkg, pkg.defaultGuests) ?? limits.minGuests
}

export function calculatePackagePrice(pkg, guestCount) {
  const pricing = pkg?.pricing
  if (pricing?.status !== 'confirmed' || pricing.calculationModel !== 'per_person') {
    return {
      kind: 'enquiry',
      label: 'Price on enquiry',
      message: 'Pricing and the applicable basis will be confirmed by the villa team.',
    }
  }

  const guests = normalizePackageGuestCount(pkg, guestCount)
  const rateNpr = pricing.amountNpr
  const totalNpr = rateNpr * guests
  if (!guests || !isPositiveInteger(rateNpr) || !Number.isSafeInteger(totalNpr)) {
    return {
      kind: 'enquiry',
      label: 'Price on enquiry',
      message: 'Pricing and the applicable basis will be confirmed by the villa team.',
    }
  }

  return {
    kind: 'estimate',
    label: pricing.qualifier === 'From' ? 'Starting estimate' : 'Estimated total',
    totalNpr,
    rateNpr,
    guests,
    basisLabel: pricing.basisLabel || 'per person',
    message: `${formatNpr(rateNpr)} ${pricing.basisLabel || 'per person'} × ${guests} guests. This is an estimate, not a confirmed quote.`,
  }
}

export function formatNpr(amount) {
  return `NPR ${amount.toLocaleString('en-US')}`
}

export function buildPackageEnquiryMessage(
  pkg,
  guestCount,
  { intent = 'plan', dates = '', extras = [], notes = '', includeBadge = false } = {},
) {
  const guests = normalizePackageGuestCount(pkg, guestCount)
  const packageName = includeBadge && pkg?.badge
    ? `"${pkg.title}" (${pkg.badge})`
    : `"${pkg?.title || 'package'}"`
  const lines = [
    `Hello G'Host Villa! I'd like to ${intent} the ${packageName} package.`,
    guests ? `Guests: ${guests}` : null,
    dates ? `Preferred dates: ${dates}` : null,
    extras.length ? `Add-ons: ${extras.join(', ')}` : null,
    notes.trim() ? `Notes: ${notes.trim()}` : null,
  ]
  return lines.filter(Boolean).join('\n')
}
