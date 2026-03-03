'use client'

import { useState, useEffect } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Users, Calendar, Calculator, MapPin, Radio, Car } from 'lucide-react'
import { channelOptions, regionOptions, rentalModeOptions } from '@/lib/metric-rules'

interface AudienceTargetingProps {
  value: {
    memberType: 'new' | 'old' | 'all'
    channels: string[]
    regions: string[]
    rentalMode: 'short' | 'long' | 'all'
    customStartDate?: string
    customEndDate?: string
  }
  onChange: (value: AudienceTargetingProps['value']) => void
}

// Animated counter component
function AnimatedNumber({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(0)
  
  useEffect(() => {
    const duration = 500
    const steps = 20
    const increment = value / steps
    let current = 0
    const timer = setInterval(() => {
      current += increment
      if (current >= value) {
        setDisplayValue(value)
        clearInterval(timer)
      } else {
        setDisplayValue(Math.round(current))
      }
    }, duration / steps)
    return () => clearInterval(timer)
  }, [value])
  
  return <span>{displayValue.toLocaleString()}</span>
}

// Stat display component
function StatDisplay({ label, value, unit, accent = false }: { 
  label: string
  value: number
  unit?: string
  accent?: boolean
}) {
  return (
    <div className="text-center p-4">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className={`text-2xl font-bold ${accent ? 'text-primary' : ''}`}>
        <AnimatedNumber value={value} />
        {unit && <span className="text-sm ml-1">{unit}</span>}
      </p>
    </div>
  )
}

// Selection chip component
function SelectionChip({ 
  selected, 
  onClick, 
  children 
}: { 
  selected: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
        selected
          ? 'glass-card border-primary/50 text-primary glow-cyan'
          : 'glass border-border/30 hover:border-primary/30 glass-hover'
      }`}
    >
      {children}
    </button>
  )
}

export function AudienceTargeting({ value, onChange }: AudienceTargetingProps) {
  const [estimatedUsers, setEstimatedUsers] = useState(12500)
  const [dailyActive, setDailyActive] = useState(820)

  // 估算逻辑
  useEffect(() => {
    const factors = [
      value.memberType === 'all' ? 1.5 : 1,
      value.channels.length || 1,
      value.regions.length || 1,
      value.rentalMode === 'all' ? 1.3 : 1,
    ]
    const base = 5000
    const estimated = Math.round(base * factors.reduce((a, b) => a * Math.min(b, 2), 1))
    setEstimatedUsers(estimated)
    setDailyActive(Math.round(estimated * 0.06))
  }, [value])

  const handleCheckboxChange = (
    field: 'channels' | 'regions',
    option: string,
    checked: boolean
  ) => {
    const newValue = checked
      ? [...value[field], option]
      : value[field].filter((v) => v !== option)
    onChange({ ...value, [field]: newValue })
  }

  return (
    <div className="space-y-8">
      {/* Member Type */}
      <div>
        <Label className="text-lg font-semibold flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Users className="w-4 h-4 text-primary" />
          </div>
          会员类型
        </Label>
        <div className="flex flex-wrap gap-3">
          {[
            { id: 'new', label: '新会员', desc: '注册30天内' },
            { id: 'old', label: '老会员', desc: '注册30天以上' },
            { id: 'all', label: '全部会员', desc: '不区分' },
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => onChange({ ...value, memberType: type.id as any })}
              className={`flex-1 min-w-[140px] p-4 rounded-xl text-left transition-all duration-300 ${
                value.memberType === type.id
                  ? 'glass-card border-primary/50 glow-cyan'
                  : 'glass border-border/30 hover:border-primary/30 glass-hover'
              }`}
            >
              <p className={`font-medium ${
                value.memberType === type.id ? 'text-primary' : ''
              }`}>
                {type.label}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{type.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Channels */}
      <div>
        <Label className="text-lg font-semibold flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Radio className="w-4 h-4 text-primary" />
          </div>
          渠道来源
        </Label>
        <div className="flex flex-wrap gap-3">
          {channelOptions.map((option) => (
            <SelectionChip
              key={option}
              selected={value.channels.includes(option)}
              onClick={() => handleCheckboxChange('channels', option, !value.channels.includes(option))}
            >
              {option}
            </SelectionChip>
          ))}
        </div>
      </div>

      {/* Regions */}
      <div>
        <Label className="text-lg font-semibold flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <MapPin className="w-4 h-4 text-primary" />
          </div>
          运营地区
        </Label>
        <div className="flex flex-wrap gap-3">
          {regionOptions.slice(0, 6).map((option) => (
            <SelectionChip
              key={option}
              selected={value.regions.includes(option)}
              onClick={() => handleCheckboxChange('regions', option, !value.regions.includes(option))}
            >
              {option}
            </SelectionChip>
          ))}
        </div>
      </div>

      {/* Rental Mode */}
      <div>
        <Label className="text-lg font-semibold flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Car className="w-4 h-4 text-primary" />
          </div>
          租车模式
        </Label>
        <div className="flex flex-wrap gap-3">
          {rentalModeOptions.map((option) => (
            <SelectionChip
              key={option}
              selected={value.rentalMode === option}
              onClick={() => onChange({ ...value, rentalMode: option as any })}
            >
              {option}
            </SelectionChip>
          ))}
          <SelectionChip
            selected={value.rentalMode === 'all'}
            onClick={() => onChange({ ...value, rentalMode: 'all' })}
          >
            全部
          </SelectionChip>
        </div>
      </div>

      {/* Custom Date Range */}
      <div>
        <Label className="text-lg font-semibold flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Calendar className="w-4 h-4 text-primary" />
          </div>
          注册时间筛选
          <span className="text-xs text-muted-foreground font-normal">(可选)</span>
        </Label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm text-muted-foreground">开始日期</Label>
            <Input
              type="date"
              className="mt-2 bg-white/5 border-border/50 focus:border-primary/50"
              value={value.customStartDate || ''}
              onChange={(e) => onChange({ ...value, customStartDate: e.target.value })}
            />
          </div>
          <div>
            <Label className="text-sm text-muted-foreground">结束日期</Label>
            <Input
              type="date"
              className="mt-2 bg-white/5 border-border/50 focus:border-primary/50"
              value={value.customEndDate || ''}
              onChange={(e) => onChange({ ...value, customEndDate: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Estimated Stats */}
      <div className="glass-card rounded-2xl p-6 border-primary/30">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="w-5 h-5 text-primary" />
          <span className="font-semibold">实时预估</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 rounded-xl glass border-border/30">
            <p className="text-xs text-muted-foreground mb-1">符合条件用户</p>
            <p className="text-2xl font-bold text-primary">
              <AnimatedNumber value={estimatedUsers} />
            </p>
          </div>
          <div className="text-center p-4 rounded-xl glass border-border/30">
            <p className="text-xs text-muted-foreground mb-1">日均活跃</p>
            <p className="text-2xl font-bold">
              <AnimatedNumber value={dailyActive} />
            </p>
          </div>
          <div className="text-center p-4 rounded-xl glass border-border/30">
            <p className="text-xs text-muted-foreground mb-1">建议样本/组</p>
            <p className="text-2xl font-bold">
              <AnimatedNumber value={Math.min(2000, Math.round(estimatedUsers * 0.3))} />
            </p>
          </div>
          <div className="text-center p-4 rounded-xl glass border-border/30">
            <p className="text-xs text-muted-foreground mb-1">预计时长</p>
            <p className="text-2xl font-bold">5-7<span className="text-sm ml-1">天</span></p>
          </div>
        </div>
      </div>
    </div>
  )
}
