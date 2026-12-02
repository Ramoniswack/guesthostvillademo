'use client'

import { calculatePackagePrice, formatNpr } from '../lib/packagePricing.js'

export default function PackagePrice({ pkg, guests, compact = false }) {
  const quote = calculatePackagePrice(pkg, guests)

  return (
    <div aria-live="polite">
      <p className={`font-display font-semibold text-forest ${compact ? 'text-sm' : 'text-2xl sm:text-3xl'}`}>
        {quote.kind === 'estimate' ? `${quote.label}: ${formatNpr(quote.totalNpr)}` : quote.label}
      </p>
      <p className={`text-forest/65 ${compact ? 'mt-1 text-[0.68rem]' : 'mt-1 text-sm leading-snug'}`}>
        {quote.kind === 'estimate'
          ? `${quote.message} Final pricing is confirmed by the villa team on WhatsApp.`
          : quote.message}
      </p>
    </div>
  )
}
