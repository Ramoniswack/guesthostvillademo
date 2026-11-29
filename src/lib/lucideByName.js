import * as Lucide from 'lucide-react'

// Resolve any Lucide icon chosen in the admin icon library (e.g. "BedDouble", "CircleCheck").
// Returns the fallback when the name is empty or unknown.
export function lucideByName(name, fallback) {
  if (!name) return fallback
  const cmp = Lucide[name]
  return cmp && (typeof cmp === 'function' || typeof cmp === 'object') ? cmp : fallback
}
