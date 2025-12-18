import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const cachedData = await request.json()

    // 验证必要参数
    if (!cachedData || !Array.isArray(cachedData)) {
      return NextResponse.json(
        { error: '无效的缓存数据格式' },
        { status: 400 }
      )
    }

    // 简单返回成功，暂时不存储到数据库
    // 在实际应用中，这里应该批量处理缓存数据
    console.log('同步缓存数据:', {
      count: cachedData.length,
      data: cachedData
    })

    return NextResponse.json({ 
      success: true,
      synced_count: cachedData.length
    })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    )
  }
}