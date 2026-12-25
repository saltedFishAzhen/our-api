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
/** Chat apps expect the OpenAI-compatible base URL, which ends with `/v1`. */
export function toOpenAIBaseUrl(url: string): string {
  const base = url
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/chat\/completions$/, '')
  return base.endsWith('/v1') ? base : `${base}/v1`
}
