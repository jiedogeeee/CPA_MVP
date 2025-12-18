import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { session_id, total_questions, answered_count, correct_count, ended_at } = await request.json()

    // 验证必要参数
    if (!session_id || ended_at === undefined) {
      return NextResponse.json(
        { error: '缺少必要参数: session_id, ended_at' },
        { status: 400 }
      )
    }

    // 更新练习会话记录
    const { data, error } = await supabase
      .from('practice_sessions')
      .update({
        ended_at: new Date(ended_at).toISOString(),
        total_questions,
        answered_count,
        correct_count,
        status: 'completed'
      })
      .eq('id', session_id)
      .select()
      .single()

    if (error) {
      console.error('结束练习会话失败:', error)
      return NextResponse.json(
        { error: '结束练习会话失败' },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      success: true, 
      session: data 
    })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    )
  }
}