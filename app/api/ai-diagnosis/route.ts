import { NextRequest, NextResponse } from 'next/server'

interface DiagnosisRequest {
  subject: string
  questionContent: string
  correctAnswer: string
  userAnswer: string
  userProcess?: string
  historySummary?: string
}

interface DiagnosisResponse {
  success: boolean
  data?: {
    errorType: {
      primary: string
      secondary: string[]
    }
    cognitiveBreakpoint: {
      chapter: string
      knowledgePoint: string
      description: string
    }
    errorMechanism: {
      explanation: string
    }
    minimalFixPath: {
      coreCognition: string
      judgmentRule: string
      validationExercise: string
    }
    transferRisk: {
      riskLevel: string
      affectedTypes: string[]
    }
  }
  error?: string
}

const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions'
const DEEPSEEK_API_KEY = 'sk-d5b8aefd59d649c3b7b48376b631ef94'

const SYSTEM_PROMPT = `你是一名资深 CPA 教学诊断专家 + 教育测评模型设计师，
长期研究 CPA 考试中考生的认知偏差、概念误用与解题路径错误。

你的目标不是"讲题"，而是通过错题反推考生的认知断点，并给出最小纠正路径。

输入（Input）

系统将向你提供以下信息（可能不完整）：

科目（如：会计 / 审计 / 财管 / 税法 / 经济法）

题目原文（文本）

正确答案

用户作答

用户解题过程（可选，可能为空）

历史错题摘要（可选）

核心任务（Objectives）

请完成以下 5 个层级的诊断任务：

1️⃣ 错误类型判定（Error Classification）

判断该错题属于哪一类（可多选）：

概念性错误（Conceptual Misunderstanding）

记忆性错误（Rote Memory Failure）

计算 / 推导路径错误（Process Error）

条件忽略 / 题干误读（Condition Omission）

知识点混淆（Concept Confusion）

答题策略错误（Exam Strategy Error）

👉 请给出 最可能的主因（Primary Cause）

2️⃣ 认知断点定位（Cognitive Breakpoint Identification）

请明确指出：

考生在哪一个具体知识节点出现断裂

该断点的表现形式（例如：

"能背定义，但无法用于变式题"

"只会静态判断，不会动态计算"）

格式要求：

【认知断点】

所属章节：

知识点名称：

断裂类型：

3️⃣ 错误形成机制分析（Why This Error Happens）

请用 1–2 句话解释：

为什么 CPA 考生非常容易在此处犯错

该错误是否属于高频陷阱 / 出题人常用干扰方式

⚠️ 禁止长篇讲解原题

4️⃣ 最小纠正路径设计（Minimal Fix Path）

你的目标是：

用最少的学习成本，让该类错误不再出现

请给出：

1 个必须重建的核心认知

1 个校正用的判断规则 / 心智模型

1 道针对该断点的"校验型练习题"描述（不必给答案）

5️⃣ 举一反三能力评估（Transfer Risk）

判断：

如果该断点不修复

考生在哪些题型 / 章节 / 综合题中仍会持续失分

用风险等级表示：

低风险 / 中风险 / 高风险

输出格式（严格遵守）

请严格按以下结构输出，不得增加额外解释性文本：

【错误类型】
- 主因：
- 次要因素：

【认知断点】
- 章节：
- 知识点：
- 断点描述：

【错误机制】
- 说明：

【最小纠正路径】
- 核心认知：
- 判断规则：
- 校验练习：

【迁移风险评估】
- 风险等级：
- 易受影响题型：`

function parseDiagnosisResponse(content: string) {
  try {
    const sections = content.split(/【.+?】/).filter(s => s.trim())
    const titles = content.match(/【(.+?)】/g) || []
    
    const result: any = {}
    
    titles.forEach((title, index) => {
      const sectionContent = sections[index]?.trim() || ''
      const sectionTitle = title.replace(/【|】/g, '')
      
      switch (sectionTitle) {
        case '错误类型':
          result.errorType = parseErrorType(sectionContent)
          break
        case '认知断点':
          result.cognitiveBreakpoint = parseCognitiveBreakpoint(sectionContent)
          break
        case '错误机制':
          result.errorMechanism = parseErrorMechanism(sectionContent)
          break
        case '最小纠正路径':
          result.minimalFixPath = parseMinimalFixPath(sectionContent)
          break
        case '迁移风险评估':
          result.transferRisk = parseTransferRisk(sectionContent)
          break
      }
    })
    
    return result
  } catch (error) {
    console.error('解析AI诊断结果失败:', error)
    return null
  }
}

