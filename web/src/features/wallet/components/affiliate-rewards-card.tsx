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

import { CopyButton } from '@/components/copy-button'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber, formatQuota } from '@/lib/format'

import type { UserWalletData } from '../types'

interface AffiliateRewardsCardProps {
  user: UserWalletData | null
  affiliateLink: string
  onTransfer: () => void
  complianceConfirmed?: boolean
  loading?: boolean
}

export function AffiliateRewardsCard(props: AffiliateRewardsCardProps) {
  const { t } = useTranslation()

  if (props.loading) {
    return (
      <Card data-card-hover='false' className='gap-0 py-0'>
        <CardContent className='grid gap-4 p-4 sm:p-5 lg:grid-cols-3 lg:items-center'>
          <div className='space-y-2'>
            <Skeleton className='h-5 w-24' />
            <Skeleton className='h-4 w-48' />
          </div>
          <Skeleton className='h-10 w-48' />
          <Skeleton className='h-10 w-full' />
        </CardContent>
      </Card>
    )
  }

  const complianceConfirmed = props.complianceConfirmed ?? true
  const hasRewards = (props.user?.aff_quota ?? 0) > 0
  const stats = [
    [t('Pending'), formatQuota(props.user?.aff_quota ?? 0)],
    [t('Total Earned'), formatQuota(props.user?.aff_history_quota ?? 0)],
    [t('Invites'), formatNumber(props.user?.aff_count ?? 0)],
  ]

  return (
    <Card data-card-hover='false' className='gap-0 py-0'>
      <CardContent className='space-y-4 p-4 sm:p-5'>
        <div className='grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(220px,auto)_minmax(300px,1fr)] lg:items-center lg:gap-8'>
          <div className='min-w-0'>
            <h3 className='text-base font-semibold'>{t('Referral Program')}</h3>
            <p className='text-muted-foreground mt-1 text-xs leading-relaxed'>
              {t('Invite friends and earn rewards to your balance')}
            </p>
          </div>

          <div className='grid grid-cols-3 gap-4'>
            {stats.map(([label, value]) => (
              <div key={label} className='min-w-0'>
                <div className='text-muted-foreground text-xs'>{label}</div>
                <div className='text-foreground mt-1 text-base font-semibold break-all tabular-nums'>
                  {value}
                </div>
              </div>
            ))}
          </div>

          <div className='flex min-w-0 items-center gap-2'>
            <Input
              value={props.affiliateLink}
              readOnly
              aria-label={t('Referral link')}
              className='h-10 min-w-0 flex-1 text-sm'
            />
            <CopyButton
              value={props.affiliateLink}
              variant='outline'
              className='size-10 shrink-0'
              iconClassName='size-4'
              tooltip={t('Copy referral link')}
              aria-label={t('Copy referral link')}
            />
            {hasRewards && (
              <Button
                onClick={props.onTransfer}
                disabled={!complianceConfirmed}
                variant='outline'
                className='h-10 shrink-0 px-3.5'
              >
                {t('Transfer to Balance')}
              </Button>
            )}
          </div>
        </div>

        {!complianceConfirmed ? (
          <p className='text-muted-foreground border-t pt-3 text-xs'>
            {t(
              'Referral reward transfer is disabled until the administrator confirms compliance terms.'
            )}
          </p>
        ) : null}
      </CardContent>
    </Card>
  )
}
