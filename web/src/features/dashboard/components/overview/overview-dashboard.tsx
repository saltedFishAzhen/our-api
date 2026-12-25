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
import { Link } from '@tanstack/react-router'
import { useId, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { SectionPageLayout } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { getApiKeys } from '@/features/keys/api'
import type { ApiKey } from '@/features/keys/types'
import { useApiAddresses } from '@/features/keys/use-api-addresses'
import { useUserBalance } from '@/hooks/use-user-balance'
import { toOpenAIBaseUrl } from '@/lib/openai-base-url'
import { ROLE } from '@/lib/roles'
import { requireServerSuccess } from '@/lib/server-error-message'
import { useAuthStore } from '@/stores/auth-store'

import {
  useApiInfo,
  useDashboardContentVisibility,
  useFAQ,
} from '../../hooks/use-status-data'
import { AnnouncementsPanel } from './announcements-panel'
import { ApiInfoPanel } from './api-info-panel'
import { FAQPanel } from './faq-panel'
import { PerformanceHealthPanel } from './performance-health-panel'
import {
  SetupGuideCard,
  SetupGuideCollapsedBanner,
  type SetupStepView,
} from './setup-guide-card'
import { RecentUsageChart, SummaryCards } from './summary-cards'
import { UptimePanel } from './uptime-panel'

const SETUP_GUIDE_VISIBILITY_STORAGE_KEY =
  'dashboard_overview_setup_guide_expanded'

function getSavedSetupGuideExpanded(): boolean | null {
  if (typeof window === 'undefined') return null
  const saved = window.localStorage.getItem(SETUP_GUIDE_VISIBILITY_STORAGE_KEY)
  if (saved === 'expanded') return true
  if (saved === 'collapsed') return false
  return null
}

function saveSetupGuideExpanded(expanded: boolean): void {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(
    SETUP_GUIDE_VISIBILITY_STORAGE_KEY,
    expanded ? 'expanded' : 'collapsed'
  )
}

function getPreferredKey(keys: ApiKey[]): ApiKey | null {
  return keys.find((item) => item.status === 1) ?? keys[0] ?? null
}

export function OverviewDashboard() {
  const { t } = useTranslation()
  const setupGuideId = useId()
  const setupGuideToggleRef = useRef<HTMLButtonElement>(null)
  const user = useAuthStore((state) => state.auth.user)
  const { items: apiInfoItems, loading: apiInfoLoading } = useApiInfo()
  const { items: faqItems, loading: faqLoading } = useFAQ()
  const { addresses } = useApiAddresses()
  const {
    apiInfo: showApiInfoPanel,
    announcements: showAnnouncementsPanel,
    faq: showFAQPanel,
    uptimeKuma: showUptimePanel,
  } = useDashboardContentVisibility()
  const [manualSetupGuideExpanded, setManualSetupGuideExpanded] = useState<
    boolean | null
  >(() => getSavedSetupGuideExpanded())

  const remainQuota = useUserBalance()
  const usedQuota = Number(user?.used_quota ?? 0)
  const requestCount = Number(user?.request_count ?? 0)
  const isAdmin = Boolean(user?.role && user.role >= ROLE.ADMIN)

  const apiKeysQuery = useQuery({
    queryKey: ['dashboard', 'overview', 'api-keys'],
    queryFn: async () => {
      const result = requireServerSuccess(await getApiKeys({ p: 1, size: 10 }))
      return result.success ? (result.data?.items ?? []) : []
    },
    staleTime: 60 * 1000,
  })

  const preferredKey = useMemo(
    () => getPreferredKey(apiKeysQuery.data ?? []),
    [apiKeysQuery.data]
  )

  const endpoint = toOpenAIBaseUrl(addresses[0].url)

  const setupSteps = useMemo<SetupStepView[]>(
    () => [
      {
        key: 'recharge',
        title: t('Recharge'),
        description: t('Top up first so you have balance for chatting'),
        to: '/wallet',
        completed: remainQuota > 0 || usedQuota > 0,
      },
      {
        key: 'create-key',
        title: t('Create a key'),
        description: t('Create a private key for your chat app'),
        to: '/keys',
        completed: Boolean(preferredKey),
      },
      {
        key: 'fill-app',
        title: t('Fill it into your chat app'),
        description: t('Copy the address and key into your chat app'),
        completed: requestCount > 0,
      },
    ],
    [preferredKey, remainQuota, requestCount, t, usedQuota]
  )

  const completedStepCount = setupSteps.filter((step) => step.completed).length
  const setupComplete = completedStepCount === setupSteps.length
  const setupStatusReady = apiKeysQuery.isFetched && Boolean(user)
  const setupGuideExpanded =
    manualSetupGuideExpanded ?? (setupStatusReady && !setupComplete)

  const handleSetupGuideToggle = () => {
    const nextExpanded = !setupGuideExpanded
    setManualSetupGuideExpanded(nextExpanded)
    saveSetupGuideExpanded(nextExpanded)
    if (!nextExpanded && setupComplete) {
      setupGuideToggleRef.current?.focus()
    }
  }

  const renderApiInfo =
    showApiInfoPanel && (isAdmin || apiInfoLoading || apiInfoItems.length > 0)
  const renderFaq =
    showFAQPanel && (isAdmin || faqLoading || faqItems.length > 0)
  const showOtherPanels =
    isAdmin || renderApiInfo || renderFaq || showUptimePanel

  const setupGuideContent = (
    <>
      <div id={setupGuideId} hidden={!setupGuideExpanded}>
        {setupGuideExpanded && (
          <SetupGuideCard
            setupGuideId={setupGuideId}
            steps={setupSteps}
            preferredKey={preferredKey}
            endpoint={endpoint}
            onHide={handleSetupGuideToggle}
          />
        )}
      </div>
      {!setupGuideExpanded && !setupComplete && (
        <SetupGuideCollapsedBanner
          setupGuideId={setupGuideId}
          completedCount={completedStepCount}
          totalCount={setupSteps.length}
          onShow={handleSetupGuideToggle}
        />
      )}
    </>
  )

  return (
    <SectionPageLayout>
      <SectionPageLayout.Title>{t('Overview')}</SectionPageLayout.Title>
      <SectionPageLayout.Actions>
        {setupStatusReady && setupComplete && (
          <Button
            ref={setupGuideToggleRef}
            variant='ghost'
            size='sm'
            className='text-muted-foreground hover:text-foreground h-10 min-h-10 max-w-[60vw] whitespace-normal sm:h-9'
            aria-expanded={setupGuideExpanded}
            aria-controls={setupGuideId}
            onClick={handleSetupGuideToggle}
          >
            {t('Setup guide')}
          </Button>
        )}
      </SectionPageLayout.Actions>
      <SectionPageLayout.Content>
        <div className='flex flex-col gap-4 sm:gap-5'>
          {!setupComplete && setupGuideContent}
          <SummaryCards />
          {setupComplete && setupGuideContent}

          {showAnnouncementsPanel ? (
            <div className='grid grid-cols-1 items-start gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]'>
              <AnnouncementsPanel />
              <RecentUsageChart />
            </div>
          ) : (
            <RecentUsageChart />
          )}

          {showOtherPanels && (
            <div className='grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-2'>
              {isAdmin && (
                <>
                  <div className='lg:col-span-2'>
                    <PerformanceHealthPanel />
                  </div>
                  <section className='bg-card flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-4 sm:px-5 lg:col-span-2'>
                    <h3 className='text-base font-semibold'>
                      {t('Admin tools')}
                    </h3>
                    <div className='flex flex-wrap items-center gap-2'>
                      <Button
                        variant='outline'
                        className='h-10 sm:h-9'
                        render={<Link to='/channels' />}
                      >
                        {t('Channels')}
                      </Button>
                      <Button
                        variant='outline'
                        className='h-10 sm:h-9'
                        render={<Link to='/usage-logs' />}
                      >
                        {t('Usage Logs')}
                      </Button>
                      <Button
                        variant='outline'
                        className='h-10 sm:h-9'
                        render={<Link to='/pricing' />}
                      >
                        {t('Pricing')}
                      </Button>
                      <Button
                        variant='outline'
                        className='h-10 sm:h-9'
                        render={<Link to='/keys' />}
                      >
                        {t('API Keys')}
                      </Button>
                    </div>
                  </section>
                </>
              )}
              {renderApiInfo && <ApiInfoPanel />}
              {renderFaq && <FAQPanel />}
              {showUptimePanel && <UptimePanel />}
            </div>
          )}
        </div>
      </SectionPageLayout.Content>
    </SectionPageLayout>
  )
}
