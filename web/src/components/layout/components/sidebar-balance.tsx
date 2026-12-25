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
import { Coins } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { useIsSidebarModuleVisible } from '@/hooks/use-sidebar-config'
import { useUserBalance } from '@/hooks/use-user-balance'
import { formatQuota } from '@/lib/format'

/**
 * Remaining balance and the way to recharge, pinned below the menu.
 * Hidden together with the wallet entry.
 */
export function SidebarBalance() {
  const { t } = useTranslation()
  const { state, isMobile, setOpenMobile } = useSidebar()
  const isWalletVisible = useIsSidebarModuleVisible('/wallet')
  const balance = formatQuota(useUserBalance())

  if (!isWalletVisible) return null

  if (state === 'collapsed' && !isMobile) {
    const label = `${t('Balance')} ${balance}`
    return (
      <SidebarFooter className='border-sidebar-border border-t'>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={label}
              aria-label={label}
              render={<Link to='/wallet' />}
            >
              <Coins aria-hidden='true' />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    )
  }

  return (
    <SidebarFooter className='border-sidebar-border flex-row items-center justify-between border-t px-4 py-2.5'>
      <div className='min-w-0'>
        <div className='text-muted-foreground text-xs'>{t('Balance')}</div>
        <div className='truncate text-base leading-6 font-semibold tabular-nums'>
          {balance}
        </div>
      </div>
      <Button
        variant='outline'
        size='sm'
        render={<Link to='/wallet' onClick={() => setOpenMobile(false)} />}
      >
        {t('Recharge')}
      </Button>
    </SidebarFooter>
  )
}
