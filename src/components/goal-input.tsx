'use client'

import { useState, useEffect } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Lightbulb, Target } from 'lucide-react'

interface GoalInputProps {
  value: {
    goal: string
    goalType: string
    businessScenario: string
  }
  onChange: (value: GoalInputProps['value']) => void
}

const goalTypes = [
  { id: 'conversion', label: '提升转化', emoji: '📈' },
  { id: 'retention', label: '降低流失', emoji: '🔄' },
  { id: 'revenue', label: '增加收入', emoji: '💰' },
  { id: 'experience', label: '优化体验', emoji: '✨' },
]

const scenarios = [
  { id: 'new_feature', label: '新功能上线' },
  { id: 'ui_redesign', label: '界面改版' },
  { id: 'pricing', label: '定价策略' },
  { id: 'campaign', label: '活动运营' },
  { id: 'process_optimization', label: '流程优化' },
  { id: 'other', label: '其他' },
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
    <div className="space-y-6">
      <div>
        <Label className="text-lg font-semibold flex items-center gap-2">
          <Target className="w-5 h-5" />
          你想通过这个实验达成什么目标？
        </Label>
        <Textarea
          placeholder="例如：提升新会员的首单转化率..."
          className="mt-3 min-h-[100px]"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value)
            onChange({ ...value, goal: e.target.value })
          }}
        />
      </div>

      <div>
        <Label className="text-sm text-muted-foreground flex items-center gap-1">
          <Lightbulb className="w-4 h-4" />
          快速选择
        </Label>
        <div className="flex flex-wrap gap-2 mt-2">
          {goalTypes.map((type) => (
            <Button
              key={type.id}
              variant={value.goalType === type.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleQuickSelect(type.id)}
            >
              {type.emoji} {type.label}
            </Button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-lg font-semibold">业务场景</Label>
        <RadioGroup
          value={value.businessScenario}
          onValueChange={(v) => onChange({ ...value, businessScenario: v })}
          className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3"
        >
          {scenarios.map((scenario) => (
            <div key={scenario.id} className="flex items-center space-x-2">
              <RadioGroupItem value={scenario.id} id={scenario.id} />
              <Label htmlFor={scenario.id} className="cursor-pointer">
                {scenario.label}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>
    </div>
  )
}
