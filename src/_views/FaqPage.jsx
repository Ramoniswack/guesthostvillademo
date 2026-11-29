'use client'

import Faq from '../components/Faq.jsx'
import Jobs from '../components/Jobs.jsx'
import { PageHeader } from '../components/ui.jsx'
import { useBackendData } from '../lib/backend.jsx'
import { lucideByName } from '../lib/lucideByName'
import { Clock } from 'lucide-react'

export default function FaqPage() {
  const backend = useBackendData()
  const content = backend?.faq?.content
  const quickFacts = content?.quickFacts ?? []

  return (
    <div className="bg-white text-forest">
      <PageHeader
        eyebrow={content?.heroEyebrow || content?.eyebrow || 'FAQ'}
        title={content?.heroTitle || 'Questions, answered.'}
        text={content?.heroText || 'Ask the host anything about rooms, rates, check-in, dining or getting here.'}
      >
        <a href="#jobs" className="mt-2 inline-flex min-h-12 items-center text-base underline underline-offset-4 hover:text-sun-text">Looking for work? See careers</a>
        {quickFacts.length > 0 && (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {quickFacts.map((fact, idx) => {
              const Ico = lucideByName(fact.icon, Clock)
              return (
                <div key={`${fact.label}-${idx}`} className="rounded-2xl border border-forest/15 bg-white p-4 shadow-soft">
                  <Ico className="h-5 w-5 text-sun-text" aria-hidden="true" />
                  <p className="mt-2.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] text-forest/55">{fact.label}</p>
                  <p className="mt-1 text-sm font-semibold leading-snug text-forest">{fact.value}</p>
                </div>
              )
            })}
          </div>
        )}
      </PageHeader>

      <Faq />
      <Jobs />
    </div>
  )
}
