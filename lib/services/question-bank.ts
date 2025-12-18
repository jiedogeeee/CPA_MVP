import { 
  Question, 
  Subject, 
  Chapter, 
  KnowledgePoint, 
  QuestionType, 
  Difficulty,
  AnswerRecord 
} from '@/lib/types/cpa'
import { CPA_QUESTIONS } from '@/lib/data/cpa-questions'
import { questionDataLoader } from '@/lib/data/question-loader'

// 题库管理服务
export class QuestionBankService {
  private questions: Map<string, Question> = new Map()
  private chapters: Map<string, Chapter> = new Map()
  private knowledgePoints: Map<string, KnowledgePoint> = new Map()

  constructor() {
    // 使用同步方式初始化数据，避免异步问题
    this.initializeDataSync()
  }

  // 初始化题库数据（同步版本）
  private initializeDataSync() {
    try {
      console.log('开始同步初始化题库数据...')
      this.loadChaptersSync()
      this.loadKnowledgePointsSync()
      this.loadQuestionsSync()
      console.log('题库数据初始化完成')
    } catch (error) {
      console.error('初始化题库失败:', error)
    }
  }

  // 初始化题库数据（异步版本，用于后续刷新）
  private async initializeData() {
    try {
      // 这里可以从API或本地存储加载数据
      await this.loadChapters()
      await this.loadKnowledgePoints()
      await this.loadQuestions()
    } catch (error) {
      console.error('初始化题库失败:', error)
    }
  }

  // 获取所有科目
  getSubjects(): Subject[] {
    return Object.values(Subject)
  }

  // 获取科目名称
  getSubjectName(subject: Subject): string {
    const subjectNames = {
      [Subject.ACCOUNTING]: '会计',
      [Subject.AUDITING]: '审计',
      [Subject.TAX_LAW]: '税法',
      [Subject.ECONOMIC_LAW]: '经济法',
      [Subject.FINANCIAL_MANAGEMENT]: '财务成本管理',
      [Subject.STRATEGY]: '公司战略与风险管理'
    }
    return subjectNames[subject] || '未知科目'
  }

  // 获取科目下的章节
  getChapters(subject: Subject): Chapter[] {
    return Array.from(this.chapters.values()).filter(
      chapter => chapter.subject === subject
    ).sort((a, b) => a.order - b.order)
  }

  // 获取章节详情
  getChapter(chapterId: string): Chapter | undefined {
    return this.chapters.get(chapterId)
  }

  // 获取章节下的知识点
  getKnowledgePoints(chapterId: string): KnowledgePoint[] {
    const chapter = this.chapters.get(chapterId)
    if (!chapter) return []
    
    return chapter.knowledgePoints
  }

  // 根据题目条件获取题目
  async getQuestions(filters: {
    subject?: Subject
    chapterId?: string
    knowledgePointIds?: string[]
    type?: QuestionType
    difficulty?: Difficulty
    tags?: string[]
    limit?: number
    offset?: number
  }): Promise<Question[]> {
    let questions = Array.from(this.questions.values())

    // 应用筛选条件
    if (filters.subject) {
      questions = questions.filter(q => q.subject === filters.subject)
    }

    if (filters.chapterId) {
      questions = questions.filter(q => q.chapterId === filters.chapterId)
    }

    if (filters.knowledgePointIds && filters.knowledgePointIds.length > 0) {
      questions = questions.filter(q => 
        q.knowledgePointIds.some(kpId => 
          filters.knowledgePointIds!.includes(kpId)
        )
      )
    }

    if (filters.type) {
      questions = questions.filter(q => q.type === filters.type)
    }

    if (filters.difficulty) {
      questions = questions.filter(q => q.difficulty === filters.difficulty)
    }

    if (filters.tags && filters.tags.length > 0) {
      questions = questions.filter(q => 
        filters.tags!.some(tag => q.tags.includes(tag))
      )
    }

    // 应用分页
    if (filters.offset) {
      questions = questions.slice(filters.offset)
    }

    if (filters.limit) {
      questions = questions.slice(0, filters.limit)
    }

    return questions
  }

  // 根据ID获取题目
  getQuestion(questionId: string): Question | undefined {
    return this.questions.get(questionId)
  }

