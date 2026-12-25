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
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'

import { DEFAULT_DISCOUNT_RATE, PAYMENT_TYPES } from '../constants'
import {
  formatCurrency,
  getDiscountLabel,
  getPaymentIcon,
  getLowestTopupAmount,
  getPaymentMinimum,
  calculatePresetPricing,
} from '../lib'
import type {
  PaymentMethod,
  PresetAmount,
  TopupInfo,
  CreemProduct,
  WaffoPayMethod,
} from '../types'
import { CreemProductsSection } from './creem-products-section'

interface RechargeFormCardProps {
  topupInfo: TopupInfo | null
  presetAmounts: PresetAmount[]
  selectedPreset: number | null
  onSelectPreset: (preset: PresetAmount) => void
  topupAmount: number
  onTopupAmountChange: (amount: number) => void
  paymentAmount: number
  calculating: boolean
  onPaymentMethodSelect: (method: PaymentMethod) => void
  paymentLoading: string | null
  redemptionCode?: string
  onRedemptionCodeChange?: (code: string) => void
  onRedeem?: () => void
  redeeming?: boolean
  topupLink?: string
  loading?: boolean
  priceRatio?: number
  usdExchangeRate?: number
  onOpenBilling?: () => void
  creemProducts?: CreemProduct[]
  enableCreemTopup?: boolean
  onCreemProductSelect?: (product: CreemProduct) => void
  enableWaffoTopup?: boolean
  waffoPayMethods?: WaffoPayMethod[]
  onWaffoMethodSelect?: (method: WaffoPayMethod, index: number) => void
  enableWaffoPancakeTopup?: boolean
}

