'use client'

import { Badge } from '@/components/ui/badge'
import { Target, TrendingUp, Users, Clock, CheckCircle2, BarChart3 } from 'lucide-react'

interface DesignSummaryProps {
  goal: string
  coreMetric: string
  auxiliaryMetrics: string[]
  audienceConfig: {
    memberType: string
    channels: string[]
    regions: string[]
    rentalMode: string
  }
}

function StatTile({
  icon: Icon,
  label,
  value,
  unit,
  accent = false,
}: {
  icon: React.ElementType
  label: string
  value: string | number
  unit?: string
  accent?: boolean
}) {
  return (
    <div 
      className="rounded-xl p-4"
      style={{ 
        background: accent ? 'rgba(8, 145, 178, 0.08)' : '#f8fafc',
        border: accent ? '1px solid rgba(8, 145, 178, 0.2)' : '1px solid #f1f5f9'
      }}
    >
      <div className="flex items-center gap-2 text-xs" style={{ color: '#64748b' }}>
        <Icon className="h-4 w-4" />
        <span>{label}</span>
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span 
          className="text-2xl font-semibold"
          style={{ color: accent ? '#0891b2' : '#0f172a' }}
        >
          {value}
        </span>
        {unit && <span className="text-sm" style={{ color: '#94a3b8' }}>{unit}</span>}
      </div>
    </div>
  )
}

function SectionCard({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: React.ElementType
  children: React.ReactNode
}) {
  return (
    <div 
      className="rounded-2xl p-6"
      style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}
    >
      <div className="flex items-center gap-2 mb-4">
        <Icon className="w-4 h-4" style={{ color: '#0891b2' }} />
        <h3 className="font-semibold" style={{ color: '#0f172a' }}>{title}</h3>
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span style={{ color: '#64748b' }}>{label}</span>
      <span className="font-medium" style={{ color: '#0f172a' }}>{value}</span>
    </div>
  )
}

export function DesignSummary({
  goal,
  coreMetric,
  auxiliaryMetrics,
  audienceConfig,
}: DesignSummaryProps) {
  const sampleSize = 2000
  const estimatedDays = 7

  return (
    <div className="space-y-6">
      {/* Success Banner */}
      <div 
        className="rounded-2xl p-6"
        style={{ 
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(8, 145, 178, 0.1) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.2)'
        }}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(16, 185, 129, 0.15)' }}
            >
              <CheckCircle2 className="w-6 h-6" style={{ color: '#10b981' }} />
            </div>
            <div>
              <h2 className="text-xl font-semibold" style={{ color: '#0f172a' }}>设计完成</h2>
              <p className="text-sm" style={{ color: '#64748b' }}>确认配置后可保存方案</p>
            </div>
          </div>
          <span 
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium"
            style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: '#10b981' }} />
            就绪
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          {/* Goal Info */}
          <SectionCard title="实验信息" icon={Target}>
            <div className="space-y-2">
              <InfoRow label="实验目标" value={goal || '未填写'} />
              <InfoRow label="核心指标" value={coreMetric || '未选择'} />
              <InfoRow label="辅助指标" value={auxiliaryMetrics.length > 0 ? auxiliaryMetrics.join(', ') : '无'} />
            </div>
          </SectionCard>

          {/* Metrics Info */}
          <SectionCard title="指标配置" icon={TrendingUp}>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Badge style={{ background: 'rgba(8, 145, 178, 0.15)', color: '#0891b2', border: 'none' }}>
                  核心
                </Badge>
                <span className="font-medium" style={{ color: '#0f172a' }}>
                  {coreMetric || '未选择'}
                </span>
              </div>
              {auxiliaryMetrics.length > 0 && (
                <div className="flex items-start gap-3">
                  <Badge variant="outline" style={{ borderColor: '#e2e8f0', color: '#64748b' }}>
                    辅助
                  </Badge>
                  <span className="text-sm" style={{ color: '#64748b' }}>
                    {auxiliaryMetrics.join(', ')}
                  </span>
                </div>
              )}
            </div>
          </SectionCard>

          {/* Audience Info */}
          <SectionCard title="人群配置" icon={Users}>
            <div className="space-y-2">
              <InfoRow
                label="会员类型"
                value={audienceConfig.memberType === 'new' ? '新会员' : audienceConfig.memberType === 'old' ? '老会员' : '全部'}
              />
              <InfoRow
                label="渠道来源"
                value={audienceConfig.channels.length > 0 ? audienceConfig.channels.join(', ') : '全部'}
              />
              <InfoRow
                label="运营地区"
                value={audienceConfig.regions.length > 0 ? audienceConfig.regions.join(', ') : '全部'}
              />
              <InfoRow
                label="租车模式"
                value={audienceConfig.rentalMode === 'short' ? '短租' : audienceConfig.rentalMode === 'long' ? '长租' : '全部'}
              />
            </div>
          </SectionCard>
        </div>

        {/* Stats Sidebar */}
        <div className="space-y-6">
          <div className="rounded-2xl p-6" style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold" style={{ color: '#0f172a' }}>关键统计</h3>
              <span className="text-xs" style={{ color: '#94a3b8' }}>预估值</span>
            </div>
            <div className="space-y-4">
              <StatTile icon={Users} label="样本量/组" value={sampleSize.toLocaleString()} accent />
              <StatTile icon={Clock} label="预计时长" value={estimatedDays} unit="天" />
              <StatTile icon={TrendingUp} label="置信水平" value="95%" />
              <StatTile icon={BarChart3} label="统计功效" value="80%" />
            </div>
          </div>

          {/* Tips */}
          <div 
            className="rounded-2xl p-5"
            style={{ background: 'rgba(8, 145, 178, 0.05)', border: '1px solid rgba(8, 145, 178, 0.1)' }}
          >
            <h4 className="font-medium mb-2" style={{ color: '#0891b2' }}>实验建议</h4>
            <ul className="text-sm space-y-2" style={{ color: '#64748b' }}>
              <li>- 建议实验时长至少 7 天</li>
              <li>- 同时监控辅助指标</li>
              <li>- 确保分流系统正常</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
