'use client'

import { useState, useCallback } from 'react'
import { Sidebar } from '@/components/sidebar'
import { GoalInput } from '@/components/goal-input'
import { MetricSelector } from '@/components/metric-selector'
import { AudienceTargeting } from '@/components/audience-targeting'
import { DesignSummary } from '@/components/design-summary'
import { Metric } from '@/lib/supabase'
import { goalMetricMap, metricDefinitions } from '@/lib/metric-rules'
import { Sparkles, ChevronLeft, ChevronRight, Loader2, CheckCircle2, XCircle } from 'lucide-react'

const steps = [
  { id: 1, title: '实验目标', description: '设定实验目标', icon: '🎯' },
  { id: 2, title: '指标选择', description: '选择评估指标', icon: '📊' },
  { id: 3, title: '人群定向', description: '定义目标人群', icon: '👥' },
  { id: 4, title: '设计确认', description: '确认并导出', icon: '✅' },
]

export default function Home() {
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  
  // Step 1: Goal
  const [goalData, setGoalData] = useState({
    goal: '',
    goalType: '',
    businessScenario: '',
  })
  
  // Step 2: Metrics
  const [coreMetrics, setCoreMetrics] = useState<Metric[]>([])
  const [auxiliaryMetrics, setAuxiliaryMetrics] = useState<Metric[]>([])
  const [selectedCore, setSelectedCore] = useState<string | null>(null)
  const [selectedAuxiliary, setSelectedAuxiliary] = useState<string[]>([])
  const [aiSuggestion, setAiSuggestion] = useState('')
  
  // Step 3: Audience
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

  // 从规则生成指标
  const generateMetricsFromRules = useCallback((goalType: string) => {
    if (!goalType || !goalMetricMap[goalType]) return
    
    const metrics = goalMetricMap[goalType]
    
    const core: Metric[] = metrics.core.map((name, idx) => ({
      id: `core-${idx}`,
      name,
      category: 'core',
      relevanceScore: 100 - idx * 10,
      calculation: metricDefinitions[name]?.calculation || '',
      dataFields: metricDefinitions[name]?.dataFields || [],
      description: metricDefinitions[name]?.description || '',
    }))
    
    const auxiliary: Metric[] = metrics.auxiliary.map((name, idx) => ({
      id: `aux-${idx}`,
      name,
      category: 'auxiliary',
      relevanceScore: 80 - idx * 5,
      calculation: metricDefinitions[name]?.calculation || '',
      dataFields: metricDefinitions[name]?.dataFields || [],
      description: metricDefinitions[name]?.description || '',
    }))
    
    setCoreMetrics(core)
    setAuxiliaryMetrics(auxiliary)
    setAiSuggestion(`建议选择"${metrics.core[0]}"作为核心指标，同时监控"${metrics.auxiliary[0]}"以避免负面影响。`)
  }, [])

  // 调用 API 解析目标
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
        setGoalData(prev => ({
          ...prev,
          goalType: result.data.goalType || prev.goalType,
          businessScenario: result.data.businessScenario || prev.businessScenario,
        }))
        
        // 根据 AI 解析结果生成指标
        if (result.data.goalType) {
          generateMetricsFromRules(result.data.goalType)
        }
      }
    } catch (error) {
      console.error('Parse goal error:', error)
    } finally {
      setIsLoading(false)
    }
  }, [generateMetricsFromRules])

  // 处理目标变化
  const handleGoalChange = useCallback((value: typeof goalData) => {
    setGoalData(value)
    
    // 如果目标类型改变，更新指标
    if (value.goalType && value.goalType !== goalData.goalType) {
      generateMetricsFromRules(value.goalType)
    }
  }, [goalData.goalType, generateMetricsFromRules])

  // 处理目标输入完成（失焦或回车）
  const handleGoalBlur = useCallback(() => {
    if (goalData.goal && !goalData.goalType) {
      parseGoalWithAI(goalData.goal)
    }
  }, [goalData.goal, goalData.goalType, parseGoalWithAI])

  // 处理辅助指标切换
  const handleAuxiliaryToggle = useCallback((id: string) => {
    setSelectedAuxiliary(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }, [])

  // 判断是否可以继续
  const canProceed = useCallback(() => {
    switch (currentStep) {
      case 1:
        return goalData.goal.length > 0 && goalData.businessScenario.length > 0
      case 2:
        return selectedCore !== null
      case 3:
        return true
      case 4:
        return true
      default:
        return false
    }
  }, [currentStep, goalData, selectedCore])

  // 保存实验
  const saveExperiment = useCallback(async () => {
    setIsLoading(true)
    setSaveStatus('idle')
    try {
      const response = await fetch('/api/experiments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: goalData.goal.substring(0, 50),
          goal: goalData.goal,
          goalType: goalData.goalType,
          businessScenario: goalData.businessScenario,
          coreMetrics: coreMetrics.filter(m => m.id === selectedCore),
          auxiliaryMetrics: auxiliaryMetrics.filter(m => selectedAuxiliary.includes(m.id)),
          audienceConfig: audienceData,
          status: 'draft',
        }),
      })
      
      const result = await response.json()
      
      if (result.success) {
        setSaveStatus('success')
        // 自动跳转到历史页面或显示成功消息
        setTimeout(() => {
          setSaveStatus('idle')
        }, 3000)
      } else {
        setSaveStatus('error')
      }
    } catch (error) {
      console.error('Save experiment error:', error)
      setSaveStatus('error')
    } finally {
      setIsLoading(false)
    }
  }, [goalData, coreMetrics, selectedCore, auxiliaryMetrics, selectedAuxiliary, audienceData])

  const progress = (currentStep / steps.length) * 100

  return (
    <main className="min-h-screen flex bg-hmi-gradient">
      <Sidebar />
      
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
            <h1 className="text-xl font-bold" style={{ color: '#0f172a' }}>实验设计助手</h1>
            <p className="text-sm" style={{ color: '#64748b' }}>智能化的实验设计</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm" style={{ color: '#64748b' }}>当前进度</p>
              <p className="text-lg font-bold" style={{ color: '#0891b2' }}>{Math.round(progress)}%</p>
            </div>
            {/* Progress Ring */}
            <div className="relative w-14 h-14">
              <svg className="w-14 h-14" style={{ transform: 'rotate(-90deg)' }}>
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="3"
                />
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  fill="none"
                  stroke="#0891b2"
                  strokeWidth="3"
                  strokeDasharray={150.8}
                  strokeDashoffset={150.8 - (150.8 * progress) / 100}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold" style={{ color: '#0f172a' }}>{currentStep}/{steps.length}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Step Indicator */}
        <div 
          className="px-6 py-4"
          style={{ background: '#ffffff', borderBottom: '1px solid #f1f5f9' }}
        >
          <div className="flex items-center justify-center gap-2">
            {steps.map((step, idx) => (
              <div key={step.id} className="flex items-center">
                <button
                  onClick={() => setCurrentStep(step.id)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl transition-all"
                  style={{
                    background: currentStep === step.id 
                      ? '#0891b2' 
                      : currentStep > step.id 
                        ? 'rgba(16, 185, 129, 0.1)' 
                        : 'transparent',
                    color: currentStep === step.id 
                      ? '#ffffff' 
                      : currentStep > step.id 
                        ? '#10b981' 
                        : '#94a3b8',
                  }}
                >
                  <span className="text-lg">{step.icon}</span>
                  <span className="hidden sm:inline font-medium">{step.title}</span>
                </button>
                {idx < steps.length - 1 && (
                  <div 
                    className="w-8 h-0.5 mx-2"
                    style={{ 
                      background: currentStep > step.id ? '#10b981' : '#e2e8f0' 
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 bg-grid p-6 overflow-auto">
          <div className="max-w-4xl mx-auto">
            {/* Step 1: Goal Input */}
            {currentStep === 1 && (
              <div 
                className="rounded-2xl p-6 shadow-card"
                style={{ background: '#ffffff' }}
              >
                <GoalInput 
                  value={goalData}
                  onChange={handleGoalChange}
                />
              </div>
            )}

            {/* Step 2: Metric Selection */}
            {currentStep === 2 && (
              <div 
                className="rounded-2xl p-6 shadow-card"
                style={{ background: '#ffffff' }}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin" style={{ color: '#0891b2' }} />
                    <span className="ml-3" style={{ color: '#64748b' }}>AI 正在分析推荐指标...</span>
                  </div>
                ) : (
                  <MetricSelector
                    coreMetrics={coreMetrics}
                    auxiliaryMetrics={auxiliaryMetrics}
                    selectedCore={selectedCore}
                    selectedAuxiliary={selectedAuxiliary}
                    aiSuggestion={aiSuggestion}
                    onCoreSelect={setSelectedCore}
                    onAuxiliaryToggle={handleAuxiliaryToggle}
                  />
                )}
              </div>
            )}

            {/* Step 3: Audience Targeting */}
            {currentStep === 3 && (
              <div 
                className="rounded-2xl p-6 shadow-card"
                style={{ background: '#ffffff' }}
              >
                <AudienceTargeting
                  value={audienceData}
                  onChange={setAudienceData}
                />
              </div>
            )}

            {/* Step 4: Design Summary */}
            {currentStep === 4 && (
              <div 
                className="rounded-2xl p-6 shadow-card"
                style={{ background: '#ffffff' }}
              >
                <DesignSummary
                  goal={goalData.goal}
                  coreMetric={coreMetrics.find(m => m.id === selectedCore)?.name || ''}
                  auxiliaryMetrics={auxiliaryMetrics.filter(m => selectedAuxiliary.includes(m.id)).map(m => m.name)}
                  audienceConfig={audienceData}
                />
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-6">
              <button 
                className="px-6 py-3 rounded-xl text-sm flex items-center gap-2 transition-all"
                style={{ 
                  background: '#f1f5f9', 
                  color: '#64748b',
                  opacity: currentStep === 1 ? 0.5 : 1
                }}
                disabled={currentStep === 1}
                onClick={() => setCurrentStep(prev => prev - 1)}
              >
                <ChevronLeft className="w-4 h-4" />
                上一步
              </button>
              
              {currentStep < 4 ? (
                <button 
                  className="px-8 py-3 rounded-xl text-sm font-medium flex items-center gap-2 transition-all"
                  style={{ 
                    background: canProceed() ? '#0891b2' : '#e2e8f0',
                    color: canProceed() ? '#ffffff' : '#94a3b8',
                    boxShadow: canProceed() ? '0 4px 12px rgba(8, 145, 178, 0.25)' : 'none'
                  }}
                  disabled={!canProceed()}
                  onClick={() => setCurrentStep(prev => prev + 1)}
                >
                  下一步
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button 
                  className="px-8 py-3 rounded-xl text-sm font-medium flex items-center gap-2 transition-all"
                  style={{ 
                    background: saveStatus === 'success' ? '#10b981' : saveStatus === 'error' ? '#ef4444' : '#10b981',
                    color: '#ffffff',
                    boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)'
                  }}
                  onClick={saveExperiment}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      保存中...
                    </>
                  ) : saveStatus === 'success' ? (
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
        </div>

        {/* AI Assistant Footer */}
        <div 
          className="px-6 py-4"
          style={{ 
            background: 'rgba(8, 145, 178, 0.05)',
            borderTop: '1px solid rgba(8, 145, 178, 0.1)'
          }}
        >
          <div className="max-w-4xl mx-auto flex items-center gap-3">
            <div 
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'rgba(8, 145, 178, 0.15)' }}
            >
              <Sparkles className="w-4 h-4" style={{ color: '#0891b2' }} />
            </div>
            <p className="text-sm" style={{ color: '#64748b' }}>
              {currentStep === 1 && '提示：描述越具体，AI 推荐的指标越准确'}
              {currentStep === 2 && '提示：核心指标用于判断实验成败，辅助指标用于监控副作用'}
              {currentStep === 3 && '提示：选择合适的人群可以提高实验的敏感度'}
              {currentStep === 4 && '提示：确认设计后可以导出实验方案或直接保存'}
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
