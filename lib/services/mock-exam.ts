import { 
  MockExam, 
  ExamRecord, 
  Question, 
  Subject, 
  AnswerRecord,
  QuestionType,
  Difficulty
} from '@/lib/types/cpa'
import { questionBankService } from './question-bank'

// 模拟考试服务
export class MockExamService {
  private exams: Map<string, MockExam> = new Map()
  private examRecords: Map<string, ExamRecord> = new Map()
  private questionBank = questionBankService

  constructor() {
    this.initializeMockExams()
  }

  // 获取所有模拟考试
  getMockExams(subject?: Subject): MockExam[] {
    let exams = Array.from(this.exams.values())
    
    if (subject) {
      exams = exams.filter(exam => exam.subject === subject)
    }

    // 按创建时间倒序排列
    exams.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    
    return exams
  }

  // 获取模拟考试详情
  getMockExam(examId: string): MockExam | undefined {
    return this.exams.get(examId)
  }

  // 创建模拟考试
  async createMockExam(config: {
    title: string
    subject: Subject
    duration: number
    questionCount: number
    difficulty?: Difficulty
    includeTypes?: QuestionType[]
    chapterIds?: string[]
  }): Promise<MockExam> {
    // 根据配置获取题目
    const questions = await this.generateExamQuestions(config)
    
    const mockExam: MockExam = {
      id: `exam_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: config.title,
      subject: config.subject,
      duration: config.duration,
      totalQuestions: questions.length,
      passingScore: 60, // 默认60分及格
      questions,
      createdAt: new Date(),
      isStandard: false // 用户自定义考试不是标准真题
    }

    this.exams.set(mockExam.id, mockExam)
    
    return mockExam
  }

  // 生成考试题目
  private async generateExamQuestions(config: {
    subject: Subject
    questionCount: number
    difficulty?: Difficulty
    includeTypes?: QuestionType[]
    chapterIds?: string[]
  }): Promise<Question[]> {
    let questions: Question[] = []

    // 获取符合筛选条件的题目
    questions = await this.questionBank.getQuestions({
      subject: config.subject,
      difficulty: config.difficulty,
      limit: config.questionCount * 2 // 获取更多题目以便筛选
    })

    // 如果指定了章节，进一步筛选
    if (config.chapterIds && config.chapterIds.length > 0) {
      questions = questions.filter(q => config.chapterIds!.includes(q.chapterId))
    }

    // 如果指定了题型，进一步筛选
    if (config.includeTypes && config.includeTypes.length > 0) {
      questions = questions.filter(q => config.includeTypes!.includes(q.type))
    }

    // 随机选择指定数量的题目
    if (questions.length > config.questionCount) {
      const shuffled = questions.sort(() => Math.random() - 0.5)
      questions = shuffled.slice(0, config.questionCount)
    }

    // 如果题目不够，用基础题目补充
    if (questions.length < config.questionCount) {
      const additionalQuestions = await this.questionBank.getQuestions({
        subject: config.subject,
        limit: config.questionCount - questions.length
      })
      questions.push(...additionalQuestions)
    }

    return questions.slice(0, config.questionCount)
  }

  // 开始考试
  startExam(examId: string, userId: string): {
    examId: string
    userId: string
    startTime: Date
    endTime: Date
    questions: Question[]
  } {
    const exam = this.exams.get(examId)
    if (!exam) {
      throw new Error('考试不存在')
    }

    const startTime = new Date()
    const endTime = new Date(startTime.getTime() + exam.duration * 60 * 1000)

    return {
      examId,
      userId,
      startTime,
      endTime,
      questions: exam.questions
    }
  }

  // 提交考试答案
  async submitExam(
    examId: string,
    userId: string,
    answers: Array<{
      questionId: string
      userAnswer: string | string[]
      timeSpent: number
    }>,
    startTime: Date
  ): Promise<ExamRecord> {
    const exam = this.exams.get(examId)
    if (!exam) {
      throw new Error('考试不存在')
    }

    const endTime = new Date()
    const totalTimeSpent = Math.floor((endTime.getTime() - startTime.getTime()) / 1000)

    // 处理答案并计算分数
    const answerRecords: AnswerRecord[] = []
    let correctCount = 0
    let totalScore = 0

    for (const answer of answers) {
      const question = exam.questions.find(q => q.id === answer.questionId)
      if (!question) continue

      const isCorrect = this.checkAnswer(question, answer.userAnswer)
      if (isCorrect) {
        correctCount++
        totalScore += this.getQuestionScore(question, exam.totalQuestions)
      }

      const answerRecord: AnswerRecord = {
        id: `answer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        questionId: answer.questionId,
        userAnswer: answer.userAnswer,
        isCorrect,
        timeSpent: answer.timeSpent,
        attempts: 1,
        answeredAt: endTime,
        sessionId: `exam_${examId}_${userId}`
      }

      answerRecords.push(answerRecord)
    }

