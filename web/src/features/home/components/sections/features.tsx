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
import { MessageSquare, ReceiptText, Wallet } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function Features() {
  const { t } = useTranslation()

  const points = [
    {
      title: t('Pay as you go'),
      desc: t(
        "You only pay for what you use. Every model's price is listed in Model Square."
      ),
      icon: Wallet,
    },
    {
      title: t('Clear usage details'),
      desc: t(
        'See the model, token count, and cost of every request in Usage Logs.'
      ),
      icon: ReceiptText,
    },
    {
      title: t('Works with popular chat apps'),
      desc: t(
        'Compatible with OpenAI-style APIs, ready for SillyTavern, Cherry Studio, ChatBox, and more.'
      ),
      icon: MessageSquare,
    },
  ]

  return (
    <section className='mt-10 md:mt-12'>
      <div className='grid gap-6 sm:grid-cols-3 sm:gap-8'>
        {points.map((point) => {
          const Icon = point.icon
          return (
            <div key={point.title} className='flex flex-col gap-2'>
              <div className='flex items-center gap-2'>
                <Icon
                  className='text-primary size-4 shrink-0'
                  aria-hidden='true'
                />
                <h3 className='text-base font-semibold'>{point.title}</h3>
              </div>
              <p className='text-muted-foreground text-sm leading-relaxed'>
                {point.desc}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
