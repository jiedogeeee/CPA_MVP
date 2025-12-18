import { 
  StudyProgress, 
  AnswerRecord, 
  Subject, 
  Chapter,
  UserStudyStats,
  SubjectStats
} from '@/lib/types/cpa'
import { questionBankService } from './question-bank'

// 学习进度追踪服务
export class ProgressTrackerService {
  private progress: Map<string, StudyProgress> = new Map()
  private questionBank = questionBankService

  constructor() {
    this.loadProgress()
  }

  // 记录答题进度
  recordAnswer(answerRecord: AnswerRecord): void {
    const question = this.questionBank.getQuestion(answerRecord.questionId)
    if (!question) return

    const progressKey = this.getProgressKey(question.subject, question.chapterId)
    let progress = this.progress.get(progressKey)

    if (!progress) {
      progress = {
        id: progressKey,
        subject: question.subject,
        chapterId: question.chapterId,
        totalQuestions: 0,
        completedQuestions: 0,
        correctAnswers: 0,
        timeSpent: 0,
        lastStudiedAt: answerRecord.answeredAt,
        accuracy: 0
      }
    }

    // 获取该章节的总题数
    const chapterQuestions = this.questionBank.getQuestions({
      chapterId: question.chapterId
    })
    progress.totalQuestions = chapterQuestions.length

    // 检查是否是第一次回答这道题
    const previousAnswers = this.getPreviousAnswers(question.id)
    if (previousAnswers.length === 0) {
      progress.completedQuestions++
    }

    if (answerRecord.isCorrect) {
      progress.correctAnswers++
    }

    progress.timeSpent += answerRecord.timeSpent
    progress.lastStudiedAt = answerRecord.answeredAt
    progress.accuracy = progress.completedQuestions > 0 
      ? (progress.correctAnswers / progress.completedQuestions) * 100 
      : 0

    this.progress.set(progressKey, progress)
    this.saveProgress()
  }

  // 获取进度键
  private getProgressKey(subject: Subject, chapterId?: string): string {
    return chapterId ? `${subject}_${chapterId}` : subject
  }

  // 获取之前的答题记录（简化实现）
  private getPreviousAnswers(questionId: string): AnswerRecord[] {
    // 这里应该从数据存储中获取，现在返回空数组
    return []
  }

  // 获取学习进度
  getProgress(filters?: {
    subject?: Subject
    chapterId?: string
  }): StudyProgress[] {
    let progressList = Array.from(this.progress.values())

    if (filters) {
      if (filters.subject) {
        progressList = progressList.filter(p => p.subject === filters.subject)
      }

      if (filters.chapterId) {
        progressList = progressList.filter(p => p.chapterId === filters.chapterId)
      }
    }

    return progressList
  }

  // 获取科目进度详情
  getSubjectProgress(subject: Subject): {
    subject: Subject
    totalChapters: number
    completedChapters: number
    totalQuestions: number
    completedQuestions: number
    correctAnswers: number
    overallAccuracy: number
    totalTimeSpent: number
    chapterProgress: Array<{
      chapter: Chapter
      progress: StudyProgress
      completionPercentage: number
    }>
  } {
    const chapters = this.questionBank.getChapters(subject)
    const subjectProgress = this.getProgress({ subject })
    
    let totalQuestions = 0
    let completedQuestions = 0
    let correctAnswers = 0
    let totalTimeSpent = 0

    const chapterProgress = chapters.map(chapter => {
      const progress = this.progress.get(`${subject}_${chapter.id}`) || {
        id: `${subject}_${chapter.id}`,
        subject,
        chapterId: chapter.id,
        totalQuestions: 0,
        completedQuestions: 0,
        correctAnswers: 0,
        timeSpent: 0,
        lastStudiedAt: new Date(),
        accuracy: 0
      }

      // 获取章节实际题数
      const chapterQuestions = this.questionBank.getQuestions({
        chapterId: chapter.id
      })
      progress.totalQuestions = chapterQuestions.length

      totalQuestions += progress.totalQuestions
      completedQuestions += progress.completedQuestions
      correctAnswers += progress.correctAnswers
      totalTimeSpent += progress.timeSpent

      const completionPercentage = progress.totalQuestions > 0
        ? (progress.completedQuestions / progress.totalQuestions) * 100
        : 0

      return {
        chapter,
        progress,
        completionPercentage
      }
    })

    const completedChapters = chapterProgress.filter(cp => cp.completionPercentage >= 80).length
    const overallAccuracy = completedQuestions > 0 
      ? (correctAnswers / completedQuestions) * 100 
      : 0

    return {
      subject,
      totalChapters: chapters.length,
      completedChapters,
      totalQuestions,
      completedQuestions,
      correctAnswers,
      overallAccuracy,
      totalTimeSpent,
      chapterProgress
    }
  }

