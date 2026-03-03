'use client'

import { useState, useCallback, useEffect } from 'react'
import { Sidebar } from '@/components/sidebar'
import { Metric } from '@/lib/supabase'
import { goalMetricMap, metricDefinitions } from '@/lib/metric-rules'
import { 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  CheckCircle2, 
  XCircle,
  Database,
  Target,
  TrendingUp,
  Users,
  BarChart3,
  Zap,
  AlertCircle,
  FileSpreadsheet
} from 'lucide-react'

interface Dataset {
  id: string
  name: string
  columns: string[]
  rowCount: number
  experimentId?: string
  experimentName?: string
}

const steps = [
  { id: 1, title: '数据源', description: '选择实验数据', icon: '📁' },
  { id: 2, title: '实验目标', description: '设定实验目标', icon: '🎯' },
  { id: 3, title: '指标配置', description: '选择评估指标', icon: '📊' },
  { id: 4, title: '人群定向', description: '定义目标人群', icon: '👥' },
  { id: 5, title: '设计确认', description: '确认并保存', icon: '✅' },
]

export default function Home() {
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  
  // Step 1: DataSource
  const [datasets, setDatasets] = useState<Dataset[]>([])
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null)
  
  // Step 2: Goal
  const [goalData, setGoalData] = useState({
    goal: '',
    goalType: '',
    businessScenario: '',
  })
  
  // Step 3: Metrics
  const [coreMetrics, setCoreMetrics] = useState<Metric[]>([])
  const [auxiliaryMetrics, setAuxiliaryMetrics] = useState<Metric[]>([])
  const [selectedCore, setSelectedCore] = useState<string | null>(null)
  const [selectedAuxiliary, setSelectedAuxiliary] = useState<string[]>([])
  const [aiSuggestion, setAiSuggestion] = useState('')
  
  // Step 4: Audience
  const [audienceData, setAudienceData] = useState<{
    memberType: 'new' | 'old' | 'all'
    channels: string[]
    regions: string[]
    rentalMode: 'short' | 'long' | 'all'
    customStartDate?: string
    customEndDate?: string
  }>({
    memberType: 'all',
    channels: [],
    regions: [],
    rentalMode: 'all',
  })

  // Save status
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle')

  // 加载数据集
  useEffect(() => {
    const savedDatasets = localStorage.getItem('ab-test-datasets')
    if (savedDatasets) {
      const parsed = JSON.parse(savedDatasets)
      setDatasets(parsed)
    }
    
    // 同时加载演示数据集
    setDatasets(prev => [
      ...prev,
      {
        id: 'demo-orders',
        name: '订单数据_演示',
        columns: ['订单号', '会员卡号', '渠道来源', '租车模式', '实付金额', '订单状态', '转化率', '实验分组'],
        rowCount: 12543,
      },
      {
        id: 'demo-behavior',
        name: '用户行为_演示',
        columns: ['用户ID', '事件类型', '页面路径', '停留时长', '点击率', '实验分组'],
        rowCount: 89654,
      }
    ])
  }, [])

  // 根据数据源字段推荐指标
  const recommendMetricsFromDataset = useCallback((dataset: Dataset, goalType: string) => {
    if (!dataset || !goalType) return
    
    const availableFields = dataset.columns.filter(c => c !== '实验分组')
    const metrics = goalMetricMap[goalType]
    
    // 核心指标：从规则推荐中筛选数据源支持的字段
    const core: Metric[] = metrics.core
      .filter(name => {
        const def = metricDefinitions[name]
        if (!def?.dataFields) return true
        return def.dataFields.some((f: string) => availableFields.includes(f))
      })
      .map((name, idx) => ({
        id: `core-${idx}`,
        name,
        category: 'core' as const,
        relevanceScore: 100 - idx * 10,
        calculation: metricDefinitions[name]?.calculation || '',
        dataFields: metricDefinitions[name]?.dataFields?.filter((f: string) => availableFields.includes(f)) || [],
        description: metricDefinitions[name]?.description || '',
        available: true,
      }))
    
    // 辅助指标
    const auxiliary: Metric[] = metrics.auxiliary
      .filter(name => {
        const def = metricDefinitions[name]
        if (!def?.dataFields) return true
        return def.dataFields.some((f: string) => availableFields.includes(f))
      })
      .map((name, idx) => ({
        id: `aux-${idx}`,
        name,
        category: 'auxiliary' as const,
        relevanceScore: 80 - idx * 5,
        calculation: metricDefinitions[name]?.calculation || '',
        dataFields: metricDefinitions[name]?.dataFields?.filter((f: string) => availableFields.includes(f)) || [],
        description: metricDefinitions[name]?.description || '',
        available: true,
      }))
    
    // 添加数据源中已有的字段作为候选指标
    const numericFields = availableFields.filter(f => 
      ['实付金额', '停留时长', '点击率', '转化率'].includes(f)
    )
    
    numericFields.forEach((field, idx) => {
      if (!core.find(m => m.name === field) && !auxiliary.find(m => m.name === field)) {
        auxiliary.push({
          id: `field-${idx}`,
          name: field,
          category: 'auxiliary',
          relevanceScore: 60,
          calculation: '直接测量',
          dataFields: [field],
          description: `数据源字段: ${field}`,
          available: true,
        })
      }
    })
    
    setCoreMetrics(core)
    setAuxiliaryMetrics(auxiliary)
    
    if (core.length > 0) {
      setAiSuggestion(`基于数据源"${dataset.name}"的字段，建议选择"${core[0].name}"作为核心指标。数据源包含 ${availableFields.length} 个可用字段。`)
    } else {
      setAiSuggestion(`数据源字段可能不支持推荐指标，建议手动选择或上传更完整的数据。`)
    }
  }, [])

  // 解析目标
  const parseGoalWithAI = useCallback(async (userInput: string) => {
    if (!userInput) return
    
    setIsLoading(true)
    try {
      const response = await fetch('/api/parse/goal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userInput }),
      })
      
      const result = await response.json()
      
      if (result.success && result.data) {
        setGoalData({
          goal: userInput,
          goalType: result.data.goalType || 'conversion',
          businessScenario: result.data.businessScenario || '',
        })
        
        // 如果已选择数据源，基于数据源推荐指标
        if (selectedDataset) {
          recommendMetricsFromDataset(selectedDataset, result.data.goalType || 'conversion')
        }
      }
    } catch (error) {
      console.error('Parse goal error:', error)
      setGoalData({
        goal: userInput,
        goalType: 'conversion',
        businessScenario: '',
      })
    } finally {
      setIsLoading(false)
    }
  }, [selectedDataset, recommendMetricsFromDataset])

  // 保存实验
  const saveExperiment = useCallback(async () => {
    setIsLoading(true)
    setSaveStatus('idle')
    
    const experimentData = {
      id: `exp-${Date.now()}`,
      name: goalData.goal.substring(0, 50),
      goal: goalData.goal,
      goalType: goalData.goalType,
      businessScenario: goalData.businessScenario,
      coreMetrics: coreMetrics.filter(m => m.id === selectedCore),
      auxiliaryMetrics: auxiliaryMetrics.filter(m => selectedAuxiliary.includes(m.id)),
      audienceConfig: audienceData,
      datasetId: selectedDataset?.id,
      datasetName: selectedDataset?.name,
      status: 'draft',
      createdAt: new Date().toLocaleString('zh-CN'),
    }
    
    try {
      // 1. 保存到 localStorage（优先）
      const savedExperiments = localStorage.getItem('ab-test-experiments')
      const experiments = savedExperiments ? JSON.parse(savedExperiments) : []
      experiments.unshift(experimentData)
      localStorage.setItem('ab-test-experiments', JSON.stringify(experiments))
      
      // 2. 同时调用 API（如果配置了真实后端）
      const response = await fetch('/api/experiments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(experimentData),
      })
      
      const result = await response.json()
      
      if (result.success || result.isDemo) {
        setSaveStatus('success')
        setTimeout(() => setSaveStatus('idle'), 3000)
      } else {
        // API 失败但 localStorage 已保存，仍算成功
        setSaveStatus('success')
        setTimeout(() => setSaveStatus('idle'), 3000)
      }
    } catch (error) {
      console.error('Save experiment error:', error)
      // 即使 API 失败，localStorage 已保存
      setSaveStatus('success')
      setTimeout(() => setSaveStatus('idle'), 3000)
    } finally {
      setIsLoading(false)
    }
  }, [goalData, coreMetrics, selectedCore, auxiliaryMetrics, selectedAuxiliary, audienceData, selectedDataset])

  const canProceed = () => {
    switch (currentStep) {
      case 1: return selectedDataset !== null
      case 2: return goalData.goal.length >= 5
      case 3: return selectedCore !== null
      case 4: return true
      default: return true
    }
  }

  // 渲染步骤内容
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return renderDataSourceStep()
      case 2:
        return renderGoalStep()
      case 3:
        return renderMetricsStep()
      case 4:
        return renderAudienceStep()
      case 5:
        return renderSummaryStep()
      default:
        return null
    }
  }

  // Step 1: 数据源选择
  const renderDataSourceStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2" style={{ color: '#0f172a' }}>选择实验数据源</h2>
        <p style={{ color: '#64748b' }}>选择包含实验分组信息的数据集，系统将基于数据字段推荐指标</p>
      </div>

      {/* 数据集列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {datasets.map((ds) => (
          <button
            key={ds.id}
            onClick={() => setSelectedDataset(ds)}
            className={`p-5 rounded-xl text-left transition-all ${
              selectedDataset?.id === ds.id 
                ? 'ring-2 ring-[#0891b2]' 
                : 'hover:shadow-md'
            }`}
            style={{ 
              background: selectedDataset?.id === ds.id ? 'rgba(8, 145, 178, 0.05)' : '#ffffff',
              border: `1px solid ${selectedDataset?.id === ds.id ? '#0891b2' : '#f1f5f9'}`
            }}
          >
            <div className="flex items-start gap-4">
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: selectedDataset?.id === ds.id ? 'rgba(8, 145, 178, 0.1)' : '#f8fafc' }}
              >
                <Database className="w-6 h-6" style={{ color: selectedDataset?.id === ds.id ? '#0891b2' : '#94a3b8' }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold truncate" style={{ color: '#0f172a' }}>{ds.name}</h3>
                  {selectedDataset?.id === ds.id && (
                    <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: '#0891b2' }} />
                  )}
                </div>
                <p className="text-sm mb-3" style={{ color: '#64748b' }}>
                  {ds.rowCount.toLocaleString()} 行 · {ds.columns.length} 列
                </p>
                <div className="flex flex-wrap gap-1">
                  {ds.columns.slice(0, 6).map((col, i) => (
                    <span 
                      key={i}
                      className="px-2 py-0.5 rounded text-xs"
                      style={{ 
                        background: col === '实验分组' ? 'rgba(8, 145, 178, 0.1)' : '#f1f5f9',
                        color: col === '实验分组' ? '#0891b2' : '#64748b'
                      }}
                    >
                      {col}
                    </span>
                  ))}
                  {ds.columns.length > 6 && (
                    <span className="px-2 py-0.5 rounded text-xs" style={{ background: '#f1f5f9', color: '#64748b' }}>
                      +{ds.columns.length - 6}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* 上传新数据提示 */}
      <div 
        className="rounded-xl p-6 text-center"
        style={{ background: '#f8fafc', border: '1px dashed #e2e8f0' }}
      >
        <FileSpreadsheet className="w-10 h-10 mx-auto mb-3" style={{ color: '#94a3b8' }} />
        <p className="font-medium" style={{ color: '#0f172a' }}>没有合适的数据？</p>
        <p className="text-sm mt-1" style={{ color: '#64748b' }}>
          前往 <a href="/data" className="text-[#0891b2] hover:underline">数据管理</a> 上传新的数据集
        </p>
      </div>

      {/* 实验分组字段提示 */}
      {selectedDataset && !selectedDataset.columns.includes('实验分组') && (
        <div 
          className="rounded-xl p-4 flex items-start gap-3"
          style={{ background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.2)' }}
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: '#f59e0b' }} />
          <div>
            <p className="font-medium" style={{ color: '#f59e0b' }}>数据集缺少"实验分组"字段</p>
            <p className="text-sm mt-1" style={{ color: '#64748b' }}>
              实验数据需要包含"实验分组"列（值：A/B）才能进行对比分析
            </p>
          </div>
        </div>
      )}
    </div>
  )

  // Step 2: 实验目标
  const renderGoalStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2" style={{ color: '#0f172a' }}>设定实验目标</h2>
        <p style={{ color: '#64748b' }}>描述你想通过实验验证什么，AI 将自动解析目标类型</p>
      </div>

      {/* 已选数据源 */}
      {selectedDataset && (
        <div 
          className="rounded-xl p-4 flex items-center gap-3"
          style={{ background: 'rgba(8, 145, 178, 0.05)', border: '1px solid rgba(8, 145, 178, 0.1)' }}
        >
          <Database className="w-5 h-5" style={{ color: '#0891b2' }} />
          <div>
            <p className="text-sm font-medium" style={{ color: '#0f172a' }}>数据源: {selectedDataset.name}</p>
            <p className="text-xs" style={{ color: '#64748b' }}>
              可用字段: {selectedDataset.columns.filter(c => c !== '实验分组').join(', ')}
            </p>
          </div>
        </div>
      )}

      {/* 目标输入 */}
      <div>
        <label className="block text-sm font-medium mb-2" style={{ color: '#0f172a' }}>
          实验目标描述
        </label>
        <textarea
          className="w-full p-4 rounded-xl resize-none"
          style={{ 
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            color: '#0f172a'
          }}
          rows={4}
          placeholder="例如：测试新的首页设计能否提高新会员的首单转化率..."
          value={goalData.goal}
          onChange={(e) => setGoalData(prev => ({ ...prev, goal: e.target.value }))}
          onBlur={() => goalData.goal.length >= 5 && parseGoalWithAI(goalData.goal)}
        />
      </div>

      {/* AI 解析结果 */}
      {goalData.goalType && (
        <div 
          className="rounded-xl p-4"
          style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4" style={{ color: '#0891b2' }} />
            <span className="text-sm font-medium" style={{ color: '#0f172a' }}>AI 识别结果</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs" style={{ color: '#64748b' }}>目标类型</p>
              <p className="font-medium" style={{ color: '#0f172a' }}>
                {goalData.goalType === 'conversion' ? '转化提升' : 
                 goalData.goalType === 'revenue' ? '收入增长' : 
                 goalData.goalType === 'retention' ? '留存改善' : goalData.goalType}
              </p>
            </div>
            <div>
              <p className="text-xs" style={{ color: '#64748b' }}>业务场景</p>
              <p className="font-medium" style={{ color: '#0f172a' }}>
                {goalData.businessScenario || '通用'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )

  // Step 3: 指标选择
  const renderMetricsStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2" style={{ color: '#0f172a' }}>配置评估指标</h2>
        <p style={{ color: '#64748b' }}>基于数据源字段推荐的指标，选择核心指标和辅助指标</p>
      </div>

      {/* AI 建议 */}
      {aiSuggestion && (
        <div 
          className="rounded-xl p-4 flex items-start gap-3"
          style={{ background: 'rgba(8, 145, 178, 0.05)', border: '1px solid rgba(8, 145, 178, 0.1)' }}
        >
          <Sparkles className="w-5 h-5 shrink-0 mt-0.5" style={{ color: '#0891b2' }} />
          <p className="text-sm" style={{ color: '#0f172a' }}>{aiSuggestion}</p>
        </div>
      )}

      {/* 核心指标 */}
      <div>
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2" style={{ color: '#0f172a' }}>
          <Target className="w-4 h-4" style={{ color: '#0891b2' }} />
          核心指标（必选）
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {coreMetrics.map((metric) => (
            <button
              key={metric.id}
              onClick={() => setSelectedCore(metric.id)}
              className={`p-4 rounded-xl text-left transition-all ${
                selectedCore === metric.id ? 'ring-2 ring-[#0891b2]' : ''
              }`}
              style={{ 
                background: selectedCore === metric.id ? 'rgba(8, 145, 178, 0.05)' : '#ffffff',
                border: `1px solid ${selectedCore === metric.id ? '#0891b2' : '#f1f5f9'}`
              }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium" style={{ color: '#0f172a' }}>{metric.name}</span>
                {selectedCore === metric.id && (
                  <CheckCircle2 className="w-5 h-5" style={{ color: '#0891b2' }} />
                )}
              </div>
              <p className="text-xs" style={{ color: '#64748b' }}>{metric.description}</p>
              {metric.dataFields && metric.dataFields.length > 0 && (
                <div className="flex gap-1 mt-2 flex-wrap">
                  {metric.dataFields.map((f, i) => (
                    <span key={i} className="px-1.5 py-0.5 rounded text-xs" style={{ background: '#f1f5f9', color: '#64748b' }}>
                      {f}
                    </span>
                  ))}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 辅助指标 */}
      <div>
        <h3 className="text-sm font-medium mb-3 flex items-center gap-2" style={{ color: '#0f172a' }}>
          <TrendingUp className="w-4 h-4" style={{ color: '#0891b2' }} />
          辅助指标（可选多个）
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {auxiliaryMetrics.map((metric) => (
            <button
              key={metric.id}
              onClick={() => {
                setSelectedAuxiliary(prev => 
                  prev.includes(metric.id) 
                    ? prev.filter(id => id !== metric.id)
                    : [...prev, metric.id]
                )
              }}
              className={`p-4 rounded-xl text-left transition-all ${
                selectedAuxiliary.includes(metric.id) ? 'ring-2 ring-[#0891b2]' : ''
              }`}
              style={{ 
                background: selectedAuxiliary.includes(metric.id) ? 'rgba(8, 145, 178, 0.05)' : '#ffffff',
                border: `1px solid ${selectedAuxiliary.includes(metric.id) ? '#0891b2' : '#f1f5f9'}`
              }}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium" style={{ color: '#0f172a' }}>{metric.name}</span>
                {selectedAuxiliary.includes(metric.id) && (
                  <CheckCircle2 className="w-5 h-5" style={{ color: '#0891b2' }} />
                )}
              </div>
              <p className="text-xs" style={{ color: '#64748b' }}>{metric.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  // Step 4: 人群定向
  const renderAudienceStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2" style={{ color: '#0f172a' }}>定义目标人群</h2>
        <p style={{ color: '#64748b' }}>设置实验参与者的筛选条件</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 会员类型 */}
        <div 
          className="p-5 rounded-xl"
          style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
        >
          <h3 className="font-medium mb-3" style={{ color: '#0f172a' }}>会员类型</h3>
          <div className="flex gap-2">
            {[
              { key: 'all', label: '全部' },
              { key: 'new', label: '新会员' },
              { key: 'old', label: '老会员' },
            ].map(opt => (
              <button
                key={opt.key}
                onClick={() => setAudienceData(prev => ({ ...prev, memberType: opt.key as any }))}
                className="flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all"
                style={{ 
                  background: audienceData.memberType === opt.key ? '#0891b2' : '#f8fafc',
                  color: audienceData.memberType === opt.key ? '#ffffff' : '#64748b'
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 租车模式 */}
        <div 
          className="p-5 rounded-xl"
          style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
        >
          <h3 className="font-medium mb-3" style={{ color: '#0f172a' }}>租车模式</h3>
          <div className="flex gap-2">
            {[
              { key: 'all', label: '全部' },
              { key: 'short', label: '短租' },
              { key: 'long', label: '长租' },
            ].map(opt => (
              <button
                key={opt.key}
                onClick={() => setAudienceData(prev => ({ ...prev, rentalMode: opt.key as any }))}
                className="flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all"
                style={{ 
                  background: audienceData.rentalMode === opt.key ? '#0891b2' : '#f8fafc',
                  color: audienceData.rentalMode === opt.key ? '#ffffff' : '#64748b'
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 数据源信息 */}
      {selectedDataset && (
        <div 
          className="rounded-xl p-4"
          style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4" style={{ color: '#0891b2' }} />
            <span className="text-sm font-medium" style={{ color: '#0f172a' }}>数据源预览</span>
          </div>
          <p className="text-sm" style={{ color: '#64748b' }}>
            数据集 "{selectedDataset.name}" 包含 {selectedDataset.rowCount.toLocaleString()} 条记录，
            可直接用于实验分析
          </p>
        </div>
      )}
    </div>
  )

  // Step 5: 设计确认
  const renderSummaryStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div 
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: 'rgba(16, 185, 129, 0.1)' }}
        >
          <CheckCircle2 className="w-8 h-8" style={{ color: '#10b981' }} />
        </div>
        <h2 className="text-2xl font-bold mb-2" style={{ color: '#0f172a' }}>实验设计完成</h2>
        <p style={{ color: '#64748b' }}>确认配置后保存实验</p>
      </div>

      {/* 设计摘要 */}
      <div 
        className="rounded-xl p-6"
        style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid #f1f5f9' }}>
            <span className="text-sm" style={{ color: '#64748b' }}>数据源</span>
            <span className="font-medium" style={{ color: '#0f172a' }}>{selectedDataset?.name}</span>
          </div>
          <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid #f1f5f9' }}>
            <span className="text-sm" style={{ color: '#64748b' }}>实验目标</span>
            <span className="font-medium" style={{ color: '#0f172a' }}>{goalData.goal.substring(0, 30)}...</span>
          </div>
          <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid #f1f5f9' }}>
            <span className="text-sm" style={{ color: '#64748b' }}>核心指标</span>
            <span className="font-medium" style={{ color: '#0f172a' }}>
              {coreMetrics.find(m => m.id === selectedCore)?.name}
            </span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm" style={{ color: '#64748b' }}>辅助指标</span>
            <span className="font-medium" style={{ color: '#0f172a' }}>
              {selectedAuxiliary.length > 0 
                ? auxiliaryMetrics.filter(m => selectedAuxiliary.includes(m.id)).map(m => m.name).join(', ')
                : '无'}
            </span>
          </div>
        </div>
      </div>

      {/* 实验建议 */}
      <div 
        className="rounded-xl p-4"
        style={{ background: 'rgba(8, 145, 178, 0.05)', border: '1px solid rgba(8, 145, 178, 0.1)' }}
      >
        <div className="flex items-center gap-2 mb-2">
          <BarChart3 className="w-4 h-4" style={{ color: '#0891b2' }} />
          <span className="text-sm font-medium" style={{ color: '#0891b2' }}>实验建议</span>
        </div>
        <ul className="text-sm space-y-1" style={{ color: '#64748b' }}>
          <li>• 数据源已包含实验分组字段，可直接进行分析</li>
          <li>• 建议样本量 ≥ 1000/组 以确保统计显著性</li>
          <li>• 保存后可在"结果分析"页面查看分析结果</li>
        </ul>
      </div>
    </div>
  )

  return (
    <main className="min-h-screen flex bg-hmi-gradient">
      <Sidebar activePath="/" />
      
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
            <h1 className="text-xl font-bold" style={{ color: '#0f172a' }}>实验设计</h1>
            <p className="text-sm" style={{ color: '#64748b' }}>基于数据源设计 AB 测试实验</p>
          </div>
          <div 
            className="flex items-center gap-2 px-4 py-2 rounded-lg"
            style={{ background: 'rgba(8, 145, 178, 0.1)' }}
          >
            <Sparkles className="w-4 h-4" style={{ color: '#0891b2' }} />
            <span className="text-sm font-medium" style={{ color: '#0891b2' }}>AI 辅助设计</span>
          </div>
        </header>

        {/* Step Navigation */}
        <div 
          className="px-6 py-4"
          style={{ background: '#ffffff', borderBottom: '1px solid #f1f5f9' }}
        >
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => step.id < currentStep && setCurrentStep(step.id)}
                  className={`flex items-center gap-2 ${
                    step.id < currentStep ? 'cursor-pointer' : 'cursor-default'
                  }`}
                  disabled={step.id > currentStep}
                >
                  <div 
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                      step.id === currentStep 
                        ? 'text-white' 
                        : step.id < currentStep 
                          ? '' 
                          : ''
                    }`}
                    style={{ 
                      background: step.id === currentStep 
                        ? '#0891b2' 
                        : step.id < currentStep 
                          ? 'rgba(8, 145, 178, 0.1)' 
                          : '#f1f5f9',
                      color: step.id <= currentStep ? (step.id === currentStep ? '#ffffff' : '#0891b2') : '#94a3b8'
                    }}
                  >
                    {step.icon}
                  </div>
                  <div className="hidden md:block text-left">
                    <p 
                      className="text-sm font-medium"
                      style={{ color: step.id <= currentStep ? '#0f172a' : '#94a3b8' }}
                    >
                      {step.title}
                    </p>
                    <p 
                      className="text-xs"
                      style={{ color: step.id <= currentStep ? '#64748b' : '#94a3b8' }}
                    >
                      {step.description}
                    </p>
                  </div>
                </button>
                {index < steps.length - 1 && (
                  <div 
                    className="w-12 md:w-24 h-0.5 mx-2"
                    style={{ background: step.id < currentStep ? '#0891b2' : '#e2e8f0' }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 bg-grid p-6 overflow-auto">
          <div className="max-w-4xl mx-auto">
            <div 
              className="rounded-2xl p-8"
              style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
            >
              {renderStepContent()}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div 
          className="h-20 flex items-center justify-between px-6"
          style={{ 
            background: '#ffffff',
            borderTop: '1px solid #f1f5f9'
          }}
        >
          <button
            className={`px-6 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 ${
              currentStep === 1 ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            style={{ 
              background: '#f1f5f9',
              color: '#64748b'
            }}
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
          >
            <ChevronLeft className="w-4 h-4" />
            上一步
          </button>

          {currentStep < 5 ? (
            <button
              className="px-6 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2"
              style={{ 
                background: canProceed() ? '#0891b2' : '#94a3b8',
                color: '#ffffff'
              }}
              onClick={() => setCurrentStep(prev => prev + 1)}
              disabled={!canProceed()}
            >
              下一步
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : isLoading ? (
            <button 
              className="px-8 py-3 rounded-xl text-sm font-medium flex items-center gap-2"
              style={{ background: '#94a3b8', color: '#ffffff' }}
              disabled
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              保存中...
            </button>
          ) : (
            <button 
              className="px-8 py-3 rounded-xl text-sm font-medium flex items-center gap-2"
              style={{ 
                background: saveStatus === 'success' ? '#10b981' : saveStatus === 'error' ? '#ef4444' : '#10b981',
                color: '#ffffff'
              }}
              onClick={saveExperiment}
              disabled={isLoading}
            >
              {saveStatus === 'success' ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  保存成功
                </>
              ) : saveStatus === 'error' ? (
                <>
                  <XCircle className="w-4 h-4" />
                  保存失败
                </>
              ) : (
                '保存实验设计'
              )}
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
