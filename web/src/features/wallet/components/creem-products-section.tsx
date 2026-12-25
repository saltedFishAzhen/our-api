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

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/lib/format'

import { formatCreemPrice } from '../lib/format'
import type { CreemProduct } from '../types'

interface CreemProductsSectionProps {
  products: CreemProduct[]
  onProductSelect: (product: CreemProduct) => void
  loading?: boolean
}

export function CreemProductsSection(props: CreemProductsSectionProps) {
  const { t } = useTranslation()

  if (props.loading) {
    return (
      <div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3'>
        {['creem-1', 'creem-2', 'creem-3'].map((key) => (
          <Skeleton key={key} className='h-16 rounded-xl' />
        ))}
      </div>
    )
  }

  if (!Array.isArray(props.products) || props.products.length === 0) {
    return null
  }

  return (
    <div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3'>
      {props.products.map((product) => (
        <Button
          key={product.productId}
          variant='outline'
          className='h-auto min-h-16 w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left whitespace-normal'
          onClick={() => props.onProductSelect(product)}
        >
          <span className='flex min-w-0 flex-col items-start gap-0.5'>
            <span className='max-w-full truncate text-sm font-semibold'>
              {product.name}
            </span>
            <span className='text-muted-foreground max-w-full truncate text-xs font-normal'>
              {t('Quota')}: {formatNumber(product.quota)}
            </span>
          </span>
          <span className='text-primary shrink-0 text-base font-semibold tabular-nums'>
            {formatCreemPrice(product.price, product.currency)}
          </span>
        </Button>
      ))}
    </div>
  )
}
