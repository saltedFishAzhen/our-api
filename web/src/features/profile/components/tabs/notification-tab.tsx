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
import { Bell, Check, Loader2, Mail, Server, Webhook } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { PasswordInput } from '@/components/password-input'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { SettingsSwitchField } from '@/features/system-settings/components/settings-form-layout'
import { getCurrencyDisplay, getCurrencyLabel } from '@/lib/currency'
import {
  formatQuota,
  parseQuotaFromDollars,
  quotaUnitsToDollars,
} from '@/lib/format'
import { handleServerError } from '@/lib/handle-server-error'
import { ROLE } from '@/lib/roles'

import { updateUserSettings } from '../../api'
import { NOTIFICATION_METHODS } from '../../constants'
import { normalizeUserSettings } from '../../lib/user-settings'
import type { UserProfile, NotifyType } from '../../types'
import { LanguagePreferencesCard } from '../language-preferences-card'

const NOTIFICATION_ICONS: Record<NotifyType, typeof Mail> = {
  email: Mail,
  webhook: Webhook,
  bark: Bell,
  gotify: Server,
}

interface NotificationTabProps {
  profile: UserProfile | null
  onUpdate: () => void
  /** Whether the site sends low balance reminders at all */
  quotaRemindEnabled: boolean
  /** The site default reminder threshold, in quota units */
  quotaRemindThreshold: number
}

