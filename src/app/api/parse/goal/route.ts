import { NextRequest, NextResponse } from 'next/server'
import { parseGoal } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const { userInput } = await request.json()

    if (!userInput || typeof userInput !== 'string') {
      return NextResponse.json({ error: '请提供实验目标描述' }, { status: 400 })
    }

    const result = await parseGoal(userInput)

    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error('Parse goal error:', error)
    return NextResponse.json({ 
      error: '解析失败，请重试',
      success: false 
    }, { status: 500 })
  }
}
