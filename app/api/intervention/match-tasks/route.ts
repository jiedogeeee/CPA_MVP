/**
 * 干预任务匹配API
 * 
 * 基于认知诊断断点实时匹配和生成个性化干预任务，
 * 解决特定的认知误区和学习障碍。
 */

import { NextRequest, NextResponse } from 'next/server'
import { diagnosisTeachingIntegration } from '@/lib/services/diagnosis-teaching-integration'
import { DiagnosisBreakdown } from '@/lib/architecture/diagnosis-teaching-integration'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { diagnosisBreakdown } = body as { diagnosisBreakdown: DiagnosisBreakdown }

    if (!diagnosisBreakdown) {
      return NextResponse.json(
        { error: 'Diagnosis breakdown is required' },
        { status: 400 }
      )
    }

    // 验证诊断断点格式
    if (!diagnosisBreakdown.userId || !diagnosisBreakdown.cognitivePatterns) {
      return NextResponse.json(
        { error: 'Invalid diagnosis breakdown format' },
        { status: 400 }
      )
    }

    // 匹配干预任务
    const interventionTasks = await diagnosisTeachingIntegration.matchInterventionTask(diagnosisBreakdown)

    return NextResponse.json({
      success: true,
      data: interventionTasks
    })
  } catch (error) {
    console.error('Error matching intervention tasks:', error)
    return NextResponse.json(
      { error: 'Failed to match intervention tasks' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Intervention task matching API',
    usage: 'POST with diagnosisBreakdown in request body'
  })
}