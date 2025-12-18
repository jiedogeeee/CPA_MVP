import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { 
      session_id,
      ended_at,
      total_questions,
      completed_questions,
      correct_answers,
      time_spent_seconds
    } = await request.json()

    // 验证必要参数
    if (!session_id || !ended_at) {
      return NextResponse.json(
        { error: '缺少必要参数: session_id, ended_at' },
        { status: 400 }
      )
    }

    // 简单返回成功，暂时不存储到数据库
    // 在实际应用中，这里应该连接到数据库存储会话结束信息
    console.log('练习会话结束:', {
      session_id,
      ended_at,
      total_questions,
      completed_questions,
      correct_answers,
      time_spent_seconds
    })

    return NextResponse.json({ 
      success: true
    })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    )
  }
}