  // 获取总体学习统计
  getUserStudyStats(userId: string): UserStudyStats {
    const allProgress = Array.from(this.progress.values())
    
    const totalStudyTime = allProgress.reduce((sum, p) => sum + p.timeSpent, 0)
    const totalQuestionsAnswered = allProgress.reduce((sum, p) => sum + p.completedQuestions, 0)
    const totalCorrectAnswers = allProgress.reduce((sum, p) => sum + p.correctAnswers, 0)
    const overallAccuracy = totalQuestionsAnswered > 0 
      ? (totalCorrectAnswers / totalQuestionsAnswered) * 100 
      : 0

    // 计算各科目统计
    const subjectStats: SubjectStats[] = []
    for (const subject of Object.values(Subject)) {
      const subjectProgress = this.getSubjectProgress(subject)
      
      const totalKps = this.questionBank.getChapters(subject)
        .reduce((sum, chapter) => sum + chapter.knowledgePoints.length, 0)

      subjectStats.push({
        subject,
        studyTime: subjectProgress.totalTimeSpent,
        questionsAnswered: subjectProgress.completedQuestions,
        accuracy: subjectProgress.overallAccuracy,
        progress: subjectProgress.totalQuestions > 0 
          ? (subjectProgress.completedQuestions / subjectProgress.totalQuestions) * 100 
          : 0,
        masteredKnowledgePoints: 0, // 简化实现
        totalKnowledgePoints: totalKps
      })
    }

    // 计算连续学习天数
    const streak = this.calculateStudyStreak()
    const lastStudyDate = this.getLastStudyDate()

    return {
      userId,
      totalStudyTime,
      totalQuestionsAnswered,
      overallAccuracy,
      subjectStats,
      streak,
      lastStudyDate
    }
  }

  // 计算连续学习天数
  private calculateStudyStreak(): number {
    const progressList = Array.from(this.progress.values())
    if (progressList.length === 0) return 0

    // 获取最近的学习日期
    const studyDates = progressList
      .map(p => p.lastStudiedAt.toDateString())
      .filter((date, index, arr) => arr.indexOf(date) === index) // 去重
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())

    if (studyDates.length === 0) return 0

    let streak = 0
    const today = new Date().toDateString()
    let checkDate = new Date()

    // 检查是否今天学习了
    if (studyDates[0] === today) {
      streak = 1
      checkDate.setDate(checkDate.getDate() - 1)
    } else {
      // 检查是否昨天学习了
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      if (studyDates[0] === yesterday.toDateString()) {
        streak = 1
        checkDate = yesterday
      } else {
        return 0 // 中断了
      }
    }

    // 向前追溯连续日期
    while (streak < 365) { // 最多计算一年
      checkDate.setDate(checkDate.getDate() - 1)
      const dateStr = checkDate.toDateString()
      
      if (studyDates.includes(dateStr)) {
        streak++
      } else {
        break
      }
    }