  // 获取随机题目
  getRandomQuestions(count: number, filters?: Partial<{
    subject: Subject
    chapterId: string
    difficulty: Difficulty
    type: QuestionType
  }>): Question[] {
    let availableQuestions = Array.from(this.questions.values())

    if (filters) {
      if (filters.subject) {
        availableQuestions = availableQuestions.filter(q => q.subject === filters.subject)
      }
      if (filters.chapterId) {
        availableQuestions = availableQuestions.filter(q => q.chapterId === filters.chapterId)
      }
      if (filters.difficulty) {
        availableQuestions = availableQuestions.filter(q => q.difficulty === filters.difficulty)
      }
      if (filters.type) {
        availableQuestions = availableQuestions.filter(q => q.type === filters.type)
      }
    }

    // 随机打乱并选取指定数量
    const shuffled = availableQuestions.sort(() => Math.random() - 0.5)
    return shuffled.slice(0, count)
  }

  // 获取推荐的错题复习题目
  getRecommendedMistakeReview(
    mistakeRecords: AnswerRecord[],
    limit: number = 20
  ): Question[] {
    // 按错误次数和时间权重排序
    const questionStats = new Map<string, {
      question: Question
      mistakeCount: number
      lastMistakeTime: Date
    }>()

    mistakeRecords.forEach(record => {
      if (!record.isCorrect) {
        const question = this.questions.get(record.questionId)
        if (question) {
          const existing = questionStats.get(record.questionId)
          if (existing) {
            existing.mistakeCount++
            if (record.answeredAt > existing.lastMistakeTime) {
              existing.lastMistakeTime = record.answeredAt
            }
          } else {
            questionStats.set(record.questionId, {
              question,
              mistakeCount: 1,
              lastMistakeTime: record.answeredAt
            })
          }
        }
      }
    })

    // 按权重排序
    const sortedQuestions = Array.from(questionStats.values())
      .sort((a, b) => {
        // 错误次数权重60%，时间权重40%（最近的错误优先）
        const scoreA = a.mistakeCount * 0.6 + 
          (Date.now() - a.lastMistakeTime.getTime()) / (1000 * 60 * 60 * 24) * 0.4
        const scoreB = b.mistakeCount * 0.6 + 
          (Date.now() - b.lastMistakeTime.getTime()) / (1000 * 60 * 60 * 24) * 0.4
        
        return scoreB - scoreA
      })
      .map(item => item.question)

    return sortedQuestions.slice(0, limit)
  }

  // 搜索题目
  searchQuestions(keyword: string, filters?: {
    subject?: Subject
    chapterId?: string
  }): Question[] {
    const lowerKeyword = keyword.toLowerCase()
    let questions = Array.from(this.questions.values())

    if (filters?.subject) {
      questions = questions.filter(q => q.subject === filters.subject)
    }

    if (filters?.chapterId) {
      questions = questions.filter(q => q.chapterId === filters.chapterId)
    }

    return questions.filter(question => 
      question.content.toLowerCase().includes(lowerKeyword) ||
      question.explanation.toLowerCase().includes(lowerKeyword) ||
      question.tags.some(tag => tag.toLowerCase().includes(lowerKeyword))
    )
  }

  // 获取章节学习进度
  getChapterProgress(chapterId: string, answerRecords: AnswerRecord[]): {
    total: number
    completed: number
    correct: number
    accuracy: number
  } {
    const chapterQuestions = Array.from(this.questions.values())
      .filter(q => q.chapterId === chapterId)
    
    const total = chapterQuestions.length
    const answeredRecords = answerRecords.filter(record => 
      chapterQuestions.some(q => q.id === record.questionId)
    )
    
    const completed = new Set(answeredRecords.map(r => r.questionId)).size
    const correct = answeredRecords.filter(r => r.isCorrect).length
    const accuracy = completed > 0 ? (correct / completed) * 100 : 0

    return { total, completed, correct, accuracy }
  }

