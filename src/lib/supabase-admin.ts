import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// 检查是否配置了有效的 Supabase URL
const isValidSupabaseConfig = supabaseUrl && 
  supabaseUrl !== 'your_supabase_url' && 
  (supabaseUrl.startsWith('http://') || supabaseUrl.startsWith('https://'))

// 服务端客户端（绕过 RLS，用于 API 路由）
export const supabaseAdmin = isValidSupabaseConfig && supabaseServiceKey
  ? createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null

// 检查是否使用演示模式
export const isDemoMode = !supabaseAdmin

// 类型定义
export interface Database {
  public: {
    Tables: {
      experiments: {
        Row: {
          id: string
          name: string
          goal: string
          goal_type: string | null
          business_scenario: string | null
          core_metrics: Json
          auxiliary_metrics: Json
          audience_config: Json
          sample_size_per_group: number
          estimated_days: number
          status: 'draft' | 'running' | 'completed' | 'archived'
          created_at: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          id?: string
          name: string
          goal: string
          goal_type?: string | null
          business_scenario?: string | null
          core_metrics?: Json
          auxiliary_metrics?: Json
          audience_config?: Json
          sample_size_per_group?: number
          estimated_days?: number
          status?: 'draft' | 'running' | 'completed' | 'archived'
          created_at?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          id?: string
          name?: string
          goal?: string
          goal_type?: string | null
          business_scenario?: string | null
          core_metrics?: Json
          auxiliary_metrics?: Json
          audience_config?: Json
          sample_size_per_group?: number
          estimated_days?: number
          status?: 'draft' | 'running' | 'completed' | 'archived'
          updated_at?: string
          user_id?: string | null
        }
      }
      datasets: {
        Row: {
          id: string
          name: string
          table_name: string
          row_count: number
          columns: Json
          file_size: string | null
          file_type: string | null
          storage_path: string | null
          uploaded_at: string
          user_id: string | null
        }
        Insert: {
          id?: string
          name: string
          table_name: string
          row_count?: number
          columns?: Json
          file_size?: string | null
          file_type?: string | null
          storage_path?: string | null
          uploaded_at?: string
          user_id?: string | null
        }
        Update: {
          row_count?: number
          columns?: Json
          file_size?: string | null
        }
      }
      experiment_results: {
        Row: {
          id: string
          experiment_id: string
          control_value: number | null
          treatment_value: number | null
          improvement: number | null
          p_value: number | null
          confidence_level: number
          sample_size: number | null
          is_significant: boolean
          started_at: string | null
          completed_at: string | null
          created_at: string
        }
        Insert: {
          experiment_id: string
          control_value?: number | null
          treatment_value?: number | null
          improvement?: number | null
          p_value?: number | null
          confidence_level?: number
          sample_size?: number | null
          is_significant?: boolean
          started_at?: string | null
          completed_at?: string | null
        }
      }
      metric_templates: {
        Row: {
          id: string
          name: string
          category: 'core' | 'auxiliary'
          goal_type: string | null
          calculation: string | null
          data_fields: Json
          description: string | null
          embedding: number[] | null
          created_at: string
        }
      }
    }
    Views: {
      experiment_overview: {
        Row: {
          id: string
          name: string
          goal: string
          status: string
          created_at: string
          estimated_days: number
          improvement: number | null
          is_significant: boolean | null
          p_value: number | null
        }
      }
    }
  }
}

type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

// 导出类型
export type Experiment = Database['public']['Tables']['experiments']['Row']
export type ExperimentInsert = Database['public']['Tables']['experiments']['Insert']
export type ExperimentUpdate = Database['public']['Tables']['experiments']['Update']
export type Dataset = Database['public']['Tables']['datasets']['Row']
export type DatasetInsert = Database['public']['Tables']['datasets']['Insert']
export type ExperimentResult = Database['public']['Tables']['experiment_results']['Row']
export type MetricTemplate = Database['public']['Tables']['metric_templates']['Row']
