import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { packages } from '../src/data/packages.js'
import {
  buildPackageEnquiryMessage,
  calculatePackagePrice,
  getPackageGuestLimits,
  normalizePackageGuestCount,
} from '../src/lib/packagePricing.js'

const read = (path) => readFileSync(path, 'utf8')

test('unconfirmed package prices remain enquiries without changing the stored amounts', () => {
  for (const pkg of packages) {
    assert.equal(pkg.pricing.status, 'unconfirmed')
    assert.equal(calculatePackagePrice(pkg, pkg.defaultGuests).kind, 'enquiry')
  }

  assert.equal(packages[0].pricing.amountNpr, 6800)
  assert.equal(packages[1].pricing.amountNpr, 1550)
  assert.equal(packages[2].pricing.amountNpr, 1550)
})

test('confirmed per-person pricing uses the shared calculator and validates package limits', () => {
  const family = {
    ...packages.find((pkg) => pkg.id === 'family'),
    pricing: {
      ...packages.find((pkg) => pkg.id === 'family').pricing,
      status: 'confirmed',
    },
  }

  assert.deepEqual(calculatePackagePrice(family, 8), {
    kind: 'estimate',
    label: 'Starting estimate',
    totalNpr: 12400,
    rateNpr: 1550,
    guests: 8,
    basisLabel: 'per person',
    message: 'NPR 1,550 per person × 8 guests. This is an estimate, not a confirmed quote.',
  })
  assert.equal(normalizePackageGuestCount(family, 2), 4)
  assert.equal(normalizePackageGuestCount(family, 30), 12)
})

test('guest ranges preserve the unlimited upper range for full buyouts', () => {
  const couple = packages.find((pkg) => pkg.id === 'couple')
  const buyout = packages.find((pkg) => pkg.id === 'buyout')

  assert.deepEqual(getPackageGuestLimits(couple), { minGuests: 1, maxGuests: 4 })
  assert.deepEqual(getPackageGuestLimits(buyout), { minGuests: 12, maxGuests: null })
  assert.equal(normalizePackageGuestCount(buyout, 25), 25)
  assert.equal(normalizePackageGuestCount(buyout, 1000), 1000)
  assert.equal(normalizePackageGuestCount({ guestsRange: 'no limit data' }, 4), null)
})

test('package enquiries include the selected package, valid guest count, dates, extras, and notes', () => {
  const family = packages.find((pkg) => pkg.id === 'family')
  const message = buildPackageEnquiryMessage(family, 20, {
    intent: 'book',
    includeBadge: true,
    dates: 'Dec 12–14',
    extras: ['Garden BBQ'],
    notes: 'Birthday',
  })

  assert.match(message, /"A weekend with your people" \(Most popular\)/)
  assert.match(message, /Guests: 12/)
  assert.match(message, /Preferred dates: Dec 12–14/)
  assert.match(message, /Add-ons: Garden BBQ/)
  assert.match(message, /Notes: Birthday/)
})

test('listing and detail pages share the pricing component and package guest rules', () => {
  const listing = read('src/components/PackageExtras.jsx')
  const detail = read('src/_views/PackageDetailPage.jsx')
  const planner = read('src/_views/PackagesPage.jsx')

  assert.match(listing, /<PackagePrice pkg=\{pkg\} guests=\{guests\}/)
  assert.match(detail, /<PackagePrice pkg=\{pkg\} guests=\{guests\}/)
  assert.match(listing, /buildPackageEnquiryMessage\(pkg, guests\)/)
  assert.match(detail, /buildPackageEnquiryMessage\(pkg, guests/)
  assert.doesNotMatch(listing, /digits\(pkg\.price\)|rate \* guests/)
  assert.doesNotMatch(detail, /min="1"|max="30"/)
  assert.match(planner, /getPackageGuestLimits\(plannerPackage\)/)
  assert.match(planner, /'Full villa buyout': 'buyout'/)
  assert.doesNotMatch(planner, /max="30"/)
  assert.match(listing, /guests=\$\{guests\}/)
})
