'use client'

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Metric } from '@/lib/supabase'
import { BarChart3, Info, Sparkles } from 'lucide-react'

interface MetricSelectorProps {
  coreMetrics: Metric[]
  auxiliaryMetrics: Metric[]
  selectedCore: string | null
  selectedAuxiliary: string[]
  aiSuggestion: string
  onCoreSelect: (id: string) => void
  onAuxiliaryToggle: (id: string) => void
}

export function MetricSelector({
  coreMetrics,
  auxiliaryMetrics,
  selectedCore,
  selectedAuxiliary,
  aiSuggestion,
  onCoreSelect,
  onAuxiliaryToggle,
}: MetricSelectorProps) {
  return (
    <div className="space-y-6">
      {/* AI 建议 */}
      {aiSuggestion && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-4 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-primary mt-0.5" />
            <div>
              <p className="text-sm font-medium">AI 建议</p>
              <p className="text-sm text-muted-foreground mt-1">{aiSuggestion}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 核心指标 */}
      <div>
        <Label className="text-lg font-semibold flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          核心指标（必选 1 个）
        </Label>
        <RadioGroup
          value={selectedCore || ''}
          onValueChange={onCoreSelect}
          className="mt-3 space-y-3"
        >
          {coreMetrics.map((metric) => (
            <Card
              key={metric.id}
              className={`cursor-pointer transition-colors ${
                selectedCore === metric.id ? 'border-primary bg-primary/5' : ''
              }`}
            >
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <RadioGroupItem value={metric.id} id={metric.id} className="mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Label htmlFor={metric.id} className="cursor-pointer font-medium">
                        {metric.name}
                      </Label>
                      <Badge variant="secondary">{metric.relevanceScore}% 相关</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {metric.description}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Info className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        计算: {metric.calculation}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </RadioGroup>
      </div>

      {/* 辅助指标 */}
      <div>
        <Label className="text-lg font-semibold">辅助指标（可选多个）</Label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
          {auxiliaryMetrics.map((metric) => (
            <div
              key={metric.id}
              className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent"
            >
              <Checkbox
                id={metric.id}
                checked={selectedAuxiliary.includes(metric.id)}
                onCheckedChange={() => onAuxiliaryToggle(metric.id)}
              />
              <Label htmlFor={metric.id} className="cursor-pointer text-sm">
                {metric.name}
              </Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
