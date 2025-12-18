import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { user_id, knowledge_point_id, started_at } = await request.json()

    // 验证必要参数
    if (!user_id || !knowledge_point_id || !started_at) {
      return NextResponse.json(
        { error: '缺少必要参数: user_id, knowledge_point_id, started_at' },
        { status: 400 }
      )
    }

    // 插入练习会话记录
    const { data, error } = await supabase
      .from('practice_sessions')
      .insert({
        user_id,
        knowledge_point_id,
        started_at: new Date(started_at).toISOString(),
        status: 'active'
      })
      .select()
      .single()

    if (error) {
      console.error('创建练习会话失败:', error)
      return NextResponse.json(
        { error: '创建练习会话失败' },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      success: true, 
      session_id: data.id 
    })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    )
  }
}