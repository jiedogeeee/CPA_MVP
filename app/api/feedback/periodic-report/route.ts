/**
 * 定期学习报告生成API
 * 
 * 生成日/周学习报告，提供学习趋势分析和长期表现评估。
 */

import { NextRequest, NextResponse } from 'next/server'
import { feedbackLoopService } from '@/lib/services/feedback-loop'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, period, endDate } = body as {
      userId: string
      period: 'daily' | 'weekly'
      endDate?: string // ISO 8601 格式日期字符串
    }

    if (!userId || !period) {
      return NextResponse.json(
        { error: 'User ID and period are required' },
        { status: 400 }
      )
    }

    // 验证周期类型
    if (!['daily', 'weekly'].includes(period)) {
      return NextResponse.json(
        { error: 'Period must be either "daily" or "weekly"' },
        { status: 400 }
      )
    }

    // 解析结束日期
    const endDateTime = endDate ? new Date(endDate) : new Date()
    if (isNaN(endDateTime.getTime())) {
      return NextResponse.json(
        { error: 'Invalid end date format' },
        { status: 400 }
      )
    }

    // 生成定期报告
    const feedback = await feedbackLoopService.generatePeriodicReport(
      userId,
      period,
      endDateTime
    )

    return NextResponse.json({
      success: true,
      data: feedback
    })
  } catch (error) {
    console.error('Error generating periodic report:', error)
    return NextResponse.json(
      { error: 'Failed to generate periodic report' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Periodic learning report generation API',
    usage: 'POST with userId, period, and optional endDate in request body',
    periods: {
      daily: '过去24小时的学习报告',
      weekly: '过去7天的学习报告'
    },
    reportIncludes: [
      'learning_trends - 学习趋势分析',
      'performance_analysis - 综合表现分析',
      'insights - 学习洞察和发现',
      'recommendations - 基于报告的建议',
      'visualizations - 数据可视化图表'
    ]
  })
}