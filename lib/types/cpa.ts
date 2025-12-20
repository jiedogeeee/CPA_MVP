// CPA考试核心数据类型定义

// 科目枚举
export enum Subject {
  ACCOUNTING = 'accounting',           // 会计
  AUDITING = 'auditing',               // 审计
  TAX_LAW = 'tax_law',                // 税法
  ECONOMIC_LAW = 'economic_law',      // 经济法
  FINANCIAL_MANAGEMENT = 'financial_management', // 财务成本管理
  STRATEGY = 'strategy'               // 公司战略与风险管理
}

// 题目类型
export enum QuestionType {
  SINGLE_CHOICE = 'single_choice',     // 单选题
  MULTIPLE_CHOICE = 'multiple_choice', // 多选题
  JUDGMENT = 'judgment',               // 判断题
  CALCULATION = 'calculation',         // 计算题
  CASE_ANALYSIS = 'case_analysis'     // 案例分析题
}

// 难度等级
export enum Difficulty {
  BASIC = 'basic',                     // 基础
  INTERMEDIATE = 'intermediate',       // 中等
  ADVANCED = 'advanced'                // 困难
}

// 章节信息
export interface Chapter {
  id: string
  subject: Subject
  name: string
  order: number
  description?: string
  knowledgePoints: KnowledgePoint[]
}

// 知识点
export interface KnowledgePoint {
  id: string
  chapterId: string
  name: string
  title: string // 兼容性字段，与name相同
  description: string
  content: string // 详细内容
  subject: Subject // 所属科目
  keyPoints: string[]
  difficulty: Difficulty
  importance: 'high' | 'medium' | 'low'
  keywords: string[] // 关键词标签
  relatedConcepts: string[] // 相关概念
  prerequisites: string[] // 前置知识点
  learningObjectives: string[] // 学习目标
  examples: string[] // 示例
  relatedTopics: string[] // 相关主题
}

// 题目
export interface Question {
  id: string
  type: QuestionType
  subject: Subject
  chapterId: string
  knowledgePointIds: string[]
  content: string
  options?: string[]
  correctAnswer: string | string[]
  explanation: string
  difficulty: Difficulty
  tags: string[]
  year?: number // 年份
  source?: string // 来源
  isVariant?: boolean // 是否为变式题
}

// 用户答题记录
export interface AnswerRecord {
  id: string
  questionId: string
  userAnswer: string | string[]
  isCorrect: boolean
  timeSpent: number // 答题用时（秒）
  attempts: number // 尝试次数
  answeredAt: Date
  sessionId: string
}

// 错题记录
export interface MistakeRecord {
  id: string
  questionId: string
  answerRecordId: string
  subject: Subject
  chapterId: string
  mistakeType: 'concept' | 'calculation' | 'understanding' | 'careless'
  wrongAnswer: string | string[]
  correctAnswer: string | string[]
  explanation: string
  createdAt: Date
  lastMistakeAt: Date // 最后一次犯错时间
  mistakeCount: number // 错误次数
  reviewedAt?: Date // 复习时间
  mastered: boolean // 是否已掌握
  reviewCount: number // 复习次数
}

// 学习进度
export interface StudyProgress {
  id: string
  subject: Subject
  chapterId?: string
  totalQuestions: number
  completedQuestions: number
  correctAnswers: number
  timeSpent: number
  lastStudiedAt: Date
  accuracy: number // 正确率
}

// 模拟考试
export interface MockExam {
  id: string
  title: string
  subject: Subject
  duration: number // 考试时长（分钟）
  totalQuestions: number
  passingScore: number // 及格分数
  questions: Question[]
  createdAt: Date
  isStandard: boolean // 是否为标准真题
}

// 考试记录
export interface ExamRecord {
  id: string
  examId: string
  userId: string
  score: number
  totalScore: number
  correctAnswers: number
  timeSpent: number
  startedAt: Date
  completedAt: Date
  answers: AnswerRecord[]
  passed: boolean
}

// 学习计划
export interface StudyPlan {
  id: string
  title: string
  description: string
  subjects: Subject[]
  duration: number // 计划天数
  dailyTargetMinutes: number
  createdAt: Date
  isActive: boolean
  completedAt?: Date
  dailyTasks: DailyTask[]
}

// 每日任务
export interface DailyTask {
  id: string
  planId: string
  date: string // YYYY-MM-DD
  subject: Subject
  chapterIds: string[]
  targetQuestions: number
  completedQuestions: number
  timeSpent: number
  completed: boolean
  completedAt?: Date
}

// 知识点速查
export interface KnowledgeReference {
  id: string
  subject: Subject
  chapterId: string
  knowledgePointId: string
  title: string
  content: string
  type: 'concept' | 'formula' | 'procedure' | 'example'
  importance: 'high' | 'medium' | 'low'
  tags: string[]
  createdAt: Date
}

// 用户学习统计
export interface UserStudyStats {
  userId: string
  totalStudyTime: number // 总学习时间（分钟）
  totalQuestionsAnswered: number
  overallAccuracy: number
  subjectStats: SubjectStats[]
  streak: number // 连续学习天数
  lastStudyDate: Date
}

// 单科统计
export interface SubjectStats {
  subject: Subject
  studyTime: number
  questionsAnswered: number
  accuracy: number
  progress: number // 学习进度百分比
  masteredKnowledgePoints: number
  totalKnowledgePoints: number
}

// 提醒设置
export interface ReminderSettings {
  id: string
  userId: string
  enabled: boolean
  dailyReminderTime: string // HH:mm
  reminderDays: number[] // 星期几 0-6 (周日到周六)
  breakReminderInterval: number // 休息提醒间隔（分钟）
  enablePushNotifications: boolean
}

// 离线数据
export interface OfflineData {
  questions: Question[]
  progress: StudyProgress[]
  mistakes: MistakeRecord[]
  lastSyncAt: Date
}