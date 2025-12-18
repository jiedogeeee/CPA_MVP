// 行为数据采集类型定义
export interface AnswerBehaviorData {
  question_id: string
  knowledge_point_id?: string
  session_id: string
  answer: string
  is_correct: boolean
  duration: number // 答题用时（秒）
  change_count: number // 修改答案次数
  start_time: Date
  submit_time: Date
  is_variant: boolean // 是否为变式题
}

export interface SessionStartData {
  knowledge_point_id?: string
  started_at: Date
}

export interface SessionEndData {
  session_id: string
  ended_at: Date
  total_questions: number
  completed_questions: number
  correct_answers: number
  time_spent_seconds: number
}

// 行为追踪类
export class BehaviorTracker {
  private sessionId: string | null = null
  private questionStartTime: Date | null = null
  private currentAnswer: string = ''
  private changeCount: number = 0
  private behaviorData: AnswerBehaviorData[] = []

  constructor() {
    this.sessionId = this.generateId()
  }

  private generateId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  // 开始练习会话
  async startSession(data: SessionStartData): Promise<string> {
    this.sessionId = this.generateId()
    this.questionStartTime = null
    this.currentAnswer = ''
    this.changeCount = 0
    this.behaviorData = []
    
    console.log('开始会话:', {
      sessionId: this.sessionId,
      data
    })

    try {
      // 调用API保存会话开始数据
      const response = await fetch('/api/practice/session/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_id: this.sessionId,
          ...data
        })
      })

      if (!response.ok) {
        throw new Error('Failed to start session')
      }

      return this.sessionId
    } catch (error) {
      console.error('启动练习会话失败:', error)
      // 本地缓存会话数据，稍后同步
      this.cacheSessionData({ type: 'start', data, sessionId: this.sessionId })
      return this.sessionId
    }
  }

  // 检查会话是否激活
  isSessionActive(): boolean {
    const active = !!(this.sessionId && this.questionStartTime)
    console.log('会话状态检查:', {
      sessionId: this.sessionId,
      questionStartTime: this.questionStartTime,
      active
    })
    return active
  }

  // 开始答题
  startQuestion(questionId: string, knowledgePointId?: string, isVariant = false) {
    this.questionStartTime = new Date()
    this.currentAnswer = ''
    this.changeCount = 0
    
    console.log('开始题目:', {
      sessionId: this.sessionId,
      questionId,
      questionStartTime: this.questionStartTime
    })
    
    // 记录题目开始时间
    const data = {
      type: 'question_start',
      data: {
        question_id: questionId,
        knowledge_point_id: knowledgePointId,
        is_variant: isVariant,
        start_time: this.questionStartTime,
        session_id: this.sessionId
      }
    }
    this.cacheSessionData(data)
  }

  // 记录答案变更
  recordAnswerChange(newAnswer: string) {
    if (this.currentAnswer !== newAnswer) {
      this.currentAnswer = newAnswer
      this.changeCount++
      
      const data = {
        type: 'answer_change',
        data: {
          answer: newAnswer,
          change_count: this.changeCount,
          timestamp: new Date(),
          session_id: this.sessionId
        }
      }
      this.cacheSessionData(data)
    }
  }

  // 提交答案
  async submitAnswer(
    questionId: string,
    finalAnswer: string,
    isCorrect: boolean,
    knowledgePointId?: string,
    isVariant = false
  ): Promise<void> {
    if (!this.questionStartTime || !this.sessionId) {
      throw new Error(`Question not started or session not active. Session ID: ${this.sessionId}, Question start time: ${this.questionStartTime}`)
    }

    const submitTime = new Date()
    const duration = Math.floor((submitTime.getTime() - this.questionStartTime.getTime()) / 1000)

    const behaviorData: AnswerBehaviorData = {
      question_id: questionId,
      knowledge_point_id: knowledgePointId,
      session_id: this.sessionId,
      answer: finalAnswer,
      is_correct: isCorrect,
      duration,
      change_count: this.changeCount,
      start_time: this.questionStartTime,
      submit_time: submitTime,
      is_variant: isVariant
    }

    this.behaviorData.push(behaviorData)

    try {
      const response = await fetch('/api/practice/answer/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(behaviorData)
      })

      if (!response.ok) {
        throw new Error('Failed to submit answer')
      }
    } catch (error) {
      console.error('提交答案失败:', error)
      // 本地缓存答案数据，稍后同步
      this.cacheSessionData({ type: 'answer_submit', data: behaviorData })
    }
  }

  // 结束练习会话
  async endSession(totalQuestions: number, completedQuestions: number, correctAnswers: number): Promise<void> {
    if (!this.sessionId) {
      throw new Error('No active session')
    }

    const sessionData: SessionEndData = {
      session_id: this.sessionId,
      ended_at: new Date(),
      total_questions: totalQuestions,
      completed_questions: completedQuestions,
      correct_answers: correctAnswers,
      time_spent_seconds: this.calculateTotalTime()
    }

    try {
      const response = await fetch('/api/practice/session/end', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sessionData)
      })

      if (!response.ok) {
        throw new Error('Failed to end session')
      }
    } catch (error) {
      console.error('结束练习会话失败:', error)
      // 本地缓存会话结束数据
      this.cacheSessionData({ type: 'end', data: sessionData })
    }

    // 清理当前会话
    this.sessionId = null
    this.questionStartTime = null
  }

  // 计算总答题时间
  private calculateTotalTime(): number {
    return this.behaviorData.reduce((total, data) => total + data.duration, 0)
  }

  // 本地缓存会话数据（用于离线或网络异常时）
  private cacheSessionData(data: any) {
    // 检查是否在浏览器环境
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const cachedData = JSON.parse(localStorage.getItem('behavior_cache') || '[]')
        cachedData.push({
          ...data,
          timestamp: Date.now()
        })
        
        // 限制缓存数据量
        if (cachedData.length > 100) {
          cachedData.splice(0, cachedData.length - 100)
        }
        
        localStorage.setItem('behavior_cache', JSON.stringify(cachedData))
      } catch (error) {
        console.warn('无法缓存数据到 localStorage:', error)
      }
    }
  }

  // 同步缓存的数据
  async syncCachedData(): Promise<void> {
    // 检查是否在浏览器环境
    if (typeof window === 'undefined' || !window.localStorage) {
      return
    }

    const cachedData = JSON.parse(localStorage.getItem('behavior_cache') || '[]')
    
    if (cachedData.length === 0) {
      return
    }

    try {
      const response = await fetch('/api/practice/sync-cache', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: cachedData })
      })

      if (response.ok) {
        // 同步成功，清空缓存
        try {
          localStorage.removeItem('behavior_cache')
        } catch (error) {
          console.warn('无法清除 localStorage 缓存:', error)
        }
      }
    } catch (error) {
      console.error('同步缓存数据失败:', error)
    }
  }

  // 获取当前会话ID
  getCurrentSessionId(): string | null {
    return this.sessionId
  }

  // 获取当前答题时长
  getCurrentDuration(): number {
    if (!this.questionStartTime) {
      return 0
    }
    return Math.floor((new Date().getTime() - this.questionStartTime.getTime()) / 1000)
  }

  // 获取答案修改次数
  getChangeCount(): number {
    return this.changeCount
  }
}

// 全局行为追踪实例
export const behaviorTracker = new BehaviorTracker()

// 页面卸载时自动同步缓存数据
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    behaviorTracker.syncCachedData()
  })
  
  // 页面可见性改变时尝试同步
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      behaviorTracker.syncCachedData()
    }
  })
}