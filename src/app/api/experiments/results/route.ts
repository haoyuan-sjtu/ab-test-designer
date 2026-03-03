import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, isDemoMode } from '@/lib/supabase-admin'

// 演示数据
const demoResults: Record<string, any> = {
  'exp-001': {
    id: 'result-001',
    experiment_id: 'exp-001',
    control_value: 12.5,
    treatment_value: 14.8,
    improvement: 18.4,
    p_value: 0.003,
    confidence_level: 95,
    sample_size: 2000,
    is_significant: true,
    started_at: '2026-02-20T00:00:00Z',
    completed_at: '2026-02-27T00:00:00Z',
  },
}

// 计算统计显著性
function calculateSignificance(
  controlValue: number,
  treatmentValue: number,
  sampleSize: number
): { pValue: number; isSignificant: boolean; improvement: number } {
  const improvement = ((treatmentValue - controlValue) / controlValue) * 100
  
  // 简化的 z-test 计算
  const pooledVariance = (controlValue * (1 - controlValue / 100) + treatmentValue * (1 - treatmentValue / 100)) / 2
  const standardError = Math.sqrt(2 * pooledVariance / sampleSize) / 100
  const zScore = Math.abs(treatmentValue - controlValue) / 100 / standardError
  
  // 近似 p-value (双尾检验)
  const pValue = 2 * (1 - normalCDF(zScore))
  const isSignificant = pValue < 0.05

  return { pValue, isSignificant, improvement }
}

// 标准正态分布 CDF 近似
function normalCDF(x: number): number {
  const a1 = 0.254829592
  const a2 = -0.284496736
  const a3 = 1.421413741
  const a4 = -1.453152027
  const a5 = 1.061405429
  const p = 0.3275911

  const sign = x < 0 ? -1 : 1
  x = Math.abs(x) / Math.sqrt(2)

  const t = 1.0 / (1.0 + p * x)
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x)

  return 0.5 * (1.0 + sign * y)
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const experimentId = searchParams.get('experimentId')

    if (!experimentId) {
      return NextResponse.json({ 
        error: '缺少实验 ID',
        success: false 
      }, { status: 400 })
    }

    // 演示模式
    if (isDemoMode) {
      const result = demoResults[experimentId] || {
        id: `result-${Date.now()}`,
        experiment_id: experimentId,
        control_value: 10.0,
        treatment_value: 12.5,
        improvement: 25.0,
        p_value: 0.015,
        confidence_level: 95,
        sample_size: 2000,
        is_significant: true,
        started_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        completed_at: new Date().toISOString(),
      }
      return NextResponse.json({
        success: true,
        data: result,
        demo: true,
      })
    }

    const { data, error } = await supabaseAdmin!
      .from('experiment_results')
      .select('*')
      .eq('experiment_id', experimentId)
      .single()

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
    console.error('Get experiment result error:', error)
    return NextResponse.json({ 
      error: '服务器错误',
      success: false 
    }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      experiment_id,
      control_value,
      treatment_value,
      sample_size,
      confidence_level = 95,
    } = body

    if (!experiment_id) {
      return NextResponse.json({ 
        error: '缺少实验 ID',
        success: false 
      }, { status: 400 })
    }

    // 计算统计指标
    const { pValue, isSignificant, improvement } = calculateSignificance(
      control_value,
      treatment_value,
      sample_size
    )

    // 演示模式
    if (isDemoMode) {
      return NextResponse.json({
        success: true,
        data: {
          id: `result-${Date.now()}`,
          experiment_id,
          control_value,
          treatment_value,
          improvement,
          p_value: pValue,
          confidence_level,
          sample_size,
          is_significant: isSignificant,
          completed_at: new Date().toISOString(),
        },
        demo: true,
      })
    }

    const { data, error } = await supabaseAdmin!
      .from('experiment_results')
      .insert({
        experiment_id,
        control_value,
        treatment_value,
        improvement,
        p_value: pValue,
        confidence_level,
        sample_size,
        is_significant: isSignificant,
        completed_at: new Date().toISOString(),
      })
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
      message: '实验结果已保存',
    })
  } catch (error) {
    console.error('Save experiment result error:', error)
    return NextResponse.json({ 
      error: '服务器错误',
      success: false 
    }, { status: 500 })
  }
}
