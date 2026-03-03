'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/sidebar'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Calculator,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Download,
  Share2,
  Zap,
  Target,
  Users,
  Clock
} from 'lucide-react'

interface ExperimentResult {
  id: string
  name: string
  status: 'completed' | 'running' | 'draft'
  coreMetric: string
  controlValue: number
  treatmentValue: number
  improvement: number
  pValue: number
  confidence: number
  sampleSize: number
  startDate: string
  endDate: string
}

const mockResults: ExperimentResult[] = [
  {
    id: '1',
    name: '首页改版测试',
    status: 'completed',
    coreMetric: '转化率',
    controlValue: 12.5,
    treatmentValue: 14.8,
    improvement: 18.4,
    pValue: 0.003,
    confidence: 95,
    sampleSize: 4000,
    startDate: '2026-02-20',
    endDate: '2026-02-27'
  },
  {
    id: '2',
    name: '定价策略优化',
    status: 'completed',
    coreMetric: '客单价',
    controlValue: 320,
    treatmentValue: 345,
    improvement: 7.8,
    pValue: 0.021,
    confidence: 90,
    sampleSize: 3500,
    startDate: '2026-02-15',
    endDate: '2026-02-22'
  },
  {
    id: '3',
    name: '推送消息优化',
    status: 'running',
    coreMetric: '点击率',
    controlValue: 8.2,
    treatmentValue: 9.1,
    improvement: 11.0,
    pValue: 0.08,
    confidence: 78,
    sampleSize: 2100,
    startDate: '2026-03-01',
    endDate: '2026-03-08'
  }
]

