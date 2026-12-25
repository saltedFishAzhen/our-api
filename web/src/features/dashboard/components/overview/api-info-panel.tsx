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
import { useCallback, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Skeleton } from '@/components/ui/skeleton'
import { useApiInfo } from '@/features/dashboard/hooks/use-status-data'
import {
  testUrlLatency,
  getDefaultPingStatus,
} from '@/features/dashboard/lib/api-info'
import type { PingStatusMap, ApiInfoItem } from '@/features/dashboard/types'

import { ApiInfoItemComponent } from './api-info-item'

export function ApiInfoPanel() {
  const { t } = useTranslation()
  const { items: list, loading } = useApiInfo()
  const [pingStatus, setPingStatus] = useState<PingStatusMap>({})

  const handleTest = useCallback(async (url: string) => {
    setPingStatus((prev) => ({
      ...prev,
      [url]: { latency: null, testing: true, error: false },
    }))

    const result = await testUrlLatency(url)
    setPingStatus((prev) => ({ ...prev, [url]: result }))
  }, [])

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
      <div className='text-muted-foreground flex min-h-24 items-center px-4 py-6 text-sm sm:px-5'>
        {t('No API routes configured')}
      </div>
    )
  } else {
    content = (
      <div className='max-h-80 divide-y overflow-y-auto'>
        {list.map((item: ApiInfoItem) => (
          <ApiInfoItemComponent
            key={item.url}
            item={item}
            status={pingStatus[item.url] || getDefaultPingStatus()}
            onTest={handleTest}
          />
        ))}
      </div>
    )
  }

  return (
    <section className='bg-card flex h-full flex-col rounded-xl border'>
      <div className='border-b px-4 py-3.5 sm:px-5'>
        <h3 className='text-base font-semibold'>{t('API Info')}</h3>
      </div>

      {content}
    </section>
  )
}
