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
import { RefreshCw } from 'lucide-react'
import { useState, useEffect, useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import {
  getPublicPlans,
  getSelfSubscriptionFull,
  updateBillingPreference,
} from '@/features/subscriptions/api'
import { SubscriptionPurchaseDialog } from '@/features/subscriptions/components/dialogs/subscription-purchase-dialog'
import {
  formatDuration,
  formatResetPeriod,
  formatTimestamp,
} from '@/features/subscriptions/lib'
import type {
  PlanRecord,
  UserSubscriptionRecord,
} from '@/features/subscriptions/types'
import { formatQuota } from '@/lib/format'
import { handleServerError } from '@/lib/handle-server-error'
import { requireServerSuccess } from '@/lib/server-error-message'
import { cn } from '@/lib/utils'

import type { PaymentMethod, TopupInfo } from '../types'

interface SubscriptionPlansCardProps {
  topupInfo: TopupInfo | null
  onAvailabilityChange?: (available: boolean) => void
  userQuota?: number
  onPurchaseSuccess?: () => void | Promise<void>
}

function getEpayMethods(payMethods: PaymentMethod[] = []): PaymentMethod[] {
  return payMethods.filter(
    (m) => m?.type && m.type !== 'stripe' && m.type !== 'creem'
  )
}

function getBillingPreferenceLabel(
  preference: string,
  t: (key: string) => string
): string {
  switch (preference) {
    case 'subscription_first':
      return t('Subscription First')
    case 'wallet_first':
      return t('Wallet First')
    case 'subscription_only':
      return t('Subscription Only')
    case 'wallet_only':
      return t('Wallet Only')
    default:
      return preference
  }
}

export function SubscriptionPlansCard({
  topupInfo,
  onAvailabilityChange,
  userQuota,
  onPurchaseSuccess,
}: SubscriptionPlansCardProps) {
  const { t } = useTranslation()

  const [plans, setPlans] = useState<PlanRecord[]>([])
  const [activeSubscriptions, setActiveSubscriptions] = useState<
    UserSubscriptionRecord[]
  >([])
  const [allSubscriptions, setAllSubscriptions] = useState<
    UserSubscriptionRecord[]
  >([])
  const [billingPreference, setBillingPreference] =
    useState('subscription_first')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [nowSeconds] = useState(() => Date.now() / 1000)

  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<PlanRecord | null>(null)

  const enableStripe = !!topupInfo?.enable_stripe_topup
  const enableCreem = !!topupInfo?.enable_creem_topup
  const enableWaffoPancake = !!topupInfo?.enable_waffo_pancake_topup
  const enableOnlineTopUp = !!topupInfo?.enable_online_topup
  const epayMethods = useMemo(
    () => getEpayMethods(topupInfo?.pay_methods),
    [topupInfo?.pay_methods]
  )

  const fetchPlans = useCallback(async () => {
    try {
      const res = requireServerSuccess(await getPublicPlans())
      if (res.success) {
        setPlans(res.data || [])
      }
    } catch (error) {
      handleServerError(error)
      setPlans([])
    }
  }, [])

  const fetchSelfSubscription = useCallback(async () => {
    try {
      const res = requireServerSuccess(await getSelfSubscriptionFull())
      if (res.success && res.data) {
        setBillingPreference(
          res.data.billing_preference || 'subscription_first'
        )
        setActiveSubscriptions(res.data.subscriptions || [])
        setAllSubscriptions(res.data.all_subscriptions || [])
      }
    } catch (error) {
      handleServerError(error)
    }
  }, [])

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      await Promise.all([fetchPlans(), fetchSelfSubscription()])
      setLoading(false)
    }
    init()
  }, [fetchPlans, fetchSelfSubscription])

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await fetchSelfSubscription()
    } finally {
      setRefreshing(false)
    }
  }

  const handlePreferenceChange = async (pref: string) => {
    const previous = billingPreference
    setBillingPreference(pref)
    try {
      const res = await updateBillingPreference(pref)
      if (res.success) {
        toast.success(t('Updated successfully'))
        const normalized = res.data?.billing_preference || pref
        setBillingPreference(normalized)
      } else {
        handleServerError(res, t('Update failed'))
        setBillingPreference(previous)
      }
    } catch (error) {
      handleServerError(error, t('Request failed'))
      setBillingPreference(previous)
    }
  }

  const hasActive = activeSubscriptions.length > 0
  const hasAny = allSubscriptions.length > 0
  const isAvailable = loading || plans.length > 0 || hasAny
  const disablePref = !hasActive
  const isSubPref =
    billingPreference === 'subscription_first' ||
    billingPreference === 'subscription_only'

  const planPurchaseCountMap = useMemo(() => {
    const map = new Map<number, number>()
    for (const sub of allSubscriptions) {
      const planId = sub?.subscription?.plan_id
      if (!planId) continue
      map.set(planId, (map.get(planId) || 0) + 1)
    }
    return map
  }, [allSubscriptions])

  useEffect(() => {
    onAvailabilityChange?.(isAvailable)
  }, [isAvailable, onAvailabilityChange])

  const planTitleMap = useMemo(() => {
    const map = new Map<number, string>()
    for (const p of plans) {
      if (p?.plan?.id) {
        map.set(p.plan.id, p.plan.title || '')
      }
    }
    return map
  }, [plans])

  const getRemainingDays = (sub: UserSubscriptionRecord) => {
    const endTime = sub?.subscription?.end_time || 0
    if (!endTime) return 0
    return Math.max(0, Math.ceil((endTime - nowSeconds) / 86400))
  }

  const getUsagePercent = (sub: UserSubscriptionRecord) => {
    const total = Number(sub?.subscription?.amount_total || 0)
    const used = Number(sub?.subscription?.amount_used || 0)
    if (total <= 0) return 0
    return Math.round((used / total) * 100)
  }

  if (loading) {
    return (
      <div className='space-y-4'>
        <Skeleton className='h-7 w-32' />
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
          {['first', 'second', 'third'].map((key) => (
            <Skeleton key={key} className='h-64 w-full rounded-xl' />
          ))}
        </div>
      </div>
    )
  }

  if (plans.length === 0 && !hasAny) {
    return null
  }

  return (
    <section aria-labelledby='wallet-subscription-title' className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h2
          id='wallet-subscription-title'
          className='text-base font-semibold sm:text-lg'
        >
          {t('Subscription Plans')}
        </h2>

        <div className='flex w-full items-center gap-2 sm:w-auto'>
          <Select
            items={[
              {
                value: 'subscription_first',
                label: (
                  <>
                    {getBillingPreferenceLabel('subscription_first', t)}
                    {disablePref ? ` (${t('No Active')})` : ''}
                  </>
                ),
              },
              {
                value: 'wallet_first',
                label: getBillingPreferenceLabel('wallet_first', t),
              },
              {
                value: 'subscription_only',
                label: (
                  <>
                    {getBillingPreferenceLabel('subscription_only', t)}
                    {disablePref ? ` (${t('No Active')})` : ''}
                  </>
                ),
              },
              {
                value: 'wallet_only',
                label: getBillingPreferenceLabel('wallet_only', t),
              },
            ]}
            value={billingPreference}
            onValueChange={(v) => v !== null && handlePreferenceChange(v)}
          >
            <SelectTrigger
              className='h-10 min-w-0 flex-1 text-sm sm:w-44 sm:flex-none'
              aria-label={getBillingPreferenceLabel(billingPreference, t)}
            >
              <SelectValue>
                {getBillingPreferenceLabel(billingPreference, t)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              <SelectGroup>
                <SelectItem value='subscription_first' disabled={disablePref}>
                  {getBillingPreferenceLabel('subscription_first', t)}
                  {disablePref ? ` (${t('No Active')})` : ''}
                </SelectItem>
                <SelectItem value='wallet_first'>
                  {getBillingPreferenceLabel('wallet_first', t)}
                </SelectItem>
                <SelectItem value='subscription_only' disabled={disablePref}>
                  {getBillingPreferenceLabel('subscription_only', t)}
                  {disablePref ? ` (${t('No Active')})` : ''}
                </SelectItem>
                <SelectItem value='wallet_only'>
                  {getBillingPreferenceLabel('wallet_only', t)}
                </SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button
            variant='ghost'
            size='icon'
            className='size-10 shrink-0'
            onClick={handleRefresh}
            disabled={refreshing}
            aria-label={t('Refresh')}
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
            />
          </Button>
        </div>
      </div>

      {disablePref && isSubPref && (
        <p className='text-muted-foreground text-xs'>
          {billingPreference === 'subscription_only'
            ? t(
                'Preference saved as {{pref}}, but no active subscription. Requests will be rejected.',
                { pref: t('Subscription Only') }
              )
            : t(
                'Preference saved as {{pref}}, but no active subscription. Wallet will be used automatically.',
                { pref: t('Subscription First') }
              )}
        </p>
      )}

      {hasAny && (
        <Card data-card-hover='false' className='gap-0 py-0'>
          <CardHeader className='border-b px-4 py-4 sm:px-5'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <CardTitle className='text-sm sm:text-base'>
                {t('My Subscriptions')}
              </CardTitle>
              <div className='flex flex-wrap items-center gap-x-3 gap-y-1 text-xs'>
                {hasActive ? (
                  <span className='text-success font-medium'>
                    {activeSubscriptions.length} {t('active')}
                  </span>
                ) : (
                  <span className='text-muted-foreground'>
                    {t('No Active')}
                  </span>
                )}
                {allSubscriptions.length > activeSubscriptions.length && (
                  <span className='text-muted-foreground'>
                    {allSubscriptions.length - activeSubscriptions.length}{' '}
                    {t('expired')}
                  </span>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className='px-4 sm:px-5'>
            <div className='max-h-80 divide-y overflow-y-auto'>
              {allSubscriptions.map((sub) => {
                const subscription = sub.subscription
                const totalAmount = Number(subscription?.amount_total || 0)
                const usedAmount = Number(subscription?.amount_used || 0)
                const remainAmount =
                  totalAmount > 0 ? Math.max(0, totalAmount - usedAmount) : 0
                const planTitle = planTitleMap.get(subscription?.plan_id) || ''
                const remainDays = getRemainingDays(sub)
                const usagePercent = getUsagePercent(sub)
                const isExpired = (subscription?.end_time || 0) < nowSeconds
                const isCancelled = subscription?.status === 'cancelled'
                const isActive = subscription?.status === 'active' && !isExpired
                const nextResetTime = subscription?.next_reset_time ?? 0
                let statusBadge = (
                  <StatusBadge
                    label={t('Expired')}
                    variant='neutral'
                    copyable={false}
                  />
                )
                if (isActive) {
                  statusBadge = (
                    <StatusBadge
                      label={t('Active')}
                      variant='success'
                      copyable={false}
                    />
                  )
                } else if (isCancelled) {
                  statusBadge = (
                    <StatusBadge
                      label={t('Cancelled')}
                      variant='neutral'
                      copyable={false}
                    />
                  )
                }

                let endTimeLabel = t('Expired at')
                if (isActive) {
                  endTimeLabel = t('Until')
                } else if (isCancelled) {
                  endTimeLabel = t('Cancelled at')
                }

                return (
                  <div
                    key={subscription?.id}
                    className='py-4 first:pt-4 last:pb-4'
                  >
                    <div className='flex flex-wrap items-center justify-between gap-2'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <span className='text-sm font-medium'>
                          {planTitle
                            ? `${planTitle} · ${t('Subscription')} #${subscription?.id}`
                            : `${t('Subscription')} #${subscription?.id}`}
                        </span>
                        {statusBadge}
                      </div>
                      {isActive && (
                        <span className='text-muted-foreground text-xs tabular-nums'>
                          {t('{{count}} days remaining', {
                            count: remainDays,
                          })}
                        </span>
                      )}
                    </div>
                    <div className='text-muted-foreground mt-1.5 text-xs tabular-nums'>
                      {endTimeLabel}{' '}
                      {formatTimestamp(subscription?.end_time || 0)}
                    </div>
                    {isActive && nextResetTime > 0 && (
                      <div className='text-muted-foreground mt-1 text-xs tabular-nums'>
                        {t('Next reset')}: {formatTimestamp(nextResetTime)}
                      </div>
                    )}
                    <div className='text-muted-foreground mt-1 text-xs'>
                      {t('Total Quota')}:{' '}
                      {totalAmount > 0 ? (
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <span className='cursor-help tabular-nums' />
                            }
                          >
                            {formatQuota(usedAmount)}/{formatQuota(totalAmount)}{' '}
                            · {t('Remaining')} {formatQuota(remainAmount)}
                          </TooltipTrigger>
                          <TooltipContent>
                            {t('Raw Quota')}: {usedAmount}/{totalAmount} ·{' '}
                            {t('Remaining')} {remainAmount}
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        t('Unlimited')
                      )}
                      {totalAmount > 0 && (
                        <span className='ml-2 tabular-nums'>
                          {t('Used')} {usagePercent}%
                        </span>
                      )}
                    </div>
                    {totalAmount > 0 && isActive && (
                      <Progress value={usagePercent} className='mt-2 h-1.5' />
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {plans.length > 0 ? (
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'>
          {plans.map((p, index) => {
            const plan = p?.plan
            if (!plan) return null
            const totalAmount = Number(plan.total_amount || 0)
            const price = Number(plan.price_amount || 0).toFixed(2)
            const isPopular = index === 0 && plans.length > 1
            const limit = Number(plan.max_purchase_per_user || 0)
            const count = planPurchaseCountMap.get(plan.id) || 0
            const reached = limit > 0 && count >= limit
            const resetPeriod = formatResetPeriod(plan, t)

            const rows = [
              {
                label: t('Total Quota'),
                value:
                  totalAmount > 0 ? formatQuota(totalAmount) : t('Unlimited'),
              },
              {
                label: t('Validity Period'),
                value: formatDuration(plan, t),
              },
              ...(resetPeriod !== t('No Reset')
                ? [{ label: t('Quota Reset'), value: resetPeriod }]
                : []),
              ...(limit > 0
                ? [{ label: t('Purchase Limit'), value: String(limit) }]
                : []),
              ...(plan.upgrade_group
                ? [
                    {
                      label: t('Upgrade Group'),
                      value: plan.upgrade_group,
                    },
                  ]
                : []),
            ]

            return (
              <Card
                key={plan.id}
                data-card-hover='false'
                className={cn(
                  'flex h-full flex-col gap-0 py-0',
                  isPopular && 'ring-primary'
                )}
              >
                <CardHeader className='px-5 pt-5 pb-0'>
                  <div className='flex items-start justify-between gap-3'>
                    <div className='min-w-0'>
                      <h3 className='text-base font-semibold break-words'>
                        {plan.title || t('Subscription Plans')}
                      </h3>
                      {plan.subtitle && (
                        <p className='text-muted-foreground mt-1 text-xs break-words'>
                          {plan.subtitle}
                        </p>
                      )}
                    </div>
                    {isPopular && (
                      <StatusBadge
                        variant='success'
                        copyable={false}
                        className='shrink-0'
                      >
                        {t('Recommended')}
                      </StatusBadge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className='flex flex-1 flex-col px-5 pt-3 pb-5'>
                  <div className='text-foreground text-3xl font-semibold tracking-tight tabular-nums'>
                    ${price}
                  </div>

                  <Separator className='my-4' />

                  <div className='space-y-2.5'>
                    {rows.map((row) => (
                      <div
                        key={row.label}
                        className='flex items-baseline justify-between gap-4 text-sm'
                      >
                        <span className='text-muted-foreground shrink-0 text-xs'>
                          {row.label}
                        </span>
                        <span className='text-foreground text-right font-medium break-all tabular-nums'>
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className='mt-auto pt-5'>
                    {reached ? (
                      <Tooltip>
                        <TooltipTrigger render={<div />}>
                          <Button
                            variant='outline'
                            className='h-10 w-full'
                            disabled
                          >
                            {t('Limit Reached')}
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {t('Purchase limit reached')} ({count}/{limit})
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      <Button
                        variant='outline'
                        className='h-10 w-full'
                        onClick={() => {
                          setSelectedPlan(p)
                          setPurchaseOpen(true)
                        }}
                      >
                        {t('Subscribe Now')}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <p className='text-muted-foreground text-sm'>
          {t('No plans available')}
        </p>
      )}

      <SubscriptionPurchaseDialog
        open={purchaseOpen}
        onOpenChange={(open) => {
          setPurchaseOpen(open)
          if (!open) {
            fetchSelfSubscription()
          }
        }}
        plan={selectedPlan}
        enableStripe={enableStripe}
        enableCreem={enableCreem}
        enableWaffoPancake={enableWaffoPancake}
        enableOnlineTopUp={enableOnlineTopUp}
        epayMethods={epayMethods}
        userQuota={userQuota}
        onPurchaseSuccess={onPurchaseSuccess}
        purchaseLimit={
          selectedPlan?.plan?.max_purchase_per_user
            ? Number(selectedPlan.plan.max_purchase_per_user)
            : undefined
        }
        purchaseCount={
          selectedPlan?.plan?.id
            ? planPurchaseCountMap.get(selectedPlan.plan.id)
            : undefined
        }
      />
    </section>
  )
}