    return streak
  }

  // 获取最后学习日期
  private getLastStudyDate(): Date {
    const progressList = Array.from(this.progress.values())
    if (progressList.length === 0) return new Date()

    return new Date(Math.max(...progressList.map(p => p.lastStudiedAt.getTime())))
  }

  // 获取学习趋势数据
  getStudyTrend(days: number = 30): Array<{
    date: string
    studyTime: number
    questionsAnswered: number
    accuracy: number
  }> {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    const trend = []
    
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0]
      
      // 获取当天的学习数据（简化实现）
      const dayProgress = Array.from(this.progress.values()).filter(p => 
        p.lastStudiedAt.toDateString() === d.toDateString()
      )

      const studyTime = dayProgress.reduce((sum, p) => sum + p.timeSpent, 0)
      const questionsAnswered = dayProgress.reduce((sum, p) => sum + p.completedQuestions, 0)
      const totalCorrect = dayProgress.reduce((sum, p) => sum + p.correctAnswers, 0)
      const accuracy = questionsAnswered > 0 ? (totalCorrect / questionsAnswered) * 100 : 0

      trend.push({
        date: dateStr,
        studyTime,
        questionsAnswered,
        accuracy
      })
    }

    return trend
  }

  // 获取学习建议
  getStudyRecommendations(userId: string): Array<{
    type: 'subject' | 'chapter' | 'time' | 'method'
    priority: 'high' | 'medium' | 'low'
    title: string
    description: string
    action?: string
  }> {
    const stats = this.getUserStudyStats(userId)
    const recommendations = []

    // 分析学习时间
    if (stats.totalStudyTime < 60) { // 少于1小时
      recommendations.push({
        type: 'time' as const,
        priority: 'high' as const,
        title: '增加学习时间',
        description: '建议每天至少学习1-2小时，保持学习连续性',
        action: 'set_daily_goal'
      })
    }

    // 分析学习进度
    stats.subjectStats.forEach(subjectStat => {
      if (subjectStat.progress < 30) {
        recommendations.push({
          type: 'subject' as const,
          priority: 'high' as const,
          title: `${this.questionBank.getSubjectName(subjectStat.subject)}进度滞后`,
          description: `当前进度仅${subjectStat.progress.toFixed(1)}%，需要加强学习`,
          action: `focus_${subjectStat.subject}`
        })
      }

      if (subjectStat.accuracy < 60 && subjectStat.questionsAnswered > 10) {
        recommendations.push({
          type: 'method' as const,
          priority: 'medium' as const,
          title: `${this.questionBank.getSubjectName(subjectStat.subject)}正确率偏低`,
          description: `当前正确率${subjectStat.accuracy.toFixed(1)}%，建议复习基础知识点`,
          action: `review_${subjectStat.subject}`
        })
      }
    })

    // 分析学习连续性
    if (stats.streak < 3) {
      recommendations.push({
        type: 'time' as const,
        priority: 'medium' as const,
        title: '保持学习连续性',
        description: '当前连续学习天数较少，建议保持每日学习习惯',
        action: 'set_reminder'
      })
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 }
      return priorityOrder[b.priority] - priorityOrder[a.priority]
    })
  }

  // 设置学习目标
  setStudyGoal(goal: {
    subject?: Subject
    dailyMinutes: number
    weeklyQuestions: number
    targetDate: Date
  }): void {
    try {
      localStorage.setItem('cpa_study_goal', JSON.stringify(goal))
    } catch (error) {
      console.error('保存学习目标失败:', error)
    }
  }

  // 获取学习目标
  getStudyGoal(): {
    subject?: Subject
    dailyMinutes: number
    weeklyQuestions: number
    targetDate: Date
  } | null {
    try {
      const data = localStorage.getItem('cpa_study_goal')
      if (data) {
        const goal = JSON.parse(data)
        return {
          ...goal,
          targetDate: new Date(goal.targetDate)
        }
      }
    } catch (error) {
      console.error('读取学习目标失败:', error)
    }
    return null
  }

  // 检查目标完成情况
  checkGoalProgress(): {
    dailyProgress: {
      targetMinutes: number
      actualMinutes: number
      completed: boolean
    }
    weeklyProgress: {
      targetQuestions: number
      actualQuestions: number
      completed: boolean
    }
  } | null {
    const goal = this.getStudyGoal()
    if (!goal) return null

    // 获取今日学习时间
    const today = new Date().toDateString()
    const todayProgress = Array.from(this.progress.values()).filter(p => 
      p.lastStudiedAt.toDateString() === today
    )
    const actualMinutes = Math.floor(todayProgress.reduce((sum, p) => sum + p.timeSpent, 0) / 60)

    // 获取本周答题数量
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    const weekProgress = Array.from(this.progress.values()).filter(p => 
      p.lastStudiedAt >= weekAgo
    )
    const actualQuestions = weekProgress.reduce((sum, p) => sum + p.completedQuestions, 0)

    return {
      dailyProgress: {
        targetMinutes: goal.dailyMinutes,
        actualMinutes,
        completed: actualMinutes >= goal.dailyMinutes
      },
      weeklyProgress: {
        targetQuestions: goal.weeklyQuestions,
        actualQuestions,
        completed: actualQuestions >= goal.weeklyQuestions
      }
    }
  }

  // 保存进度数据
  private saveProgress() {
    try {
      const data = JSON.stringify(Array.from(this.progress.entries()))
      localStorage.setItem('cpa_study_progress', data)
    } catch (error) {
      console.error('保存学习进度失败:', error)
    }
  }

  // 加载进度数据
  private loadProgress() {
    try {
      const data = localStorage.getItem('cpa_study_progress')
      if (data) {
        const entries = JSON.parse(data)
        this.progress = new Map(entries.map(([id, progress]: [string, any]) => [
          id,
          {
            ...progress,
            lastStudiedAt: new Date(progress.lastStudiedAt)
          }
        ]))
      }
    } catch (error) {
      console.error('加载学习进度失败:', error)
    }
  }

  // 导出进度数据
  exportProgress(): StudyProgress[] {
    return Array.from(this.progress.values())
  }

  // 导入进度数据
  importProgress(progressData: StudyProgress[]): void {
    progressData.forEach(progress => {
      this.progress.set(progress.id, progress)
    })
    this.saveProgress()
  }
}

// 单例实例
export const progressTrackerService = new ProgressTrackerService()