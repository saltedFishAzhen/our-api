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
import { ExternalLink, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface RedemptionCardProps {
  redemptionCode: string
  onRedemptionCodeChange: (code: string) => void
  onRedeem: () => void
  redeeming: boolean
  topupLink?: string
  enabled?: boolean
}

export function RedemptionCard(props: RedemptionCardProps) {
  const { t } = useTranslation()

  if (props.enabled === false) {
    return (
      <Alert>
        <AlertDescription>
          {t(
            'Redemption codes are disabled until the administrator confirms compliance terms.'
          )}
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <Card data-card-hover='false' className='gap-0 py-0'>
      <CardContent className='flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-5'>
        <div className='shrink-0'>
          <h3 className='text-sm font-semibold'>{t('Redemption Code')}</h3>
        </div>

        <div className='min-w-0 flex-1 space-y-2'>
          <div className='flex items-center gap-2'>
            <Label htmlFor='redemption-code' className='sr-only'>
              {t('Redemption Code')}
            </Label>
            <Input
              id='redemption-code'
              value={props.redemptionCode}
              onChange={(e) => props.onRedemptionCodeChange(e.target.value)}
              placeholder={t('Enter your redemption code')}
              className='h-10 min-w-0 flex-1 text-sm'
            />
            <Button
              onClick={props.onRedeem}
              disabled={props.redeeming}
              variant='outline'
              className='h-10 shrink-0 px-4'
            >
              {props.redeeming && (
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
              )}
              {t('Redeem')}
            </Button>
          </div>

          {props.topupLink && (
            <p className='text-muted-foreground text-xs'>
              {t('Need a redemption code?')}{' '}
              <a
                href={props.topupLink}
                target='_blank'
                rel='noopener noreferrer'
                className='text-primary inline-flex min-h-6 items-center gap-1 underline-offset-4 hover:underline'
              >
                {t('Get one here')}
                <ExternalLink className='h-3.5 w-3.5' aria-hidden='true' />
              </a>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
