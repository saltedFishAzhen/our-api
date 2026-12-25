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
import { SearchIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useSearch } from '@/context/search-provider'
import { cn } from '@/lib/utils'

import { Button } from './ui/button'

const SEARCH_SHORTCUT = /Mac|iPhone|iPad/.test(navigator.userAgent)
  ? '⌘ K'
  : 'Ctrl K'

type SearchProps = {
  className?: string
  type?: React.HTMLInputTypeAttribute
  placeholder?: string
}

export function Search({ className = '', placeholder }: SearchProps) {
  const { t } = useTranslation()
  const { setOpen } = useSearch()
  const resolvedPlaceholder = placeholder ?? t('Search')
  return (
    <Button
      variant='outline'
      className={cn(
        'text-muted-foreground size-9 shrink-0 justify-center gap-2 px-0 font-normal shadow-none max-xl:border-transparent max-xl:bg-transparent xl:h-9 xl:w-56 xl:justify-start xl:px-2.5',
        className
      )}
      onClick={() => setOpen(true)}
      aria-label={resolvedPlaceholder}
    >
      <SearchIcon aria-hidden='true' className='size-[1.2rem] xl:size-4' />
      <span className='hidden min-w-0 flex-1 truncate text-start xl:inline'>
        {resolvedPlaceholder}
      </span>
      <kbd className='bg-muted hidden h-5 items-center rounded border px-1.5 text-xs font-medium select-none xl:flex'>
        {SEARCH_SHORTCUT}
      </kbd>
    </Button>
  )
}
