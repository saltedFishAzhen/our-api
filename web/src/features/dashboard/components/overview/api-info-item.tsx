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
import { Zap, ExternalLink, Gauge } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { openExternalSpeedTest } from '@/features/dashboard/lib/api-info'
import type { ApiInfoItem, PingStatus } from '@/features/dashboard/types'
import { cn } from '@/lib/utils'

interface ApiInfoItemProps {
  item: ApiInfoItem
  status: PingStatus
  onTest: (url: string) => void
}

function getRouteDotClass(color?: string): string {
  switch (color) {
    case 'green':
    case 'lime':
    case 'light-green':
      return 'bg-success'
    case 'orange':
    case 'amber':
    case 'yellow':
      return 'bg-warning'
    case 'red':
      return 'bg-destructive'
    case 'cyan':
    case 'light-blue':
      return 'bg-info'
    default:
      return 'bg-primary'
  }
}

function getLatencyTextClass(latency: number): string {
  if (latency < 200) return 'text-success'
  if (latency < 500) return 'text-warning'
  return 'text-destructive'
}

export function ApiInfoItemComponent(props: ApiInfoItemProps) {
  const { t } = useTranslation()
  const item = props.item
  const status = props.status

  return (
    <div className='hover:bg-muted/50 flex items-center justify-between gap-2 px-4 py-3 transition-colors sm:gap-3 sm:px-5'>
      <div className='flex min-w-0 flex-1 items-center gap-2.5'>
        <span
          className={cn(
            'inline-block size-2 shrink-0 rounded-full',
            getRouteDotClass(item.color)
          )}
          aria-hidden='true'
        />

        <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
          <div className='flex flex-wrap items-baseline gap-x-2 gap-y-0.5'>
            <span className='text-sm font-semibold break-all'>
              {item.route}
            </span>
            {item.description && (
              <span className='text-muted-foreground truncate text-xs'>
                {item.description}
              </span>
            )}
          </div>
          <span className='text-muted-foreground truncate text-xs'>
            {item.url}
          </span>
        </div>
      </div>

      <div className='flex shrink-0 flex-wrap items-center justify-end gap-1.5 sm:flex-nowrap'>
        <div className='flex items-center'>
          {status.testing && (
            <StatusBadge
              label={t('Testing...')}
              variant='warning'
              className='animate-pulse'
              copyable={false}
            />
          )}
          {status.latency !== null && !status.testing && (
            <StatusBadge
              variant='success'
              label={`${status.latency}${t('ms')}`}
              className={cn(
                'font-medium tabular-nums',
                getLatencyTextClass(status.latency)
              )}
              copyable={false}
            />
          )}
          {status.error && (
            <StatusBadge label={t('N/A')} variant='neutral' copyable={false} />
          )}
        </div>

        <div className='flex items-center gap-1'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => props.onTest(item.url)}
            disabled={status.testing}
            className='size-10 p-0 sm:size-8'
            title={t('Test Latency')}
            aria-label={t('Test Latency')}
          >
            <Zap
              className={cn('size-4', status.testing && 'animate-pulse')}
              aria-hidden='true'
            />
          </Button>

          <Button
            variant='ghost'
            size='sm'
            onClick={() => openExternalSpeedTest(item.url)}
            className='hidden size-10 p-0 sm:inline-flex sm:size-8'
            title={t('External Speed Test')}
            aria-label={t('External Speed Test')}
          >
            <Gauge className='size-4' aria-hidden='true' />
          </Button>

          <CopyButton
            value={item.url}
            variant='ghost'
            size='sm'
            className='size-10 p-0 sm:size-8'
            iconClassName='size-4'
            tooltip={t('Copy URL')}
            aria-label={t('Copy URL')}
          />

          <Button
            variant='ghost'
            size='sm'
            className='hidden size-10 p-0 sm:inline-flex sm:size-8'
            title={t('Open in New Tab')}
            aria-label={t('Open in New Tab')}
            render={<a href={item.url} target='_blank' rel='noreferrer' />}
          >
            <ExternalLink className='size-4' aria-hidden='true' />
          </Button>
        </div>
      </div>
    </div>
  )
}