export function RechargeFormCard({
  topupInfo,
  presetAmounts,
  selectedPreset,
  onSelectPreset,
  topupAmount,
  onTopupAmountChange,
  paymentAmount,
  calculating,
  onPaymentMethodSelect,
  paymentLoading,
  loading,
  priceRatio = 1,
  usdExchangeRate = 1,
  creemProducts,
  enableCreemTopup,
  onCreemProductSelect,
  enableWaffoTopup,
  waffoPayMethods,
  onWaffoMethodSelect,
  enableWaffoPancakeTopup,
}: RechargeFormCardProps) {
  const { t } = useTranslation()
  const [cleared, setCleared] = useState(false)
  const localAmount = cleared && topupAmount === 0 ? '' : topupAmount

  const handleAmountChange = (value: string) => {
    setCleared(value === '')
    const numValue = Number.parseInt(value) || 0
    if (numValue >= 0) {
      onTopupAmountChange(numValue)
    }
  }

  const hasConfigurableTopup =
    topupInfo?.enable_online_topup ||
    topupInfo?.enable_stripe_topup ||
    enableWaffoTopup ||
    enableWaffoPancakeTopup
  const hasAnyTopup = hasConfigurableTopup || enableCreemTopup
  const hasStandardPaymentMethods =
    Array.isArray(topupInfo?.pay_methods) && topupInfo.pay_methods.length > 0
  const hasWaffoPaymentMethods =
    Array.isArray(waffoPayMethods) && waffoPayMethods.length > 0
  const minTopup = getLowestTopupAmount(topupInfo)
  const waffoMin = getPaymentMinimum(topupInfo, { type: PAYMENT_TYPES.WAFFO })
  const currentDiscount =
    topupInfo?.discount?.[topupAmount] || DEFAULT_DISCOUNT_RATE
  const hasCurrentDiscount =
    currentDiscount > 0 && currentDiscount < DEFAULT_DISCOUNT_RATE

  if (loading) {
    return (
      <Card data-card-hover='false' className='gap-0 overflow-hidden py-0'>
        <CardHeader className='border-b px-4 py-4 sm:px-6 sm:py-5'>
          <Skeleton className='h-6 w-28' />
          <Skeleton className='mt-2 h-4 w-48' />
        </CardHeader>
        <CardContent className='space-y-6 p-4 sm:p-6'>
          <div className='space-y-3'>
            <Skeleton className='h-4 w-16' />
            <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6'>
              {['p1', 'p2', 'p3', 'p4', 'p5', 'p6'].map((key) => (
                <Skeleton key={key} className='h-20 rounded-xl' />
              ))}
            </div>
          </div>
          <div className='space-y-3'>
            <Skeleton className='h-4 w-24' />
            <Skeleton className='h-11 w-full rounded-lg' />
          </div>
          <div className='space-y-3 border-t pt-6'>
            <Skeleton className='h-4 w-20' />
            <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-3'>
              <Skeleton className='h-14 rounded-xl' />
              <Skeleton className='h-14 rounded-xl' />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card data-card-hover='false' className='gap-0 overflow-hidden py-0'>
      <CardHeader className='border-b px-4 py-4 sm:px-6 sm:py-5'>
        <CardTitle className='text-lg sm:text-xl'>{t('Recharge')}</CardTitle>
        <CardDescription>
          {t('Choose an amount and payment method')}
        </CardDescription>
      </CardHeader>

      <CardContent className='space-y-6 p-4 sm:p-6'>
        {hasAnyTopup ? (
          <div className='space-y-6'>
            {hasConfigurableTopup && (
              <>
                <div className='space-y-4'>
                  {presetAmounts.length > 0 && (
                    <div className='space-y-2.5'>
                      <div
                        id='preset-amount-label'
                        className='text-foreground text-sm font-medium'
                      >
                        {t('Amount')}
                      </div>
                      <div
                        role='group'
                        aria-labelledby='preset-amount-label'
                        className='grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 xl:grid-cols-6'
                      >
                        {presetAmounts.map((preset) => {
                          const discount =
                            preset.discount ||
                            topupInfo?.discount?.[preset.value] ||
                            1.0
                          const {
                            displayValue,
                            actualPrice,
                            savedAmount,
                            hasDiscount,
                          } = calculatePresetPricing(
                            preset.value,
                            priceRatio,
                            discount,
                            usdExchangeRate
                          )
                          const isSelected =
                            selectedPreset === preset.value ||
                            topupAmount === preset.value
                          return (
                            <Button
                              key={preset.value}
                              variant='outline'
                              aria-pressed={isSelected}
                              className={cn(
                                'flex h-auto min-h-20 w-full flex-col items-start justify-between gap-1.5 rounded-xl px-3.5 py-3 text-left whitespace-normal transition-colors',
                                isSelected
                                  ? 'border-primary bg-primary/5 ring-primary hover:bg-primary/10 ring-1'
                                  : 'hover:border-primary/50 hover:bg-muted/50'
                              )}
                              onClick={() => onSelectPreset(preset)}
                            >
                              <div className='flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-1'>
                                <div className='text-foreground text-lg font-semibold tabular-nums'>
                                  {formatNumber(displayValue)}
                                </div>
                                {hasDiscount && (
                                  <div className='text-primary text-xs font-medium'>
                                    {getDiscountLabel(discount, t)}
                                  </div>
                                )}
                              </div>
                              <div className='text-muted-foreground w-full text-xs leading-relaxed'>
                                {hasDiscount && savedAmount > 0 ? (
                                  <Trans
                                    t={t}
                                    i18nKey='Pay {{amount}} <savings>• Save {{saved}}</savings>'
                                    values={{
                                      amount: formatCurrency(actualPrice),
                                      saved: formatCurrency(savedAmount),
                                    }}
                                    components={{
                                      savings: (
                                        <span className='text-primary font-medium' />
                                      ),
                                    }}
                                  />
                                ) : (
                                  t('Pay {{amount}}', {
                                    amount: formatCurrency(actualPrice),
                                  })
                                )}
                              </div>
                            </Button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  <div className='space-y-2.5'>
                    <Label
                      htmlFor='topup-amount'
                      className='text-foreground text-sm font-medium'
                    >
                      {t('Custom Amount')}
                    </Label>
                    <Input
                      id='topup-amount'
                      type='number'
                      value={localAmount}
                      onChange={(e) => handleAmountChange(e.target.value)}
                      min={minTopup}
                      placeholder={t('Minimum {{amount}}', {
                        amount: minTopup,
                      })}
                      className='h-11 w-full text-base tabular-nums sm:max-w-xs'
                    />
                  </div>

                  <div className='bg-muted/60 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-xl px-4 py-3.5 sm:px-5'>
                    <div className='min-w-0'>
                      <div className='text-foreground text-sm font-medium'>
                        {t('Amount to pay:')}
                      </div>
                      {hasCurrentDiscount && (
                        <p className='text-primary mt-1 text-xs'>
                          {t(
                            'Save {{percent}}% on this amount, discount already included',
                            {
                              percent: Math.round((1 - currentDiscount) * 100),
                            }
                          )}
                        </p>
                      )}
                    </div>
                    {calculating ? (
                      <Skeleton className='h-8 w-24' />
                    ) : (
                      <div className='text-primary text-2xl font-bold tabular-nums sm:text-3xl'>
                        {formatCurrency(paymentAmount)}
                      </div>
                    )}
                  </div>
                </div>

                <div className='space-y-3 border-t pt-5'>
                  <div className='flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1'>
                    <div className='text-foreground text-sm font-medium'>
                      {t('Payment Method')}
                    </div>
                    <div className='text-muted-foreground text-xs'>
                      {t('Please select a payment method')}
                    </div>
                  </div>

                  {hasStandardPaymentMethods ? (
                    <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3'>
                      {topupInfo?.pay_methods?.map((method) => {
                        const minTopup = getPaymentMinimum(topupInfo, method)
                        const disabled = minTopup > topupAmount
                        const disabledReason = disabled
                          ? t('Minimum topup amount: {{amount}}', {
                              amount: minTopup,
                            })
                          : undefined
                        const disabledLabel = disabled
                          ? `${t('Minimum:')} ${minTopup}`
                          : undefined

                        const button = (
                          <Button
                            key={method.type}
                            variant='outline'
                            onClick={() => onPaymentMethodSelect(method)}
                            disabled={disabled || !!paymentLoading}
                            title={disabledReason}
                            aria-label={
                              disabledReason
                                ? `${method.name}. ${disabledReason}`
                                : method.name
                            }
                            className='min-h-14 min-w-0 justify-start gap-2.5 rounded-xl px-3 py-2.5 text-left'
                          >
                            {paymentLoading === method.type ? (
                              <Loader2 className='h-4 w-4 animate-spin' />
                            ) : (
                              getPaymentIcon(
                                method.type,
                                'h-5 w-5',
                                method.icon,
                                method.name
                              )
                            )}
                            <span className='flex min-w-0 flex-col items-start gap-0.5'>
                              <span className='max-w-full truncate text-sm font-medium'>
                                {method.name}
                              </span>
                              {disabledLabel && (
                                <span className='text-muted-foreground max-w-full truncate text-xs font-normal'>
                                  {disabledLabel}
                                </span>
                              )}
                            </span>
                          </Button>
                        )

                        return disabled ? (
                          <TooltipProvider key={method.type}>
                            <Tooltip>
                              <TooltipTrigger render={button} />
                              <TooltipContent>{disabledReason}</TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        ) : (
                          button
                        )
                      })}
                    </div>
                  ) : null}

                  {!hasStandardPaymentMethods && !hasWaffoPaymentMethods && (
                    <Alert>
                      <AlertDescription>
                        {t(
                          'No payment methods available. Please contact administrator.'
                        )}
                      </AlertDescription>
                    </Alert>
                  )}

                  {enableWaffoTopup &&
                    hasWaffoPaymentMethods &&
                    onWaffoMethodSelect && (
                      <div className='space-y-2.5 pt-1'>
                        <div className='text-muted-foreground text-xs font-medium'>
                          {t('Waffo Payment')}
                        </div>
                        <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3'>
                          {waffoPayMethods?.map((method, index) => {
                            const loadingKey = `waffo-${index}`
                            const methodKey = `${method.payMethodType ?? 'unknown'}-${method.payMethodName ?? method.name}`
                            const belowMin = waffoMin > topupAmount
                            const disabledReason = belowMin
                              ? t('Minimum topup amount: {{amount}}', {
                                  amount: waffoMin,
                                })
                              : undefined
                            const disabledLabel = belowMin
                              ? `${t('Minimum:')} ${waffoMin}`
                              : undefined

                            let methodIcon = getPaymentIcon('waffo', 'h-5 w-5')
                            if (paymentLoading === loadingKey) {
                              methodIcon = (
                                <Loader2 className='h-4 w-4 animate-spin' />
                              )
                            } else if (method.icon) {
                              methodIcon = (
                                <img
                                  src={method.icon}
                                  alt={method.name}
                                  className='h-5 w-5 object-contain'
                                />
                              )
                            }

                            const button = (
                              <Button
                                key={methodKey}
                                variant='outline'
                                onClick={() =>
                                  onWaffoMethodSelect(method, index)
                                }
                                disabled={belowMin || !!paymentLoading}
                                title={disabledReason}
                                aria-label={
                                  disabledReason
                                    ? `${method.name}. ${disabledReason}`
                                    : method.name
                                }
                                className='min-h-14 min-w-0 justify-start gap-2.5 rounded-xl px-3 py-2.5 text-left'
                              >
                                {methodIcon}
                                <span className='flex min-w-0 flex-col items-start gap-0.5'>
                                  <span className='max-w-full truncate text-sm font-medium'>
                                    {method.name}
                                  </span>
                                  {disabledLabel && (
                                    <span className='text-muted-foreground max-w-full truncate text-xs font-normal'>
                                      {disabledLabel}
                                    </span>
                                  )}
                                </span>
                              </Button>
                            )

                            return belowMin ? (
                              <TooltipProvider key={methodKey}>
                                <Tooltip>
                                  <TooltipTrigger render={button} />
                                  <TooltipContent>
                                    {disabledReason}
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            ) : (
                              button
                            )
                          })}
                        </div>
                      </div>
                    )}
                </div>
              </>
            )}
          </div>
        ) : (
          <Alert>
            <AlertDescription>
              {t(
                'Online topup is not enabled. Please use redemption code or contact administrator.'
              )}
            </AlertDescription>
          </Alert>
        )}

        {enableCreemTopup &&
          Array.isArray(creemProducts) &&
          creemProducts.length > 0 &&
          onCreemProductSelect && (
            <div className='space-y-3 border-t pt-5'>
              <h3 className='text-foreground text-sm font-medium'>
                {t('Creem Payment')}
              </h3>
              <CreemProductsSection
                products={creemProducts}
                onProductSelect={onCreemProductSelect}
              />
            </div>
          )}
      </CardContent>
    </Card>
  )
}
