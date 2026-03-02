'use client'

import { useState } from 'react'
import { StepWizard } from '@/components/step-wizard'
import { GoalInput } from '@/components/goal-input'
import { MetricSelector } from '@/components/metric-selector'
import { AudienceTargeting } from '@/components/audience-targeting'
import { DesignSummary } from '@/components/design-summary'
import { Metric } from '@/lib/supabase'
import { goalMetricMap, metricDefinitions } from '@/lib/metric-rules'

const steps = [
  { id: 1, title: '实验目标', description: '设定实验目标' },
  { id: 2, title: '指标选择', description: '选择评估指标' },
  { id: 3, title: '人群定向', description: '定义目标人群' },
  { id: 4, title: '设计确认', description: '确认并导出' },
]

export default function Home() {
  const [currentStep, setCurrentStep] = useState(1)
  const [goalData, setGoalData] = useState({
    goal: '',
    goalType: '',
    businessScenario: '',
  })
  const [coreMetrics, setCoreMetrics] = useState<Metric[]>([])
  const [auxiliaryMetrics, setAuxiliaryMetrics] = useState<Metric[]>([])
  const [selectedCore, setSelectedCore] = useState<string | null>(null)
  const [selectedAuxiliary, setSelectedAuxiliary] = useState<string[]>([])
  const [aiSuggestion, setAiSuggestion] = useState('')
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

  // 当目标改变时更新推荐指标
  const updateMetrics = (goalType: string) => {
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
    setAiSuggestion(`建议关注"${metrics.core[0]}"作为核心指标，同时监控"${metrics.auxiliary[0]}"以避免负面影响。`)
  }

  const handleGoalChange = (value: typeof goalData) => {
    setGoalData(value)
    if (value.goalType) {
      updateMetrics(value.goalType)
    }
  }

  const handleAuxiliaryToggle = (id: string) => {
    setSelectedAuxiliary((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const canProceed = () => {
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
  }

  const selectedCoreMetric = coreMetrics.find((m) => m.id === selectedCore) || null
  const selectedAuxMetrics = auxiliaryMetrics.filter((m) => selectedAuxiliary.includes(m.id))

  const experimentData = {
    name: goalData.goal.slice(0, 20) + '...',
    goal: goalData.goal,
    businessScenario: goalData.businessScenario,
    coreMetric: selectedCoreMetric,
    auxiliaryMetrics: selectedAuxMetrics,
    audienceConfig: audienceData,
    sampleSize: 2000,
    estimatedDays: 7,
  }

  return (
    <main className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-2">AB 测试设计助手</h1>
        <p className="text-center text-muted-foreground mb-8">
          智能化的实验设计，让数据驱动决策更简单
        </p>

        <StepWizard
          steps={steps}
          currentStep={currentStep}
          onStepChange={setCurrentStep}
          canProceed={canProceed()}
        >
          {currentStep === 1 && (
            <GoalInput value={goalData} onChange={handleGoalChange} />
          )}
          {currentStep === 2 && (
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
          {currentStep === 3 && (
            <AudienceTargeting value={audienceData} onChange={setAudienceData} />
          )}
          {currentStep === 4 && (
            <DesignSummary
              experiment={experimentData}
              onExportPDF={() => alert('导出 PDF 功能待实现')}
              onCopyConfig={() => {
                navigator.clipboard.writeText(JSON.stringify(experimentData, null, 2))
                alert('配置已复制到剪贴板')
              }}
              onSave={() => alert('保存功能待实现')}
            />
          )}
        </StepWizard>
      </div>
    </main>
  )
}
