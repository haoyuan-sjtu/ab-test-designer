'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Download, Copy, Save, CheckCircle2 } from 'lucide-react'
import { Metric } from '@/lib/supabase'
import { scenarioLabels } from '@/lib/metric-rules'

interface DesignSummaryProps {
  experiment: {
    name: string
    goal: string
    businessScenario: string
    coreMetric: Metric | null
    auxiliaryMetrics: Metric[]
    audienceConfig: {
      memberType: string
      channels: string[]
      regions: string[]
      rentalMode: string
    }
    sampleSize: number
    estimatedDays: number
  }
  onExportPDF: () => void
  onCopyConfig: () => void
  onSave: () => void
}

export function DesignSummary({
  experiment,
  onExportPDF,
  onCopyConfig,
  onSave,
}: DesignSummaryProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-primary" />
            实验设计确认
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 基本信息 */}
          <div className="space-y-2">
            <h3 className="font-semibold text-muted-foreground">基本信息</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">实验名称：</span>
                <span className="font-medium">{experiment.name || '未命名实验'}</span>
              </div>
              <div>
                <span className="text-muted-foreground">业务场景：</span>
                <span className="font-medium">
                  {scenarioLabels[experiment.businessScenario] || '未选择'}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-muted-foreground">实验目标：</span>
                <span className="font-medium">{experiment.goal}</span>
              </div>
            </div>
          </div>

          {/* 指标配置 */}
          <div className="space-y-2">
            <h3 className="font-semibold text-muted-foreground">指标配置</h3>
            <div className="text-sm">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="default">核心指标</Badge>
                <span>{experiment.coreMetric?.name || '未选择'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">辅助指标</Badge>
                <span>
                  {experiment.auxiliaryMetrics.length > 0
                    ? experiment.auxiliaryMetrics.map((m) => m.name).join('、')
                    : '无'}
                </span>
              </div>
            </div>
          </div>

          {/* 人群配置 */}
          <div className="space-y-2">
            <h3 className="font-semibold text-muted-foreground">人群配置</h3>
            <div className="text-sm space-y-1">
              <div>
                <span className="text-muted-foreground">会员类型：</span>
                <span>
                  {experiment.audienceConfig.memberType === 'new'
                    ? '新会员'
                    : experiment.audienceConfig.memberType === 'old'
                    ? '老会员'
                    : '全部'}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">渠道来源：</span>
                <span>{experiment.audienceConfig.channels.join('、') || '全部'}</span>
              </div>
              <div>
                <span className="text-muted-foreground">运营地区：</span>
                <span>{experiment.audienceConfig.regions.join('、') || '全部'}</span>
              </div>
              <div>
                <span className="text-muted-foreground">租车模式：</span>
                <span>{experiment.audienceConfig.rentalMode || '全部'}</span>
              </div>
            </div>
          </div>

          {/* 统计参数 */}
          <div className="space-y-2">
            <h3 className="font-semibold text-muted-foreground">统计参数</h3>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">样本量/组</span>
                <p className="text-xl font-bold">{experiment.sampleSize.toLocaleString()}</p>
              </div>
              <div>
                <span className="text-muted-foreground">预计时长</span>
                <p className="text-xl font-bold">{experiment.estimatedDays} 天</p>
              </div>
              <div>
                <span className="text-muted-foreground">置信水平</span>
                <p className="text-xl font-bold">95%</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 导出选项 */}
      <div className="flex gap-3">
        <Button variant="outline" className="flex-1" onClick={onExportPDF}>
          <Download className="w-4 h-4 mr-2" />
          导出 PDF
        </Button>
        <Button variant="outline" className="flex-1" onClick={onCopyConfig}>
          <Copy className="w-4 h-4 mr-2" />
          复制配置
        </Button>
        <Button className="flex-1" onClick={onSave}>
          <Save className="w-4 h-4 mr-2" />
          保存草稿
        </Button>
      </div>
    </div>
  )
}
