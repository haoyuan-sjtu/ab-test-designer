import { NextRequest, NextResponse } from 'next/server'
import { goalMetricMap } from '@/lib/metric-rules'

export async function POST(request: NextRequest) {
  try {
    const { goal, businessScenario, goalType } = await request.json()

    // 规则匹配
    const ruleMetrics = goalMetricMap[goalType]?.core || []

    // 模拟返回（实际项目中应调用 AI API）
    const result = {
      coreMetrics: ruleMetrics.map((name, idx) => ({
        id: `core-${idx}`,
        name,
        category: 'core',
        relevanceScore: 95 - idx * 5,
        calculation: `${name} = 数量 / 总数`,
        dataFields: ['会员卡号', '订单状态'],
        description: `衡量${name}的关键指标`,
      })),
      auxiliaryMetrics: goalMetricMap[goalType]?.auxiliary.map((name, idx) => ({
        id: `aux-${idx}`,
        name,
        category: 'auxiliary',
        relevanceScore: 80 - idx * 5,
        calculation: `${name} = 数值计算`,
        dataFields: ['实付金额'],
        description: `辅助参考指标`,
      })) || [],
      suggestion: `建议重点关注核心指标，同时监控辅助指标避免负面影响。`,
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Recommend metrics error:', error)
    return NextResponse.json({ error: '推荐失败' }, { status: 500 })
  }
}
