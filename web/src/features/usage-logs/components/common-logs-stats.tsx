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
import { getRouteApi } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { Skeleton } from '@/components/ui/skeleton'
import { formatLogQuota, formatNumber } from '@/lib/format'
import { requireServerSuccess } from '@/lib/server-error-message'

import { getLogStats, getUserLogStats } from '../api'
import { DEFAULT_LOG_STATS } from '../constants'
import { buildApiParams } from '../lib/utils'
import { useLogsViewScope, useUsageLogsContext } from './usage-logs-provider'

const route = getRouteApi('/_authenticated/usage-logs/$section')

export function CommonLogsStats() {
  const { t } = useTranslation()
  const { isAdminView: isAdmin } = useLogsViewScope()
  const searchParams = route.useSearch()
  const { sensitiveVisible } = useUsageLogsContext()

  const { data: stats, isLoading } = useQuery({
    queryKey: ['usage-logs-stats', isAdmin, searchParams],
    queryFn: async () => {
      const params = buildApiParams({
        page: 1,
        pageSize: 1,
        searchParams,
        columnFilters: [],
        isAdmin,
      })

      const result = isAdmin
        ? requireServerSuccess(await getLogStats(params))
        : requireServerSuccess(await getUserLogStats(params))

      return result.success
        ? result.data || DEFAULT_LOG_STATS
        : DEFAULT_LOG_STATS
    },
    placeholderData: (previousData) => previousData,
  })

  if (isLoading) {
    return (
      <div className='bg-card flex items-center gap-6 rounded-xl border px-4 py-3'>
        <Skeleton className='h-11 w-28 rounded-md' />
        <Skeleton className='h-8 w-24 rounded-md' />
        <Skeleton className='hidden h-8 w-24 rounded-md sm:block' />
      </div>
    )
  }

  return (
    <div className='bg-card flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border px-4 py-3 sm:gap-x-8 sm:py-3.5'>
      <div className='min-w-0'>
        <div className='text-muted-foreground text-xs'>{t('Total Cost')}</div>
        <div className='text-foreground mt-0.5 text-xl font-semibold tabular-nums sm:text-2xl'>
          {sensitiveVisible ? formatLogQuota(stats?.quota || 0) : '••••'}
        </div>
      </div>
      <div className='border-border flex flex-wrap items-center gap-4 border-l pl-5 sm:gap-6 sm:pl-8'>
        <div className='flex items-baseline gap-2'>
          <span className='text-muted-foreground text-xs'>{t('RPM')}</span>
          <span className='text-muted-foreground text-sm tabular-nums'>
            {formatNumber(stats?.rpm || 0)}
          </span>
        </div>
        <div className='flex items-baseline gap-2'>
          <span className='text-muted-foreground text-xs'>{t('TPM')}</span>
          <span className='text-muted-foreground text-sm tabular-nums'>
            {formatNumber(stats?.tpm || 0)}
          </span>
        </div>
      </div>
    </div>
  )
}
