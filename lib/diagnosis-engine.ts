// D1认知诊断模型配置
export interface D1DiagnosisConfig {
  standardAccuracyThreshold: number      // 标准题正确率阈值 (> 85%)
  variantAccuracyThreshold: number       // 变式题正确率阈值 (< 40%)
  minStandardQuestions: number           // 最少标准题数量 (≥ 3)
  minVariantQuestions: number            // 最少变式题数量 (≥ 2)
  durationRatioThreshold: number          // 用时比阈值 (> 0.6)
  confidenceThreshold: number            // 置信度阈值 (> 50%)
}

export interface AnswerPattern {
  standardAnswers: AnswerRecord[]
  variantAnswers: AnswerRecord[]
  standardCount: number
  variantCount: number
  standardCorrect: number
  variantCorrect: number
  standardAccuracy: number
  variantAccuracy: number
  avgDuration: number
  standardAvgDuration: number
  durationRatio: number
  changeCount: number
}

export interface DiagnosisResult {
  userId: string
  knowledgePointId: string
  diagnosisType: string
  isTriggered: boolean
  confidence: number
  pattern: AnswerPattern
  explanation: string
  interventionRecommendation: string
  metadata: any
}

export interface AnswerRecord {
  question_id: string
  user_id: string
  question: {
    is_variant: boolean
    knowledge_point_id: string
    difficulty: number
  }
  user_answer: string
  is_correct: boolean
  time_spent_seconds: number
  change_count: number
  start_time: string
  submit_time: string
  created_at: string
}

// D1认知诊断引擎
export class D1DiagnosisEngine {
  private config: D1DiagnosisConfig

  constructor(config?: Partial<D1DiagnosisConfig>) {
    this.config = {
      standardAccuracyThreshold: 0.85,
      variantAccuracyThreshold: 0.40,
      minStandardQuestions: 3,
      minVariantQuestions: 2,
      durationRatioThreshold: 0.6,
      confidenceThreshold: 0.5,
      ...config
    }
  }

  // 执行D1诊断
  async diagnose(
    userId: string,
    knowledgePointId: string,
    answers: AnswerRecord[]
  ): Promise<DiagnosisResult> {
    // 分析答题模式
    const pattern = this.analyzeAnswerPattern(answers)
    
    // 判断是否满足D1条件
    const isTriggered = this.checkD1Conditions(pattern)
    
    // 计算置信度
    const confidence = this.calculateConfidence(pattern, isTriggered)
    
    // 生成解释和建议
    const explanation = this.generateExplanation(pattern, isTriggered)
    const interventionRecommendation = this.generateRecommendation(pattern, isTriggered)
    
    return {
      userId,
      knowledgePointId,
      diagnosisType: 'D1',
      isTriggered,
      confidence,
      pattern,
      explanation,
      interventionRecommendation,
      metadata: {
        config: this.config,
        diagnosed_at: new Date().toISOString(),
        sample_data: answers.slice(-10) // 最近10条记录
      }
    }
  }

  // 分析答题模式
  private analyzeAnswerPattern(answers: AnswerRecord[]): AnswerPattern {
    // 分离标准题和变式题
    const standardAnswers = answers.filter(a => !a.question.is_variant)
    const variantAnswers = answers.filter(a => a.question.is_variant)

    const standardCount = standardAnswers.length
    const variantCount = variantAnswers.length
    
    const standardCorrect = standardAnswers.filter(a => a.is_correct).length
    const variantCorrect = variantAnswers.filter(a => a.is_correct).length
    
    const standardAccuracy = standardCount > 0 ? standardCorrect / standardCount : 0
    const variantAccuracy = variantCount > 0 ? variantCorrect / variantCount : 0
    
    const allDurations = answers.map(a => a.time_spent_seconds)
    const avgDuration = allDurations.length > 0 ? 
      allDurations.reduce((sum, d) => sum + d, 0) / allDurations.length : 0
    
    const standardDurations = standardAnswers.map(a => a.time_spent_seconds)
    const standardAvgDuration = standardDurations.length > 0 ?
      standardDurations.reduce((sum, d) => sum + d, 0) / standardDurations.length : 0
    
    const durationRatio = avgDuration > 0 ? standardAvgDuration / avgDuration : 0
    
    const totalChanges = answers.reduce((sum, a) => sum + a.change_count, 0)
    const changeCount = answers.length > 0 ? totalChanges / answers.length : 0

    return {
      standardAnswers,
      variantAnswers,
      standardCount,
      variantCount,
      standardCorrect,
      variantCorrect,
      standardAccuracy,
      variantAccuracy,
      avgDuration,
      standardAvgDuration,
      durationRatio,
      changeCount
    }
  }

  // 检查D1诊断条件
  private checkD1Conditions(pattern: AnswerPattern): boolean {
    const conditions = [
      pattern.standardCount >= this.config.minStandardQuestions,
      pattern.variantCount >= this.config.minVariantQuestions,
      pattern.standardAccuracy > this.config.standardAccuracyThreshold,
      pattern.variantAccuracy < this.config.variantAccuracyThreshold,
      pattern.durationRatio > this.config.durationRatioThreshold
    ]

    // D1模式：标准题高正确率 + 变式题低正确率 + 足够的题目数量
    return conditions.every(condition => condition)
  }

