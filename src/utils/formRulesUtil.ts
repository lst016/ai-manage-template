import type { Rule } from 'antd/es/form'
import { useTranslation } from '@/hooks/useTranslation'
import dayjs from 'dayjs'

// formRulesUtil：所有默认 message 走 i18n key（locales 里维护）；phone 国家码：CN/TW/ID/SEA/US；dateRange 值结构：{ begin, end }

type MaybeRule = Rule | false | null | undefined
type MaybeRuleOrList = MaybeRule | MaybeRule[]

function toRules(list: MaybeRuleOrList[]): Rule[] {
  const out: Rule[] = []
  list.forEach((it) => {
    if (!it) return
    if (Array.isArray(it)) {
      it.forEach((r) => {
        if (r) out.push(r)
      })
      return
    }
    out.push(it)
  })
  return out
}

const re = {
  mobileCN: /^1[3-9]\d{9}$/,
  telCN: /^(0\d{2,3}-?)?\d{7,8}$/,
  email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
  url: /^(https?:\/\/)([\w-]+\.)+[\w-]+(\/[\w./?%&=+-]*)?$/i,
  ipv4: /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/,
  idCardCN: /^(\d{15}|\d{17}[\dXx])$/,
  bankCard: /^\d{10,30}$/,
  zipCN: /^\d{6}$/,
  chinese: /^[\u4e00-\u9fa5]+$/,
  english: /^[A-Za-z]+$/,
  alphaNum: /^[A-Za-z0-9]+$/,
  username: /^[A-Za-z][A-Za-z0-9_]{3,31}$/,
  noSpace: /^\S+$/,
  integer: /^-?\d+$/,
  positiveInt: /^[1-9]\d*$/,
  number: /^-?(?:\d+|\d+\.\d+|\.\d+)$/,
  money: /^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/,
  strongPassword: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d~!@#$%^&*()_+\-={}\[\]|\\:;"'<>,.?/]{8,}$/,
} as const

