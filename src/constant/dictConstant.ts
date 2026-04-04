import type { SelectOption } from '@/components/base/Select'

/** 参数配置-类别 */
export const DICT_BYPARAMS_CATEGORY = 'byparams:category'

const constantDicts: Record<string, SelectOption[]> = {
  'common:boolean': [
    { value: 0, label: '否' },
    { value: 1, label: '是' },
  ],
  'common:status': [
    { value: 0, label: '禁用' },
    { value: 1, label: '启用' },
  ],

  'byparams:type': [
    { value: 1, label: '后台类' },
    { value: 2, label: '活动类' },
    { value: 3, label: '奖励类' },
    { value: 4, label: '链接配置类' },
    { value: 5, label: '限制条件类' },
    { value: 6, label: '游戏类' },
  ],
}

export default constantDicts
