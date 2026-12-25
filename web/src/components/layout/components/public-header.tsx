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
import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { Menu } from 'lucide-react'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Dialog } from '@/components/dialog'
import { LanguageSwitcher } from '@/components/language-switcher'
import { NotificationPopover } from '@/components/notification-popover'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { ThemeSwitch } from '@/components/theme-switch'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { SystemUpdateAction } from '@/features/system-update/system-update-action'
import { useNotifications } from '@/hooks/use-notifications'
import { useSystemConfig } from '@/hooks/use-system-config'
import { useTopNavLinks } from '@/hooks/use-top-nav-links'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'

import { defaultTopNavLinks } from '../config/top-nav.config'
import { isTopNavLinkActive } from '../lib/url-utils'
import type { TopNavLink } from '../types'
import { Header } from './header'
import { HeaderLogo } from './header-logo'
import { NavLinkItem } from './nav-link-item'
import { TopNav } from './top-nav'

const AUTH_PROMPT_SECONDS = 5

type AuthPromptTarget = {
  title: string
  href: string
}

export interface PublicHeaderProps {
  navLinks?: TopNavLink[]
  mobileLinks?: TopNavLink[]
  navContent?: React.ReactNode
  showThemeSwitch?: boolean
  showLanguageSwitcher?: boolean
  logo?: React.ReactNode
  siteName?: string
  homeUrl?: string
  leftContent?: React.ReactNode
  rightContent?: React.ReactNode
  showNavigation?: boolean
  showAuthButtons?: boolean
  showNotifications?: boolean
  className?: string
}