export function NotificationTab({
  profile,
  onUpdate,
  quotaRemindEnabled,
  quotaRemindThreshold,
}: NotificationTabProps) {
  const { t } = useTranslation()
  const role = profile?.role ?? 0
  const isAdmin = role >= ROLE.ADMIN
  const [loading, setLoading] = useState(false)
  const [settings, setSettings] = useState(() => normalizeUserSettings())
  const [thresholdInput, setThresholdInput] = useState('')

  const updateField = useCallback(
    <K extends keyof typeof settings>(
      field: K,
      value: (typeof settings)[K]
    ) => {
      setSettings((prev) => ({ ...prev, [field]: value }))
    },
    []
  )

  useEffect(() => {
    if (profile?.setting) {
      const next = normalizeUserSettings(profile.setting)
      setSettings(next)
      setThresholdInput(
        next.quota_warning_threshold
          ? String(quotaUnitsToDollars(next.quota_warning_threshold))
          : ''
      )
    }
  }, [profile])

  const handleSave = async () => {
    try {
      setLoading(true)
      const { record_ip_log: _recordIpLog, ...notificationSettings } = settings
      const response = await updateUserSettings(notificationSettings)

      if (response.success) {
        toast.success(t('Settings updated successfully'))
        onUpdate()
      } else {
        handleServerError(response, t('Failed to update settings'))
      }
    } catch (error) {
      handleServerError(error, t('Failed to update settings'))
    } finally {
      setLoading(false)
    }
  }

  const notifyType = settings.notify_type
  const quotaWarningEnabled = settings.quota_warning_enabled ?? true
  const channelNotifyEnabled =
    settings.channel_notify_enabled ?? role >= ROLE.SUPER_ADMIN
  const tokensOnly = getCurrencyDisplay().meta.kind === 'tokens'
  const showNotificationOptions = quotaRemindEnabled || isAdmin

  return (
    <div className='flex flex-col gap-4 sm:gap-5'>
      <Card data-card-hover='false' className='gap-0 overflow-hidden py-0'>
        <CardHeader className='border-b p-4 sm:px-5 sm:py-4'>
          <CardTitle className='text-base sm:text-lg'>
            {t('Notifications')}
          </CardTitle>
        </CardHeader>
        <CardContent className='p-0'>
          {!showNotificationOptions && (
            <p className='text-muted-foreground p-4 text-sm sm:p-5'>
              {t('No notifications are available to you right now')}
            </p>
          )}

          {showNotificationOptions && (
            <>
              <div className='flex flex-col gap-2.5 p-4 sm:p-5'>
                <Label>{t('Notification Method')}</Label>
                <p className='text-muted-foreground text-xs sm:text-sm'>
                  {t('Email works for most people')}
                </p>
                <ToggleGroup
                  value={[notifyType]}
                  onValueChange={(value) => {
                    const nextValue = value.find((item) => item !== notifyType)
                    if (nextValue) {
                      updateField('notify_type', nextValue as NotifyType)
                    }
                  }}
                  aria-label={t('Notification Method')}
                  variant='outline'
                  size='lg'
                  spacing={2}
                  className='grid w-full grid-cols-2 gap-2 sm:grid-cols-4'
                >
                  {NOTIFICATION_METHODS.map((method) => {
                    const Icon = NOTIFICATION_ICONS[method.value]
                    const selected = notifyType === method.value
                    return (
                      <ToggleGroupItem
                        key={method.value}
                        value={method.value}
                        className='data-pressed:border-primary data-pressed:bg-primary/10 data-pressed:text-foreground aria-pressed:border-primary aria-pressed:bg-primary/10 data-pressed:hover:bg-primary/15 h-11 w-full justify-start gap-2 rounded-lg px-2.5 text-sm font-normal'
                      >
                        <Icon
                          className='text-muted-foreground size-4 shrink-0'
                          aria-hidden='true'
                        />
                        <span className='truncate'>{t(method.label)}</span>
                        {selected && (
                          <Check
                            className='text-primary ml-auto size-4 shrink-0'
                            aria-hidden='true'
                          />
                        )}
                      </ToggleGroupItem>
                    )
                  })}
                </ToggleGroup>
              </div>

              <Separator />

              {notifyType === 'email' && (
                <div className='flex flex-col gap-1.5 p-4 sm:p-5'>
                  <Label htmlFor='notifyEmail'>{t('Notification Email')}</Label>
                  <Input
                    id='notifyEmail'
                    type='email'
                    className='h-10 sm:max-w-md'
                    value={settings.notification_email}
                    onChange={(e) =>
                      updateField('notification_email', e.target.value)
                    }
                    placeholder={t('Leave empty to use account email')}
                  />
                </div>
              )}

              {notifyType === 'webhook' && (
                <div className='grid gap-4 p-4 sm:grid-cols-2 sm:p-5'>
                  <div className='flex min-w-0 flex-col gap-1.5'>
                    <Label htmlFor='webhookUrl'>{t('Webhook URL')}</Label>
                    <Input
                      id='webhookUrl'
                      type='url'
                      className='h-10'
                      value={settings.webhook_url}
                      onChange={(e) =>
                        updateField('webhook_url', e.target.value)
                      }
                      placeholder={t('https://example.com/webhook')}
                    />
                  </div>
                  <div className='flex min-w-0 flex-col gap-1.5'>
                    <Label htmlFor='webhookSecret'>{t('Webhook Secret')}</Label>
                    <PasswordInput
                      id='webhookSecret'
                      value={settings.webhook_secret}
                      onChange={(e) =>
                        updateField('webhook_secret', e.target.value)
                      }
                      placeholder={t('Enter secret key')}
                    />
                  </div>
                </div>
              )}

              {notifyType === 'bark' && (
                <div className='flex flex-col gap-1.5 p-4 sm:p-5'>
                  <Label htmlFor='barkUrl'>{t('Bark Push URL')}</Label>
                  <Input
                    id='barkUrl'
                    type='url'
                    className='h-10'
                    value={settings.bark_url}
                    onChange={(e) => updateField('bark_url', e.target.value)}
                    placeholder={t(
                      'https://api.day.app/yourkey/{{title}}/{{content}}'
                    )}
                  />
                  <p className='text-muted-foreground text-xs'>
                    {t('Template variables:')} {'{{title}}'}, {'{{content}}'}
                  </p>
                </div>
              )}

              {notifyType === 'gotify' && (
                <div className='flex flex-col gap-4 p-4 sm:p-5'>
                  <div className='flex flex-col gap-1.5'>
                    <Label htmlFor='gotifyUrl'>{t('Gotify Server URL')}</Label>
                    <Input
                      id='gotifyUrl'
                      type='url'
                      className='h-10'
                      value={settings.gotify_url}
                      onChange={(e) =>
                        updateField('gotify_url', e.target.value)
                      }
                      placeholder={t('https://gotify.example.com')}
                    />
                    <p className='text-muted-foreground text-xs'>
                      {t('Enter the full URL of your Gotify server')}
                    </p>
                  </div>
                  <Separator />
                  <div className='flex flex-col gap-1.5'>
                    <Label htmlFor='gotifyToken'>
                      {t('Gotify Application Token')}
                    </Label>
                    <PasswordInput
                      id='gotifyToken'
                      value={settings.gotify_token}
                      onChange={(e) =>
                        updateField('gotify_token', e.target.value)
                      }
                      placeholder={t('Enter application token')}
                    />
                    <p className='text-muted-foreground text-xs'>
                      {t('Token obtained from your Gotify application')}
                    </p>
                  </div>
                  <div className='flex flex-col gap-1.5'>
                    <Label htmlFor='gotifyPriority'>
                      {t('Message Priority')}
                    </Label>
                    <Input
                      id='gotifyPriority'
                      type='number'
                      className='h-10 sm:max-w-32'
                      min='0'
                      max='10'
                      value={settings.gotify_priority}
                      onChange={(e) =>
                        updateField('gotify_priority', Number(e.target.value))
                      }
                      placeholder='5'
                    />
                    <p className='text-muted-foreground text-xs'>
                      {t(
                        'Priority level from 0 (lowest) to 10 (highest), default is 5'
                      )}
                    </p>
                  </div>
                  <div className='text-muted-foreground flex flex-col gap-1 text-xs sm:text-sm'>
                    <p className='text-foreground font-medium'>
                      {t('Setup Instructions')}
                    </p>
                    <p>{t('1. Create an application in your Gotify server')}</p>
                    <p>{t('2. Copy the application token')}</p>
                    <p>
                      {t('3. Enter your Gotify server URL and token above')}
                    </p>
                    <p className='mt-1'>
                      {t('Learn more:')}{' '}
                      <a
                        href='https://gotify.net/'
                        target='_blank'
                        rel='noopener noreferrer'
                        className='text-primary underline underline-offset-4'
                      >
                        {t('Gotify Documentation')}
                      </a>
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {(quotaRemindEnabled || isAdmin) && <Separator />}

          {quotaRemindEnabled && (
            <div className='p-4 sm:p-5'>
              <SettingsSwitchField
                controlId='quotaWarningEnabled'
                className='py-0'
                label={t('Low balance reminder')}
                description={t(
                  'Remind me once when my balance drops below the threshold'
                )}
                checked={quotaWarningEnabled}
                onCheckedChange={(checked) =>
                  updateField('quota_warning_enabled', checked)
                }
              />
              {quotaWarningEnabled && (
                <div className='mt-4 flex max-w-xs flex-col gap-1.5'>
                  <Label htmlFor='threshold'>
                    {t('Reminder threshold')} ({getCurrencyLabel()})
                  </Label>
                  <Input
                    id='threshold'
                    type='number'
                    className='h-10'
                    min={0}
                    step={tokensOnly ? 1 : 0.000001}
                    value={thresholdInput}
                    onChange={(e) => {
                      const value = e.target.value
                      setThresholdInput(value)
                      updateField(
                        'quota_warning_threshold',
                        value.trim() === ''
                          ? 0
                          : parseQuotaFromDollars(Number(value))
                      )
                    }}
                    placeholder={String(
                      quotaUnitsToDollars(quotaRemindThreshold)
                    )}
                  />
                  <p className='text-muted-foreground text-xs'>
                    {t('Leave empty to use the site default ({{amount}})', {
                      amount: formatQuota(quotaRemindThreshold),
                    })}
                  </p>
                </div>
              )}
            </div>
          )}

          {isAdmin && (
            <>
              <Separator />
              <div className='flex flex-col gap-4 p-4 sm:p-5'>
                <SettingsSwitchField
                  controlId='channelNotify'
                  className='py-0'
                  label={t('Channel notifications')}
                  description={t(
                    'When a channel is disabled or re-enabled automatically, or a test of all channels finishes'
                  )}
                  checked={channelNotifyEnabled}
                  onCheckedChange={(checked) =>
                    updateField('channel_notify_enabled', checked)
                  }
                />
                <Separator />
                <SettingsSwitchField
                  controlId='upstreamModelUpdateNotify'
                  className='py-0'
                  label={t('Upstream Model Updates')}
                  description={t(
                    'Only available for admins. When enabled, you will receive a summary notification via your selected method when the scheduled model check detects upstream model changes or check failures.'
                  )}
                  checked={settings.upstream_model_update_notify_enabled}
                  onCheckedChange={(checked) =>
                    updateField('upstream_model_update_notify_enabled', checked)
                  }
                />
              </div>
            </>
          )}
        </CardContent>
        <CardFooter className='justify-end px-4 py-3 sm:px-5'>
          <Button
            onClick={handleSave}
            disabled={loading}
            className='h-10 sm:h-9'
          >
            {loading && <Loader2 className='size-4 animate-spin' />}
            {loading ? t('Saving...') : t('Save Settings')}
          </Button>
        </CardFooter>
      </Card>

      <Card data-card-hover='false' className='gap-0 overflow-hidden py-0'>
        <CardHeader className='border-b p-4 sm:px-5 sm:py-4'>
          <CardTitle className='text-base sm:text-lg'>
            {t('Preferences')}
          </CardTitle>
        </CardHeader>
        <CardContent className='p-0'>
          <div className='px-4 sm:px-5'>
            <LanguagePreferencesCard
              profile={profile}
              onProfileUpdate={onUpdate}
            />
          </div>
          <Separator />
          <div className='flex items-center justify-between gap-4 p-4 sm:p-5'>
            <div className='min-w-0'>
              <Label htmlFor='acceptUnsetPrice' className='text-sm font-medium'>
                {t('Accept Unpriced Models')}
              </Label>
              <p className='text-muted-foreground mt-1 text-xs sm:text-sm'>
                {t('Allow using models without price configuration')}
              </p>
            </div>
            <Switch
              id='acceptUnsetPrice'
              className='shrink-0'
              checked={settings.accept_unset_model_ratio_model}
              onCheckedChange={(checked) =>
                updateField('accept_unset_model_ratio_model', checked)
              }
            />
          </div>
        </CardContent>
        <CardFooter className='justify-end px-4 py-3 sm:px-5'>
          <Button
            variant='outline'
            onClick={handleSave}
            disabled={loading}
            className='h-10 sm:h-9'
          >
            {loading && <Loader2 className='size-4 animate-spin' />}
            {loading ? t('Saving...') : t('Save Changes')}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