const phoneRegMap = {
  CN: { mobile: re.mobileCN, tel: re.telCN },
  TW: { mobile: /^09\d{8}$/, tel: /^(0\d{1,2}-?)?\d{6,8}$/ },
  ID: { mobile: /^(?:\+?62|0)8\d{7,11}$/, tel: /^(?:\+?62|0)\d{8,13}$/ },
  SEA: { mobile: /^\+?[1-9]\d{7,14}$/, tel: /^\+?[1-9]\d{7,14}$/ },
  US: { mobile: /^(?:\+?1[\s-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}$/, tel: /^(?:\+?1[\s-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}$/ },
} as const

type PhoneCountry = keyof typeof phoneRegMap
type PhoneKind = 'mobile' | 'tel'

export interface DateRangeValue {
  begin: string | null
  end: string | null
}

function i18nMessage(key: string, params: Record<string, string | number> = {}) {
  const msg = useTranslation(key, params)
  return msg && msg !== key ? msg : key
}

function phoneMessage(kind: PhoneKind, country: PhoneCountry) {
  return i18nMessage(`formRules.phone.${kind}.${country}`)
}

function formMessage(name: string) {
  return i18nMessage(`formRules.${name}`)
}

function dateRangeMaxUnit(opts: {
  unit: 'day' | 'week' | 'month' | 'year'
  max: number
  message: string
}): Rule {
  const { unit, max, message } = opts
  return {
    validator: (_: unknown, value: DateRangeValue) => {
      if (!value?.begin || !value?.end) return Promise.resolve()
      const b = dayjs(value.begin)
      const e = dayjs(value.end)
      if (!b.isValid() || !e.isValid()) return Promise.resolve()
      if (e.diff(b, unit, true) > max) return Promise.reject(new Error(message))
      return Promise.resolve()
    }
  } as any
}

const rule = {
  required(message?: string): Rule {
    return message ? { required: true, message: message ?? formMessage('fieldRequired') } : { required: true, message: formMessage('fieldRequired') }
  },
  pattern(pattern: RegExp, message?: string): Rule {
    return message ? { pattern, message } : { pattern }
  },
  len(len: number, message?: string): Rule {
    return message ? { len, message } : { len }
  },
  min(min: number, message?: string): Rule {
    return message ? { min, message } : { min }
  },
  max(max: number, message?: string): Rule {
    return message ? { max, message } : { max }
  },
  range(min: number, max: number, message?: string): Rule {
    return message ? { min, max, message } : { min, max }
  },
  validator(validator: any, message?: string): Rule {
    const r: Rule = ({ validator } as any)
    if (message) (r as any).message = message
    return r
  },
  dateRangeRequired(message?: string): Rule {
    return {
      validator: (_: unknown, value: DateRangeValue) => {
        if (!value?.begin || !value?.end) return Promise.reject(new Error(message ?? formMessage('dateRangeRequired')))
        return Promise.resolve()
      }
    } as any
  },
  dateRangeMaxDays(maxDays: number, message?: string): Rule {
    return dateRangeMaxUnit({
      unit: 'day',
      max: maxDays,
      message: message ?? i18nMessage('formRules.dateRangeMaxDays', { num: maxDays })
    })
  },
  dateRangeMaxWeeks(maxWeeks: number, message?: string): Rule {
    return dateRangeMaxUnit({
      unit: 'week',
      max: maxWeeks,
      message: message ?? i18nMessage('formRules.dateRangeMaxWeeks', { num: maxWeeks })
    })
  },
  dateRangeMaxMonths(maxMonths: number, message?: string): Rule {
    return dateRangeMaxUnit({
      unit: 'month',
      max: maxMonths,
      message: message ?? i18nMessage('formRules.dateRangeMaxMonths', { num: maxMonths })
    })
  },
  dateRangeMaxYears(maxYears: number, message?: string): Rule {
    return dateRangeMaxUnit({
      unit: 'year',
      max: maxYears,
      message: message ?? i18nMessage('formRules.dateRangeMaxYears', { num: maxYears })
    })
  },

  mobile(country: PhoneCountry = 'CN', message?: string): Rule {
    return { pattern: phoneRegMap[country].mobile, message: message ?? phoneMessage('mobile', country) }
  },
  tel(country: PhoneCountry = 'CN', message?: string): Rule {
    return { pattern: phoneRegMap[country].tel, message: message ?? phoneMessage('tel', country) }
  },
  mobileCN(message?: string): Rule {
    return { pattern: phoneRegMap.CN.mobile, message: message ?? phoneMessage('mobile', 'CN') }
  },
  telCN(message?: string): Rule {
    return { pattern: phoneRegMap.CN.tel, message: message ?? phoneMessage('tel', 'CN') }
  },
  email(message?: string): Rule {
    return { type: 'email', message: message ?? formMessage('email') }
  },
  url(message?: string): Rule {
    return { pattern: re.url, message: message ?? formMessage('url') }
  },
  ipv4(message?: string): Rule {
    return { pattern: re.ipv4, message: message ?? formMessage('ipv4') }
  },
  idCardCN(message?: string): Rule {
    return { pattern: re.idCardCN, message: message ?? formMessage('idCardCN') }
  },
  bankCard(message?: string): Rule {
    return { pattern: re.bankCard, message: message ?? formMessage('bankCard') }
  },
  zipCN(message?: string): Rule {
    return { pattern: re.zipCN, message: message ?? formMessage('zipCN') }
  },
  chinese(message?: string): Rule {
    return { pattern: re.chinese, message: message ?? formMessage('chinese') }
  },
  english(message?: string): Rule {
    return { pattern: re.english, message: message ?? formMessage('english') }
  },
  alphaNum(message?: string): Rule {
    return { pattern: re.alphaNum, message: message ?? formMessage('alphaNum') }
  },
  username(message?: string): Rule {
    return { pattern: re.username, message: message ?? formMessage('username') }
  },
  noSpace(message?: string): Rule {
    return { pattern: re.noSpace, message: message ?? formMessage('noSpace') }
  },
  integer(message?: string): Rule {
    return { pattern: re.integer, message: message ?? formMessage('integer') }
  },
  positiveInt(message?: string): Rule {
    return { pattern: re.positiveInt, message: message ?? formMessage('positiveInt') }
  },
  number(message?: string): Rule {
    return { pattern: re.number, message: message ?? formMessage('number') }
  },
  money(message?: string): Rule {
    return { pattern: re.money, message: message ?? formMessage('money') }
  },
  strongPassword(message?: string): Rule {
    return { pattern: re.strongPassword, message: message ?? formMessage('strongPassword') }
  },
} as const

const rules = (...items: MaybeRuleOrList[]) => toRules(items)

export { re, rule, rules, phoneRegMap }
export default { re, rule, rules, phoneRegMap }