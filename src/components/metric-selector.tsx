'use client'

import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Metric } from '@/lib/supabase'
import { BarChart3, Info, Sparkles, TrendingUp, Zap } from 'lucide-react'

interface MetricSelectorProps {
  coreMetrics: Metric[]
  auxiliaryMetrics: Metric[]
  selectedCore: string | null
  selectedAuxiliary: string[]
  aiSuggestion: string
  onCoreSelect: (id: string) => void
  onAuxiliaryToggle: (id: string) => void
}

// Relevance score visualization component
function RelevanceBar({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 rounded-full bg-muted/30 overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-primary to-primary/60 rounded-full transition-all duration-500"
          style={{ width: `${score}%` }}
        />
      </div>
      <span className="text-xs font-medium text-primary w-10 text-right">{score}%</span>
    </div>
  )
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
    <div className="space-y-8">
      {/* AI Suggestion Card */}
      {aiSuggestion && (
        <div className="glass-card rounded-xl p-5 border-primary/30 glow-cyan">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-primary mb-1">AI 智能推荐</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{aiSuggestion}</p>
            </div>
          </div>
        </div>
      )}

      {/* Core Metrics */}
      <div>
        <Label className="text-lg font-semibold flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-primary" />
          </div>
          核心指标
          <Badge variant="secondary" className="ml-2 text-xs">必选 1 个</Badge>
        </Label>
        
        <RadioGroup
          value={selectedCore || ''}
          onValueChange={onCoreSelect}
          className="space-y-3"
        >
          {coreMetrics.map((metric, idx) => (
            <button
              key={metric.id}
              onClick={() => onCoreSelect(metric.id)}
              className={`w-full text-left p-5 rounded-xl transition-all duration-300 ${
                selectedCore === metric.id
                  ? 'glass-card border-primary/50 glow-cyan'
                  : 'glass border-border/30 hover:border-primary/30 glass-hover'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Radio indicator */}
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                  selectedCore === metric.id
                    ? 'border-primary bg-primary'
                    : 'border-border/50'
                }`}>
                  {selectedCore === metric.id && (
                    <div className="w-2 h-2 rounded-full bg-primary-foreground" />
                  )}
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-semibold text-lg">{metric.name}</span>
                    <Badge 
                      variant="outline" 
                      className="text-primary border-primary/30"
                    >
                      推荐 #{idx + 1}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-3">
                    {metric.description}
                  </p>
                  
                  {/* Relevance Score */}
                  <RelevanceBar score={metric.relevanceScore} />
                  
                  {/* Calculation Info */}
                  <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                    <Info className="w-3 h-3" />
                    <span>计算公式: {metric.calculation}</span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </RadioGroup>
      </div>

      {/* Auxiliary Metrics */}
      <div>
        <Label className="text-lg font-semibold flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Zap className="w-4 h-4 text-primary" />
          </div>
          辅助指标
          <Badge variant="secondary" className="ml-2 text-xs">可选多个</Badge>
        </Label>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {auxiliaryMetrics.map((metric) => (
            <button
              key={metric.id}
              onClick={() => onAuxiliaryToggle(metric.id)}
              className={`p-4 rounded-xl text-left transition-all duration-300 ${
                selectedAuxiliary.includes(metric.id)
                  ? 'glass-card border-primary/50'
                  : 'glass border-border/30 hover:border-primary/30 glass-hover'
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Checkbox */}
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  selectedAuxiliary.includes(metric.id)
                    ? 'border-primary bg-primary'
                    : 'border-border/50'
                }`}>
                  {selectedAuxiliary.includes(metric.id) && (
                    <svg className="w-3 h-3 text-primary-foreground" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                
                {/* Metric Info */}
                <div className="flex-1 min-w-0">
                  <p className={`font-medium ${
                    selectedAuxiliary.includes(metric.id) ? 'text-primary' : ''
                  }`}>
                    {metric.name}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                    {metric.description}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
