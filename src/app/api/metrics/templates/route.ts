import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, isDemoMode } from '@/lib/supabase-admin'

// 演示数据
const demoTemplates = [
  {
    id: 'mt-001',
    name: '转化率',
    category: 'core',
    goal_type: 'conversion',
    calculation: '转化用户数 / 总用户数 * 100',
    data_fields: ['会员卡号', '订单状态'],
    description: '衡量用户完成目标行为的比例',
  },
  {
    id: 'mt-002',
    name: '客单价',
    category: 'core',
    goal_type: 'revenue',
    calculation: 'SUM(实付金额) / 订单数',
    data_fields: ['实付金额', '订单号'],
    description: '平均每笔订单的金额',
  },
  {
    id: 'mt-003',
    name: '留存率',
    category: 'core',
    goal_type: 'retention',
    calculation: '留存用户数 / 初始用户数 * 100',
    data_fields: ['会员卡号', '登录日期'],
    description: '用户持续使用产品的比例',
  },
  {
    id: 'mt-004',
    name: '点击率',
    category: 'auxiliary',
    goal_type: 'conversion',
    calculation: '点击次数 / 展示次数 * 100',
    data_fields: ['事件类型', '页面路径'],
    description: '用户点击的比例',
  },
  {
    id: 'mt-005',
    name: 'GMV',
    category: 'core',
    goal_type: 'revenue',
    calculation: 'SUM(实付金额)',
    data_fields: ['实付金额'],
    description: '商品交易总额',
  },
  {
    id: 'mt-006',
    name: '复购率',
    category: 'auxiliary',
    goal_type: 'retention',
    calculation: '复购用户数 / 总用户数 * 100',
    data_fields: ['会员卡号', '订单号'],
    description: '用户再次购买的比例',
  },
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const goalType = searchParams.get('goalType')
    const category = searchParams.get('category')

    // 演示模式
    if (isDemoMode) {
      let filteredData = [...demoTemplates]
      if (goalType) {
        filteredData = filteredData.filter(t => t.goal_type === goalType)
      }
      if (category && ['core', 'auxiliary'].includes(category)) {
        filteredData = filteredData.filter(t => t.category === category)
      }
      return NextResponse.json({
        success: true,
        data: filteredData,
        demo: true,
      })
    }

    let query = supabaseAdmin!
      .from('metric_templates')
      .select('*')
      .order('name')

    if (goalType) {
      query = query.eq('goal_type', goalType)
    }

    if (category && ['core', 'auxiliary'].includes(category)) {
      query = query.eq('category', category)
    }

    const { data, error } = await query

    if (error) {
      console.error('Supabase query error:', error)
      return NextResponse.json({ 
        error: error.message || '查询失败',
        success: false 
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data,
    })
  } catch (error) {
    console.error('Get metric templates error:', error)
    return NextResponse.json({ 
      error: '服务器错误',
      success: false 
    }, { status: 500 })
  }
}
