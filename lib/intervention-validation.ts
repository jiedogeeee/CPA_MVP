// 干预效果验证系统
export interface ValidationPlan {
  id: string
  userId: string
  interventionId: string
  knowledgePointId: string
  baselineAccuracy: number
  baselineAvgDuration: number
  status: 'pending' | 'active' | 'completed' | 'failed'
  scheduledAt: Date
  questionsRequired: number
  validationQuestions: ValidationQuestion[]
}

export interface ValidationQuestion {
  id: string
  isVariant: boolean
  difficulty: number
  knowledgePointId: string
  content: string
  options: string[]
  correctAnswer: string
}

export interface ValidationResult {
  id: string
  validationPlanId: string
  postInterventionAccuracy: number
  postInterventionAvgDuration: number
  accuracyImprovement: number
  durationChangeRatio: number
  errorPatternChange: any
  isEffective: boolean
  confidenceLevel: number
  recommendations: string[]
  completedAt: Date
}

export class InterventionValidationSystem {
  // 创建验证计划
  async createValidationPlan(
    userId: string,
    interventionId: string,
    knowledgePointId: string,
    baselineData: {
      accuracy: number
      avgDuration: number
    }
  ): Promise<ValidationPlan> {
    const plan: ValidationPlan = {
      id: this.generateId(),
      userId,
      interventionId,
      knowledgePointId,
      baselineAccuracy: baselineData.accuracy,
      baselineAvgDuration: baselineData.avgDuration,
      status: 'pending',
      scheduledAt: this.calculateValidationTime(),
      questionsRequired: 5, // 需要5道题进行验证
      validationQuestions: await this.generateValidationQuestions(knowledgePointId)
    }

    // 保存到数据库
    await this.saveValidationPlan(plan)
    
    return plan
  }

  // 生成验证题目（主要是变式题）
  private async generateValidationQuestions(knowledgePointId: string): Promise<ValidationQuestion[]> {
    // 这里应该从题库中获取，现在生成模拟数据
    return [
      {
        id: 'val_1',
        isVariant: true,
        difficulty: 3,
        knowledgePointId,
        content: '若方程ax² + bx + c = 0的判别式等于0，则该方程的解的情况是什么？',
        options: [
          '有两个不等实数根',
          '有两个相等实数根',
          '没有实数根',
          '解的情况不确定'
        ],
        correctAnswer: '有两个相等实数根'
      },
      {
        id: 'val_2',
        isVariant: true,
        difficulty: 4,
        knowledgePointId,
        content: '一个二次函数的图像与x轴有两个交点，对应的方程有什么特征？',
        options: [
          '判别式大于0',
          '判别式等于0',
          '判别式小于0',
          '与判别式无关'
        ],
        correctAnswer: '判别式大于0'
      }
    ]
  }

  // 计算验证时间（通常在干预后24-48小时）
  private calculateValidationTime(): Date {
    const now = new Date()
    // 安排在24-48小时后
    const hoursLater = 24 + Math.random() * 24
    return new Date(now.getTime() + hoursLater * 60 * 60 * 1000)
  }

  // 开始验证
  async startValidation(planId: string): Promise<void> {
    const plan = await this.getValidationPlan(planId)
    if (!plan) {
      throw new Error('Validation plan not found')
    }

    plan.status = 'active'
    await this.updateValidationPlan(plan)
  }

  // 提交验证答案
  async submitValidationAnswer(
    planId: string,
    questionId: string,
    userAnswer: string,
    duration: number
  ): Promise<void> {
    // 保存验证答题记录
    const answerRecord = {
      planId,
      questionId,
      userAnswer,
      duration,
      isCorrect: false, // 需要验证
      submitTime: new Date()
    }

    await this.saveValidationAnswer(answerRecord)
  }

  // 完成验证并分析效果
  async completeValidation(planId: string): Promise<ValidationResult> {
    const plan = await this.getValidationPlan(planId)
    if (!plan) {
      throw new Error('Validation plan not found')
    }

    // 获取验证答题数据
    const validationAnswers = await this.getValidationAnswers(planId)
    
    // 计算验证指标
    const postInterventionAccuracy = this.calculateAccuracy(validationAnswers)
    const postInterventionAvgDuration = this.calculateAvgDuration(validationAnswers)
    
    const accuracyImprovement = postInterventionAccuracy - plan.baselineAccuracy
    const durationChangeRatio = postInterventionAvgDuration / plan.baselineAvgDuration
    
    // 分析错误模式变化
    const errorPatternChange = await this.analyzeErrorPatternChange(
      plan.userId, 
      plan.knowledgePointId,
      plan.interventionId
    )
    
    // 判断干预效果
    const effectiveness = this.evaluateEffectiveness({
      accuracyImprovement,
      durationChangeRatio,
      errorPatternChange,
      sampleSize: validationAnswers.length
    })
    
    const result: ValidationResult = {
      id: this.generateId(),
      validationPlanId: planId,
      postInterventionAccuracy,
      postInterventionAvgDuration,
      accuracyImprovement,
      durationChangeRatio,
      errorPatternChange,
      isEffective: effectiveness.isEffective,
      confidenceLevel: effectiveness.confidence,
      recommendations: this.generateRecommendations(effectiveness),
      completedAt: new Date()
    }
    
    // 保存验证结果
    await this.saveValidationResult(result)
    
    // 更新验证计划状态
    plan.status = 'completed'
    await this.updateValidationPlan(plan)
    
    return result
  }

