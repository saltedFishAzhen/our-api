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
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getUserQuotaDates } from '@/features/dashboard/api'
import { useStatus } from '@/hooks/use-status'
import { useUserBalance } from '@/hooks/use-user-balance'
import { toIntlLocale } from '@/i18n/languages'
import dayjs from '@/lib/dayjs'
import { formatNumber, formatQuota } from '@/lib/format'
import { requireServerSuccess } from '@/lib/server-error-message'
import { computeTimeRange } from '@/lib/time'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

const SPENDING_BUCKET_COUNT = 12

type HealthLevel = 'healthy' | 'caution' | 'critical'

function getRunwayDays(
  remainQuota: number,
  recentUsage: number
): number | null {
  if (remainQuota <= 0 || recentUsage <= 0) return null
  const days = remainQuota / recentUsage
  if (!Number.isFinite(days)) return null
  return days
}

function getHealthLevel(remainQuota: number, recentUsage: number): HealthLevel {
  if (remainQuota <= 0) return 'critical'
  const days = getRunwayDays(remainQuota, recentUsage)
  if (days !== null && days < 3) return 'caution'
  return 'healthy'
}

let cachedSummaryRange: {
  value: { start_timestamp: number; end_timestamp: number }
  cachedAt: number
} | null = null

function getSummaryTimeRange() {
  if (
    !cachedSummaryRange ||
    Date.now() - cachedSummaryRange.cachedAt > 60_000
  ) {
    cachedSummaryRange = {
      value: computeTimeRange(1),
      cachedAt: Date.now(),
    }
  }
  return cachedSummaryRange.value
}

function useSummaryUsageTrend() {
  const [summaryTimeRange] = useState(getSummaryTimeRange)

  const query = useQuery({
    queryKey: [
      'dashboard',
      'overview',
      'summary-sparklines',
      summaryTimeRange.start_timestamp,
      summaryTimeRange.end_timestamp,
    ],
    queryFn: async () =>
      requireServerSuccess(
        await getUserQuotaDates({
          start_timestamp: summaryTimeRange.start_timestamp,
          end_timestamp: summaryTimeRange.end_timestamp,
          default_time: 'hour',
        })
      ),
    staleTime: 60 * 1000,
  })

  return { ...query, summaryTimeRange }
}

export function SummaryCards() {
  const { t, i18n } = useTranslation()
  const user = useAuthStore((state) => state.auth.user)
  const { loading } = useStatus()
  const usageTrendQuery = useSummaryUsageTrend()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)

  const remainQuota = useUserBalance()
  const usedQuota = Number(user?.used_quota ?? 0)
  const requestCount = Number(user?.request_count ?? 0)

  const recentUsage = useMemo(
    () =>
      (usageTrendQuery.data?.data ?? []).reduce(
        (total, item) => total + (Number(item.quota) || 0),
        0
      ),
    [usageTrendQuery.data?.data]
  )

  const healthLevel = getHealthLevel(remainQuota, recentUsage)
  const showHealthHint = !loading && healthLevel !== 'healthy'

  return (
    <div className='grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4'>
      <div className='bg-card flex flex-col justify-between gap-3 rounded-xl border p-4 sm:p-5'>
        <div className='flex min-w-0 items-center justify-between gap-2'>
          <span className='text-muted-foreground truncate text-sm font-medium'>
            {t('Balance')}
          </span>
          {showHealthHint && (
            <span
              className={cn(
                'shrink-0 text-xs font-medium',
                healthLevel === 'critical' ? 'text-destructive' : 'text-warning'
              )}
            >
              {healthLevel === 'critical'
                ? t('Balance depleted')
                : t('Low balance')}
            </span>
          )}
        </div>
        <div className='flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5'>
          {loading ? (
            <Skeleton className='h-8 w-20 sm:h-9 sm:w-28' />
          ) : (
            <span className='text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl'>
              {formatQuota(remainQuota)}
            </span>
          )}
          <Button className='h-10 px-4 sm:h-9' render={<Link to='/wallet' />}>
            {t('Recharge')}
          </Button>
        </div>
      </div>

      <div className='bg-card flex flex-col justify-between gap-3 rounded-xl border p-4 sm:p-5'>
        <span className='text-muted-foreground text-sm font-medium'>
          {t('Last 24h usage')}
        </span>
        {usageTrendQuery.isLoading ? (
          <Skeleton className='h-8 w-20 sm:h-9 sm:w-28' />
        ) : (
          <span className='text-foreground text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl'>
            {usageTrendQuery.isError ? '--' : formatQuota(recentUsage)}
          </span>
        )}
      </div>

      <div className='bg-card flex flex-col justify-between gap-3 rounded-xl border p-4 sm:p-5'>
        <span className='text-muted-foreground text-sm font-medium'>
          {t('Total spent')}
        </span>
        {loading ? (
          <Skeleton className='h-8 w-20 sm:h-9 sm:w-28' />
        ) : (
          <span className='text-foreground text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl'>
            {formatQuota(usedQuota)}
          </span>
        )}
      </div>

      <div className='bg-card flex flex-col justify-between gap-3 rounded-xl border p-4 sm:p-5'>
        <span className='text-muted-foreground text-sm font-medium'>
          {t('Request count')}
        </span>
        {loading ? (
          <Skeleton className='h-8 w-20 sm:h-9 sm:w-28' />
        ) : (
          <span className='text-foreground text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl'>
            {formatNumber(requestCount, locale)}
          </span>
        )}
      </div>
    </div>
  )
}

function getLabelVisibilityClass(index: number): string {
  if (index === 0 || index === SPENDING_BUCKET_COUNT - 1) return ''
  if (index % 4 === 0) return 'hidden sm:inline'
  if (index % 2 === 0) return 'hidden lg:inline'
  return 'hidden'
}

