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
import { Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { CopyButton } from '@/components/copy-button'
import { Dialog } from '@/components/dialog'
import { EmptyState } from '@/components/empty-state'
import { StatusBadge } from '@/components/status-badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  formatCurrencyFromUSD,
  formatQuotaWithCurrency,
  getCurrencyDisplay,
} from '@/lib/currency'
import { formatNumber } from '@/lib/format'

import { useBillingHistory } from '../../hooks/use-billing-history'
import {
  getStatusConfig,
  getPaymentMethodName,
  formatTimestamp,
} from '../../lib/billing'

const historyAmountOptions = {
  digitsLarge: 2,
  digitsSmall: 2,
  abbreviate: false,
}

interface BillingHistoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function BillingHistoryDialog({
  open,
  onOpenChange,
}: BillingHistoryDialogProps) {
  const { t } = useTranslation()
  const {
    records,
    total,
    page,
    pageSize,
    keyword,
    loading,
    completing,
    isAdmin,
    handlePageChange,
    handlePageSizeChange,
    handleSearch,
    handleCompleteOrder,
  } = useBillingHistory()

  const [confirmTradeNo, setConfirmTradeNo] = useState<string | null>(null)

  const totalPages = Math.ceil(total / pageSize)
  const showTokens = getCurrencyDisplay().meta.kind === 'tokens'

  const handleConfirmComplete = async () => {
    if (confirmTradeNo) {
      const success = await handleCompleteOrder(confirmTradeNo)
      if (success) {
        setConfirmTradeNo(null)
      }
    }
  }

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={t('Billing History')}
        description={t(
          'View your topup transaction records and payment history'
        )}
        contentClassName='flex max-h-(--dialog-available-height) flex-col max-sm:w-screen max-sm:max-w-none max-sm:rounded-none max-sm:p-4 sm:max-w-4xl'
        contentHeight='auto'
        bodyClassName='space-y-3'
      >
        <div className='min-h-0 space-y-4'>
          <div className='flex items-center gap-2'>
            <div className='relative min-w-0 flex-1'>
              <Search
                className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2'
                aria-hidden='true'
              />
              <Input
                aria-label={t('Search by order number...')}
                placeholder={t('Search by order number...')}
                value={keyword}
                onChange={(e) => handleSearch(e.target.value)}
                className='h-10 pl-10'
              />
            </div>
            <Select
              items={[
                { value: '10', label: t('10 / page') },
                { value: '20', label: t('20 / page') },
                { value: '50', label: t('50 / page') },
                { value: '100', label: t('100 / page') },
              ]}
              value={pageSize.toString()}
              onValueChange={(value) =>
                value !== null && handlePageSizeChange(Number.parseInt(value))
              }
            >
              <SelectTrigger className='h-10 w-24 shrink-0 sm:w-32'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                <SelectGroup>
                  <SelectItem value='10'>{t('10 / page')}</SelectItem>
                  <SelectItem value='20'>{t('20 / page')}</SelectItem>
                  <SelectItem value='50'>{t('50 / page')}</SelectItem>
                  <SelectItem value='100'>{t('100 / page')}</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className='max-h-[min(54vh,520px)] overflow-y-auto'>
            {loading && (
              <div className='space-y-3'>
                {['first', 'second', 'third', 'fourth', 'fifth'].map(
                  (placeholder) => (
                    <div key={placeholder} className='rounded-xl border p-4'>
                      <div className='flex items-start justify-between gap-4'>
                        <div className='flex-1 space-y-2'>
                          <Skeleton className='h-4 w-48 max-w-full' />
                          <Skeleton className='h-3 w-32' />
                        </div>
                        <Skeleton className='h-5 w-16' />
                      </div>
                      <div className='mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3'>
                        <Skeleton className='h-4 w-full' />
                        <Skeleton className='h-4 w-full' />
                        <Skeleton className='h-4 w-full' />
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
            {!loading && records.length === 0 && (
              <EmptyState
                title={t('No billing records found')}
                description={
                  keyword
                    ? t('Try adjusting your search')
                    : t('Your transaction history will appear here')
                }
                className='min-h-56 border-0 py-8'
              />
            )}
            {!loading && records.length > 0 && (
              <div className='divide-y rounded-xl border'>
                {records.map((record) => {
                  const statusConfig = getStatusConfig(record.status)
                  return (
                    <div key={record.id} className='p-4'>
                      <div className='flex flex-wrap items-start justify-between gap-2'>
                        <div className='min-w-0 flex-1'>
                          <div className='flex min-w-0 flex-wrap items-center gap-1.5'>
                            <span className='text-foreground truncate text-sm font-medium break-all tabular-nums'>
                              {record.trade_no}
                            </span>
                            <CopyButton
                              value={record.trade_no}
                              tooltip={t('Copy')}
                              className='-my-2 size-10 shrink-0'
                            />
                            {isAdmin && record.user_id != null && (
                              <StatusBadge
                                label={`${t('User ID')}: ${record.user_id}`}
                                variant='neutral'
                                size='sm'
                                copyText={String(record.user_id)}
                              />
                            )}
                          </div>
                          <div className='text-muted-foreground mt-0.5 text-xs tabular-nums'>
                            {formatTimestamp(record.create_time)}
                          </div>
                        </div>
                        <StatusBadge
                          label={t(statusConfig.label)}
                          variant={statusConfig.variant}
                          showDot
                          copyable={false}
                        />
                      </div>

                      <div className='mt-3 grid grid-cols-3 gap-x-3 gap-y-3 sm:gap-x-4'>
                        <div className='min-w-0'>
                          <div className='text-muted-foreground text-xs'>
                            {t('Payment Method')}
                          </div>
                          <div className='text-foreground mt-0.5 truncate text-sm font-medium'>
                            {getPaymentMethodName(record.payment_method, t)}
                          </div>
                        </div>
                        <div className='min-w-0'>
                          <div className='text-muted-foreground text-xs'>
                            {t('Amount')}
                          </div>
                          <div className='text-foreground mt-0.5 text-sm font-medium tabular-nums'>
                            {showTokens && record.credit_quota != null
                              ? formatQuotaWithCurrency(
                                  record.credit_quota,
                                  historyAmountOptions
                                )
                              : formatCurrencyFromUSD(
                                  record.amount,
                                  historyAmountOptions
                                )}
                          </div>
                        </div>
                        <div className='min-w-0'>
                          <div className='text-muted-foreground text-xs'>
                            {t('Payment')}
                          </div>
                          <div className='text-foreground mt-0.5 text-sm font-semibold tabular-nums'>
                            {formatNumber(record.money)}
                          </div>
                        </div>
                      </div>

                      {isAdmin && record.status === 'pending' && (
                        <div className='mt-3 flex justify-end'>
                          <Button
                            size='sm'
                            variant='outline'
                            onClick={() => setConfirmTradeNo(record.trade_no)}
                            disabled={completing}
                            className='min-h-10'
                          >
                            {t('Complete Order')}
                          </Button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {!loading && records.length > 0 && (
            <div className='flex flex-col items-center gap-3 border-t pt-4 sm:flex-row sm:justify-between'>
              <div className='text-muted-foreground text-xs tabular-nums sm:text-sm'>
                {t('Showing')} {(page - 1) * pageSize + 1}-
                {Math.min(page * pageSize, total)} {t('of')} {total}
              </div>
              <div className='flex items-center gap-3'>
                <Button
                  variant='outline'
                  size='icon'
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page <= 1}
                  className='size-10 p-0'
                  aria-label={t('Previous page')}
                >
                  <ChevronLeft className='h-4 w-4' />
                </Button>
                <div className='text-muted-foreground flex min-w-12 items-center justify-center gap-1 text-sm tabular-nums'>
                  <span className='text-foreground font-medium'>{page}</span>
                  <span>/</span>
                  <span>{totalPages}</span>
                </div>
                <Button
                  variant='outline'
                  size='icon'
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= totalPages}
                  className='size-10 p-0'
                  aria-label={t('Next page')}
                >
                  <ChevronRight className='h-4 w-4' />
                </Button>
              </div>
            </div>
          )}
        </div>
      </Dialog>

      <AlertDialog
        open={!!confirmTradeNo}
        onOpenChange={(open) => !open && setConfirmTradeNo(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Complete Order')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                'Are you sure you want to manually complete this order? The user will be credited with the corresponding quota.'
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={completing} className='min-h-10'>
              {t('Cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmComplete}
              disabled={completing}
              className='min-h-10'
            >
              {completing ? t('Processing...') : t('Confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
