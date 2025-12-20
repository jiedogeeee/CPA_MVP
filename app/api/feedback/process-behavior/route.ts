/**
 * 学习行为处理和反馈生成API
 * 
 * 处理实时学习行为数据，生成即时反馈，
 * 驱动自适应学习调整。
 */

import { NextRequest, NextResponse } from 'next/server'
import { feedbackLoopService } from '@/lib/services/feedback-loop'
import { LearningBehavior } from '@/lib/architecture/diagnosis-teaching-integration'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { behavior } = body as { behavior: LearningBehavior }

    if (!behavior) {
      return NextResponse.json(
        { error: 'Learning behavior data is required' },
        { status: 400 }
      )
    }

    // 验证行为数据格式
    if (!behavior.userId || !behavior.activity || !behavior.performance) {
      return NextResponse.json(
        { error: 'Invalid learning behavior format' },
        { status: 400 }
      )
    }

    // 处理学习行为并生成反馈
    const feedback = await feedbackLoopService.processLearningBehavior(behavior)

    return NextResponse.json({
      success: true,
      data: feedback
    })
  } catch (error) {
    console.error('Error processing learning behavior:', error)
    return NextResponse.json(
      { error: 'Failed to process learning behavior' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Learning behavior processing and feedback generation API',
    usage: 'POST with learning behavior data in request body',
    triggers: [
      'low_accuracy - 答题正确率低',
      'low_engagement - 学习参与度低',
      'low_efficiency - 学习效率低',
      'high_difficulty - 内容难度高',
      'high_help_dependency - 过度依赖帮助',
      'excellent_performance - 表现优异'
    ]
  })
}