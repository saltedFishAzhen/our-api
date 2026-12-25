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
import { Link } from '@tanstack/react-router'
import { Check, Copy, KeyRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { fetchTokenKey } from '@/features/keys/api'
import type { ApiKey } from '@/features/keys/types'
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard'
import { handleServerError } from '@/lib/handle-server-error'
import { cn } from '@/lib/utils'

export interface SetupStepView {
  key: 'recharge' | 'create-key' | 'fill-app'
  title: string
  description: string
  completed: boolean
  to?: '/wallet' | '/keys'
}

interface SetupGuideCardProps {
  setupGuideId: string
  steps: SetupStepView[]
  preferredKey: ApiKey | null
  endpoint: string
  onHide: () => void
}

export function SetupGuideCard(props: SetupGuideCardProps) {
  const { t } = useTranslation()
  const [isCopyingKey, setIsCopyingKey] = useState(false)
  const { copyToClipboard } = useCopyToClipboard({ notify: false })

  const firstIncompleteIndex = props.steps.findIndex((step) => !step.completed)

  const handleCopyKey = async () => {
    const keyId = props.preferredKey?.id
    if (!keyId || isCopyingKey) return

    setIsCopyingKey(true)
    try {
      const result = await fetchTokenKey(keyId)
      const key = result.success && result.data?.key ? result.data.key : ''
      if (!key) {
        handleServerError(result, t('Failed to copy to clipboard'))
        return
      }

      const copied = await copyToClipboard(`sk-${key}`)
      if (copied) {
        toast.success(t('Copied to clipboard'))
      } else {
        toast.error(t('Failed to copy to clipboard'))
      }
    } catch (error) {
      handleServerError(error, t('Failed to copy to clipboard'))
    } finally {
      setIsCopyingKey(false)
    }
  }

  return (
    <section className='bg-card rounded-xl border'>
      <div className='flex flex-wrap items-start justify-between gap-3 border-b px-4 py-4 sm:px-5'>
        <div className='flex min-w-0 flex-col gap-1'>
          <h3 className='text-base font-semibold sm:text-lg'>
            {t('Connect your chat app in three steps')}
          </h3>
          <p className='text-muted-foreground text-sm'>
            {t(
              'Simple steps to start chatting in apps like Kelivo and ChatBox'
            )}
          </p>
        </div>
        <Button
          variant='outline'
          className='h-10 shrink-0 sm:h-9'
          aria-expanded
          aria-controls={props.setupGuideId}
          onClick={props.onHide}
        >
          {t('Hide setup guide')}
        </Button>
      </div>

      <ol className='px-4 py-2 sm:px-5 md:grid md:grid-cols-3 md:py-5'>
        {props.steps.map((step, index) => {
          const isCurrent = index === firstIncompleteIndex
          const actionLabel =
            step.key === 'recharge' ? t('Top up now') : t('Create API Key')
          let statusLabel = t('To do')
          if (step.completed) {
            statusLabel = t('Completed')
          } else if (isCurrent) {
            statusLabel = t('In Progress')
          }

          return (
            <li
              key={step.key}
              className='flex flex-col border-b py-4 last:border-b-0 md:border-r md:border-b-0 md:px-5 md:py-0 md:first:pl-0 md:last:border-r-0 md:last:pr-0'
            >
              <div className='flex items-center justify-between gap-2'>
                <span
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums',
                    step.completed && 'bg-primary text-primary-foreground',
                    !step.completed &&
                      isCurrent &&
                      'border border-primary text-primary',
                    !step.completed &&
                      !isCurrent &&
                      'bg-muted text-muted-foreground'
                  )}
                  aria-hidden='true'
                >
                  {step.completed ? <Check className='size-4' /> : index + 1}
                </span>
                <span
                  className={cn(
                    'text-xs font-medium text-muted-foreground',
                    !step.completed && isCurrent && 'text-primary'
                  )}
                >
                  {statusLabel}
                </span>
              </div>

              <h4 className='mt-3 text-base font-semibold'>{step.title}</h4>
              <p className='text-muted-foreground mt-1 text-sm leading-relaxed'>
                {step.description}
              </p>

              {step.to && (
                <div className='mt-4 pt-1'>
                  <Button
                    variant='outline'
                    className='h-10 sm:h-9'
                    render={<Link to={step.to} />}
                  >
                    {step.key === 'create-key' && (
                      <KeyRound data-icon='inline-start' />
                    )}
                    {actionLabel}
                  </Button>
                </div>
              )}

              {step.key === 'fill-app' && (
                <div className='mt-4 space-y-2.5'>
                  <div className='text-muted-foreground text-xs font-medium'>
                    {t('Base URL')}
                  </div>
                  <div className='bg-muted/40 flex items-center gap-2 rounded-lg border py-1.5 pr-1.5 pl-3'>
                    <span className='text-foreground min-w-0 flex-1 text-sm break-all'>
                      {props.endpoint}
                    </span>
                    <CopyButton
                      value={props.endpoint}
                      variant='ghost'
                      size='icon'
                      className='size-10 shrink-0 sm:size-9'
                      tooltip={t('Copy API URL')}
                      aria-label={t('Copy API URL')}
                    />
                  </div>
                  <div className='flex flex-wrap items-center gap-2 pt-1'>
                    <Button
                      variant='outline'
                      className='h-10 sm:h-9'
                      disabled={!props.preferredKey?.id || isCopyingKey}
                      onClick={handleCopyKey}
                    >
                      <Copy data-icon='inline-start' />
                      {isCopyingKey ? t('Loading') : t('Copy Key')}
                    </Button>
                    <Button
                      variant='ghost'
                      className='h-10 sm:h-9'
                      render={<Link to='/keys' />}
                    >
                      {t('API Keys')}
                    </Button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

interface SetupGuideCollapsedBannerProps {
  setupGuideId: string
  completedCount: number
  totalCount: number
  onShow: () => void
}

export function SetupGuideCollapsedBanner(
  props: SetupGuideCollapsedBannerProps
) {
  const { t } = useTranslation()

  return (
    <section className='bg-card flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3.5 sm:px-5'>
      <div className='flex min-w-0 flex-col gap-1'>
        <div className='flex flex-wrap items-center gap-2'>
          <h3 className='text-sm font-semibold'>{t('Setup guide')}</h3>
          <span className='bg-muted text-muted-foreground rounded-md px-2 py-0.5 text-xs tabular-nums'>
            {t('Setup progress: {{completed}}/{{total}}', {
              completed: props.completedCount,
              total: props.totalCount,
            })}
          </span>
        </div>
        <p className='text-muted-foreground text-xs'>
          {t('Setup guide is collapsed. Expand it anytime.')}
        </p>
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <Button
          variant='outline'
          className='h-10 sm:h-9'
          render={<Link to='/keys' />}
        >
          {t('API Keys')}
        </Button>
        <Button
          variant='outline'
          className='h-10 sm:h-9'
          aria-expanded={false}
          aria-controls={props.setupGuideId}
          onClick={props.onShow}
        >
          {t('Show setup guide')}
        </Button>
      </div>
    </section>
  )
}
