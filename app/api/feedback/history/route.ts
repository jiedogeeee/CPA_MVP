/**
 * 反馈历史查询API
 * 
 * 获取用户的历史反馈记录，支持分页和筛选。
 */

import { NextRequest, NextResponse } from 'next/server'
import { feedbackLoopService } from '@/lib/services/feedback-loop'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const limit = searchParams.get('limit')
    const feedbackType = searchParams.get('feedbackType')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // 解析限制数量
    const parsedLimit = limit ? parseInt(limit, 10) : 20
    if (isNaN(parsedLimit) || parsedLimit <= 0) {
      return NextResponse.json(
        { error: 'Limit must be a positive number' },
        { status: 400 }
      )
    }

    // 获取反馈历史
    const feedbackHistory = await feedbackLoopService.getFeedbackHistory(userId, parsedLimit)

    // 按类型筛选（如果指定）
    let filteredHistory = feedbackHistory
    if (feedbackType) {
      filteredHistory = feedbackHistory.filter(feedback => feedback.feedbackType === feedbackType)
    }

    return NextResponse.json({
      success: true,
      data: {
        userId,
        total: filteredHistory.length,
        feedbacks: filteredHistory
      }
    })
  } catch (error) {
    console.error('Error fetching feedback history:', error)
    return NextResponse.json(
      { error: 'Failed to fetch feedback history' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, feedbackId } = body as {
      userId: string
      feedbackId: string
    }

    if (!userId || !feedbackId) {
      return NextResponse.json(
        { error: 'User ID and feedback ID are required' },
        { status: 400 }
      )
    }

    // 标记反馈为已处理
    const success = await feedbackLoopService.markFeedbackAsProcessed(userId, feedbackId)

    if (success) {
      return NextResponse.json({
        success: true,
        message: 'Feedback marked as processed'
      })
    } else {
      return NextResponse.json(
        { error: 'Failed to mark feedback as processed' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Error marking feedback as processed:', error)
    return NextResponse.json(
      { error: 'Failed to mark feedback as processed' },
      { status: 500 }
    )
  }
}