    const examRecord: ExamRecord = {
      id: `record_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      examId,
      userId,
      score: totalScore,
      totalScore: 100, // 标准化满分100
      correctAnswers: correctCount,
      timeSpent: totalTimeSpent,
      startedAt: startTime,
      completedAt: endTime,
      answers: answerRecords,
      passed: totalScore >= exam.passingScore
    }

    this.examRecords.set(examRecord.id, examRecord)
    
    return examRecord
  }

  // 检查答案是否正确
  private checkAnswer(question: Question, userAnswer: string | string[]): boolean {
    const correctAnswer = question.correctAnswer
    
    if (question.type === QuestionType.MULTIPLE_CHOICE) {
      // 多选题：答案顺序不重要，但内容必须完全一致
      const userArray = Array.isArray(userAnswer) ? userAnswer : [userAnswer]
      const correctArray = Array.isArray(correctAnswer) ? correctAnswer : [correctAnswer]
      
      return userArray.length === correctArray.length &&
             userArray.every(answer => correctArray.includes(answer)) &&
             correctArray.every(answer => userArray.includes(answer))
    } else {
      // 单选题、判断题等：直接比较
      const userStr = Array.isArray(userAnswer) ? userAnswer[0] : userAnswer
      const correctStr = Array.isArray(correctAnswer) ? correctAnswer[0] : correctAnswer
      return userStr === correctStr
    }
  }

  // 计算题目分数
  private getQuestionScore(question: Question, totalQuestions: number): number {
    // 简单平均分配分数，实际可以根据难度调整
    return 100 / totalQuestions
  }

  // 获取考试记录
  getExamRecord(recordId: string): ExamRecord | undefined {
    return this.examRecords.get(recordId)
  }

  // 获取考试历史记录（兼容方法）
  getExamHistory(userId: string = 'current-user'): ExamRecord[] {
    return this.getUserExamRecords(userId)
  }

  // 获取用户的考试记录
  getUserExamRecords(userId: string, subject?: Subject): ExamRecord[] {
    let records = Array.from(this.examRecords.values())
      .filter(record => record.userId === userId)

    if (subject) {
      records = records.filter(record => {
        const exam = this.exams.get(record.examId)
        return exam?.subject === subject
      })
    }

    // 按完成时间倒序排列
    records.sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime())

    return records
  }

  // 获取考试统计
  getExamStats(userId: string): {
    totalExams: number
    passedExams: number
    averageScore: number
    averageTime: number
    bySubject: Record<Subject, {
      count: number
      passed: number
      averageScore: number
    }>
    recentTrend: Array<{
      examTitle: string
      score: number
      passed: boolean
      date: Date
    }>
  } {
    const records = this.getUserExamRecords(userId)
    const totalExams = records.length
    const passedExams = records.filter(r => r.passed).length
    const averageScore = totalExams > 0 
      ? records.reduce((sum, r) => sum + r.score, 0) / totalExams 
      : 0
    const averageTime = totalExams > 0 
      ? records.reduce((sum, r) => sum + r.timeSpent, 0) / totalExams 
      : 0

    // 按科目统计
    const bySubject: Record<string, any> = {}
    records.forEach(record => {
      const exam = this.exams.get(record.examId)
      if (!exam) return

      if (!bySubject[exam.subject]) {
        bySubject[exam.subject] = {
          count: 0,
          passed: 0,
          averageScore: 0,
          scores: []
        }
      }

      const stats = bySubject[exam.subject]
      stats.count++
      stats.scores.push(record.score)
      if (record.passed) {
        stats.passed++
      }
    })

    // 计算各科目平均分
    Object.keys(bySubject).forEach(subject => {
      const stats = bySubject[subject]
      stats.averageScore = stats.scores.reduce((sum: number, score: number) => sum + score, 0) / stats.scores.length
      delete stats.scores
    })

    // 最近5次考试趋势
    const recentTrend = records.slice(0, 5).map(record => {
      const exam = this.exams.get(record.examId)
      return {
        examTitle: exam?.title || '未知考试',
        score: record.score,
        passed: record.passed,
        date: record.completedAt
      }
    })

    return {
      totalExams,
      passedExams,
      averageScore,
      averageTime,
      bySubject: bySubject as Record<Subject, any>,
      recentTrend
    }
  }

  // 创建标准真题模拟考试
  createStandardMockExam(subject: Subject, year: number, examType: 'mid' | 'final'): MockExam {
    const standardConfigs = {
      [Subject.ACCOUNTING]: {
        mid: { title: `${year}年会计中级考试真题`, duration: 120, questionCount: 30 },
        final: { title: `${year}年会计期末考试真题`, duration: 150, questionCount: 40 }
      },
      [Subject.AUDITING]: {
        mid: { title: `${year}年审计中级考试真题`, duration: 120, questionCount: 25 },
        final: { title: `${year}年审计期末考试真题`, duration: 150, questionCount: 35 }
      },
      [Subject.TAX_LAW]: {
        mid: { title: `${year}年税法中级考试真题`, duration: 120, questionCount: 25 },
        final: { title: `${year}年税法期末考试真题`, duration: 150, questionCount: 35 }
      },
      [Subject.ECONOMIC_LAW]: {
        mid: { title: `${year}年经济法中级考试真题`, duration: 120, questionCount: 20 },
        final: { title: `${year}年经济法期末考试真题`, duration: 150, questionCount: 30 }
      },
      [Subject.FINANCIAL_MANAGEMENT]: {
        mid: { title: `${year}年财管中级考试真题`, duration: 120, questionCount: 25 },
        final: { title: `${year}年财管期末考试真题`, duration: 150, questionCount: 35 }
      },
      [Subject.STRATEGY]: {
        mid: { title: `${year}年战略中级考试真题`, duration: 120, questionCount: 20 },
        final: { title: `${year}年战略期末考试真题`, duration: 150, questionCount: 30 }
      }
    }

    const config = standardConfigs[subject]?.[examType]
    if (!config) {
      throw new Error('不支持的考试类型')
    }

    // 创建标准真题（这里使用随机题目模拟）
    const questions = this.questionBank.getRandomQuestions(config.questionCount, { subject })

    const mockExam: MockExam = {
      id: `standard_${subject}_${year}_${examType}`,
      title: config.title,
      subject,
      duration: config.duration,
      totalQuestions: questions.length,
      passingScore: 60,
      questions,
      createdAt: new Date(),
      isStandard: true
    }

    this.exams.set(mockExam.id, mockExam)
    return mockExam
  }

  // 考试分析报告
  generateExamReport(recordId: string): {
    record: ExamRecord
    analysis: {
      overallScore: number
      rank: 'excellent' | 'good' | 'average' | 'poor'
      strongSubjects: Subject[]
      weakSubjects: Subject[]
      recommendations: string[]
      timeAnalysis: {
        totalTime: number
        averageTimePerQuestion: number
        timeDistribution: 'fast' | 'normal' | 'slow'
      }
      accuracyAnalysis: {
        byDifficulty: Record<Difficulty, number>
        byQuestionType: Record<QuestionType, number>
      }
    }
  } | null {
    const record = this.examRecords.get(recordId)
    if (!record) return null

    const exam = this.exams.get(record.examId)
    if (!exam) return null

    // 分析逻辑
    const score = record.score
    let rank: 'excellent' | 'good' | 'average' | 'poor'
    if (score >= 90) rank = 'excellent'
    else if (score >= 80) rank = 'good'
    else if (score >= 60) rank = 'average'
    else rank = 'poor'

    const averageTimePerQuestion = record.timeSpent / record.answers.length
    let timeDistribution: 'fast' | 'normal' | 'slow'
    if (averageTimePerQuestion < 60) timeDistribution = 'fast'
    else if (averageTimePerQuestion < 120) timeDistribution = 'normal'
    else timeDistribution = 'slow'

    // 生成建议
    const recommendations: string[] = []
    if (score < 60) {
      recommendations.push('建议重点复习基础知识')
      recommendations.push('多做基础题提高准确率')
    } else if (score < 80) {
      recommendations.push('继续巩固已掌握的知识点')
      recommendations.push('针对薄弱环节进行专项训练')
    } else {
      recommendations.push('保持学习状态，冲刺高分')
      recommendations.push('注意细节，避免粗心错误')
    }

    if (timeDistribution === 'slow') {
      recommendations.push('提高答题速度，合理分配时间')
    }

    return {
      record,
      analysis: {
        overallScore: score,
        rank,
        strongSubjects: [], // 单科考试不需要
        weakSubjects: [],
        recommendations,
        timeAnalysis: {
          totalTime: record.timeSpent,
          averageTimePerQuestion,
          timeDistribution
        },
        accuracyAnalysis: {
          byDifficulty: {},
          byQuestionType: {}
        }
      }
    }
  }

  // 初始化标准模拟考试
  private initializeMockExams() {
    // 创建一些标准真题
    this.createStandardMockExam(Subject.ACCOUNTING, 2023, 'final')
    this.createStandardMockExam(Subject.AUDITING, 2023, 'final')
    this.createStandardMockExam(Subject.TAX_LAW, 2023, 'final')
  }

  // 导出考试数据
  exportExams(): { exams: MockExam[], records: ExamRecord[] } {
    return {
      exams: Array.from(this.exams.values()),
      records: Array.from(this.examRecords.values())
    }
  }

  // 导入考试数据
  importExams(data: { exams?: MockExam[], records?: ExamRecord[] }) {
    if (data.exams) {
      data.exams.forEach(exam => this.exams.set(exam.id, exam))
    }
    if (data.records) {
      data.records.forEach(record => this.examRecords.set(record.id, record))
    }
  }
}

// 单例实例
export const mockExamService = new MockExamService()