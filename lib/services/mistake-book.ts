import { 
  MistakeRecord, 
  AnswerRecord, 
  Question, 
  Subject,
  KnowledgePoint 
} from '@/lib/types/cpa'
import { questionBankService } from './question-bank'

// 智能错题本服务
export class MistakeBookService {
  private mistakes: Map<string, MistakeRecord> = new Map()
  private questionBank = questionBankService

  constructor() {
    this.loadMistakes()
  }

  // 记录错题
  async recordMistake(answerRecord: AnswerRecord): Promise<MistakeRecord | null> {
    if (answerRecord.isCorrect) {
      return null // 正确答案不记录
    }

    const question = this.questionBank.getQuestion(answerRecord.questionId)
    if (!question) {
      console.warn('题目不存在，无法记录错题:', answerRecord.questionId)
      return null
    }

    const existingMistake = Array.from(this.mistakes.values())
      .find(m => m.questionId === answerRecord.questionId && !m.mastered)

    if (existingMistake) {
      // 更新现有错题记录
      existingMistake.reviewCount++
      existingMistake.createdAt = new Date()
      this.mistakes.set(existingMistake.id, existingMistake)
      return existingMistake
    }

    // 创建新错题记录
    const mistakeRecord: MistakeRecord = {
      id: `mistake_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      questionId: answerRecord.questionId,
      answerRecordId: answerRecord.id,
      subject: question.subject,
      chapterId: question.chapterId,
      mistakeType: this.analyzeMistakeType(question, answerRecord),
      wrongAnswer: answerRecord.userAnswer,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      createdAt: answerRecord.answeredAt,
      mastered: false,
      reviewCount: 1
    }

    this.mistakes.set(mistakeRecord.id, mistakeRecord)
    this.saveMistakes()
    
    return mistakeRecord
  }

  // 分析错误类型
  private analyzeMistakeType(question: Question, answerRecord: AnswerRecord): 'concept' | 'calculation' | 'understanding' | 'careless' {
    // 基于题目内容和答案差异分析错误类型
    const content = question.content.toLowerCase()
    const userAnswer = Array.isArray(answerRecord.userAnswer) 
      ? answerRecord.userAnswer.join(' ').toLowerCase()
      : answerRecord.userAnswer.toLowerCase()

    // 计算题判断
    if (content.includes('计算') || content.includes('求') || question.type === 'calculation') {
      return 'calculation'
    }

    // 概念题判断
    if (content.includes('定义') || content.includes('概念') || content.includes('原则')) {
      return 'concept'
    }

    // 理解题判断
    if (content.includes('理解') || content.includes('分析') || question.type === 'case_analysis') {
      return 'understanding'
    }

    // 默认为粗心错误
    return 'careless'
  }

  // 获取错题列表
  getMistakes(filters?: {
    subject?: Subject
    chapterId?: string
    mistakeType?: string
    mastered?: boolean
    limit?: number
    offset?: number
  }): MistakeRecord[] {
    let mistakes = Array.from(this.mistakes.values())

    if (filters) {
      if (filters.subject) {
        mistakes = mistakes.filter(m => m.subject === filters.subject)
      }

      if (filters.chapterId) {
        mistakes = mistakes.filter(m => m.chapterId === filters.chapterId)
      }

      if (filters.mistakeType) {
        mistakes = mistakes.filter(m => m.mistakeType === filters.mistakeType)
      }

      if (filters.mastered !== undefined) {
        mistakes = mistakes.filter(m => m.mastered === filters.mastered)
      }
    }

    // 按创建时间倒序排列
    mistakes.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

    if (filters?.offset) {
      mistakes = mistakes.slice(filters.offset)
    }

    if (filters?.limit) {
      mistakes = mistakes.slice(0, filters.limit)
    }

    return mistakes
  }

  // 标记错题为已掌握
  async markAsMastered(mistakeId: string): Promise<boolean> {
    const mistake = this.mistakes.get(mistakeId)
    if (!mistake) {
      return false
    }

    mistake.mastered = true
    mistake.reviewedAt = new Date()
    this.mistakes.set(mistakeId, mistake)
    this.saveMistakes()
    
    return true
  }

  // 取消掌握标记
  async unmarkMastered(mistakeId: string): Promise<boolean> {
    const mistake = this.mistakes.get(mistakeId)
    if (!mistake) {
      return false
    }

    mistake.mastered = false
    mistake.reviewedAt = new Date()
    this.mistakes.set(mistakeId, mistake)
    this.saveMistakes()
    
    return true
  }

  // 获取错题统计
  getMistakeStats(): {
    total: number
    mastered: number
    pending: number
    bySubject: Record<Subject, number>
    byType: Record<string, number>
    recentMistakes: number
  } {
    const mistakes = Array.from(this.mistakes.values())
    const total = mistakes.length
    const mastered = mistakes.filter(m => m.mastered).length
    const pending = total - mastered

    // 按科目统计
    const bySubject: Record<string, number> = {}
    mistakes.forEach(m => {
      bySubject[m.subject] = (bySubject[m.subject] || 0) + 1
    })

    // 按错误类型统计
    const byType: Record<string, number> = {}
    mistakes.forEach(m => {
      byType[m.mistakeType] = (byType[m.mistakeType] || 0) + 1
    })

    // 最近7天的错题
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const recentMistakes = mistakes.filter(m => m.createdAt > sevenDaysAgo).length

    return {
      total,
      mastered,
      pending,
      bySubject: bySubject as Record<Subject, number>,
      byType,
      recentMistakes
    }
  }

  // 获取智能推荐的复习题目
  getRecommendedReview(limit: number = 20): Array<{
    mistake: MistakeRecord
    question: Question
    priority: number
    reason: string
  }> {
    const unmasteredMistakes = Array.from(this.mistakes.values())
      .filter(m => !m.mastered)

    const recommendations = unmasteredMistakes.map(mistake => {
      const question = this.questionBank.getQuestion(mistake.questionId)
      if (!question) return null

      // 计算优先级分数
      let priority = 0
      let reason = []

      // 错误次数权重
      priority += mistake.reviewCount * 10
      if (mistake.reviewCount > 2) {
        reason.push('多次错误')
      }

      // 时间权重（越近的错误优先级越高）
      const daysSinceMistake = Math.floor((Date.now() - mistake.createdAt.getTime()) / (1000 * 60 * 60 * 24))
      if (daysSinceMistake <= 3) {
        priority += 20
        reason.push('最近错误')
      } else if (daysSinceMistake <= 7) {
        priority += 10
        reason.push('一周内错误')
      }

      // 错误类型权重
      if (mistake.mistakeType === 'concept') {
        priority += 15
        reason.push('概念错误')
      } else if (mistake.mistakeType === 'calculation') {
        priority += 10
        reason.push('计算错误')
      }

      // 知识点重要性权重
      const knowledgePoint = this.getKnowledgePointImportance(mistake.questionId)
      if (knowledgePoint === 'high') {
        priority += 15
        reason.push('重要知识点')
      }

      return {
        mistake,
        question,
        priority,
        reason: reason.join('、') || '需要复习'
      }
    })
    .filter(item => item !== null)
    .sort((a, b) => b!.priority - a!.priority)
    .slice(0, limit) as Array<{
      mistake: MistakeRecord
      question: Question
      priority: number
      reason: string
    }>

    return recommendations
  }

  // 获取知识点重要性
  private getKnowledgePointImportance(questionId: string): 'high' | 'medium' | 'low' {
    const question = this.questionBank.getQuestion(questionId)
    if (!question) return 'low'

    // 这里可以根据知识点的重要性设置返回值
    // 简化实现，基于题目难度判断
    if (question.difficulty === 'advanced') return 'high'
    if (question.difficulty === 'intermediate') return 'medium'
    return 'low'
  }

  // 批量复习错题
  async batchReview(mistakeIds: string[], results: Array<{
    mistakeId: string
    correct: boolean
    timeSpent: number
  }>): Promise<void> {
    for (const result of results) {
      const mistake = this.mistakes.get(result.mistakeId)
      if (!mistake) continue

      if (result.correct) {
        // 答对了，增加掌握度
        mistake.reviewCount++
        
        // 连续答对3次标记为已掌握
        if (mistake.reviewCount >= 3) {
          mistake.mastered = true
          mistake.reviewedAt = new Date()
        }
      } else {
        // 答错了，重置掌握状态
        mistake.mastered = false
        mistake.reviewCount = Math.max(1, mistake.reviewCount - 1)
      }

      this.mistakes.set(result.mistakeId, mistake)
    }

    this.saveMistakes()
  }

  // 获取错题趋势分析
  getMistakeTrend(days: number = 30): Array<{
    date: string
    count: number
    mastered: number
  }> {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    const mistakes = Array.from(this.mistakes.values())
    const dailyStats = new Map<string, { count: number; mastered: number }>()

    // 初始化日期
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0]
      dailyStats.set(dateStr, { count: 0, mastered: 0 })
    }

    // 统计每日错题
    mistakes.forEach(mistake => {
      const dateStr = mistake.createdAt.toISOString().split('T')[0]
      if (dailyStats.has(dateStr)) {
        const stats = dailyStats.get(dateStr)!
        stats.count++
        if (mistake.mastered) {
          stats.mastered++
        }
      }
    })

    return Array.from(dailyStats.entries()).map(([date, stats]) => ({
      date,
      count: stats.count,
      mastered: stats.mastered
    }))
  }

  // 清理已掌握的旧错题
  async cleanupMasteredMistakes(olderThanDays: number = 30): Promise<number> {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - olderThanDays)

    let removedCount = 0
    for (const [id, mistake] of this.mistakes.entries()) {
      if (mistake.mastered && 
          mistake.reviewedAt && 
          mistake.reviewedAt < cutoffDate) {
        this.mistakes.delete(id)
        removedCount++
      }
    }

    if (removedCount > 0) {
      this.saveMistakes()
    }

    return removedCount
  }

  // 保存错题数据到本地存储
  private saveMistakes() {
    try {
      const data = JSON.stringify(Array.from(this.mistakes.entries()))
      localStorage.setItem('cpa_mistake_book', data)
    } catch (error) {
      console.error('保存错题数据失败:', error)
    }
  }

  // 从本地存储加载错题数据
  private loadMistakes() {
    try {
      const data = localStorage.getItem('cpa_mistake_book')
      if (data) {
        const entries = JSON.parse(data)
        this.mistakes = new Map(entries.map(([id, mistake]: [string, any]) => [
          id,
          {
            ...mistake,
            createdAt: new Date(mistake.createdAt),
            reviewedAt: mistake.reviewedAt ? new Date(mistake.reviewedAt) : undefined
          }
        ]))
      }
    } catch (error) {
      console.error('加载错题数据失败:', error)
    }
  }

  // 导出错题数据
  exportMistakes(): MistakeRecord[] {
    return Array.from(this.mistakes.values())
  }

  // 导入错题数据
  importMistakes(mistakes: MistakeRecord[]): void {
    mistakes.forEach(mistake => {
      this.mistakes.set(mistake.id, mistake)
    })
    this.saveMistakes()
  }
}

// 单例实例
export const mistakeBookService = new MistakeBookService()