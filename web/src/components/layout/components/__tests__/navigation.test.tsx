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
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { SidebarProvider } from '@/components/ui/sidebar'
import { LayoutProvider } from '@/context/layout-provider'
import { api } from '@/lib/api'
import { formatQuota } from '@/lib/format'
import { STATUS_QUERY_KEY } from '@/lib/status-query'
import { useAuthStore } from '@/stores/auth-store'

import type { TopNavLink } from '../../types'
import { AppSidebar } from '../app-sidebar'
import { PublicHeader } from '../public-header'
import { TopNav } from '../top-nav'

const STORED_QUOTA = 500_000
const FRESH_QUOTA = 5_000_000

beforeEach(() => {
  vi.spyOn(api, 'get').mockImplementation(async (url) => ({
    data: {
      success: true,
      data: url === '/api/user/self' ? { id: 1, quota: FRESH_QUOTA } : null,
    },
  }))
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  useAuthStore.getState().auth.reset()
})

async function renderAt(
  path: string,
  component: () => React.ReactNode,
  status: Record<string, unknown> = {}
) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  client.setQueryData(STATUS_QUERY_KEY, status)
  const router = createRouter({
    routeTree: createRootRoute({ component }),
    history: createMemoryHistory({ initialEntries: [path] }),
  })
  await router.load()
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}

function Sidebar() {
  return (
    <LayoutProvider>
      <SidebarProvider>
        <AppSidebar />
      </SidebarProvider>
    </LayoutProvider>
  )
}

function signIn() {
  useAuthStore
    .getState()
    .auth.setUser({ id: 1, username: 'alice', role: 1, quota: STORED_QUOTA })
}

describe('top navigation', () => {
  const links: TopNavLink[] = [
    { title: 'Home', href: '/' },
    { title: 'Models', href: '/pricing' },
    { title: 'Docs', href: 'https://example.com', external: true },
  ]

  it.each([
    ['/', 'Home'],
    ['/pricing', 'Models'],
    ['/pricing/some-model', 'Models'],
  ])('at %s marks only %s as the current page', async (path, title) => {
    await renderAt(path, () => <TopNav links={links} activeHref={path} />)

    const current = screen
      .getAllByRole('link', { hidden: true })
      .filter((link) => link.getAttribute('aria-current') === 'page')
    expect(current.map((link) => link.textContent)).toEqual([title])
  })
})

describe('sidebar balance', () => {
  it('replaces the balance from sign-in with the current one', async () => {
    signIn()
    await renderAt('/keys', Sidebar)

    expect(await screen.findByText(formatQuota(FRESH_QUOTA))).toBeVisible()
    expect(screen.queryByText(formatQuota(STORED_QUOTA))).toBeNull()
    expect(screen.getByText('Recharge').closest('a')).toHaveAttribute(
      'href',
      '/wallet'
    )
  })

  it('is hidden when the administrator turns the wallet off', async () => {
    signIn()
    await renderAt('/keys', Sidebar, {
      SidebarModulesAdmin: JSON.stringify({
        personal: { enabled: true, topup: false },
      }),
    })

    expect(await screen.findByText('API Keys')).toBeVisible()
    expect(screen.queryByText('Recharge')).toBeNull()
  })
})

describe('public navigation sheet', () => {
  it('opens from the menu button and closes with Escape', async () => {
    const user = userEvent.setup()
    await renderAt('/', () => <PublicHeader showNotifications={false} />)

    await user.click(
      screen.getByRole('button', { name: 'Toggle navigation menu' })
    )
    const sheet = await screen.findByRole('dialog')
    expect(within(sheet).getByRole('link', { name: 'Home' })).toHaveAttribute(
      'aria-current',
      'page'
    )

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
