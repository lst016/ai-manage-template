import { useMemo } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { getDateUtils, type DateUtilsApi } from '@/utils/dateUtils'

export function useDateUtils(): DateUtilsApi {
  const timeZone = useAuthStore((s) => s.timeZone)
  return useMemo(() => getDateUtils(timeZone ?? 8), [timeZone])
}