function StatCard({ 
  icon: Icon, 
  label, 
  value, 
  accent = false 
}: { 
  icon: React.ElementType
  label: string
  value: string | number
  accent?: boolean
}) {
  return (
    <div 
      className="p-4 rounded-xl shadow-card"
      style={{ 
        background: accent ? 'rgba(8, 145, 178, 0.08)' : '#ffffff',
        border: accent ? '1px solid rgba(8, 145, 178, 0.2)' : '1px solid #f1f5f9'
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4" style={{ color: accent ? '#0891b2' : '#94a3b8' }} />
        <span className="text-xs" style={{ color: '#64748b' }}>{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span 
          className="text-2xl font-bold"
          style={{ color: accent ? '#0891b2' : '#0f172a' }}
        >
          {value}
        </span>
      </div>
    </div>
  )
}

function ResultCard({ result }: { result: ExperimentResult }) {
  const isSignificant = result.pValue < 0.05
  const isPositive = result.improvement > 0
  
  return (
    <div 
      className="rounded-2xl p-6 transition-all card-hover"
      style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ 
              background: result.status === 'completed' 
                ? 'rgba(16, 185, 129, 0.1)' 
                : 'rgba(245, 158, 11, 0.1)'
            }}
          >
            {result.status === 'completed' ? (
              <CheckCircle2 
                className="w-6 h-6" 
                style={{ color: isSignificant ? '#10b981' : '#94a3b8' }} 
              />
            ) : (
              <Clock className="w-6 h-6" style={{ color: '#f59e0b' }} />
            )}
          </div>
          <div>
            <h3 className="font-semibold" style={{ color: '#0f172a' }}>{result.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span 
                className="px-2 py-0.5 rounded text-xs"
                style={{ 
                  background: result.status === 'completed' 
                    ? 'rgba(16, 185, 129, 0.1)' 
                    : 'rgba(245, 158, 11, 0.1)',
                  color: result.status === 'completed' ? '#10b981' : '#f59e0b'
                }}
              >
                {result.status === 'completed' ? '已完成' : '进行中'}
              </span>
              <span className="text-xs" style={{ color: '#94a3b8' }}>
                {result.startDate} - {result.endDate}
              </span>
            </div>
          </div>
        </div>
        
        {result.status === 'completed' && (
          <div 
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg"
            style={{ 
              background: isSignificant 
                ? isPositive 
                  ? 'rgba(16, 185, 129, 0.1)' 
                  : 'rgba(239, 68, 68, 0.1)'
                : '#f1f5f9',
              color: isSignificant 
                ? isPositive ? '#10b981' : '#ef4444'
                : '#64748b'
            }}
          >
            {isPositive ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            <span className="font-bold">
              {isPositive ? '+' : ''}{result.improvement.toFixed(1)}%
            </span>
          </div>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div 
          className="p-3 rounded-lg"
          style={{ background: '#f8fafc' }}
        >
          <p className="text-xs mb-1" style={{ color: '#64748b' }}>对照组</p>
          <p className="text-lg font-bold" style={{ color: '#0f172a' }}>
            {result.controlValue}{result.coreMetric.includes('率') || result.coreMetric.includes('比') ? '%' : ''}
          </p>
        </div>
        <div 
          className="p-3 rounded-lg"
          style={{ background: 'rgba(8, 145, 178, 0.08)' }}
        >
          <p className="text-xs mb-1" style={{ color: '#64748b' }}>实验组</p>
          <p className="text-lg font-bold" style={{ color: '#0891b2' }}>
            {result.treatmentValue}{result.coreMetric.includes('率') || result.coreMetric.includes('比') ? '%' : ''}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between text-xs mb-4" style={{ color: '#94a3b8' }}>
        <span className="flex items-center gap-1">
          <Users className="w-3 h-3" />
          {result.sampleSize.toLocaleString()} 样本/组
        </span>
        <span className="flex items-center gap-1">
          <Target className="w-3 h-3" />
          {result.coreMetric}
        </span>
        <span className="flex items-center gap-1">
          <Zap className="w-3 h-3" />
          p = {result.pValue.toFixed(3)}
        </span>
      </div>

      {/* Significance Indicator */}
      {result.status === 'completed' && (
        <div 
          className="p-3 rounded-lg"
          style={{ 
            background: isSignificant 
              ? 'rgba(16, 185, 129, 0.1)' 
              : 'rgba(245, 158, 11, 0.1)',
            border: `1px solid ${isSignificant ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`
          }}
        >
          <div className="flex items-center gap-2">
            {isSignificant ? (
              <>
                <CheckCircle2 className="w-4 h-4" style={{ color: '#10b981' }} />
                <span className="text-sm" style={{ color: '#10b981' }}>统计显著 (置信度 {result.confidence}%)</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4" style={{ color: '#f59e0b' }} />
                <span className="text-sm" style={{ color: '#f59e0b' }}>暂不显著，建议继续收集数据</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Running Status */}
      {result.status === 'running' && (
        <div 
          className="p-3 rounded-lg"
          style={{ background: 'rgba(8, 145, 178, 0.08)', border: '1px solid rgba(8, 145, 178, 0.2)' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm" style={{ color: '#0891b2' }}>实验进行中</span>
            <span className="text-xs" style={{ color: '#94a3b8' }}>预计还需 5 天</span>
          </div>
          <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: '#e2e8f0' }}>
            <div className="h-full w-3/5 rounded-full" style={{ background: '#0891b2' }} />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 mt-4">
        <button 
          className="flex-1 px-4 py-2 rounded-lg text-sm flex items-center justify-center gap-2"
          style={{ background: '#f1f5f9', color: '#64748b' }}
        >
          <Calculator className="w-4 h-4" />
          详细分析
        </button>
        <button 
          className="px-3 py-2 rounded-lg"
          style={{ background: '#f1f5f9' }}
        >
          <Download className="w-4 h-4" style={{ color: '#64748b' }} />
        </button>
        <button 
          className="px-3 py-2 rounded-lg"
          style={{ background: '#f1f5f9' }}
        >
          <Share2 className="w-4 h-4" style={{ color: '#64748b' }} />
        </button>
      </div>
    </div>
  )
}

export default function AnalysisPage() {
  const [results] = useState<ExperimentResult[]>(mockResults)
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'completed' | 'running'>('all')

  const filteredResults = results.filter(r => 
    selectedFilter === 'all' ? true : r.status === selectedFilter
  )

  const completedCount = results.filter(r => r.status === 'completed').length
  const runningCount = results.filter(r => r.status === 'running').length
  const significantCount = results.filter(r => r.status === 'completed' && r.pValue < 0.05).length

  return (
    <main className="min-h-screen flex bg-hmi-gradient">
      <Sidebar activePath="/analysis" />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header 
          className="h-16 flex items-center justify-between px-6"
          style={{ 
            background: '#ffffff',
            borderBottom: '1px solid #f1f5f9'
          }}
        >
          <div>
            <h1 className="text-xl font-bold" style={{ color: '#0f172a' }}>结果分析</h1>
            <p className="text-sm" style={{ color: '#64748b' }}>AB测试实验结果统计分析</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              className="px-4 py-2 rounded-lg text-sm flex items-center gap-2"
              style={{ background: '#f1f5f9', color: '#64748b' }}
            >
              <RefreshCw className="w-4 h-4" />
              刷新
            </button>
            <button 
              className="px-4 py-2 rounded-lg text-sm font-medium"
              style={{ background: '#0891b2', color: '#ffffff' }}
            >
              <Download className="w-4 h-4 inline mr-2" />
              导出报告
            </button>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 bg-grid p-6 overflow-auto">
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* Stats Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={BarChart3} label="总实验数" value={results.length} accent />
              <StatCard icon={CheckCircle2} label="已完成" value={completedCount} />
              <StatCard icon={Clock} label="进行中" value={runningCount} />
              <StatCard icon={TrendingUp} label="显著结果" value={significantCount} />
            </div>

            {/* Filter & Results */}
            <div 
              className="rounded-2xl p-6 shadow-card"
              style={{ background: '#ffffff' }}
            >
              {/* Filter Tabs */}
              <div className="flex items-center gap-2 mb-6">
                {(['all', 'completed', 'running'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setSelectedFilter(filter)}
                    className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                    style={{ 
                      background: selectedFilter === filter ? '#0891b2' : '#f1f5f9',
                      color: selectedFilter === filter ? '#ffffff' : '#64748b'
                    }}
                  >
                    {filter === 'all' ? '全部' : filter === 'completed' ? '已完成' : '进行中'}
                  </button>
                ))}
              </div>

              {/* Results Grid */}
              {filteredResults.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 mx-auto mb-4" style={{ color: '#94a3b8' }} />
                  <p style={{ color: '#94a3b8' }}>暂无实验数据</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {filteredResults.map((result) => (
                    <ResultCard key={result.id} result={result} />
                  ))}
                </div>
              )}
            </div>

            {/* Analysis Tips */}
            <div 
              className="rounded-2xl p-6 shadow-card"
              style={{ background: '#ffffff' }}
            >
              <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: '#0f172a' }}>
                <Zap className="w-5 h-5" style={{ color: '#0891b2' }} />
                分析建议
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div 
                  className="p-4 rounded-xl"
                  style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}
                >
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                    style={{ background: 'rgba(16, 185, 129, 0.1)' }}
                  >
                    <CheckCircle2 className="w-4 h-4" style={{ color: '#10b981' }} />
                  </div>
                  <h4 className="font-medium mb-1" style={{ color: '#0f172a' }}>统计显著性</h4>
                  <p className="text-xs" style={{ color: '#94a3b8' }}>
                    当 p &lt; 0.05 时，结果具有统计显著性，可放心决策
                  </p>
                </div>
                <div 
                  className="p-4 rounded-xl"
                  style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}
                >
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                    style={{ background: 'rgba(245, 158, 11, 0.1)' }}
                  >
                    <AlertCircle className="w-4 h-4" style={{ color: '#f59e0b' }} />
                  </div>
                  <h4 className="font-medium mb-1" style={{ color: '#0f172a' }}>样本量</h4>
                  <p className="text-xs" style={{ color: '#94a3b8' }}>
                    确保每组样本量 &gt; 1000，以提高检验效能
                  </p>
                </div>
                <div 
                  className="p-4 rounded-xl"
                  style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}
                >
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                    style={{ background: 'rgba(8, 145, 178, 0.1)' }}
                  >
                    <TrendingUp className="w-4 h-4" style={{ color: '#0891b2' }} />
                  </div>
                  <h4 className="font-medium mb-1" style={{ color: '#0f172a' }}>效果量</h4>
                  <p className="text-xs" style={{ color: '#94a3b8' }}>
                    关注实际提升幅度，不仅看统计显著性
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
