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

import { getSelf } from '@/lib/api'
import { requireServerSuccess } from '@/lib/server-error-message'
import { useAuthStore } from '@/stores/auth-store'

export const USER_BALANCE_QUERY_KEY = ['user', 'balance'] as const

/**
 * Remaining quota of the signed-in user.
 *
 * The auth store only holds the quota from the last session refresh, so it is
 * used until the first answer arrives. Coming back from a chat app or a payment
 * tab refreshes the number.
 */
export function useUserBalance(): number {
  const user = useAuthStore((state) => state.auth.user)
  const { data } = useQuery({
    queryKey: [...USER_BALANCE_QUERY_KEY, user?.id],
    queryFn: async () => {
      const response = requireServerSuccess(await getSelf())
      return Number(response?.data?.quota ?? user?.quota ?? 0)
    },
    enabled: Boolean(user),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    meta: { errorToast: false },
  })
  return data ?? Number(user?.quota ?? 0)
}