  // 加载章节数据（同步版本）
  private loadChaptersSync() {
    console.log('开始同步加载CPA章节数据...')
    
    // 使用与题目对应的章节数据
    const chapters: Chapter[] = [
      {
        id: 'acc_ch_01',
        subject: Subject.ACCOUNTING,
        name: '总论',
        order: 1,
        description: '会计基本概念、假设和原则',
        knowledgePoints: []
      },
      {
        id: 'acc_ch_02',
        subject: Subject.ACCOUNTING,
        name: '会计要素与会计科目',
        order: 2,
        description: '资产、负债、所有者权益、收入、费用、利润',
        knowledgePoints: []
      },
      {
        id: 'acc_ch_03',
        subject: Subject.ACCOUNTING,
        name: '存货',
        order: 3,
        description: '存货的确认、计量和披露',
        knowledgePoints: []
      },
      {
        id: 'acc_ch_04',
        subject: Subject.ACCOUNTING,
        name: '固定资产',
        order: 4,
        description: '固定资产的确认、计量和折旧',
        knowledgePoints: []
      },
      {
        id: 'audit_ch_01',
        subject: Subject.AUDITING,
        name: '审计概述',
        order: 1,
        description: '审计的定义、目标和基本要求',
        knowledgePoints: []
      },
      {
        id: 'audit_ch_02',
        subject: Subject.AUDITING,
        name: '审计证据',
        order: 2,
        description: '审计证据的种类、获取和评价',
        knowledgePoints: []
      },
      {
        id: 'tax_ch_01',
        subject: Subject.TAX_LAW,
        name: '增值税法',
        order: 1,
        description: '增值税的纳税人、征税范围、税率和计算',
        knowledgePoints: []
      },
      {
        id: 'tax_ch_02',
        subject: Subject.TAX_LAW,
        name: '企业所得税法',
        order: 2,
        description: '企业所得税的纳税人、征税对象、税率和优惠',
        knowledgePoints: []
      },
      {
        id: 'eco_ch_01',
        subject: Subject.ECONOMIC_LAW,
        name: '民法基本制度',
        order: 1,
        description: '民事主体、民事法律行为和代理',
        knowledgePoints: []
      },
      {
        id: 'eco_ch_02',
        subject: Subject.ECONOMIC_LAW,
        name: '公司法',
        order: 2,
        description: '公司的设立、组织、合并分立和解散',
        knowledgePoints: []
      },
      {
        id: 'fm_ch_01',
        subject: Subject.FINANCIAL_MANAGEMENT,
        name: '财务估价',
        order: 1,
        description: '资金时间价值、风险和报酬、资本成本',
        knowledgePoints: []
      },
      {
        id: 'fm_ch_02',
        subject: Subject.FINANCIAL_MANAGEMENT,
        name: '长期筹资',
        order: 2,
        description: '股权筹资、债务筹资和资本结构',
        knowledgePoints: []
      },
      {
        id: 'strategy_ch_01',
        subject: Subject.STRATEGY,
        name: '战略分析',
        order: 1,
        description: '外部环境分析、内部环境分析和SWOT分析',
        knowledgePoints: []
      },
      {
        id: 'strategy_ch_02',
        subject: Subject.STRATEGY,
        name: '战略选择',
        order: 2,
        description: '总体战略、业务单位战略和职能战略',
        knowledgePoints: []
      }
    ]

    chapters.forEach(chapter => {
      this.chapters.set(chapter.id, chapter)
      console.log(`已加载章节: ${chapter.subject} - ${chapter.name}`)
    })
  }

