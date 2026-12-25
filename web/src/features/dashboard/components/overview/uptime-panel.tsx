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
import { RotateCw } from 'lucide-react'
import { memo, useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getUptimeStatus } from '@/features/dashboard/api'
import type {
  UptimeGroupResult,
  UptimeMonitor,
} from '@/features/dashboard/types'
import { ROLE } from '@/lib/roles'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

const STATUS_COLOR_MAP: Record<number, string> = {
  1: 'bg-success',
  0: 'bg-destructive',
  2: 'bg-warning',
  3: 'bg-info',
}
const DEFAULT_STATUS_COLOR = 'bg-muted-foreground'

const StatusDot = memo(function StatusDot(props: { status: number }) {
  const color = STATUS_COLOR_MAP[props.status] ?? DEFAULT_STATUS_COLOR
  return (
    <span
      className={cn('inline-block size-2 shrink-0 rounded-full', color)}
      aria-hidden='true'
    />
  )
})

export function UptimePanel() {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.auth.user)
  const isAdmin = Boolean(user?.role && user.role >= ROLE.ADMIN)
  const [groups, setGroups] = useState<UptimeGroupResult[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const abortController = new AbortController()

    void getUptimeStatus()
      .then((res) => {
        if (abortController.signal.aborted) return
        setGroups(res?.data || [])
      })
      .catch(() => {
        if (abortController.signal.aborted) return
        setGroups([])
      })
      .finally(() => {
        if (!abortController.signal.aborted) {
          setLoading(false)
        }
      })

    return () => {
      abortController.abort()
    }
  }, [])

  const handleRefresh = () => {
    const abortController = new AbortController()
    setRefreshing(true)

    void getUptimeStatus()
      .then((res) => {
        if (abortController.signal.aborted) return
        setGroups(res?.data || [])
      })
      .catch(() => {
        if (abortController.signal.aborted) return
        setGroups([])
      })
      .finally(() => {
        if (!abortController.signal.aborted) {
          setRefreshing(false)
        }
      })
  }

  if (!isAdmin && (loading || groups.length === 0)) {
    return null
  }

  let content: ReactNode
  if (loading) {
    content = (
      <div className='space-y-3 p-4 sm:p-5'>
        <Skeleton className='h-10 w-full rounded-lg' />
        <Skeleton className='h-10 w-full rounded-lg' />
      </div>
    )
  } else if (groups.length === 0) {
    content = (
      <div className='text-muted-foreground flex min-h-24 items-center px-4 py-6 text-sm sm:px-5'>
        {t('No uptime monitoring configured')}
      </div>
    )
  } else {
    content = (
      <div className='max-h-80 divide-y overflow-y-auto'>
        {groups.map((group: UptimeGroupResult) => (
          <div key={group.categoryName}>
            <div className='bg-muted/40 flex items-center gap-2 px-4 py-2 sm:px-5'>
              <h4 className='text-muted-foreground text-xs font-semibold'>
                {group.categoryName}
              </h4>
              <span className='text-muted-foreground text-xs tabular-nums'>
                {group.monitors?.length || 0}
              </span>
            </div>

            <div className='divide-y'>
              {group.monitors?.map((monitor: UptimeMonitor) => (
                <div
                  key={monitor.name}
                  className='flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5'
                >
                  <div className='flex min-w-0 items-center gap-2.5'>
                    <StatusDot status={monitor.status} />
                    <span className='truncate text-sm'>{monitor.name}</span>
                    {monitor.group && (
                      <span className='text-muted-foreground shrink-0 text-xs'>
                        ({monitor.group})
                      </span>
                    )}
                  </div>
                  <span className='text-foreground shrink-0 text-sm font-medium tabular-nums'>
                    {((monitor.uptime ?? 0) * 100).toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <section className='bg-card flex h-full flex-col rounded-xl border'>
      <div className='flex items-center justify-between gap-2 border-b px-4 py-3.5 sm:px-5'>
        <h3 className='text-base font-semibold'>{t('Uptime')}</h3>
        <Button
          variant='ghost'
          size='sm'
          onClick={handleRefresh}
          disabled={refreshing}
          className='size-10 p-0 sm:size-8'
          aria-label={t('Refresh')}
          title={t('Refresh')}
        >
          <RotateCw
            className={cn('size-4', refreshing && 'animate-spin')}
            aria-hidden='true'
          />
        </Button>
      </div>

      {content}
    </section>
  )
}