  // 计算诊断置信度
  private calculateConfidence(pattern: AnswerPattern, isTriggered: boolean): number {
    if (!isTriggered) {
      return 0
    }

    // 基于多个因素计算置信度
    const accuracyDiff = Math.abs(pattern.standardAccuracy - pattern.variantAccuracy)
    const questionCountScore = Math.min(
      (pattern.standardCount + pattern.variantCount) / 20, // 20题满分
      1
    )
    const durationScore = Math.min(pattern.durationRatio, 1)
    
    // 综合置信度 = 准确率差异 * 题目数量权重 * 用时权重
    const confidence = accuracyDiff * 0.5 + questionCountScore * 0.3 + durationScore * 0.2
    
    return Math.min(Math.round(confidence * 100), 100)
  }

  // 生成诊断解释
  private generateExplanation(pattern: AnswerPattern, isTriggered: boolean): string {
    if (!isTriggered) {
      return '未检测到典型的"背题依赖"学习模式'
    }

    const standardPercent = Math.round(pattern.standardAccuracy * 100)
    const variantPercent = Math.round(pattern.variantAccuracy * 100)
    
    return `检测到典型的"背题依赖"学习模式：
• 标准题正确率：${standardPercent}%（高于${Math.round(this.config.standardAccuracyThreshold * 100)}%阈值）
• 变式题正确率：${variantPercent}%（低于${Math.round(this.config.variantAccuracyThreshold * 100)}%阈值）
• 题目数量：标准题${pattern.standardCount}道，变式题${pattern.variantCount}道
• 学习稳定性：${Math.round(pattern.durationRatio * 100)}%（排除猜测行为）`
  }

  // 生成干预建议
  private generateRecommendation(pattern: AnswerPattern, isTriggered: boolean): string {
    if (!isTriggered) {
      return '继续正常练习，保持当前学习节奏'
    }

    return `建议立即启动概念重建干预：
1. 优先完成排序题，建立概念间逻辑关系
2. 通过判断题校正关键概念理解
3. 使用归因题培养元认知能力
4. 适当降低练习难度，注重基础概念掌握
5. 减少机械重复练习，增加理解性学习活动`
  }

  // 获取诊断配置
  getConfig(): D1DiagnosisConfig {
    return { ...this.config }
  }

  // 更新诊断配置
  updateConfig(newConfig: Partial<D1DiagnosisConfig>): void {
    this.config = { ...this.config, ...newConfig }
  }

  // 验证数据质量
  validateData(answers: AnswerRecord[]): { isValid: boolean; issues: string[] } {
    const issues: string[] = []

    if (answers.length === 0) {
      issues.push('没有答题数据')
    }

    const standardCount = answers.filter(a => !a.question.is_variant).length
    const variantCount = answers.filter(a => a.question.is_variant).length

    if (standardCount < this.config.minStandardQuestions) {
      issues.push(`标准题数量不足（${standardCount} < ${this.config.minStandardQuestions}）`)
    }

    if (variantCount < this.config.minVariantQuestions) {
      issues.push(`变式题数量不足（${variantCount} < ${this.config.minVariantQuestions}）`)
    }

    // 检查时间异常
    const abnormalTimes = answers.filter(a => a.time_spent_seconds <= 0 || a.time_spent_seconds > 600)
    if (abnormalTimes.length > 0) {
      issues.push(`发现${abnormalTimes.length}条异常答题时间记录`)
    }

    return {
      isValid: issues.length === 0,
      issues
    }
  }

  // 获取诊断报告
  generateDiagnosticReport(result: DiagnosisResult): string {
    const { pattern, isTriggered, confidence, explanation } = result

    let report = `# D1认知诊断报告\n\n`
    report += `**诊断结果：${isTriggered ? '✅ 触发干预' : '❌ 未触发'}**\n\n`
    report += `**置信度：${confidence}%**\n\n`
    
    report += `## 答题模式分析\n`
    report += `- 标准题：${pattern.standardCount}道，正确率 ${Math.round(pattern.standardAccuracy * 100)}%\n`
    report += `- 变式题：${pattern.variantCount}道，正确率 ${Math.round(pattern.variantAccuracy * 100)}%\n`
    report += `- 平均用时：${Math.round(pattern.avgDuration)}秒\n`
    report += `- 用时稳定性：${Math.round(pattern.durationRatio * 100)}%\n\n`

    report += `## 诊断说明\n${explanation}\n\n`
    report += `## 干预建议\n${result.interventionRecommendation}\n`

    return report
  }
}

// 默认D1诊断引擎实例
export const d1DiagnosisEngine = new D1DiagnosisEngine()

// 辅助函数：从数据库记录转换为AnswerRecord格式
export function transformDbRecordsToAnswerRecords(records: any[]): AnswerRecord[] {
  return records.map(record => ({
    question_id: record.question_id,
    user_id: record.user_id,
    question: {
      is_variant: record.questions?.is_variant || false,
      knowledge_point_id: record.knowledge_point_id,
      difficulty: record.questions?.difficulty || 1
    },
    user_answer: record.user_answer,
    is_correct: record.is_correct,
    time_spent_seconds: record.time_spent_seconds,
    change_count: record.change_count || 0,
    start_time: record.start_time,
    submit_time: record.submit_time,
    created_at: record.created_at
  }))
}