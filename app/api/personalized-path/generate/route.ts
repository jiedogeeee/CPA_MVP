/**
 * 个性化学习路径生成API
 * 
 * 基于诊断结果和学习目标动态生成个性化学习路径，
 * 支持实时调整和适应性优化。
 */

import { NextRequest, NextResponse } from 'next/server'
import { personalizedPathEngine } from '@/lib/services/personalized-path-engine'
import { DiagnosisResult, LearningGoal } from '@/lib/architecture/diagnosis-teaching-integration'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, diagnosisResult, learningGoals } = body as {
      userId: string
      diagnosisResult: DiagnosisResult
      learningGoals: LearningGoal[]
    }

    if (!userId || !diagnosisResult) {
      return NextResponse.json(
        { error: 'User ID and diagnosis result are required' },
        { status: 400 }
      )
    }

    // 验证诊断结果格式
    if (!diagnosisResult.knowledgePointScores || !Array.isArray(diagnosisResult.cognitivePatterns)) {
      return NextResponse.json(
        { error: 'Invalid diagnosis result format' },
        { status: 400 }
      )
    }

    // 生成初始个性化学习路径
    const personalizedPath = await personalizedPathEngine.generateInitialPath(
      userId,
      diagnosisResult,
      learningGoals || []
    )

    return NextResponse.json({
      success: true,
      data: personalizedPath
    })
  } catch (error) {
    console.error('Error generating personalized path:', error)
    return NextResponse.json(
      { error: 'Failed to generate personalized learning path' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Personalized learning path generation API',
    usage: 'POST with userId, diagnosisResult, and optional learningGoals in request body'
  })
}