function getLabelAlignClass(index: number): string {
  if (index === 0) return 'text-left'
  if (index === SPENDING_BUCKET_COUNT - 1) return 'text-right'
  return 'text-center'
}

export function RecentUsageChart() {
  const { t } = useTranslation()
  const usageTrendQuery = useSummaryUsageTrend()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const buckets = useMemo(() => {
    const sums = Array.from({ length: SPENDING_BUCKET_COUNT }, () => 0)
    const { start_timestamp: start, end_timestamp: end } =
      usageTrendQuery.summaryTimeRange

    for (const item of usageTrendQuery.data?.data ?? []) {
      const timestamp = Number(item.created_at)
      if (!timestamp || timestamp < start || timestamp > end) continue
      const ratio = end > start ? (timestamp - start) / (end - start) : 0
      const index = Math.min(
        SPENDING_BUCKET_COUNT - 1,
        Math.max(0, Math.floor(ratio * SPENDING_BUCKET_COUNT))
      )
      sums[index] += Number(item.quota) || 0
    }

    const spanSeconds = (end - start) / SPENDING_BUCKET_COUNT
    return sums.map((quota, index) => {
      const bucketStart = start + index * spanSeconds
      const bucketEnd = bucketStart + spanSeconds
      return {
        quota,
        label: dayjs(bucketStart * 1000).format('HH:mm'),
        rangeLabel: `${dayjs(bucketStart * 1000).format('HH:mm')} - ${dayjs(
          bucketEnd * 1000
        ).format('HH:mm')}`,
      }
    })
  }, [usageTrendQuery.data?.data, usageTrendQuery.summaryTimeRange])

  const maxQuota = Math.max(...buckets.map((bucket) => bucket.quota), 0)
  const peakIndex = buckets.reduce(
    (best, bucket, index) =>
      bucket.quota > buckets[best].quota ? index : best,
    0
  )
  const resolvedActiveIndex =
    activeIndex !== null && activeIndex < buckets.length
      ? activeIndex
      : peakIndex
  const activeBucket = buckets[resolvedActiveIndex]
  const hasSpending = maxQuota > 0

  let chartContent: ReactNode
  if (usageTrendQuery.isLoading) {
    chartContent = <Skeleton className='h-48 w-full rounded-lg' />
  } else if (usageTrendQuery.isError) {
    chartContent = (
      <div className='flex h-48 flex-col items-center justify-center gap-3 text-center'>
        <p className='text-muted-foreground text-sm'>{t('Failed to load')}</p>
        <Button
          variant='outline'
          className='h-10 sm:h-8'
          onClick={() => usageTrendQuery.refetch()}
        >
          {t('Retry')}
        </Button>
      </div>
    )
  } else if (!hasSpending) {
    chartContent = (
      <div className='flex h-48 flex-col items-center justify-center gap-1.5 px-4 text-center'>
        <p className='text-muted-foreground text-sm font-medium'>
          {t('No spending in the last 24 hours')}
        </p>
        <p className='text-muted-foreground text-xs'>
          {t('Spending will appear here after you start chatting')}
        </p>
      </div>
    )
  } else {
    chartContent = (
      <div className='space-y-3'>
        {activeBucket && (
          <div className='text-muted-foreground flex min-h-6 items-center justify-between gap-3 text-xs'>
            <span className='tabular-nums'>{activeBucket.rangeLabel}</span>
            <span className='text-foreground text-sm font-semibold tabular-nums'>
              {formatQuota(activeBucket.quota)}
            </span>
          </div>
        )}
        <div
          className='grid h-40 grid-cols-12 items-end gap-1.5 border-b sm:h-44 sm:gap-2.5'
          role='group'
          aria-label={t('Recent spending')}
        >
          {buckets.map((bucket, index) => {
            const isActive = index === resolvedActiveIndex
            const heightPercent =
              maxQuota > 0 ? (bucket.quota / maxQuota) * 100 : 0
            return (
              <div key={bucket.rangeLabel} className='flex h-full items-end'>
                <button
                  type='button'
                  className='group focus-visible:ring-ring flex h-full w-full items-end rounded-sm outline-none focus-visible:ring-2'
                  aria-label={`${bucket.rangeLabel}: ${formatQuota(bucket.quota)}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onFocus={() => setActiveIndex(index)}
                >
                  <span
                    className={cn(
                      'block w-full rounded-t-md transition-colors',
                      isActive
                        ? 'bg-primary'
                        : 'bg-chart-1 group-hover:bg-primary'
                    )}
                    style={{
                      height:
                        bucket.quota > 0
                          ? `${Math.max(heightPercent, 6)}%`
                          : '0%',
                    }}
                    aria-hidden='true'
                  />
                </button>
              </div>
            )
          })}
        </div>
        <div
          className='grid grid-cols-12 gap-1.5 sm:gap-2.5'
          aria-hidden='true'
        >
          {buckets.map((bucket, index) => (
            <div
              key={bucket.rangeLabel}
              className={cn(
                'text-muted-foreground min-w-0 text-xs tabular-nums',
                getLabelAlignClass(index)
              )}
            >
              <span className={getLabelVisibilityClass(index)}>
                {bucket.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <section className='bg-card flex flex-col rounded-xl border'>
      <div className='flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3.5 sm:px-5'>
        <h3 className='text-base font-semibold'>{t('Recent spending')}</h3>
        <span className='text-muted-foreground text-xs'>
          {t('Last 24 hours')}
        </span>
      </div>
      <div className='p-4 sm:p-5'>{chartContent}</div>
    </section>
  )
}
