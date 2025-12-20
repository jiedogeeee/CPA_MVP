/**
 * 学习会话反馈生成API
 * 
 * 在学习会话结束后生成综合反馈，
 * 包括学习表现、知识点掌握情况和建议。
 */

import { NextRequest, NextResponse } from 'next/server'
import { feedbackLoopService } from '@/lib/services/feedback-loop'
import { TeachingSession } from '@/lib/architecture/diagnosis-teaching-integration'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { session } = body as { session: TeachingSession }

    if (!session) {
      return NextResponse.json(
        { error: 'Teaching session data is required' },
        { status: 400 }
      )
    }

    // 验证会话数据格式
    if (!session.userId || !session.sessionId || !session.startTime) {
      return NextResponse.json(
        { error: 'Invalid teaching session format' },
        { status: 400 }
      )
    }

    // 生成会话反馈
    const feedback = await feedbackLoopService.generateSessionFeedback(session)

    return NextResponse.json({
      success: true,
      data: feedback
    })
  } catch (error) {
    console.error('Error generating session feedback:', error)
    return NextResponse.json(
      { error: 'Failed to generate session feedback' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Session feedback generation API',
    usage: 'POST with teaching session data in request body',
    feedbackIncludes: [
      'overall_score - 总体学习表现分数',
      'knowledge_point_mastery - 各知识点掌握度',
      'engagement_metrics - 学习参与度指标',
      'improvement - 学习改进情况',
      'insights - 学习洞察分析',
      'recommendations - 个性化学习建议'
    ]
  })
}