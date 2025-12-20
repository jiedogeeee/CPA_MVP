/**
 * 个性化学习路径动态调整API
 * 
 * 基于学习行为和表现实时调整学习路径，
 * 实现真正的自适应学习体验。
 */

import { NextRequest, NextResponse } from 'next/server'
import { personalizedPathEngine } from '@/lib/services/personalized-path-engine'
import { PersonalizedLearningPath, LearningGoal } from '@/lib/architecture/diagnosis-teaching-integration'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { currentPath, adaptationTrigger } = body as {
      currentPath: PersonalizedLearningPath
      adaptationTrigger: {
        type: 'poor_performance' | 'high_performance' | 'time_pressure' | 'goal_change' | 'engagement_drop'
        moduleId?: string
        knowledgePointId?: string
        reason: string
        currentMastery?: Record<string, number>
        newGoals?: LearningGoal[]
        learnerState?: any
      }
    }

    if (!currentPath || !adaptationTrigger) {
      return NextResponse.json(
        { error: 'Current path and adaptation trigger are required' },
        { status: 400 }
      )
    }

    // 验证触发类型
    const validTypes = ['poor_performance', 'high_performance', 'time_pressure', 'goal_change', 'engagement_drop']
    if (!validTypes.includes(adaptationTrigger.type)) {
      return NextResponse.json(
        { error: 'Invalid adaptation trigger type' },
        { status: 400 }
      )
    }

    // 调整学习路径
    const adaptedPath = await personalizedPathEngine.adaptLearningPath(currentPath, adaptationTrigger)

    return NextResponse.json({
      success: true,
      data: adaptedPath
    })
  } catch (error) {
    console.error('Error adapting personalized path:', error)
    return NextResponse.json(
      { error: 'Failed to adapt personalized learning path' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Personalized learning path adaptation API',
    usage: 'POST with currentPath and adaptationTrigger in request body',
    adaptationTypes: [
      'poor_performance - 学习表现不佳时降低难度',
      'high_performance - 表现优异时提高难度和跳过已掌握内容',
      'time_pressure - 时间不足时缩短学习时长',
      'goal_change - 学习目标变化时调整内容',
      'engagement_drop - 参与度下降时增加互动元素'
    ]
  })
}