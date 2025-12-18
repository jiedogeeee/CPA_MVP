import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { 
      session_id, 
      question_id, 
      user_id, 
      answer, 
      is_correct, 
      knowledge_point_id,
      is_variant,
      duration,
      change_count,
      answered_at
    } = await request.json()

    // 验证必要参数
    if (!session_id || !question_id || !user_id || !answer || !answered_at) {
      return NextResponse.json(
        { error: '缺少必要参数: session_id, question_id, user_id, answer, answered_at' },
        { status: 400 }
      )
    }

    // 插入答案记录
    const { data, error } = await supabase
      .from('answers')
      .insert({
        session_id,
        question_id,
        user_id,
        answer,
        is_correct,
        knowledge_point_id,
        is_variant,
        duration,
        change_count,
        answered_at: new Date(answered_at).toISOString()
      })
      .select()
      .single()

    if (error) {
      console.error('记录答案失败:', error)
      return NextResponse.json(
        { error: '记录答案失败' },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      success: true, 
      answer_id: data.id 
    })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    )
  }
}