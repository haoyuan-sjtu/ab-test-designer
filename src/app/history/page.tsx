'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/sidebar'
import { History, Clock, CheckCircle2, Play, FileText, Loader2 } from 'lucide-react'

interface Experiment {
  id: string
  name: string
  goal: string
  goal_type?: string
  status: 'draft' | 'running' | 'completed' | 'archived'
  created_at: string
  sample_size_per_group?: number
  estimated_days?: number
}

export default function HistoryPage() {
  const [experiments, setExperiments] = useState<Experiment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchExperiments()
  }, [])

  const fetchExperiments = async () => {
    setIsLoading(true)
    
    // 先从 localStorage 读取本地创建的实验
    const savedExperiments = localStorage.getItem('ab-test-experiments')
    const localExperiments = savedExperiments ? JSON.parse(savedExperiments) : []
    
    try {
      const response = await fetch('/api/experiments')
      const result = await response.json()
      if (result.success && result.data) {
        // 合并本地实验和 API 实验（去重）
        const apiExperiments = result.data || []
        const mergedExperiments = [...localExperiments]
        
        apiExperiments.forEach((exp: Experiment) => {
          if (!mergedExperiments.find(e => e.id === exp.id)) {
            mergedExperiments.push(exp)
          }
        })
        
        setExperiments(mergedExperiments)
      } else {
        // API 返回演示数据，使用本地实验
        setExperiments(localExperiments.length > 0 ? localExperiments : getDemoExperiments())
      }
    } catch (error) {
      console.error('Fetch experiments error:', error)
      // 使用本地实验或演示数据
      setExperiments(localExperiments.length > 0 ? localExperiments : getDemoExperiments())
    } finally {
      setIsLoading(false)
    }
  }

  const getDemoExperiments = (): Experiment[] => [
    {
      id: 'demo-001',
      name: '首页改版转化率实验',
      goal: '提升新会员首单转化率',
      status: 'running',
      created_at: new Date().toISOString(),
    },
    {
      id: 'demo-002',
      name: '定价策略A/B测试',
      goal: '提高客单价',
      status: 'draft',
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
  ]

  const statusConfig = {
    completed: { label: '已完成', color: '#10b981', icon: CheckCircle2 },
    running: { label: '运行中', color: '#0891b2', icon: Play },
    draft: { label: '草稿', color: '#94a3b8', icon: FileText },
    archived: { label: '已归档', color: '#64748b', icon: Clock },
  }

  const filteredExperiments = filter === 'all' 
    ? experiments 
    : experiments.filter(e => e.status === filter)

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN')
  }

  return (
    <main className="min-h-screen flex bg-hmi-gradient">
      <Sidebar activePath="/history" />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header 
          className="h-16 flex items-center justify-between px-6"
          style={{ 
            background: '#ffffff',
            borderBottom: '1px solid #f1f5f9'
          }}
        >
          <div className="flex items-center gap-3">
            <History className="w-5 h-5" style={{ color: '#0891b2' }} />
            <h1 className="text-xl font-bold" style={{ color: '#0f172a' }}>历史记录</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm" style={{ color: '#64748b' }}>共 {experiments.length} 个实验</span>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 bg-grid p-6 overflow-auto">
          <div className="max-w-5xl mx-auto">
            {/* Filters */}
            <div 
              className="rounded-xl p-4 mb-6 flex items-center gap-4"
              style={{ background: '#ffffff' }}
            >
              <span className="text-sm" style={{ color: '#64748b' }}>筛选：</span>
              {[
                { key: 'all', label: '全部' },
                { key: 'completed', label: '已完成' },
                { key: 'running', label: '运行中' },
                { key: 'draft', label: '草稿' },
              ].map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className="px-3 py-1.5 rounded-lg text-sm transition-all"
                  style={{ 
                    background: filter === f.key ? 'rgba(8, 145, 178, 0.1)' : 'transparent',
                    color: filter === f.key ? '#0891b2' : '#64748b',
                    border: filter === f.key ? '1px solid rgba(8, 145, 178, 0.2)' : '1px solid transparent'
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Loading State */}
            {isLoading ? (
              <div 
                className="rounded-xl p-12 flex items-center justify-center"
                style={{ background: '#ffffff' }}
              >
                <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#0891b2' }} />
                <span className="ml-3" style={{ color: '#64748b' }}>加载中...</span>
              </div>
            ) : filteredExperiments.length === 0 ? (
              /* Empty State */
              <div 
                className="rounded-xl p-12 text-center"
                style={{ background: '#ffffff' }}
              >
                <History className="w-12 h-12 mx-auto mb-4" style={{ color: '#94a3b8' }} />
                <p className="text-lg font-medium" style={{ color: '#0f172a' }}>暂无实验记录</p>
                <p className="text-sm mt-2" style={{ color: '#64748b' }}>
                  {filter === 'all' ? '创建你的第一个实验开始吧' : '该状态下没有实验'}
                </p>
              </div>
            ) : (
              /* Experiment List */
              <div className="space-y-4">
                {filteredExperiments.map((exp) => {
                  const config = statusConfig[exp.status as keyof typeof statusConfig] || statusConfig.draft
                  const StatusIcon = config.icon
                  
                  return (
                    <div 
                      key={exp.id}
                      className="rounded-xl p-5 cursor-pointer transition-all hover:shadow-lg"
                      style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold" style={{ color: '#0f172a' }}>{exp.name}</h3>
                            <span 
                              className="px-2 py-0.5 rounded-full text-xs flex items-center gap-1"
                              style={{ 
                                background: `${config.color}15`,
                                color: config.color 
                              }}
                            >
                              <StatusIcon className="w-3 h-3" />
                              {config.label}
                            </span>
                          </div>
                          <p className="text-sm mb-2" style={{ color: '#64748b' }}>{exp.goal}</p>
                          <div className="flex items-center gap-6 text-sm" style={{ color: '#94a3b8' }}>
                            <span>创建时间：{formatDate(exp.created_at)}</span>
                            {exp.sample_size_per_group && (
                              <span>样本量：{exp.sample_size_per_group.toLocaleString()}/组</span>
                            )}
                            {exp.estimated_days && (
                              <span>预计时长：{exp.estimated_days}天</span>
                            )}
                          </div>
                        </div>
                        {exp.status === 'completed' && (
                          <div className="text-right" style={{ color: '#10b981' }}>
                            <p className="text-2xl font-bold">+12.5%</p>
                            <p className="text-xs" style={{ color: '#94a3b8' }}>提升效果</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
