/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Markdown } from '@/components/ui/markdown'
import { Skeleton } from '@/components/ui/skeleton'
import { useFAQ } from '@/features/dashboard/hooks/use-status-data'
import type { FAQItem } from '@/features/dashboard/types'

export function FAQPanel() {
  const { t } = useTranslation()
  const { items: list, loading } = useFAQ()

  let content: ReactNode
  if (loading) {
    content = (
      <div className='space-y-3 p-4 sm:p-5'>
        <Skeleton className='h-10 w-full rounded-lg' />
        <Skeleton className='h-10 w-full rounded-lg' />
      </div>
    )
  } else if (list.length === 0) {
    content = (
      <div className='text-muted-foreground flex min-h-24 items-center px-4 py-6 text-sm sm:px-5'>
        {t('No FAQ entries available')}
      </div>
    )
  } else {
    content = (
      <div className='max-h-80 overflow-y-auto px-4 sm:px-5'>
        <Accordion className='w-full'>
          {list.map((item: FAQItem, idx: number) => {
            const key = item.id ?? `faq-${idx}`
            return (
              <AccordionItem key={key} value={`item-${key}`}>
                <AccordionTrigger className='py-3 text-start text-sm font-medium hover:no-underline'>
                  <Markdown className='text-sm leading-relaxed font-medium'>
                    {item.question}
                  </Markdown>
                </AccordionTrigger>
                <AccordionContent>
                  <Markdown className='text-muted-foreground text-sm leading-relaxed'>
                    {item.answer}
                  </Markdown>
                </AccordionContent>
              </AccordionItem>
            )
          })}
        </Accordion>
      </div>
    )
  }

  return (
    <section className='bg-card flex h-full flex-col rounded-xl border'>
      <div className='border-b px-4 py-3.5 sm:px-5'>
        <h3 className='text-base font-semibold'>{t('FAQ')}</h3>
      </div>

      {content}
    </section>
  )
}
