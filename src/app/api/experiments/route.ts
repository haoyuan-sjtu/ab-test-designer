import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, isDemoMode, type ExperimentInsert } from '@/lib/supabase-admin'

// 演示数据
const demoExperiments = [
  {
    id: 'exp-001',
    name: '首页改版转化率实验',
    goal: '提升新会员首单转化率',
    goal_type: 'conversion',
    status: 'completed',
    created_at: '2026-02-15T10:00:00Z',
    sample_size_per_group: 2000,
    estimated_days: 7,
  },
  {
    id: 'exp-002',
    name: '定价策略A/B测试',
    goal: '提高客单价',
    goal_type: 'revenue',
    status: 'running',
    created_at: '2026-02-28T14:30:00Z',
    sample_size_per_group: 1500,
    estimated_days: 5,
  },
  {
    id: 'exp-003',
    name: '新会员引导流程优化',
    goal: '降低新会员流失率',
    goal_type: 'retention',
    status: 'draft',
    created_at: '2026-03-01T09:00:00Z',
    sample_size_per_group: 3000,
    estimated_days: 10,
  },
]

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      goal,
      goalType,
      businessScenario,
      coreMetrics,
      auxiliaryMetrics,
      audienceConfig,
      status = 'draft',
    } = body

    // 验证必填字段
    if (!name || !goal) {
      return NextResponse.json({ 
        error: '缺少必填字段：name, goal',
        success: false 
      }, { status: 400 })
    }

    // 演示模式
    if (isDemoMode) {
      const newExperiment = {
        id: `exp-${Date.now()}`,
        name,
        goal,
        goal_type: goalType || null,
        business_scenario: businessScenario || null,
        status,
        created_at: new Date().toISOString(),
        core_metrics: coreMetrics || [],
        auxiliary_metrics: auxiliaryMetrics || [],
        audience_config: audienceConfig || {},
        sample_size_per_group: 2000,
        estimated_days: 7,
      }
      return NextResponse.json({
        success: true,
        data: newExperiment,
        message: '实验已保存（演示模式）',
        demo: true,
      })
    }

    // 构建插入数据
    const experiment: ExperimentInsert = {
      name,
      goal,
      goal_type: goalType || null,
      business_scenario: businessScenario || null,
      core_metrics: coreMetrics || [],
      auxiliary_metrics: auxiliaryMetrics || [],
      audience_config: audienceConfig || {},
      status,
      sample_size_per_group: 2000,
      estimated_days: 7,
    }

    // 插入 Supabase
    const { data, error } = await supabaseAdmin!
      .from('experiments')
      .insert(experiment)
      .select()
      .single()

    if (error) {
      console.error('Supabase insert error:', error)
      return NextResponse.json({ 
        error: error.message || '保存失败',
        success: false 
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data,
      message: '实验已保存',
    })
  } catch (error) {
    console.error('Save experiment error:', error)
    return NextResponse.json({ 
      error: '服务器错误',
      success: false 
    }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    // 演示模式
    if (isDemoMode) {
      let filteredData = [...demoExperiments]
      if (status && ['draft', 'running', 'completed', 'archived'].includes(status)) {
        filteredData = filteredData.filter(e => e.status === status)
      }
      const paginatedData = filteredData.slice(offset, offset + limit)
      return NextResponse.json({
        success: true,
        data: paginatedData,
        count: filteredData.length,
        message: '演示模式',
        demo: true,
      })
    }

    let query = supabaseAdmin!
      .from('experiments')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (status && ['draft', 'running', 'completed', 'archived'].includes(status)) {
      query = query.eq('status', status)
    }

    const { data, error, count } = await query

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
      count,
    })
  } catch (error) {
    console.error('Get experiments error:', error)
    return NextResponse.json({ 
      error: '服务器错误',
      success: false 
    }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...updates } = body

    if (!id) {
      return NextResponse.json({ 
        error: '缺少实验 ID',
        success: false 
      }, { status: 400 })
    }

    // 演示模式
    if (isDemoMode) {
      return NextResponse.json({
        success: true,
        data: { id, ...updates, updated_at: new Date().toISOString() },
        message: '实验已更新（演示模式）',
        demo: true,
      })
    }

    const { data, error } = await supabaseAdmin!
      .from('experiments')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Supabase update error:', error)
      return NextResponse.json({ 
        error: error.message || '更新失败',
        success: false 
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data,
      message: '实验已更新',
    })
  } catch (error) {
    console.error('Update experiment error:', error)
    return NextResponse.json({ 
      error: '服务器错误',
      success: false 
    }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ 
        error: '缺少实验 ID',
        success: false 
      }, { status: 400 })
    }

    // 演示模式
    if (isDemoMode) {
      return NextResponse.json({
        success: true,
        message: '实验已删除（演示模式）',
        demo: true,
      })
    }

    const { error } = await supabaseAdmin!
      .from('experiments')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Supabase delete error:', error)
      return NextResponse.json({ 
        error: error.message || '删除失败',
        success: false 
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: '实验已删除',
    })
  } catch (error) {
    console.error('Delete experiment error:', error)
    return NextResponse.json({ 
      error: '服务器错误',
      success: false 
    }, { status: 500 })
  }
}