  // 计算准确率
  private calculateAccuracy(answers: any[]): number {
    if (answers.length === 0) return 0
    
    const correctCount = answers.filter(a => a.isCorrect).length
    return correctCount / answers.length
  }

  // 计算平均用时
  private calculateAvgDuration(answers: any[]): number {
    if (answers.length === 0) return 0
    
    const totalTime = answers.reduce((sum, a) => sum + a.duration, 0)
    return totalTime / answers.length
  }

  // 分析错误模式变化
  private async analyzeErrorPatternChange(
    userId: string,
    knowledgePointId: string,
    interventionId: string
  ): Promise<any> {
    // 获取干预前后的错误类型分布
    const preInterventionErrors = await this.getErrorPatterns(userId, knowledgePointId, 'before_intervention', interventionId)
    const postInterventionErrors = await this.getErrorPatterns(userId, knowledgePointId, 'after_intervention', interventionId)
    
    return {
      before: preInterventionErrors,
      after: postInterventionErrors,
      changes: this.calculateErrorChanges(preInterventionErrors, postInterventionErrors)
    }
  }

  // 评估干预效果
  private evaluateEffectiveness(data: {
    accuracyImprovement: number
    durationChangeRatio: number
    errorPatternChange: any
    sampleSize: number
  }): { isEffective: boolean; confidence: number } {
    const { accuracyImprovement, durationChangeRatio, errorPatternChange, sampleSize } = data
    
    // 准确率提升权重 (40%)
    const accuracyScore = Math.max(accuracyImprovement * 100, 0) * 0.4
    
    // 用时稳定性权重 (20%)
    const durationScore = durationChangeRatio >= 0.8 && durationChangeRatio <= 1.2 ? 20 : 0
    
    // 错误模式改善权重 (30%)
    const errorPatternScore = this.calculateErrorPatternScore(errorPatternChange) * 0.3
    
    // 样本量权重 (10%)
    const sampleScore = Math.min(sampleSize / 5, 1) * 10
    
    const totalScore = accuracyScore + durationScore + errorPatternScore + sampleScore
    
    return {
      isEffective: totalScore >= 60, // 60分以上认为有效
      confidence: Math.min(totalScore, 100)
    }
  }

  // 计算错误模式分数
  private calculateErrorPatternScore(errorPatternChange: any): number {
    if (!errorPatternChange || !errorPatternChange.changes) return 0
    
    // 基于错误类型减少的情况评分
    const improvementScore = errorPatternChange.changes.reduce((score: number, change: any) => {
      return score + (change.reduction > 0 ? change.reduction * 10 : 0)
    }, 0)
    
    return Math.min(improvementScore, 100)
  }

  // 生成改进建议
  private generateRecommendations(effectiveness: { isEffective: boolean; confidence: number }): string[] {
    const recommendations: string[] = []
    
    if (effectiveness.isEffective) {
      recommendations.push('✅ 干预效果显著，建议保持当前学习方法')
      recommendations.push('📈 继续练习变式题，巩固知识迁移能力')
    } else {
      recommendations.push('⚠️ 干预效果有限，建议进一步分析')
      recommendations.push('🔄 可考虑调整干预策略或增加练习强度')
    }
    
    if (effectiveness.confidence < 70) {
      recommendations.push('📊 建议增加更多练习数据以提高评估准确性')
    }
    
    return recommendations
  }

  // 辅助方法
  private generateId(): string {
    return `validation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  // 以下方法应该连接到实际的数据库
  private async saveValidationPlan(plan: ValidationPlan): Promise<void> {
    console.log('Saving validation plan:', plan)
  }

  private async getValidationPlan(planId: string): Promise<ValidationPlan | null> {
    console.log('Getting validation plan:', planId)
    return null // 模拟
  }

  private async updateValidationPlan(plan: ValidationPlan): Promise<void> {
    console.log('Updating validation plan:', plan)
  }

  private async saveValidationAnswer(answer: any): Promise<void> {
    console.log('Saving validation answer:', answer)
  }

  private async getValidationAnswers(planId: string): Promise<any[]> {
    console.log('Getting validation answers:', planId)
    return [] // 模拟
  }

  private async getErrorPatterns(userId: string, knowledgePointId: string, period: string, interventionId: string): Promise<any> {
    console.log('Getting error patterns:', { userId, knowledgePointId, period, interventionId })
    return {} // 模拟
  }

  private calculateErrorChanges(before: any, after: any): any[] {
    return [] // 模拟
  }

  private async saveValidationResult(result: ValidationResult): Promise<void> {
    console.log('Saving validation result:', result)
  }
}

// 全局验证系统实例
export const validationSystem = new InterventionValidationSystem()