  // 加载章节数据
  private async loadChapters() {
    console.log('开始加载CPA章节数据...')
    
    // 使用与题目对应的章节数据
    const chapters: Chapter[] = [
      {
        id: 'acc_ch_01',
        subject: Subject.ACCOUNTING,
        name: '总论',
        order: 1,
        description: '会计基本概念、假设和原则',
        knowledgePoints: []
      },
      {
        id: 'acc_ch_02',
        subject: Subject.ACCOUNTING,
        name: '会计要素与会计科目',
        order: 2,
        description: '资产、负债、所有者权益、收入、费用、利润',
        knowledgePoints: []
      },
      {
        id: 'acc_ch_03',
        subject: Subject.ACCOUNTING,
        name: '存货',
        order: 3,
        description: '存货的确认、计量和披露',
        knowledgePoints: []
      },
      {
        id: 'acc_ch_04',
        subject: Subject.ACCOUNTING,
        name: '固定资产',
        order: 4,
        description: '固定资产的确认、计量和折旧',
        knowledgePoints: []
      },
      {
        id: 'audit_ch_01',
        subject: Subject.AUDITING,
        name: '审计概述',
        order: 1,
        description: '审计的定义、目标和基本要求',
        knowledgePoints: []
      },
      {
        id: 'audit_ch_02',
        subject: Subject.AUDITING,
        name: '审计证据',
        order: 2,
        description: '审计证据的种类、获取和评价',
        knowledgePoints: []
      },
      {
        id: 'tax_ch_01',
        subject: Subject.TAX_LAW,
        name: '增值税法',
        order: 1,
        description: '增值税的纳税人、征税范围、税率和计算',
        knowledgePoints: []
      },
      {
        id: 'tax_ch_02',
        subject: Subject.TAX_LAW,
        name: '企业所得税法',
        order: 2,
        description: '企业所得税的纳税人、征税对象、税率和优惠',
        knowledgePoints: []
      },
      {
        id: 'eco_ch_01',
        subject: Subject.ECONOMIC_LAW,
        name: '民法基本制度',
        order: 1,
        description: '民事主体、民事法律行为和代理',
        knowledgePoints: []
      },
      {
        id: 'eco_ch_02',
        subject: Subject.ECONOMIC_LAW,
        name: '公司法',
        order: 2,
        description: '公司的设立、组织、合并分立和解散',
        knowledgePoints: []
      },
      {
        id: 'fm_ch_01',
        subject: Subject.FINANCIAL_MANAGEMENT,
        name: '财务估价',
        order: 1,
        description: '资金时间价值、风险和报酬、资本成本',
        knowledgePoints: []
      },
      {
        id: 'fm_ch_02',
        subject: Subject.FINANCIAL_MANAGEMENT,
        name: '长期筹资',
        order: 2,
        description: '股权筹资、债务筹资和资本结构',
        knowledgePoints: []
      },
      {
        id: 'strategy_ch_01',
        subject: Subject.STRATEGY,
        name: '战略分析',
        order: 1,
        description: '外部环境分析、内部环境分析和SWOT分析',
        knowledgePoints: []
      },
      {
        id: 'strategy_ch_02',
        subject: Subject.STRATEGY,
        name: '战略选择',
        order: 2,
        description: '总体战略、业务单位战略和职能战略',
        knowledgePoints: []
      }
    ]

    chapters.forEach(chapter => {
      this.chapters.set(chapter.id, chapter)
      console.log(`已加载章节: ${chapter.subject} - ${chapter.name}`)
    })
  }

  // 加载知识点数据（同步版本）
  private loadKnowledgePointsSync() {
    console.log('开始同步加载CPA知识点数据...')
    
    const knowledgePoints: KnowledgePoint[] = [
      // 会计科目知识点
      {
        id: 'acc_kp_001',
        chapterId: 'acc_ch_01',
        name: '会计基本假设',
        description: '会计主体、持续经营、会计分期、货币计量等基本假设',
        keyPoints: ['会计主体假设', '持续经营假设', '会计分期假设', '货币计量假设'],
        difficulty: 'basic' as any,
        importance: 'high'
      },
      {
        id: 'acc_kp_002',
        chapterId: 'acc_ch_02',
        name: '资产的定义和确认条件',
        description: '资产的定义、确认条件和分类',
        keyPoints: ['过去的交易或事项', '企业拥有或控制', '预期带来经济利益'],
        difficulty: 'intermediate' as any,
        importance: 'high'
      },
      {
        id: 'acc_kp_003',
        chapterId: 'acc_ch_03',
        name: '支出的分类',
        description: '资本性支出和收益性支出的区分',
        keyPoints: ['资本性支出', '收益性支出', '费用确认原则'],
        difficulty: 'basic' as any,
        importance: 'medium'
      },
      {
        id: 'acc_kp_004',
        chapterId: 'acc_ch_04',
        name: '固定资产折旧',
        description: '折旧方法、折旧计算和会计处理',
        keyPoints: ['年数总和法', '双倍余额递减法', '直线法'],
        difficulty: 'advanced' as any,
        importance: 'high'
      },

      // 其他科目的关键知识点
      {
        id: 'audit_kp_001',
        chapterId: 'audit_ch_01',
        name: '审计目标和审计意见',
        description: '财务报表审计的目标和审计意见类型',
        keyPoints: ['审计目标', '审计意见', '合理保证'],
        difficulty: 'basic' as any,
        importance: 'high'
      },
      {
        id: 'tax_kp_001',
        chapterId: 'tax_ch_01',
        name: '增值税计算',
        description: '增值税销项税额、进项税额和应纳税额的计算',
        keyPoints: ['销项税额', '进项税额', '应纳税额'],
        difficulty: 'basic' as any,
        importance: 'high'
      },
      {
        id: 'eco_kp_001',
        chapterId: 'eco_ch_01',
        name: '民事行为能力',
        description: '完全民事行为能力、限制民事行为能力和无民事行为能力',
        keyPoints: ['完全民事行为能力', '限制民事行为能力', '民事法律行为效力'],
        difficulty: 'intermediate' as any,
        importance: 'high'
      },
      {
        id: 'fm_kp_001',
        chapterId: 'fm_ch_01',
        name: '净现值计算',
        description: '投资项目净现值的计算方法和决策规则',
        keyPoints: ['净现值', '现金流量折现', '投资决策'],
        difficulty: 'advanced' as any,
        importance: 'high'
      },
      {
        id: 'strategy_kp_001',
        chapterId: 'strategy_ch_01',
        name: 'SWOT分析方法',
        description: 'SWOT分析的基本原理和应用',
        keyPoints: ['优势', '劣势', '机会', '威胁'],
        difficulty: 'basic' as any,
        importance: 'high'
      }
    ]

    knowledgePoints.forEach(kp => {
      this.knowledgePoints.set(kp.id, kp)
      console.log(`已加载知识点: ${kp.name}`)
    })
  }

