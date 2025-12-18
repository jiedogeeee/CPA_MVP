import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { user_id, knowledge_point_id, force = false } = await request.json()

    // 验证必要参数
    if (!user_id || !knowledge_point_id) {
      return NextResponse.json(
        { error: '缺少必要参数: user_id, knowledge_point_id' },
        { status: 400 }
      )
    }

    // 检查是否需要强制重新诊断，或者检查是否有足够的答题数据
    if (!force) {
      // 检查最近是否已有诊断结果
      const { data: recentDiagnosis } = await supabase
        .from('diagnosis_results')
        .select('id, diagnosed_at')
        .eq('user_id', user_id)
        .eq('knowledge_point_id', knowledge_point_id)
        .order('diagnosed_at', { ascending: false })
        .limit(1)

      if (recentDiagnosis && recentDiagnosis.length > 0) {
        const lastDiagnosisTime = new Date(recentDiagnosis[0].diagnosed_at)
        const now = new Date()
        const hoursSinceLastDiagnosis = (now.getTime() - lastDiagnosisTime.getTime()) / (1000 * 60 * 60)
        
        // 如果上次诊断在24小时内，且不是强制重新诊断，则返回现有结果
        if (hoursSinceLastDiagnosis < 24) {
          return NextResponse.json({
            success: true,
            diagnosis_id: recentDiagnosis[0].id,
            message: '使用最近的诊断结果'
          })
        }
      }
    }

    // 获取该知识点的答题数据
    const { data: answers, error: answersError } = await supabase
      .from('answers')
      .select('*')
      .eq('user_id', user_id)
      .eq('knowledge_point_id', knowledge_point_id)
      .order('answered_at', { ascending: false })

    if (answersError) {
      console.error('获取答题数据失败:', answersError)
      return NextResponse.json(
        { error: '获取答题数据失败' },
        { status: 500 }
      )
    }

    // 检查是否有足够的数据进行诊断
    if (!answers || answers.length < 5) {
      return NextResponse.json(
        { 
          success: false, 
          message: '答题数据不足，需要至少5道题才能进行诊断' 
        },
        { status: 400 }
      )
    }

    // 分离标准题和变式题
    const standardAnswers = answers.filter(a => !a.is_variant)
    const variantAnswers = answers.filter(a => a.is_variant)

    // 计算诊断指标
    const standardAccuracy = standardAnswers.length > 0 
      ? (standardAnswers.filter(a => a.is_correct).length / standardAnswers.length) * 100 
      : 0
    
    const variantAccuracy = variantAnswers.length > 0 
      ? (variantAnswers.filter(a => a.is_correct).length / variantAnswers.length) * 100 
      : 0

    // 计算平均用时比例（标准题用时/变式题用时）
    const standardAvgDuration = standardAnswers.length > 0 
      ? standardAnswers.reduce((sum, a) => sum + a.duration, 0) / standardAnswers.length 
      : 1
    
    const variantAvgDuration = variantAnswers.length > 0 
      ? variantAnswers.reduce((sum, a) => sum + a.duration, 0) / variantAnswers.length 
      : 1
    
    const avgDurationRatio = standardAvgDuration > 0 
      ? (variantAvgDuration / standardAvgDuration) * 100 
      : 100

    // D1诊断算法：判断是否为"背题依赖"模式
    const accuracyDifferential = standardAccuracy - variantAccuracy
    const isTriggered = accuracyDifferential > 30 && variantAccuracy < 50
    const confidenceScore = Math.min(100, Math.max(0, 
      (accuracyDifferential / 50) * 50 + 
      (avgDurationRatio > 150 ? 20 : 0) +
      (standardAnswers.length > variantAnswers.length ? 10 : 0)
    ))

    // 插入诊断结果
    const { data: diagnosis, error: diagnosisError } = await supabase
      .from('diagnosis_results')
      .insert({
        user_id,
        knowledge_point_id,
        diagnosis_type: 'D1',
        is_triggered: isTriggered,
        confidence_score: Math.round(confidenceScore),
        standard_accuracy: Math.round(standardAccuracy),
        variant_accuracy: Math.round(variantAccuracy),
        avg_duration_ratio: Math.round(avgDurationRatio),
        standard_count: standardAnswers.length,
        variant_count: variantAnswers.length,
        metadata: {
          explanation: isTriggered 
            ? '检测到典型的"背题依赖"学习模式：标准题表现良好但变式题较差'
            : '学习模式正常，能够灵活应用知识',
          intervention_recommendation: isTriggered 
            ? '建议立即启动概念重建干预训练'
            : '继续保持当前学习节奏',
          accuracy_differential: accuracyDifferential,
          avg_duration_standard: Math.round(standardAvgDuration),
          avg_duration_variant: Math.round(variantAvgDuration)
        },
        diagnosed_at: new Date().toISOString()
      })
      .select()
      .single()

    if (diagnosisError) {
      console.error('保存诊断结果失败:', diagnosisError)
      return NextResponse.json(
        { error: '保存诊断结果失败' },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      success: true, 
      diagnosis_id: diagnosis.id,
      is_triggered: isTriggered,
      confidence_score: Math.round(confidenceScore),
      standard_accuracy: Math.round(standardAccuracy),
      variant_accuracy: Math.round(variantAccuracy)
    })

  } catch (error) {
    console.error('API错误:', error)
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    )
  }
}