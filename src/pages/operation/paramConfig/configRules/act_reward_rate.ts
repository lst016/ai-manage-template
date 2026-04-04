import type { DetailConfigProcess } from './common'
import { flattenToPath, unflattenFromPath } from './common'
import {Form} from "@/types";

function parseValue(data: Record<string, unknown>) {
  try {
    const parsed = JSON.parse(data.value as string)
    if (typeof parsed === 'object' && parsed !== null) return parsed as Record<string, unknown>
  } catch { /* not JSON */ }
  return null
}

const valueCols: Form.BaseFormItemConfig[] = [
  { title: '基础倍率', field: 'base' },
  { title: 'VIP倍率', field: 'vip_bonus', bottomTip: 'VIP倍率是基础倍率的1.5倍' },
  { title: '倍率上限', field: 'max' },
  { title: '奖励层级', field: 'tiers', children: [
    { title: '普通', field: 'normal', children: [
      { title: '每日', field: 'daily', children: [
        { title: '金币', field: 'coin' },
        { title: '钻石', field: 'diamond' },
        { title: '道具', field: 'items', children: [
          { title: '卷轴', field: 'scroll' },
          { title: '药水', field: 'potion' },
        ] },
      ] },
      { title: '每周', field: 'weekly', children: [
        { title: '金币', field: 'coin' },
        { title: '钻石', field: 'diamond' },
      ] },
    ] },
    { title: 'VIP', field: 'vip', children: [
      { title: '每日', field: 'daily', children: [
        { title: '金币', field: 'coin' },
        { title: '钻石', field: 'diamond' },
        { title: '道具', field: 'items', children: [
          { title: '卷轴', field: 'scroll' },
          { title: '药水', field: 'potion' },
          { title: '门票', field: 'ticket' },
        ] },
      ] },
      { title: '每周', field: 'weekly', children: [
        { title: '金币', field: 'coin' },
        { title: '钻石', field: 'diamond' },
      ] },
    ] },
  ] },
]

const dynamicRoots = new Set(valueCols.map(c => c.field))

export default {
  inputDataProcess: (data) => {
    const { value, ...rest } = data
    return parseValue(data) ?? { ...rest, value }
  },
  modelProcess: (data) => {
    const { value, ...rest } = data
    const parsed = parseValue(data)
    if (!parsed) return data
    return { ...rest, ...flattenToPath(parsed) }
  },
  outputDataProcess: (data) => {
    const rest: Record<string, unknown> = {}
    const dynamic: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(data)) {
      if (dynamicRoots.has(k.split('.')[0])) dynamic[k] = v
      else rest[k] = v
    }
    return { ...rest, value: JSON.stringify(unflattenFromPath(dynamic)) }
  },
  columnProcess: () => valueCols,
} as DetailConfigProcess
