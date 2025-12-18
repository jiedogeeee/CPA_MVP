import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { 
      question_id,
      knowledge_point_id,
      session_id,
      answer,
      is_correct,
      duration,
      change_count,
      start_time,
      submit_time,
      is_variant
    } = await request.json()

    // 验证必要参数
    if (!session_id || !question_id || !answer || !submit_time) {
      return NextResponse.json(
        { error: '缺少必要参数: session_id, question_id, answer, submit_time' },
        { status: 400 }
      )
    }

    // 简单返回成功，暂时不存储到数据库
    // 在实际应用中，这里应该连接到数据库存储答案信息
    console.log('答案提交:', {
      question_id,
      knowledge_point_id,
      session_id,
      answer,
      is_correct,
      duration,
      change_count,
      start_time,
      submit_time,
      is_variant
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