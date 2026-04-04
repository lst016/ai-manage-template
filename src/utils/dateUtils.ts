import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import timezone from 'dayjs/plugin/timezone'

dayjs.extend(utc)
dayjs.extend(timezone)

export interface DateUtilsApi {
  format: (date: string, format: string) => string
  formatDate: (date: string) => string
  formatDateTime: (date: string) => string
  formatTime: (date: string) => string
  compare: (date1: string, date2: string) => boolean
  sortCompare: (date1: string, date2: string) => number
  currentDayJs: () => dayjs.Dayjs
  compareWithNow: (date: string | Date | null) => boolean
  getMinutesDifference: (date1: string | Date, date2: string | Date) => string
  convertSecondsToMinutes: (seconds: number) => string
  convertSecondsToMMSS: (seconds: number) => string
  isToday: (date: Date) => boolean
  getDiffInHMS: (date1: string | Date, date2: string | Date) => string
  convertSecondsToHHMMSS: (seconds: number) => string
  convertSecondsToHMS: (seconds: number) => string
  playerFormatter: (date: Date, index?: number) => string
  hmsStringToSeconds: (str: string) => number
}

export function getDateUtils(timeZone = 8): DateUtilsApi {
  const offsetMinutes = timeZone * 60
  return {
    format(date: string, format: string) {
      return dayjs(date).utcOffset(offsetMinutes).format(format)
    },
    formatDate(date: string) {
      return dayjs(date).utcOffset(offsetMinutes).format('YYYY-MM-DD')
    },
    formatDateTime(date: string) {
      return dayjs(date).utcOffset(offsetMinutes).format('YYYY-MM-DD HH:mm:ss')
    },
    formatTime(date: string) {
      return dayjs(date).utcOffset(offsetMinutes).format('HH:mm')
    },
    compare(date1: string, date2: string) {
      return dayjs(date1).utcOffset(offsetMinutes).isBefore(dayjs(date2).utcOffset(offsetMinutes))
    },
    sortCompare(date1: string, date2: string) {
      if (!date1) return -1
      if (!date2) return 1
      const d1 = dayjs(date1).utcOffset(offsetMinutes)
      const d2 = dayjs(date2).utcOffset(offsetMinutes)
      return d1.isBefore(d2) ? -1 : d1.isAfter(d2) ? 1 : 0
    },
    currentDayJs() {
      return dayjs().utcOffset(offsetMinutes)
    },
    compareWithNow(date: string | Date | null) {
      if (!date) return false
      const now = dayjs().utcOffset(offsetMinutes)
      const input = typeof date === 'string' ? dayjs(date).utcOffset(offsetMinutes) : dayjs(date)
      return input.isBefore(now)
    },
    getMinutesDifference(date1: string | Date, date2: string | Date) {
      const d1 = typeof date1 === 'string' ? dayjs(date1).utcOffset(offsetMinutes) : dayjs(date1)
      const d2 = typeof date2 === 'string' ? dayjs(date2).utcOffset(offsetMinutes) : dayjs(date2)
      return d1.diff(d2, 'minute', true).toFixed(2)
    },
    convertSecondsToMinutes(seconds: number) {
      return (seconds / 60).toFixed(2)
    },
    convertSecondsToMMSS(seconds: number) {
      const hours = Math.floor(seconds / 3600)
      const minutes = Math.floor((seconds % 3600) / 60)
      const secs = Math.floor(seconds % 60)
      const pad = (n: number) => String(n).padStart(2, '0')
      return hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(secs)}` : `${pad(minutes)}:${pad(secs)}`
    },
    isToday(date: Date) {
      return dayjs(date).isSame(dayjs(), 'day')
    },
    getDiffInHMS(date1: string | Date, date2: string | Date) {
      const d1 = typeof date1 === 'string' ? dayjs(date1).utcOffset(offsetMinutes) : dayjs(date1)
      const d2 = typeof date2 === 'string' ? dayjs(date2).utcOffset(offsetMinutes) : dayjs(date2)
      let diffInSeconds = Math.abs(d1.diff(d2, 'second'))
      const days = Math.floor(diffInSeconds / 86400)
      diffInSeconds %= 86400
      const hours = Math.floor(diffInSeconds / 3600)
      diffInSeconds %= 3600
      const minutes = Math.floor(diffInSeconds / 60)
      const seconds = diffInSeconds % 60
      const pad = (n: number) => String(n).padStart(2, '0')
      if (days > 0) return `${days}d${hours}h${pad(minutes)}m${pad(seconds)}s`
      if (hours > 0) return `${hours}h${pad(minutes)}m${pad(seconds)}s`
      if (minutes > 0) return `${minutes}m${pad(seconds)}s`
      return `${seconds}s`
    },
    convertSecondsToHHMMSS(seconds: number) {
      const s = Math.floor(seconds)
      const hours = Math.floor(s / 3600)
      const rem = s % 3600
      const minutes = Math.floor(rem / 60)
      const secs = rem % 60
      const pad = (n: number) => String(n).padStart(2, '0')
      return [hours, minutes, secs].map(pad).join(':')
    },
    convertSecondsToHMS(seconds: number) {
      const s = Math.floor(seconds)
      const hours = Math.floor(s / 3600)
      const rem = s % 3600
      const minutes = Math.floor(rem / 60)
      const secs = rem % 60
      const parts: string[] = []
      if (hours > 0) parts.push(`${hours}h`)
      if (minutes > 0) parts.push(`${minutes}m`)
      parts.push(`${secs}s`)
      return parts.join(' ')
    },
    playerFormatter(date: Date, index = 1) {
      const config = (
        index === 2
          ? { format: 'YYYY-MM-DD HH:mm:ss', s1format: 'MM-DD HH:mm:ss' }
          : { format: 'DD MMM YYYY HH:mm', s1format: 'DD MMM HH:mm' }
      ) as { format: string; s1format: string }
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
      const zoned = dayjs(date).tz(tz)
      const now = dayjs().tz(tz)
      return !zoned.isSame(now, 'year') ? zoned.format(config.format) : zoned.format(config.s1format)
    },
    hmsStringToSeconds(str: string) {
      if (!str) return 0
      const h = str.match(/(\d+)h/)?.[1] ?? '0'
      const m = str.match(/(\d+)m/)?.[1] ?? '0'
      const s = str.match(/(\d+)s/)?.[1] ?? '0'
      return parseInt(h, 10) * 3600 + parseInt(m, 10) * 60 + parseInt(s, 10)
    }
  }
}
