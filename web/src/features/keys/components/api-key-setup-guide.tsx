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
import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useMediaQuery } from '@/hooks'
import { toOpenAIBaseUrl } from '@/lib/openai-base-url'
import { cn } from '@/lib/utils'

import { useApiAddresses } from '../use-api-addresses'

export function ApiKeySetupGuide() {
  const { t } = useTranslation()
  const isMobile = useMediaQuery('(max-width: 640px)')
  const [open, setOpen] = useState(() => !isMobile)
  const { addresses } = useApiAddresses()
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null)
  const activeAddress =
    addresses.find((address) => address.url === selectedUrl) ?? addresses[0]
  const apiUrl = toOpenAIBaseUrl(activeAddress.url)
  const steps = [
    t('Open Settings, then Model Provider, and tap Add'),
    t('Set the API mode to OpenAI API Compatible'),
    t('Enter the address and key, then add a model'),
  ]

  return (
    <section className='bg-card min-w-0 rounded-xl border'>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger
          className='hover:bg-muted/40 focus-visible:ring-ring/50 flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left outline-none focus-visible:ring-2'
          aria-label={t('How to set up your chat app')}
        >
          <span className='text-foreground min-w-0 text-base font-semibold'>
            {t('How to set up your chat app')}
          </span>
          <ChevronDown
            aria-hidden='true'
            className={cn(
              'text-muted-foreground size-4 shrink-0 transition-transform',
              open && 'rotate-180'
            )}
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className='space-y-3.5 border-t px-4 pt-3.5 pb-4'>
            <div className='grid min-w-0 gap-3.5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-6'>
              <div className='min-w-0 space-y-1.5'>
                <div className='text-muted-foreground text-xs'>
                  {t('API address')}
                </div>
                <div className='flex min-w-0 items-center gap-2'>
                  {addresses.length > 1 ? (
                    <Select
                      value={activeAddress.url}
                      onValueChange={(value) =>
                        value !== null && setSelectedUrl(value)
                      }
                    >
                      <SelectTrigger
                        aria-label={t('API address')}
                        className='h-10 min-w-0 flex-1 text-sm sm:h-9'
                      >
                        <SelectValue>{activeAddress.route}</SelectValue>
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false}>
                        <SelectGroup>
                          {addresses.map((address) => (
                            <SelectItem key={address.url} value={address.url}>
                              {address.route}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  ) : (
                    <span
                      className='text-foreground min-w-0 flex-1 truncate text-sm'
                      title={apiUrl}
                    >
                      {apiUrl}
                    </span>
                  )}
                  <CopyButton
                    value={apiUrl}
                    size='sm'
                    variant='outline'
                    className='h-10 px-2.5 text-sm sm:h-9'
                    aria-label={`${t('Copy')}: ${apiUrl}`}
                  >
                    <span>{t('Copy')}</span>
                  </CopyButton>
                </div>
                {addresses.length > 1 && (
                  <p className='text-muted-foreground truncate text-xs'>
                    {apiUrl}
                  </p>
                )}
              </div>

              <div className='min-w-0 space-y-1.5'>
                <div className='text-muted-foreground text-xs'>
                  {t('API Key')}
                </div>
                <p className='text-foreground text-sm'>
                  {t('Copy it from the list below')}
                </p>
              </div>

              <div className='min-w-0 space-y-1.5'>
                <div className='text-muted-foreground text-xs'>
                  {t('Model name')}
                </div>
                <p className='text-sm'>
                  <Link
                    to='/pricing'
                    className='text-primary font-medium underline-offset-4 hover:underline'
                  >
                    {t('Browse models in Model Square')}
                  </Link>
                </p>
              </div>
            </div>

            <div className='border-t pt-3'>
              <p className='text-foreground text-sm font-medium'>
                {t('For example, in ChatBox:')}
              </p>
              <ol className='mt-2 grid list-none gap-1.5 text-sm sm:grid-cols-3 sm:gap-4'>
                {steps.map((step, index) => (
                  <li
                    key={step}
                    className='text-foreground flex items-baseline gap-2 text-sm'
                  >
                    <span
                      aria-hidden='true'
                      className='text-muted-foreground shrink-0 tabular-nums'
                    >
                      {index + 1}.
                    </span>
                    <span className='min-w-0'>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </section>
  )
}
