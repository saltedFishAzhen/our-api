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
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from 'lucide-react'
import { useState, useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { Dialog } from '@/components/dialog'
import { ErrorState } from '@/components/error-state'
import { Turnstile } from '@/components/turnstile'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from '@/components/ui/tooltip'
import { toIntlLocale } from '@/i18n/languages'
import { formatQuotaWithCurrency } from '@/lib/currency'
import { formatNumber } from '@/lib/format'
import { handleServerError } from '@/lib/handle-server-error'
import { createServerError } from '@/lib/server-error-message'
import { cn } from '@/lib/utils'

import { getCheckinStatus, performCheckin } from '../api'
import type { CheckinRecord } from '../types'

interface CheckinCalendarCardProps {
  checkinEnabled: boolean
  turnstileEnabled: boolean
  turnstileSiteKey: string
}

export function CheckinCalendarCard({
  checkinEnabled,
  turnstileEnabled,
  turnstileSiteKey,
}: CheckinCalendarCardProps) {
  const { t, i18n } = useTranslation()
  const locale = toIntlLocale(i18n.resolvedLanguage || i18n.language)
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [checkinLoading, setCheckinLoading] = useState(false)
  const [turnstileModalVisible, setTurnstileModalVisible] = useState(false)
  const [turnstileWidgetKey, setTurnstileWidgetKey] = useState(0)
  const [collapsed, setCollapsed] = useState(false)

  const currentMonthStr = useMemo(() => {
    const y = currentMonth.getFullYear()
    const m = String(currentMonth.getMonth() + 1).padStart(2, '0')
    return `${y}-${m}`
  }, [currentMonth])

  /* eslint-disable @tanstack/query/exhaustive-deps */
  const {
    data: checkinData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['checkin-status', currentMonthStr],
    queryFn: async () => {
      const res = await getCheckinStatus(currentMonthStr)
      if (res.success && res.data) {
        return res.data
      }
      throw createServerError(res, t('Failed to fetch checkin status'))
    },
    enabled: checkinEnabled,
    staleTime: 30000,
  })
  /* eslint-enable @tanstack/query/exhaustive-deps */

  const checkinRecordsMap = useMemo(() => {
    const map: Record<string, number> = {}
    const records = checkinData?.stats?.records || []
    records.forEach((record: CheckinRecord) => {
      map[record.checkin_date] = record.quota_awarded
    })
    return map
  }, [checkinData?.stats?.records])

  const monthlyQuota = useMemo(() => {
    const records = checkinData?.stats?.records || []
    return records.reduce(
      (sum: number, record: CheckinRecord) => sum + (record.quota_awarded || 0),
      0
    )
  }, [checkinData?.stats?.records])

  const todayString = useMemo(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }, [])

  const checkedToday = checkinData?.stats?.checked_in_today === true
  const todayAward = checkinRecordsMap[todayString]

  const shouldTriggerTurnstile = useCallback(
    (message?: string) => {
      if (!turnstileEnabled) return false
      if (typeof message !== 'string') return true
      return message.includes('Turnstile')
    },
    [turnstileEnabled]
  )

  const doCheckin = useCallback(
    async (token?: string) => {
      setCheckinLoading(true)
      try {
        const res = await performCheckin(token)
        if (res.success && res.data) {
          toast.success(
            `${t('Check-in successful! Received')} ${formatQuotaWithCurrency(res.data.quota_awarded)}`
          )
          refetch()
          setTurnstileModalVisible(false)
        } else {
          if (!token && shouldTriggerTurnstile(res.message)) {
            if (!turnstileSiteKey) {
              toast.error(t('Turnstile is enabled but site key is empty.'))
              return
            }
            setTurnstileModalVisible(true)
            return
          }
          if (token && shouldTriggerTurnstile(res.message)) {
            setTurnstileWidgetKey((v) => v + 1)
          }
          handleServerError(res, t('Check-in failed'))
        }
      } catch (error) {
        handleServerError(error, t('Check-in failed'))
      } finally {
        setCheckinLoading(false)
      }
    },
    [refetch, shouldTriggerTurnstile, t, turnstileSiteKey]
  )

  const handlePrevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    )
  }

  const handleNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    )
  }

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startDayOfWeek = firstDay.getDay() // 0 = Sunday

    const days: Array<{ date: Date; isCurrentMonth: boolean }> = []

    for (let i = 0; i < startDayOfWeek; i++) {
      const d = new Date(year, month, -startDayOfWeek + i + 1)
      days.push({ date: d, isCurrentMonth: false })
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ date: new Date(year, month, i), isCurrentMonth: true })
    }

    const remaining = 7 - (days.length % 7)
    if (remaining < 7) {
      for (let i = 1; i <= remaining; i++) {
        days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false })
      }
    }

    return days
  }, [currentMonth])

  const monthFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long' }),
    [locale]
  )
  const weekdayFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { weekday: 'short' }),
    [locale]
  )
  const weekDays = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) =>
        weekdayFormatter.format(new Date(2024, 0, 7 + index))
      ),
    [weekdayFormatter]
  )

  if (!checkinEnabled) {
    return null
  }

  let checkinButtonLabel = t('Check in now')
  if (checkinLoading) {
    checkinButtonLabel = t('Loading...')
  } else if (checkedToday) {
    checkinButtonLabel = t('Checked in')
  }

  let headerDescription = t('Check in daily to receive random quota rewards')
  if (checkedToday && todayAward !== undefined) {
    headerDescription = `${t('Today')} +${formatQuotaWithCurrency(todayAward)}`
  }

  const stats = [
    {
      label: t('Total check-ins'),
      value: formatNumber(checkinData?.stats?.total_checkins || 0, locale),
    },
    {
      label: t('This month'),
      value: formatQuotaWithCurrency(monthlyQuota),
    },
    {
      label: t('Total earned'),
      value: formatQuotaWithCurrency(checkinData?.stats?.total_quota || 0),
    },
  ]

  return (
    <TooltipProvider delay={100}>
      <Dialog
        open={turnstileModalVisible}
        onOpenChange={(open) => {
          setTurnstileModalVisible(open)
          if (!open) {
            setTurnstileWidgetKey((v) => v + 1)
          }
        }}
        title={t('Security Check')}
        contentClassName='sm:max-w-md'
        contentHeight='auto'
        bodyClassName='space-y-4'
      >
        <div className='text-muted-foreground text-sm'>
          {t('Please complete the security check to continue.')}
        </div>
        <div className='flex justify-center py-4'>
          <Turnstile
            key={turnstileWidgetKey}
            siteKey={turnstileSiteKey}
            onVerify={(token) => {
              doCheckin(token)
            }}
            onExpire={() => {
              setTurnstileWidgetKey((v) => v + 1)
            }}
          />
        </div>
      </Dialog>

      <Card data-card-hover='false' className='gap-0 overflow-hidden py-0'>
        <CardHeader className='border-b p-4 sm:px-6 sm:py-5'>
          <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <div className='min-w-0'>
              <div className='flex flex-wrap items-center gap-2.5'>
                <CardTitle className='text-lg sm:text-xl'>
                  {t('Daily Check-in')}
                </CardTitle>
                {checkedToday && (
                  <Badge
                    variant='outline'
                    className='border-primary/25 bg-primary/10 text-primary gap-1 font-medium'
                  >
                    <Check className='size-3' aria-hidden='true' />
                    {t('Checked in')}
                  </Badge>
                )}
                {!isLoading && !isError && (
                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    className='text-muted-foreground size-10 shrink-0 aria-expanded:bg-transparent'
                    aria-label={collapsed ? t('Expand') : t('Collapse')}
                    aria-expanded={!collapsed}
                    onClick={() => setCollapsed((v) => !v)}
                  >
                    {collapsed ? (
                      <ChevronDown className='size-4' />
                    ) : (
                      <ChevronUp className='size-4' />
                    )}
                  </Button>
                )}
              </div>
              <CardDescription className='mt-1.5 text-sm'>
                {headerDescription}
              </CardDescription>
            </div>
            <Button
              onClick={() => doCheckin()}
              disabled={checkinLoading || checkedToday}
              size='lg'
              className='h-11 w-full px-6 sm:w-auto'
            >
              {checkinButtonLabel}
            </Button>
          </div>
        </CardHeader>

        {isLoading && (
          <CardContent className='grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)]'>
            <div className='flex flex-col justify-center gap-6'>
              <div className='grid grid-cols-3 gap-4'>
                {[0, 1, 2].map((i) => (
                  <div key={i} className='space-y-2'>
                    <Skeleton className='h-7 w-16' />
                    <Skeleton className='h-4 w-20' />
                  </div>
                ))}
              </div>
              <Skeleton className='h-4 w-48' />
            </div>
            <Skeleton className='h-72 w-full rounded-xl' />
          </CardContent>
        )}

        {isError && (
          <CardContent className='p-4 sm:p-6'>
            <ErrorState
              className='min-h-0 py-6'
              title={t('Failed to fetch checkin status')}
              onRetry={() => {
                void refetch()
              }}
            />
          </CardContent>
        )}

        {!isLoading && !isError && !collapsed && (
          <CardContent className='grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,400px)] lg:items-center lg:gap-10'>
            <div className='min-w-0'>
              <div className='grid grid-cols-3 divide-x'>
                {stats.map((item) => (
                  <div
                    key={item.label}
                    className='min-w-0 px-3 first:pl-0 last:pr-0 sm:px-5'
                  >
                    <div className='text-foreground truncate text-xl font-semibold tabular-nums sm:text-2xl'>
                      {item.value}
                    </div>
                    <div className='text-muted-foreground mt-1 text-xs sm:text-sm'>
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
              <ul className='text-muted-foreground mt-8 flex flex-col gap-2.5 text-sm'>
                <li className='flex items-center gap-2'>
                  <Check
                    className='text-primary size-4 shrink-0'
                    aria-hidden='true'
                  />
                  {t('Rewards will be added directly to your balance')}
                </li>
                <li className='flex items-center gap-2'>
                  <Check
                    className='text-primary size-4 shrink-0'
                    aria-hidden='true'
                  />
                  {t('You can only check in once per day')}
                </li>
              </ul>
            </div>

            <div className='min-w-0'>
              <div className='mb-3 flex items-center justify-between'>
                <h4 className='text-sm font-semibold sm:text-base'>
                  {monthFormatter.format(currentMonth)}
                </h4>
                <div className='flex items-center gap-1'>
                  <Button
                    variant='ghost'
                    size='icon'
                    className='size-10'
                    onClick={handlePrevMonth}
                    aria-label={t('Previous month')}
                  >
                    <ChevronLeft className='size-4' />
                  </Button>
                  <Button
                    variant='ghost'
                    size='icon'
                    className='size-10'
                    onClick={handleNextMonth}
                    aria-label={t('Next month')}
                  >
                    <ChevronRight className='size-4' />
                  </Button>
                </div>
              </div>

              <div className='grid grid-cols-7 gap-1'>
                {weekDays.map((day) => (
                  <div
                    key={day}
                    className='text-muted-foreground flex h-8 items-center justify-center text-xs font-medium'
                  >
                    {day}
                  </div>
                ))}

                {calendarDays.map((dayObj) => {
                  const dateStr = `${dayObj.date.getFullYear()}-${String(
                    dayObj.date.getMonth() + 1
                  ).padStart(2, '0')}-${String(dayObj.date.getDate()).padStart(
                    2,
                    '0'
                  )}`
                  const isToday = dateStr === todayString
                  const quotaAwarded = checkinRecordsMap[dateStr]
                  const isCheckedIn = quotaAwarded !== undefined
                  const dayNum = dayObj.date.getDate()

                  if (!dayObj.isCurrentMonth) {
                    return (
                      <span
                        key={dateStr}
                        className='text-muted-foreground flex h-10 items-center justify-center text-sm'
                      >
                        {dayNum}
                      </span>
                    )
                  }

                  const dayButton = (
                    <Button
                      key={dateStr}
                      variant={isToday ? 'default' : 'ghost'}
                      className={cn(
                        'relative flex h-10 w-full flex-col items-center justify-center rounded-lg px-0 text-sm font-normal tabular-nums',
                        !isToday &&
                          isCheckedIn &&
                          'bg-primary/10 text-primary hover:bg-primary/15 font-semibold'
                      )}
                      aria-label={`${dateStr}${isCheckedIn ? `, ${t('Checked in')}` : ''}`}
                    >
                      <span>{dayNum}</span>
                      {isCheckedIn && !isToday && (
                        <span
                          className='bg-primary absolute bottom-1 size-1 rounded-full'
                          aria-hidden='true'
                        />
                      )}
                    </Button>
                  )

                  if (isCheckedIn) {
                    return (
                      <Tooltip key={dateStr}>
                        <TooltipTrigger render={dayButton} />
                        <TooltipContent>
                          <div className='text-xs'>
                            <div className='font-medium'>{t('Checked in')}</div>
                            <div className='mt-0.5'>
                              +{formatQuotaWithCurrency(quotaAwarded)}
                            </div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    )
                  }

                  return dayButton
                })}
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    </TooltipProvider>
  )
}
