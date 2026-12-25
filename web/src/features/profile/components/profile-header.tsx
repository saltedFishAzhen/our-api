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
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { toIntlLocale } from '@/i18n/languages'
import { getUserAvatarFallback } from '@/lib/avatar'
import { formatNumber, formatQuota } from '@/lib/format'
import { getRoleLabel } from '@/lib/roles'

import { getDisplayName } from '../lib'
import type { UserProfile } from '../types'

interface ProfileHeaderProps {
  profile: UserProfile | null
  loading: boolean
}

export function ProfileHeader({ profile, loading }: ProfileHeaderProps) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)

  if (loading) {
    return (
      <Card data-card-hover='false' className='gap-0 overflow-hidden py-0'>
        <CardContent className='p-4 sm:p-5'>
          <div className='flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between'>
            <div className='flex items-center gap-3.5'>
              <Skeleton className='size-12 shrink-0 rounded-full' />
              <div className='space-y-2'>
                <Skeleton className='h-5 w-32' />
                <Skeleton className='h-4 w-56 max-w-full' />
              </div>
            </div>
            <Skeleton className='h-5 w-64 max-w-full' />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!profile) return null

  const displayName = getDisplayName(profile)
  const avatarFallback = getUserAvatarFallback(profile.username || displayName)
  const stats = [
    { label: t('Balance'), value: formatQuota(profile.quota) },
    { label: t('Used'), value: formatQuota(profile.used_quota) },
    {
      label: t('Requests'),
      value: formatNumber(profile.request_count, locale),
    },
  ]

  return (
    <Card data-card-hover='false' className='gap-0 overflow-hidden py-0'>
      <CardContent className='p-4 sm:px-5 sm:py-4'>
        <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6'>
          <div className='flex min-w-0 items-center gap-3.5'>
            <Avatar className='size-12 shrink-0 rounded-full'>
              <AvatarFallback className='bg-primary/10 text-primary rounded-full text-sm font-semibold'>
                {avatarFallback}
              </AvatarFallback>
            </Avatar>
            <div className='min-w-0'>
              <div className='flex flex-wrap items-center gap-2'>
                <h1 className='text-foreground truncate text-lg font-semibold sm:text-xl'>
                  {displayName}
                </h1>
                <Badge variant='outline' className='font-normal'>
                  {getRoleLabel(profile.role)}
                </Badge>
              </div>
              <div className='text-muted-foreground mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm'>
                <span className='max-w-full truncate'>@{profile.username}</span>
                {profile.email && (
                  <span className='inline-flex max-w-full items-center gap-2'>
                    <span aria-hidden='true'>·</span>
                    <span className='break-all'>{profile.email}</span>
                  </span>
                )}
                {profile.group && (
                  <span className='inline-flex max-w-full items-center gap-2'>
                    <span aria-hidden='true'>·</span>
                    <span className='truncate'>
                      {t('Group')}: {profile.group}
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className='flex flex-wrap items-center gap-x-4 gap-y-1 border-t pt-3 lg:border-t-0 lg:pt-0'>
            {stats.map((item) => (
              <div
                key={item.label}
                className='flex items-baseline gap-1.5 text-sm'
              >
                <span className='text-muted-foreground'>{item.label}</span>
                <span className='text-foreground font-semibold tabular-nums'>
                  {item.value}
                </span>
              </div>
            ))}
            <Link
              to='/wallet'
              className='text-primary inline-flex min-h-10 items-center gap-1 text-sm font-medium underline-offset-4 hover:underline sm:min-h-8'
            >
              {t('Open wallet')}
              <ArrowRight className='size-3.5' aria-hidden='true' />
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