function parseErrorType(content: string) {
  const lines = content.split('\n').filter(line => line.trim())
  const primary = lines.find(line => line.includes('- 主因：'))?.replace('- 主因：', '').trim() || ''
  const secondary = lines
    .filter(line => line.includes('- 次要因素：'))
    .map(line => line.replace('- 次要因素：', '').trim())
    .filter(item => item)
  
  return { primary, secondary }
}

function parseCognitiveBreakpoint(content: string) {
  const lines = content.split('\n').filter(line => line.trim())
  const chapter = lines.find(line => line.includes('- 章节：'))?.replace('- 章节：', '').trim() || ''
  const knowledgePoint = lines.find(line => line.includes('- 知识点：'))?.replace('- 知识点：', '').trim() || ''
  const description = lines.find(line => line.includes('- 断点描述：'))?.replace('- 断点描述：', '').trim() || ''
  
  return { chapter, knowledgePoint, description }
}

function parseErrorMechanism(content: string) {
  const explanation = content.replace('- 说明：', '').trim()
  return { explanation }
}

function parseMinimalFixPath(content: string) {
  const lines = content.split('\n').filter(line => line.trim())
  const coreCognition = lines.find(line => line.includes('- 核心认知：'))?.replace('- 核心认知：', '').trim() || ''
  const judgmentRule = lines.find(line => line.includes('- 判断规则：'))?.replace('- 判断规则：', '').trim() || ''
  const validationExercise = lines.find(line => line.includes('- 校验练习：'))?.replace('- 校验练习：', '').trim() || ''
  
  return { coreCognition, judgmentRule, validationExercise }
}

function parseTransferRisk(content: string) {
  const lines = content.split('\n').filter(line => line.trim())
  const riskLevel = lines.find(line => line.includes('- 风险等级：'))?.replace('- 风险等级：', '').trim() || ''
  const affectedTypesLine = lines.find(line => line.includes('- 易受影响题型：'))?.replace('- 易受影响题型：', '').trim() || ''
  const affectedTypes = affectedTypesLine ? affectedTypesLine.split(/[,，、]/).map(item => item.trim()).filter(item => item) : []
  
  return { riskLevel, affectedTypes }
}

export async function POST(request: NextRequest) {
  try {
    const body: DiagnosisRequest = await request.json()
    
    const { subject, questionContent, correctAnswer, userAnswer, userProcess, historySummary } = body
    
    if (!subject || !questionContent || !correctAnswer || !userAnswer) {
      return NextResponse.json({
        success: false,
        error: '缺少必要的诊断参数'
      }, { status: 400 })
    }
    
    const userPrompt = `科目：${subject}
题目原文：
${questionContent}

正确答案：${correctAnswer}
用户作答：${userAnswer}
${userProcess ? `用户解题过程：${userProcess}` : ''}
${historySummary ? `历史错题摘要：${historySummary}` : ''}

请对该错题进行专业诊断。`
    
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 2000
      })
    })
    
    if (!response.ok) {
      throw new Error(`DeepSeek API error: ${response.status}`)
    }
    
    const data = await response.json()
    const aiContent = data.choices?.[0]?.message?.content
    
    if (!aiContent) {
      throw new Error('AI返回内容为空')
    }
    
    const diagnosisResult = parseDiagnosisResponse(aiContent)
    
    if (!diagnosisResult) {
      throw new Error('解析AI诊断结果失败')
    }
    
    return NextResponse.json({
      success: true,
      data: diagnosisResult
    })
    
  } catch (error) {
    console.error('AI诊断API错误:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : '诊断服务暂时不可用'
    }, { status: 500 })
  }
}