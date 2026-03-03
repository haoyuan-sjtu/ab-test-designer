'use client'

import { useState, useEffect } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Lightbulb, Target, Sparkles } from 'lucide-react'

interface GoalInputProps {
  value: {
    goal: string
    goalType: string
    businessScenario: string
  }
  onChange: (value: GoalInputProps['value']) => void
}

const goalTypes = [
  { id: 'conversion', label: '提升转化', emoji: '📈', color: 'from-cyan-500 to-blue-500' },
  { id: 'retention', label: '降低流失', emoji: '🔄', color: 'from-green-500 to-emerald-500' },
  { id: 'revenue', label: '增加收入', emoji: '💰', color: 'from-yellow-500 to-orange-500' },
  { id: 'experience', label: '优化体验', emoji: '✨', color: 'from-purple-500 to-pink-500' },
]

const scenarios = [
  { id: 'new_feature', label: '新功能上线', icon: '🚀' },
  { id: 'ui_redesign', label: '界面改版', icon: '🎨' },
  { id: 'pricing', label: '定价策略', icon: '💵' },
  { id: 'campaign', label: '活动运营', icon: '📢' },
  { id: 'process_optimization', label: '流程优化', icon: '⚡' },
  { id: 'other', label: '其他', icon: '📝' },
]

export function GoalInput({ value, onChange }: GoalInputProps) {
  const [inputValue, setInputValue] = useState(value.goal)

  useEffect(() => {
    setInputValue(value.goal)
  }, [value.goal])

  const handleQuickSelect = (goalType: string) => {
    const goalText = {
      conversion: '提升用户下单转化率',
      retention: '降低用户流失率',
      revenue: '提升用户收入贡献',
      experience: '优化用户使用体验',
    }[goalType] || ''

    setInputValue(goalText)
    onChange({ ...value, goal: goalText, goalType })
  }

  return (
    <div className="space-y-8">
      {/* Goal Input Section */}
      <div>
        <Label className="text-lg font-semibold flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Target className="w-4 h-4 text-primary" />
          </div>
          实验目标
        </Label>
        <Textarea
          placeholder="描述你想通过这个实验达成的目标，例如：提升新会员的首单转化率..."
          className="min-h-[120px] bg-white/5 border-border/50 focus:border-primary/50 focus:ring-primary/20 placeholder:text-muted-foreground/50 resize-none"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value)
            onChange({ ...value, goal: e.target.value })
          }}
        />
      </div>

      {/* Quick Select */}
      <div>
        <Label className="text-sm text-muted-foreground flex items-center gap-2 mb-3">
          <Lightbulb className="w-4 h-4 text-primary" />
          快速选择目标类型
        </Label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {goalTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => handleQuickSelect(type.id)}
              className={`p-4 rounded-xl text-left transition-all duration-300 ${
                value.goalType === type.id
                  ? 'glass-card border-primary/50 glow-cyan'
                  : 'glass border-border/30 hover:border-primary/30 glass-hover'
              }`}
            >
              <span className="text-2xl">{type.emoji}</span>
              <p className={`mt-2 font-medium ${
                value.goalType === type.id ? 'text-primary' : 'text-foreground'
              }`}>
                {type.label}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Business Scenario */}
      <div>
        <Label className="text-lg font-semibold flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          业务场景
        </Label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {scenarios.map((scenario) => (
            <button
              key={scenario.id}
              onClick={() => onChange({ ...value, businessScenario: scenario.id })}
              className={`p-4 rounded-xl text-left transition-all duration-300 flex items-center gap-3 ${
                value.businessScenario === scenario.id
                  ? 'glass-card border-primary/50 glow-cyan'
                  : 'glass border-border/30 hover:border-primary/30 glass-hover'
              }`}
            >
              <span className="text-xl">{scenario.icon}</span>
              <span className={`font-medium ${
                value.businessScenario === scenario.id ? 'text-primary' : ''
              }`}>
                {scenario.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