  // 加载知识点数据
  private async loadKnowledgePoints() {
    console.log('开始加载CPA知识点数据...')
    
    const knowledgePoints: KnowledgePoint[] = [
      // 会计科目知识点
      {
        id: 'acc_kp_001',
        chapterId: 'acc_ch_01',
        name: '会计基本假设',
        description: '会计主体、持续经营、会计分期、货币计量等基本假设',
        keyPoints: ['会计主体假设', '持续经营假设', '会计分期假设', '货币计量假设'],
        difficulty: 'basic' as any,
        importance: 'high'
      },
      {
        id: 'acc_kp_002',
        chapterId: 'acc_ch_02',
        name: '资产的定义和确认条件',
        description: '资产的定义、确认条件和分类',
        keyPoints: ['过去的交易或事项', '企业拥有或控制', '预期带来经济利益'],
        difficulty: 'intermediate' as any,
        importance: 'high'
      },
      {
        id: 'acc_kp_003',
        chapterId: 'acc_ch_03',
        name: '支出的分类',
        description: '资本性支出和收益性支出的区分',
        keyPoints: ['资本性支出', '收益性支出', '费用确认原则'],
        difficulty: 'basic' as any,
        importance: 'medium'
      },
      {
        id: 'acc_kp_004',
        chapterId: 'acc_ch_04',
        name: '固定资产折旧',
        description: '折旧方法、折旧计算和会计处理',
        keyPoints: ['年数总和法', '双倍余额递减法', '直线法'],
        difficulty: 'advanced' as any,
        importance: 'high'
      },

      // 审计科目知识点
      {
        id: 'audit_kp_001',
        chapterId: 'audit_ch_01',
        name: '审计目标和审计意见',
        description: '财务报表审计的目标和审计意见类型',
        keyPoints: ['审计目标', '审计意见', '合理保证'],
        difficulty: 'basic' as any,
        importance: 'high'
      },
      {
        id: 'audit_kp_002',
        chapterId: 'audit_ch_02',
        name: '审计证据的充分性和适当性',
        description: '审计证据的质量要求和获取方法',
        keyPoints: ['充分性', '适当性', '证据类型'],
        difficulty: 'intermediate' as any,
        importance: 'high'
      },

      // 税法科目知识点
      {
        id: 'tax_kp_001',
        chapterId: 'tax_ch_01',
        name: '增值税计算',
        description: '增值税销项税额、进项税额和应纳税额的计算',
        keyPoints: ['销项税额', '进项税额', '应纳税额'],
        difficulty: 'basic' as any,
        importance: 'high'
      },
      {
        id: 'tax_kp_002',
        chapterId: 'tax_ch_02',
        name: '企业所得税免税收入',
        description: '企业所得税法规定的免税收入类型',
        keyPoints: ['国债利息', '股息红利', '财政拨款'],
        difficulty: 'intermediate' as any,
        importance: 'medium'
      },

      // 经济法科目知识点
      {
        id: 'eco_kp_001',
        chapterId: 'eco_ch_01',
        name: '民事行为能力',
        description: '完全民事行为能力、限制民事行为能力和无民事行为能力',
        keyPoints: ['完全民事行为能力', '限制民事行为能力', '民事法律行为效力'],
        difficulty: 'intermediate' as any,
        importance: 'high'
      },
      {
        id: 'eco_kp_002',
        chapterId: 'eco_ch_02',
        name: '公司解散的法定情形',
        description: '公司法规定的公司解散条件和程序',
        keyPoints: ['营业期限届满', '股东会决议', '依法吊销营业执照'],
        difficulty: 'intermediate' as any,
        importance: 'medium'
      },

      // 财务成本管理科目知识点
      {
        id: 'fm_kp_001',
        chapterId: 'fm_ch_01',
        name: '净现值计算',
        description: '投资项目净现值的计算方法和决策规则',
        keyPoints: ['净现值', '现金流量折现', '投资决策'],
        difficulty: 'advanced' as any,
        importance: 'high'
      },
      {
        id: 'fm_kp_002',
        chapterId: 'fm_ch_02',
        name: '经营杠杆系数',
        description: '经营杠杆的概念、计算和影响因素',
        keyPoints: ['经营杠杆', '固定成本', '变动成本'],
        difficulty: 'intermediate' as any,
        importance: 'medium'
      },

      // 战略科目知识点
      {
        id: 'strategy_kp_001',
        chapterId: 'strategy_ch_01',
        name: 'SWOT分析方法',
        description: 'SWOT分析的基本原理和应用',
        keyPoints: ['优势', '劣势', '机会', '威胁'],
        difficulty: 'basic' as any,
        importance: 'high'
      },
      {
        id: 'strategy_kp_002',
        chapterId: 'strategy_ch_02',
        name: '企业战略层次',
        description: '总体战略、业务单位战略和职能战略的区别',
        keyPoints: ['总体战略', '竞争战略', '职能战略'],
        difficulty: 'intermediate' as any,
        importance: 'medium'
      }
    ]

    knowledgePoints.forEach(kp => {
      this.knowledgePoints.set(kp.id, kp)
      console.log(`已加载知识点: ${kp.name}`)
    })
  }

