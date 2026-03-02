'use client'

import { useState, useEffect } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Users, Calendar, Calculator } from 'lucide-react'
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

export function AudienceTargeting({ value, onChange }: AudienceTargetingProps) {
  const [estimatedUsers, setEstimatedUsers] = useState(12500)
  const [dailyActive, setDailyActive] = useState(820)

  // 模拟估算逻辑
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
    <div className="space-y-6">
      {/* 快速分群 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">快速分群</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 会员类型 */}
          <div>
            <Label>会员类型</Label>
            <div className="flex gap-2 mt-2">
              {[
                { id: 'new', label: '新会员' },
                { id: 'old', label: '老会员' },
                { id: 'all', label: '全部' },
              ].map((type) => (
                <Badge
                  key={type.id}
                  variant={value.memberType === type.id ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => onChange({ ...value, memberType: type.id as any })}
                >
                  {type.label}
                </Badge>
              ))}
            </div>
          </div>

          {/* 渠道来源 */}
          <div>
            <Label>渠道来源</Label>
            <div className="flex flex-wrap gap-3 mt-2">
              {channelOptions.map((option) => (
                <div key={option} className="flex items-center space-x-2">
                  <Checkbox
                    id={`channel-${option}`}
                    checked={value.channels.includes(option)}
                    onCheckedChange={(checked) =>
                      handleCheckboxChange('channels', option, checked as boolean)
                    }
                  />
                  <Label htmlFor={`channel-${option}`} className="cursor-pointer text-sm">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* 运营地区 */}
          <div>
            <Label>运营地区</Label>
            <div className="flex flex-wrap gap-3 mt-2">
              {regionOptions.slice(0, 4).map((option) => (
                <div key={option} className="flex items-center space-x-2">
                  <Checkbox
                    id={`region-${option}`}
                    checked={value.regions.includes(option)}
                    onCheckedChange={(checked) =>
                      handleCheckboxChange('regions', option, checked as boolean)
                    }
                  />
                  <Label htmlFor={`region-${option}`} className="cursor-pointer text-sm">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* 租车模式 */}
          <div>
            <Label>租车模式</Label>
            <div className="flex gap-2 mt-2">
              {rentalModeOptions.map((option) => (
                <Badge
                  key={option}
                  variant={value.rentalMode === option ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => onChange({ ...value, rentalMode: option as any })}
                >
                  {option}
                </Badge>
              ))}
              <Badge
                variant={value.rentalMode === 'all' ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => onChange({ ...value, rentalMode: 'all' })}
              >
                全部
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 自定义条件 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">自定义条件</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                注册时间开始
              </Label>
              <Input
                type="date"
                className="mt-2"
                value={value.customStartDate || ''}
                onChange={(e) =>
                  onChange({ ...value, customStartDate: e.target.value })
                }
              />
            </div>
            <div>
              <Label className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                注册时间结束
              </Label>
              <Input
                type="date"
                className="mt-2"
                value={value.customEndDate || ''}
                onChange={(e) =>
                  onChange({ ...value, customEndDate: e.target.value })
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 预估数据 */}
      <Card className="bg-accent/50">
        <CardContent className="pt-4">
          <div className="flex items-center gap-2 mb-3">
            <Calculator className="w-5 h-5 text-primary" />
            <span className="font-semibold">预估数据</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">符合条件用户</p>
              <p className="text-2xl font-bold">{estimatedUsers.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">日均活跃用户</p>
              <p className="text-2xl font-bold">{dailyActive.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">建议样本量/组</p>
              <p className="text-2xl font-bold">
                {Math.min(2000, Math.round(estimatedUsers * 0.3)).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">预计实验时长</p>
              <p className="text-2xl font-bold">5-7 天</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
