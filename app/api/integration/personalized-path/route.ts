/**
 * 个性化学习路径生成API
 * 
 * 基于认知诊断结果生成个性化学习路径，
 * 整合教学资源和干预任务，提供自适应学习体验。
 */

import { NextRequest, NextResponse } from 'next/server'
import { diagnosisTeachingIntegration } from '@/lib/services/diagnosis-teaching-integration'
import { DiagnosisResult } from '@/lib/architecture/diagnosis-teaching-integration'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { diagnosisResult } = body as { diagnosisResult: DiagnosisResult }

    if (!diagnosisResult) {
      return NextResponse.json(
        { error: 'Diagnosis result is required' },
        { status: 400 }
      )
    }

    // 验证诊断结果格式
    if (!diagnosisResult.userId || !diagnosisResult.knowledgePointScores) {
      return NextResponse.json(
        { error: 'Invalid diagnosis result format' },
        { status: 400 }
      )
    }

    // 生成个性化学习路径
    const personalizedPath = await diagnosisTeachingIntegration.generatePersonalizedPath(diagnosisResult)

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
    usage: 'POST with diagnosisResult in request body'
  })
}