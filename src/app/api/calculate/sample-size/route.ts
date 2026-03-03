import { NextRequest, NextResponse } from 'next/server'
import { calculateSampleSize } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const { baselineRate, mde, significanceLevel, power } = await request.json()

    if (typeof baselineRate !== 'number' || typeof mde !== 'number') {
      return NextResponse.json({ error: '请提供基准转化率和最小可检测效应' }, { status: 400 })
    }

    const result = await calculateSampleSize(
      baselineRate,
      mde,
      significanceLevel || 0.05,
      power || 0.8
    )

    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error('Calculate sample size error:', error)
    return NextResponse.json({ 
      error: '计算失败，请重试',
      success: false 
    }, { status: 500 })
  }
}
