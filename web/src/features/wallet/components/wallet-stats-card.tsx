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
import { useTranslation } from 'react-i18next'

import { ErrorState } from '@/components/error-state'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber, formatQuota } from '@/lib/format'

import type { UserWalletData } from '../types'

interface WalletStatsCardProps {
  user: UserWalletData | null
  loading?: boolean
  onRetry?: () => void
}

export function WalletStatsCard(props: WalletStatsCardProps) {
  const { t } = useTranslation()

  if (props.loading) {
    return (
      <Card data-card-hover='false' className='gap-0 py-0'>
        <CardContent className='grid grid-cols-2 p-0 sm:grid-cols-[1.4fr_1fr_1fr]'>
          <div className='col-span-2 border-b p-5 sm:col-span-1 sm:border-r sm:border-b-0 sm:p-6'>
            <Skeleton className='h-4 w-16' />
            <Skeleton className='mt-3 h-10 w-32' />
          </div>
          <div className='border-r p-4 sm:p-6'>
            <Skeleton className='h-4 w-14' />
            <Skeleton className='mt-3 h-7 w-20' />
          </div>
          <div className='p-4 sm:p-6'>
            <Skeleton className='h-4 w-14' />
            <Skeleton className='mt-3 h-7 w-20' />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!props.user) {
    return (
      <Card data-card-hover='false' className='gap-0 py-0'>
        <ErrorState
          title={t('Failed to load')}
          onRetry={props.onRetry}
          className='min-h-40 py-6'
        />
      </Card>
    )
  }

  const balance = formatQuota(props.user.quota)
  const used = formatQuota(props.user.used_quota)
  const requests = formatNumber(props.user.request_count)

  return (
    <Card data-card-hover='false' className='gap-0 py-0'>
      <CardContent className='grid grid-cols-2 p-0 sm:grid-cols-[1.4fr_1fr_1fr]'>
        <div className='col-span-2 min-w-0 border-b p-5 sm:col-span-1 sm:border-r sm:border-b-0 sm:p-6'>
          <div className='text-muted-foreground text-sm font-medium'>
            {t('Remaining')}
          </div>
          <div className='text-primary mt-2 text-3xl font-semibold tracking-tight break-all tabular-nums sm:text-4xl'>
            {balance}
          </div>
        </div>

        <div className='min-w-0 border-r p-4 sm:p-6'>
          <div className='text-muted-foreground text-sm font-medium'>
            {t('Used')}
          </div>
          <div className='text-foreground mt-1.5 text-xl font-semibold break-all tabular-nums sm:mt-2 sm:text-2xl'>
            {used}
          </div>
        </div>

        <div className='min-w-0 p-4 sm:p-6'>
          <div className='text-muted-foreground text-sm font-medium'>
            {t('Requests')}
          </div>
          <div className='text-foreground mt-1.5 text-xl font-semibold break-all tabular-nums sm:mt-2 sm:text-2xl'>
            {requests}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
