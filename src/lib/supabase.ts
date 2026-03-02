import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 类型定义
export interface Order {
  id: string
  订单号: string
  车牌号: string
  车型名称: string
  车辆所属企业: string
  车辆运营地区: string
  会员名称: string
  会员卡号: string
  渠道来源: string
  用户注册平台: string
  租车模式: string
  取车网点: string
  还车网点: string
  取车日期: string
  还车日期: string
  应收金额: number
  实付金额: number
  订单状态: string
}

export interface Experiment {
  id: string
  name: string
  goal: string
  business_scenario: string
  core_metric: Metric
  auxiliary_metrics: Metric[]
  audience_config: AudienceConfig
  sample_size_per_group: number
  estimated_days: number
  status: 'draft' | 'running' | 'completed'
  created_at: string
  updated_at: string
}

export interface Metric {
  id: string
  name: string
  category: 'core' | 'auxiliary'
  relevanceScore: number
  calculation: string
  dataFields: string[]
  description: string
}

export interface AudienceConfig {
  memberType?: 'new' | 'old' | 'all'
  channels?: string[]
  regions?: string[]
  rentalMode?: 'short' | 'long' | 'all'
  customConditions?: CustomCondition[]
}

export interface CustomCondition {
  field: string
  operator: 'eq' | 'in' | 'between'
  value: string | string[] | [number, number]
}
