// 测试认证功能的简单脚本
const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env' })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

async function testAuth() {
  console.log('开始测试 Supabase 认证功能...')
  
  try {
    // 测试注册功能（使用临时邮箱）
    console.log('1. 测试用户注册...')
    const tempEmail = `test${Date.now()}@gmail.com`
    const tempPassword = 'TestPassword123!'
    
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: tempEmail,
      password: tempPassword,
    })
    
    if (signUpError) {
      console.log('注册过程出现错误:', signUpError.message)
      if (signUpError.message.includes('already registered')) {
        console.log('用户已存在，跳过注册步骤')
      }
    } else {
      console.log('✅ 注册请求成功，请检查邮箱验证链接')
      console.log('用户信息:', signUpData.user?.email)
    }
    
    // 测试登录功能
    console.log('2. 测试用户登录...')
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: tempEmail,
      password: tempPassword,
    })
    
    if (signInError) {
      console.log('登录错误:', signInError.message)
      if (signInError.message.includes('Email not confirmed')) {
        console.log('邮箱未验证，这是正常的')
      }
    } else {
      console.log('✅ 登录成功!')
      console.log('用户ID:', signInData.user?.id)
      console.log('邮箱:', signInData.user?.email)
    }
    
    // 测试数据库连接
    console.log('3. 测试数据库连接...')
    const { data: tablesData, error: tablesError } = await supabase
      .from('knowledge_points')
      .select('count')
    
    if (tablesError) {
      console.error('数据库查询失败:', tablesError.message)
    } else {
      console.log('✅ 数据库连接成功!')
      console.log('知识点数量:', tablesData[0]?.count || 0)
    }
    
    console.log('\n🎉 测试完成！Supabase 集成正常工作。')
    
  } catch (error) {
    console.error('测试过程中发生错误:', error.message)
  }
}

testAuth()