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
import { ChevronRight } from 'lucide-react'
import { memo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Skeleton } from '@/components/ui/skeleton'
import { useAnnouncements } from '@/features/dashboard/hooks/use-status-data'
import { getPreviewText } from '@/features/dashboard/lib'
import type { AnnouncementItem } from '@/features/dashboard/types'
import { getAnnouncementColorClass } from '@/lib/colors'
import { formatDateTimeObject } from '@/lib/time'
import { cn } from '@/lib/utils'

import { AnnouncementDetailModal } from './announcement-detail-dialog'

const AnnouncementStatusDot = memo(function AnnouncementStatusDot(props: {
  type?: string
}) {
  return (
    <span
      className={cn(
        'mt-2 inline-block size-2 shrink-0 rounded-full',
        getAnnouncementColorClass(props.type)
      )}
      aria-hidden='true'
    />
  )
})

export function AnnouncementsPanel() {
  const { t } = useTranslation()
  const { items: list, loading } = useAnnouncements()
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<AnnouncementItem | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const handleAnnouncementClick = (item: AnnouncementItem) => {
    setSelectedAnnouncement(item)
    setIsDialogOpen(true)
  }

  let content: ReactNode
  if (loading) {
    content = (
      <div className='space-y-3 p-4 sm:p-5'>
        <Skeleton className='h-11 w-full rounded-lg' />
        <Skeleton className='h-11 w-full rounded-lg' />
      </div>
    )
  } else if (list.length === 0) {
    content = (
      <div className='text-muted-foreground flex min-h-16 items-center px-4 py-4 text-sm sm:px-5'>
        {t('No announcements at this time')}
      </div>
    )
  } else {
    content = (
      <div className='max-h-80 overflow-y-auto'>
        {list.map((item: AnnouncementItem, idx: number) => {
          const key = item.id ?? `announcement-${idx}`
          return (
            <button
              key={key}
              type='button'
              onClick={() => handleAnnouncementClick(item)}
              className={cn(
                'flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none sm:px-5',
                idx < list.length - 1 && 'border-b'
              )}
            >
              <div className='flex min-w-0 flex-1 items-start gap-2.5'>
                <AnnouncementStatusDot type={item.type} />
                <div className='flex min-w-0 flex-1 flex-col gap-1'>
                  <p className='line-clamp-2 text-sm leading-relaxed font-medium'>
                    {getPreviewText(item.content)}
                  </p>
                  {item.publishDate && (
                    <time className='text-muted-foreground text-xs'>
                      {formatDateTimeObject(new Date(item.publishDate))}
                    </time>
                  )}
                </div>
              </div>
              <ChevronRight
                className='text-muted-foreground size-4 shrink-0'
                aria-hidden='true'
              />
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <section className='bg-card flex flex-col rounded-xl border'>
      <div className='border-b px-4 py-3.5 sm:px-5'>
        <h3 className='text-base font-semibold'>{t('Announcements')}</h3>
      </div>

      {content}

      <AnnouncementDetailModal
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        announcement={selectedAnnouncement}
      />
    </section>
  )
}
