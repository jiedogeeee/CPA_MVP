/**
 * 教学内容动态调整API
 * 
 * 基于学习行为数据实时调整教学内容和策略，
 * 提供自适应的学习体验。
 */

import { NextRequest, NextResponse } from 'next/server'
import { diagnosisTeachingIntegration } from '@/lib/services/diagnosis-teaching-integration'
import { LearningBehavior } from '@/lib/architecture/diagnosis-teaching-integration'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { learningBehavior } = body as { learningBehavior: LearningBehavior }

    if (!learningBehavior) {
      return NextResponse.json(
        { error: 'Learning behavior data is required' },
        { status: 400 }
      )
    }

    // 验证学习行为数据格式
    if (!learningBehavior.userId || !learningBehavior.activity) {
      return NextResponse.json(
        { error: 'Invalid learning behavior format' },
        { status: 400 }
      )
    }

    // 生成教学内容调整
    const teachingAdjustment = await diagnosisTeachingIntegration.adjustTeachingContent(learningBehavior)

    return NextResponse.json({
      success: true,
      data: teachingAdjustment
    })
  } catch (error) {
    console.error('Error adjusting teaching content:', error)
    return NextResponse.json(
      { error: 'Failed to adjust teaching content' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Teaching content adjustment API',
    usage: 'POST with learningBehavior in request body'
  })
}