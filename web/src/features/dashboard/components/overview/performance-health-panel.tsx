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
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { Skeleton } from '@/components/ui/skeleton'
import { getDashboardPerfMetricsSummary } from '@/features/performance-metrics/api'
import {
  formatLatency,
  formatThroughput,
  formatUptimePct,
  getSuccessRateDotClass,
  getSuccessRateTextClass,
} from '@/features/performance-metrics/lib/format'
import { requireServerSuccess } from '@/lib/server-error-message'
import { cn } from '@/lib/utils'

const PERFORMANCE_WINDOW_HOURS = 24
const TOP_MODEL_LIMIT = 6

export function PerformanceHealthPanel() {
  const { t } = useTranslation()
  const metricsQuery = useQuery({
    queryKey: ['dashboard-perf-metrics-summary', PERFORMANCE_WINDOW_HOURS],
    queryFn: async () =>
      requireServerSuccess(
        await getDashboardPerfMetricsSummary(PERFORMANCE_WINDOW_HOURS)
      ),
    staleTime: 60 * 1000,
    retry: false,
  })

  const models = useMemo(
    () => metricsQuery.data?.data.models ?? [],
    [metricsQuery.data]
  )

  const summary = metricsQuery.data?.data.summary

  const topModels = useMemo(() => models.slice(0, TOP_MODEL_LIMIT), [models])
  const loading = metricsQuery.isLoading
  const hasData = models.length > 0

  return (
    <section className='bg-card flex h-full flex-col rounded-xl border'>
      <div className='flex flex-wrap items-baseline justify-between gap-2 border-b px-4 py-3.5 sm:px-5'>
        <h3 className='text-base font-semibold'>{t('Performance health')}</h3>
        <span className='text-muted-foreground text-xs'>
          {t('Performance metrics for the last 24 hours')}
        </span>
      </div>

      <div className='space-y-4 p-4 sm:p-5'>
        <div className='grid grid-cols-3 gap-3 sm:gap-4'>
          <div className='min-w-0'>
            <div className='text-muted-foreground truncate text-xs'>
              {t('Success rate')}
            </div>
            {loading ? (
              <Skeleton className='mt-2 h-6 w-16' />
            ) : (
              <div
                className={cn(
                  'mt-1 text-base font-semibold tabular-nums sm:text-lg',
                  getSuccessRateTextClass(summary?.success_rate ?? Number.NaN)
                )}
              >
                {formatUptimePct(summary?.success_rate ?? Number.NaN)}
              </div>
            )}
          </div>
          <div className='min-w-0'>
            <div className='text-muted-foreground truncate text-xs'>
              {t('Average latency')}
            </div>
            {loading ? (
              <Skeleton className='mt-2 h-6 w-16' />
            ) : (
              <div className='text-foreground mt-1 text-base font-semibold tabular-nums sm:text-lg'>
                {formatLatency(summary?.avg_latency_ms ?? 0)}
              </div>
            )}
          </div>
          <div className='min-w-0'>
            <div className='text-muted-foreground truncate text-xs'>
              {t('Throughput')}
            </div>
            {loading ? (
              <Skeleton className='mt-2 h-6 w-16' />
            ) : (
              <div className='text-foreground mt-1 text-base font-semibold tabular-nums sm:text-lg'>
                {formatThroughput(summary?.avg_tps ?? 0)}
              </div>
            )}
          </div>
        </div>

        {!loading && hasData && (
          <div className='border-t pt-3'>
            <span className='text-muted-foreground mb-2 block text-xs'>
              {t('Top models by traffic')}
            </span>
            <div className='grid grid-cols-1 gap-x-6 sm:grid-cols-2'>
              {topModels.map((model) => (
                <div
                  key={model.model_name}
                  className='flex items-center justify-between gap-2 py-1.5'
                >
                  <span className='min-w-0 flex-1 truncate text-xs'>
                    {model.model_name}
                  </span>
                  <span className='inline-flex shrink-0 items-center gap-1.5'>
                    <span
                      className={cn(
                        'size-1.5 rounded-full',
                        getSuccessRateDotClass(model.success_rate)
                      )}
                      aria-hidden='true'
                    />
                    <span
                      className={cn(
                        'text-xs font-semibold tabular-nums',
                        getSuccessRateTextClass(model.success_rate)
                      )}
                    >
                      {formatUptimePct(model.success_rate)}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
