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

import { Card } from '@/components/ui/card'

export function HowItWorks() {
  const { t } = useTranslation()

  const steps = [
    {
      num: 1,
      title: t('Sign up and top up'),
      desc: t('Create an account and add balance in your wallet.'),
    },
    {
      num: 2,
      title: t('Create an API key'),
      desc: t('Copy the key starting with sk- from the API Keys page.'),
    },
    {
      num: 3,
      title: t('Paste into your chat app'),
      desc: t(
        'Choose OpenAI-compatible in your chat app, enter the API address and key, then pick a model to start chatting.'
      ),
    },
  ]

  return (
    <section className='mt-12 md:mt-16'>
      <h2 className='text-lg font-semibold tracking-tight sm:text-xl'>
        {t('Three steps to get started')}
      </h2>
      <Card
        data-card-hover='false'
        className='bg-card mt-4 gap-0 rounded-xl py-0'
      >
        <div className='divide-border grid divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0'>
          {steps.map((step) => (
            <div key={step.num} className='flex flex-col gap-2.5 p-5 sm:p-6'>
              <span className='bg-accent text-primary flex size-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums'>
                {step.num}
              </span>
              <h3 className='text-base font-semibold'>{step.title}</h3>
              <p className='text-muted-foreground text-sm leading-relaxed'>
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </section>
  )
}