export function PublicHeader(props: PublicHeaderProps) {
  const {
    navLinks = defaultTopNavLinks,
    showThemeSwitch = true,
    showLanguageSwitcher = true,
    logo: customLogo,
    siteName: customSiteName,
    homeUrl = '/',
    showAuthButtons = true,
    showNotifications = true,
  } = props

  const { t } = useTranslation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [authPromptTarget, setAuthPromptTarget] =
    useState<AuthPromptTarget | null>(null)
  const [authPromptSecondsLeft, setAuthPromptSecondsLeft] =
    useState(AUTH_PROMPT_SECONDS)
  const { auth } = useAuthStore()
  const {
    systemName,
    logo: systemLogo,
    loading,
    logoLoaded,
  } = useSystemConfig()
  const dynamicLinks = useTopNavLinks()
  const notifications = useNotifications()
  const routerState = useRouterState()
  const pathname = routerState.location.pathname

  const user = auth.user
  const isAuthenticated = !!user
  const displaySiteName = customSiteName || systemName
  const links = dynamicLinks.length > 0 ? dynamicLinks : navLinks

  let logoContent: ReactNode = (
    <HeaderLogo
      src={systemLogo}
      loading={loading}
      logoLoaded={logoLoaded}
      className='size-full rounded-lg object-contain'
    />
  )
  if (customLogo) logoContent = customLogo
  if (loading) logoContent = <Skeleton className='size-full rounded-lg' />

  let authContent = (
    <Button size='sm' className='h-8 px-3.5' render={<Link to='/sign-in' />}>
      {t('Sign in')}
    </Button>
  )
  if (isAuthenticated) authContent = <ProfileDropdown />
  if (loading) authContent = <Skeleton className='h-8 w-20 rounded-lg' />

  useEffect(() => {
    if (!authPromptTarget) return

    const intervalId = window.setInterval(() => {
      setAuthPromptSecondsLeft((seconds) => Math.max(seconds - 1, 0))
    }, 1000)

    const timeoutId = window.setTimeout(() => {
      const redirect = authPromptTarget.href
      setAuthPromptTarget(null)
      navigate({ to: '/sign-in', search: { redirect } })
    }, AUTH_PROMPT_SECONDS * 1000)

    return () => {
      window.clearInterval(intervalId)
      window.clearTimeout(timeoutId)
    }
  }, [authPromptTarget, navigate])

  const closeAuthPrompt = useCallback(() => {
    setAuthPromptTarget(null)
    setAuthPromptSecondsLeft(AUTH_PROMPT_SECONDS)
  }, [])

  const navigateToSignIn = useCallback(() => {
    const redirect = authPromptTarget?.href || '/'
    setAuthPromptTarget(null)
    navigate({ to: '/sign-in', search: { redirect } })
  }, [authPromptTarget?.href, navigate])

  const handleNavLinkClick = useCallback(
    (
      event: React.MouseEvent<HTMLAnchorElement>,
      link: TopNavLink,
      closeMobile = false
    ) => {
      if (link.disabled) {
        event.preventDefault()
        return
      }

      if (link.requiresAuth) {
        event.preventDefault()
        if (closeMobile) {
          setMobileOpen(false)
        }
        setAuthPromptSecondsLeft(AUTH_PROMPT_SECONDS)
        setAuthPromptTarget({
          title: t(link.title),
          href: link.href,
        })
        return
      }

      if (closeMobile) {
        setMobileOpen(false)
      }
    },
    [t]
  )

  return (
    <>
      <Header className='fixed inset-x-0 top-0 md:px-4'>
        {/* Same width as in the console, so the links do not jump */}
        <div className='@container/system-brand flex min-w-0 flex-1 items-center gap-1 lg:w-52 lg:flex-none'>
          <Link
            to={homeUrl}
            className='focus-visible:ring-ring/50 inline-flex h-9 min-w-0 items-center gap-2 rounded-md px-1.5 text-base font-semibold outline-none focus-visible:ring-2'
          >
            <span className='flex size-7 shrink-0 items-center justify-center'>
              {logoContent}
            </span>
            <span className='max-w-48 truncate' title={displaySiteName}>
              {loading ? <Skeleton className='h-4 w-16' /> : displaySiteName}
            </span>
          </Link>
          <SystemUpdateAction presentation='version' />
        </div>

        <TopNav
          links={links}
          activeHref={pathname}
          onLinkClick={handleNavLinkClick}
        />

        <div className='ms-auto flex shrink-0 items-center gap-1'>
          {showNotifications && (
            <NotificationPopover
              open={notifications.popoverOpen}
              onOpenChange={notifications.setPopoverOpen}
              unreadCount={notifications.unreadCount}
              activeTab={notifications.activeTab}
              onTabChange={notifications.setActiveTab}
              notice={notifications.notice}
              announcements={notifications.announcements}
              loading={notifications.loading}
            />
          )}
          {showLanguageSwitcher && <LanguageSwitcher />}
          {showThemeSwitch && (
            <div className='max-sm:hidden'>
              <ThemeSwitch />
            </div>
          )}
          {showAuthButtons && authContent}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant='ghost'
                  size='icon'
                  className='size-9 lg:hidden'
                  aria-label={t('Toggle navigation menu')}
                />
              }
            >
              <Menu className='size-[1.2rem]' aria-hidden='true' />
            </SheetTrigger>
            <SheetContent className='bg-sidebar text-sidebar-foreground w-72 gap-0'>
              <SheetHeader className='border-sidebar-border h-[var(--app-header-height,3.5rem)] justify-center border-b py-0'>
                <SheetTitle className='truncate'>{displaySiteName}</SheetTitle>
              </SheetHeader>
              <nav
                aria-label={t('Main navigation')}
                className='flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-2'
              >
                {links.map((link) => {
                  const isActive = isTopNavLinkActive(link, pathname)
                  return (
                    <NavLinkItem
                      key={`${link.title}:${link.href}`}
                      link={link}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(event) => handleNavLinkClick(event, link, true)}
                      className={cn(
                        'text-sidebar-foreground hover:bg-muted focus-visible:ring-sidebar-ring flex h-10 shrink-0 items-center gap-2.5 rounded-md px-2 text-sm outline-none focus-visible:ring-2',
                        isActive &&
                          'bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground font-semibold'
                      )}
                    >
                      {link.icon && (
                        <link.icon
                          className={cn(
                            'size-4 shrink-0',
                            !isActive && 'text-muted-foreground'
                          )}
                          aria-hidden='true'
                        />
                      )}
                      <span className='truncate'>{link.title}</span>
                    </NavLinkItem>
                  )
                })}
              </nav>
              {showThemeSwitch && (
                <SheetFooter className='border-sidebar-border flex-row items-center justify-between border-t py-2 sm:hidden'>
                  <span className='text-sm'>{t('Theme')}</span>
                  <ThemeSwitch />
                </SheetFooter>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </Header>

      <Dialog
        open={!!authPromptTarget}
        onOpenChange={(open) => {
          if (!open) {
            closeAuthPrompt()
          }
        }}
        title={t('Sign in required')}
        description={t('Please sign in to view {{module}}.', {
          module: authPromptTarget?.title || '',
        })}
        contentClassName='sm:max-w-md'
        contentHeight='auto'
        footer={
          <>
            <Button variant='outline' onClick={closeAuthPrompt}>
              {t('Cancel')}
            </Button>
            <Button onClick={navigateToSignIn}>{t('Sign in now')}</Button>
          </>
        }
      >
        <div className='bg-muted/40 text-muted-foreground rounded-lg px-3 py-2 text-sm'>
          {t('Redirecting to sign in in {{seconds}} seconds.', {
            seconds: authPromptSecondsLeft,
          })}
        </div>
      </Dialog>
    </>
  )
}
