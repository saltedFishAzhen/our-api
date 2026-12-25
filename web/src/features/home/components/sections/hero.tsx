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
import { BookOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useStatus } from '@/hooks/use-status'
import { toOpenAIBaseUrl } from '@/lib/openai-base-url'
import { cn } from '@/lib/utils'

interface HeroProps {
  className?: string
  isAuthenticated?: boolean
}

const MASKED_KEY_PLACEHOLDER = 'sk-••••••••••••••••'

export function Hero(props: HeroProps) {
  const { t } = useTranslation()
  const { status } = useStatus()
  const docsUrl =
    (status?.docs_link as string | undefined) || 'https://docs.newapi.pro'
  const docsIsExternal = docsUrl.startsWith('http')

  const serverAddress =
    (typeof status?.server_address === 'string' &&
      status.server_address.trim()) ||
    ''
  const apiBaseUrl = toOpenAIBaseUrl(serverAddress || window.location.origin)

  return (
    <section
      className={cn(
        'grid items-center gap-10 lg:grid-cols-12 lg:gap-12',
        props.className
      )}
    >
      <div className='flex flex-col items-start text-left lg:col-span-7'>
        <h1 className='text-foreground max-w-xl text-3xl leading-tight font-bold tracking-tight sm:text-4xl'>
          {t('One API key for every AI model')}
        </h1>
        <p className='text-muted-foreground mt-4 max-w-xl text-base leading-relaxed'>
          {t(
            'Recharge, create a key, and paste it into your chat app. Works with SillyTavern, Cherry Studio, and other OpenAI-compatible apps.'
          )}
        </p>

        <div className='mt-8 flex flex-wrap items-center gap-3'>
          {props.isAuthenticated ? (
            <Button className='h-11 px-5' render={<Link to='/dashboard' />}>
              {t('Go to Dashboard')}
            </Button>
          ) : (
            <Button className='h-11 px-5' render={<Link to='/sign-up' />}>
              {t('Get Started')}
            </Button>
          )}
          <Button
            variant='outline'
            className='h-11 px-5'
            render={<Link to='/pricing' />}
          >
            {t('View Pricing')}
          </Button>
          <Button
            variant='outline'
            className='h-11 px-4'
            render={
              docsIsExternal ? (
                <a href={docsUrl} target='_blank' rel='noopener noreferrer' />
              ) : (
                <Link to={docsUrl} />
              )
            }
          >
            <BookOpen aria-hidden='true' />
            {t('Docs')}
          </Button>
        </div>

        <p className='text-muted-foreground mt-8 text-sm leading-relaxed'>
          {t('Common chat apps')}: SillyTavern · Cherry Studio · ChatBox ·
          NextChat
        </p>
      </div>

      <div className='lg:col-span-5'>
        <Card data-card-hover='false' className='bg-card rounded-xl'>
          <CardHeader>
            <CardTitle>{t('Connect your chat app')}</CardTitle>
            <CardAction>
              <Badge variant='secondary'>{t('Example')}</Badge>
            </CardAction>
            <CardDescription>
              {t(
                'Fill these into the OpenAI-compatible settings of your chat app'
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className='flex flex-col gap-5'>
            <div className='flex flex-col gap-2'>
              <Label htmlFor='home-preview-base-url'>{t('Base URL')}</Label>
              <div className='flex items-center gap-2'>
                <Input
                  id='home-preview-base-url'
                  value={apiBaseUrl}
                  readOnly
                  onFocus={(event) => event.currentTarget.select()}
                  className='h-10 min-w-0 text-sm'
                />
                <CopyButton
                  value={apiBaseUrl}
                  variant='outline'
                  className='size-10'
                  tooltip={t('Copy')}
                  aria-label={t('Copy')}
                />
              </div>
            </div>

            <div className='flex flex-col gap-2'>
              <div className='flex items-center justify-between gap-2'>
                <Label htmlFor='home-preview-key'>{t('API Key')}</Label>
                <Link
                  to='/keys'
                  className='text-primary inline-flex min-h-10 items-center text-xs hover:underline sm:min-h-0'
                >
                  {t('Create API Key')}
                </Link>
              </div>
              <Input
                id='home-preview-key'
                value={MASKED_KEY_PLACEHOLDER}
                readOnly
                onFocus={(event) => event.currentTarget.select()}
                className='h-10 text-sm'
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
