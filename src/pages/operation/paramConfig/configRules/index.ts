import commonConfig from './common'
import type { DetailConfigProcess } from './common'

export type { DetailConfigProcess }

export const configRules: Record<string, DetailConfigProcess> = {
  "common": commonConfig,
  // "act_show_range_day": act_show_range_dayConfig,
  // "act_reward_rate": act_reward_rateConfig,
  // "login_reward_cycle": login_reward_cycleConfig,
}
