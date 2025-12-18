import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { session_id, knowledge_point_id, started_at } = await request.json()

    // 验证必要参数
    if (!session_id || !knowledge_point_id || !started_at) {
      return NextResponse.json(
        { error: '缺少必要参数: session_id, knowledge_point_id, started_at' },
        { status: 400 }
      )
    }

    // 简单返回成功，暂时不存储到数据库
    // 在实际应用中，这里应该连接到数据库存储会话信息
    console.log('练习会话开始:', {
      session_id,
      knowledge_point_id,
      started_at
    })

    return NextResponse.json({ 
      success: true, 
      session_id 
    })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    )
  }
}