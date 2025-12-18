const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

async function testConnection() {
  try {
    console.log('测试 Supabase 连接...')
    
    // 测试连接
    const { data, error } = await supabase.from('users').select('count')
    
    if (error) {
      console.error('连接失败:', error)
      return
    }
    
    console.log('✅ Supabase 连接成功!')
    console.log('数据查询结果:', data)
    
    // 测试认证状态
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    
    if (sessionError) {
      console.error('获取会话失败:', sessionError)
    } else {
      console.log('当前会话状态:', session ? '已登录' : '未登录')
    }
    
  } catch (error) {
    console.error('测试失败:', error)
  }
}

testConnection()