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

import { cn } from '@/lib/utils'

import { isTopNavLinkActive } from '../lib/url-utils'
import type { TopNavLink } from '../types'
import { NavLinkItem } from './nav-link-item'

type TopNavProps = {
  links: TopNavLink[]
  /** Path of the current section; the matching link gets the underline. */
  activeHref: string
  onLinkClick?: (
    event: React.MouseEvent<HTMLAnchorElement>,
    link: TopNavLink
  ) => void
}

/**
 * Site links of the top bar, shared by the console and the public pages.
 * Below `lg` the same links live in the navigation sheets.
 */
export function TopNav(props: TopNavProps) {
  const { t } = useTranslation()

  return (
    <nav
      aria-label={t('Main navigation')}
      className='no-scrollbar hidden h-full min-w-0 items-stretch overflow-x-auto lg:flex'
    >
      {props.links.map((link) => {
        const isActive = isTopNavLinkActive(link, props.activeHref)
        return (
          <NavLinkItem
            key={`${link.title}-${link.href}`}
            link={link}
            aria-current={isActive ? 'page' : undefined}
            onClick={(event) => props.onLinkClick?.(event, link)}
            className={cn(
              'focus-visible:ring-ring/50 relative flex shrink-0 items-center rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-inset',
              isActive &&
                'text-foreground after:bg-primary after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full'
            )}
          />
        )
      })}
    </nav>
  )
}