  // 加载题目数据（同步版本）
  private loadQuestionsSync() {
    console.log(`同步加载 ${CPA_QUESTIONS.length} 道CPA专业题目`)
    
    // 使用真实的CPA题目数据
    CPA_QUESTIONS.forEach(question => {
      this.questions.set(question.id, question)
    })
    
    console.log('CPA题库同步加载完成')
  }

  // 加载题目数据
  private async loadQuestions() {
    console.log(`加载 ${CPA_QUESTIONS.length} 道CPA专业题目`)
    
    // 使用真实的CPA题目数据
    CPA_QUESTIONS.forEach(question => {
      this.questions.set(question.id, question)
      console.log(`已加载题目: ${question.subject} - ${question.content.substring(0, 20)}...`)
    })
    
    console.log('CPA题库加载完成')
  }

  // 导出数据（用于离线使用）
  exportData(): {
    questions: Question[]
    chapters: Chapter[]
    knowledgePoints: KnowledgePoint[]
  } {
    return {
      questions: Array.from(this.questions.values()),
      chapters: Array.from(this.chapters.values()),
      knowledgePoints: Array.from(this.knowledgePoints.values())
    }
  }

  // 导入数据（用于离线同步）
  importData(data: {
    questions: Question[]
    chapters: Chapter[]
    knowledgePoints: KnowledgePoint[]
  }) {
    data.questions.forEach(q => this.questions.set(q.id, q))
    data.chapters.forEach(c => this.chapters.set(c.id, c))
    data.knowledgePoints.forEach(kp => this.knowledgePoints.set(kp.id, kp))
  }
}

// 单例实例
export const questionBankService = new QuestionBankService()