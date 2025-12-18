// 干预系统配置
export interface InterventionConfig {
  cooldownHours: number              // 冷却时间（小时）
  maxDailyInterventions: number      // 每日最大干预次数
  forceInterventionThreshold: number // 强制干预阈值
  showExplanation: boolean            // 是否显示解释
}

export interface InterventionTrigger {
  userId: string
  knowledgePointId: string
  diagnosisId: string
  triggerType: 'd1_pattern' | 'manual' | 'scheduled'
  severity: 'low' | 'medium' | 'high'
  message: string
  explanation: string
}

export interface InterventionSession {
  id: string
  interventionId: string
  status: 'pending' | 'active' | 'completed' | 'skipped'
  startedAt: Date
  tasks: ReconstructionTask[]
  currentTaskIndex: number
  progress: number
}

export interface ReconstructionTask {
  id: string
  type: 'sorting' | 'judgment' | 'attribution' | 'scenario'
  title: string
  content: any
  correctAnswer: string
  explanation: string
  isRequired: boolean
  estimatedDuration: number // 预估完成时间（分钟）
}

// 干预系统管理器
export class InterventionSystem {
  private config: InterventionConfig
  private activeInterventions: Map<string, InterventionSession> = new Map()

  constructor(config?: Partial<InterventionConfig>) {
    this.config = {
      cooldownHours: 24,
      maxDailyInterventions: 3,
      forceInterventionThreshold: 0.8,
      showExplanation: true,
      ...config
    }
  }

  // 检查是否应该触发干预
  async shouldTriggerIntervention(
    userId: string,
    knowledgePointId: string
  ): Promise<InterventionTrigger | null> {
    // 检查冷却时间
    if (await this.isInCooldownPeriod(userId, knowledgePointId)) {
      return null
    }

    // 检查每日限制
    if (await this.hasReachedDailyLimit(userId)) {
      return null
    }

    // 检查是否有待处理的干预
    if (await this.hasPendingIntervention(userId, knowledgePointId)) {
      return null
    }

    // 检查最新的诊断结果
    const latestDiagnosis = await this.getLatestDiagnosis(userId, knowledgePointId)
    if (!latestDiagnosis || !latestDiagnosis.is_triggered) {
      return null
    }

    // 根据诊断严重程度决定是否触发
    const severity = this.calculateSeverity(latestDiagnosis)
    
    return {
      userId,
      knowledgePointId,
      diagnosisId: latestDiagnosis.id,
      triggerType: 'd1_pattern',
      severity,
      message: this.generateTriggerMessage(latestDiagnosis, severity),
      explanation: latestDiagnosis.metadata?.explanation || '检测到需要干预的学习模式'
    }
  }

  // 启动干预会话
  async startIntervention(trigger: InterventionTrigger): Promise<InterventionSession> {
    // 获取概念重建任务
    const tasks = await this.generateReconstructionTasks(trigger)
    
    const session: InterventionSession = {
      id: this.generateSessionId(),
      interventionId: trigger.diagnosisId,
      status: 'active',
      startedAt: new Date(),
      tasks,
      currentTaskIndex: 0,
      progress: 0
    }

    // 保存到数据库
    await this.saveInterventionSession(session)
    
    // 缓存到内存
    this.activeInterventions.set(trigger.userId, session)

    // 更新干预记录状态
    await this.updateInterventionRecord(trigger.diagnosisId, 'started')

    return session
  }

  // 生成概念重建任务
  private async generateReconstructionTasks(trigger: InterventionTrigger): Promise<ReconstructionTask[]> {
    const tasks: ReconstructionTask[] = []

    // 根据知识点和诊断结果生成不同类型的任务
    switch (trigger.severity) {
      case 'high':
        tasks.push(await this.createSortingTask(trigger))
        tasks.push(await this.createJudgmentTask(trigger))
        tasks.push(await this.createAttributionTask(trigger))
        tasks.push(await this.createScenarioTask(trigger))
        break
      case 'medium':
        tasks.push(await this.createSortingTask(trigger))
        tasks.push(await this.createJudgmentTask(trigger))
        tasks.push(await this.createAttributionTask(trigger))
        break
      case 'low':
        tasks.push(await this.createJudgmentTask(trigger))
        tasks.push(await this.createAttributionTask(trigger))
        break
    }

    return tasks
  }

  // 创建排序题
  private async createSortingTask(trigger: InterventionTrigger): Promise<ReconstructionTask> {
    return {
      id: `sorting_${Date.now()}`,
      type: 'sorting',
      title: '概念排序',
      content: {
        instruction: '请将以下概念按照学习顺序进行排序',
        items: [
          '理解一元二次方程的定义',
          '掌握判别式的含义',
          '学会因式分解法',
          '使用求根公式',
          '解决实际应用问题'
        ],
        correctOrder: [1, 2, 3, 4, 5]
      },
      correctAnswer: '1,2,3,4,5',
      explanation: '学习一元二次方程需要从基本概念开始，逐步深入到求解方法，最后应用于实际问题',
      isRequired: true,
      estimatedDuration: 5
    }
  }

  // 创建判断题
  private async createJudgmentTask(trigger: InterventionTrigger): Promise<ReconstructionTask> {
    return {
      id: `judgment_${Date.now()}`,
      type: 'judgment',
      title: '关键概念判断',
      content: {
        instruction: '判断以下说法是否正确',
        statements: [
          { id: 1, text: '所有一元二次方程都有实数根', correct: false },
          { id: 2, text: '判别式大于0时有两个不同实数根', correct: true },
          { id: 3, text: '因式分解适用于所有一元二次方程', correct: false },
          { id: 4, text: '求根公式可以求解任何一元二次方程', correct: true }
        ]
      },
      correctAnswer: '2,4',
      explanation: '关键理解：判别式决定了方程的根的情况，求根公式是通用方法，但需要理解其限制条件',
      isRequired: true,
      estimatedDuration: 3
    }
  }

  // 创建归因题
  private async createAttributionTask(trigger: InterventionTrigger): Promise<ReconstructionTask> {
    return {
      id: `attribution_${Date.now()}`,
      type: 'attribution',
      title: '错误原因分析',
      content: {
        instruction: '小明在求解方程x² + 5x + 6 = 0时得到x = 2, x = 3，请选择可能的错误原因',
        options: [
          '符号错误：应该是负数',
          '计算错误：因式分解不正确',
          '概念错误：不理解方程求解原理',
          '方法错误：应该使用求根公式'
        ]
      },
      correctAnswer: '符号错误：应该是负数',
      explanation: '正确答案应该是x = -2, x = -3，小明可能忽略了方程中的符号，这是常见的粗心错误',
      isRequired: true,
      estimatedDuration: 4
    }
  }

  // 创建场景推演题
  private async createScenarioTask(trigger: InterventionTrigger): Promise<ReconstructionTask> {
    return {
      id: `scenario_${Date.now()}`,
      type: 'scenario',
      title: '实际应用场景',
      content: {
        scenario: '一个农场要围成一个矩形鸡舍，面积固定为20平方米，长比宽多2米，求鸡舍的长和宽',
        questions: [
          '设宽为x，则长应该表示为什么？',
          '如何建立方程？',
          '解这个方程会得到什么结果？'
        ]
      },
      correctAnswer: '长表示为x+2；建立方程x(x+2)=20；宽4米，长6米',
      explanation: '实际应用题的关键是正确设定变量和建立方程，然后验证解的合理性',
      isRequired: false,
      estimatedDuration: 8
    }
  }

  // 完成当前任务
  async completeTask(userId: string, taskId: string, userAnswer: string): Promise<void> {
    const session = this.activeInterventions.get(userId)
    if (!session) return

    const taskIndex = session.tasks.findIndex(t => t.id === taskId)
    if (taskIndex === -1) return

    const task = session.tasks[taskIndex]
    const isCorrect = userAnswer === task.correctAnswer

    // 保存任务完成记录
    await this.saveTaskCompletion(session.id, task, userAnswer, isCorrect)

    // 更新进度
    session.currentTaskIndex++
    session.progress = Math.round((session.currentTaskIndex / session.tasks.length) * 100)

    // 检查是否完成所有任务
    if (session.currentTaskIndex >= session.tasks.length) {
      await this.completeIntervention(userId)
    } else {
      await this.saveInterventionSession(session)
    }
  }

  // 完成干预
  async completeIntervention(userId: string): Promise<void> {
    const session = this.activeInterventions.get(userId)
    if (!session) return

    session.status = 'completed'
    await this.saveInterventionSession(session)
    await this.updateInterventionRecord(session.interventionId, 'completed')

    // 生成干预效果验证计划
    await this.createValidationPlan(userId, session)

    // 从内存中移除
    this.activeInterventions.delete(userId)
  }

  // 跳过干预
  async skipIntervention(userId: string, reason?: string): Promise<void> {
    const session = this.activeInterventions.get(userId)
    if (!session) return

    session.status = 'skipped'
    await this.saveInterventionSession(session)
    await this.updateInterventionRecord(session.interventionId, 'skipped')

    this.activeInterventions.delete(userId)
  }

  // 检查冷却期
  private async isInCooldownPeriod(userId: string, knowledgePointId: string): Promise<boolean> {
    // 这里应该查询数据库，现在返回false
    return false
  }

  // 检查每日限制
  private async hasReachedDailyLimit(userId: string): Promise<boolean> {
    // 这里应该查询数据库，现在返回false
    return false
  }

  // 检查待处理干预
  private async hasPendingIntervention(userId: string, knowledgePointId: string): Promise<boolean> {
    // 这里应该查询数据库，现在返回false
    return false
  }

  // 获取最新诊断结果
  private async getLatestDiagnosis(userId: string, knowledgePointId: string) {
    // 这里应该查询数据库，现在返回null
    return null
  }

  // 计算严重程度
  private calculateSeverity(diagnosis: any): 'low' | 'medium' | 'high' {
    if (diagnosis.confidence_score >= 80) return 'high'
    if (diagnosis.confidence_score >= 60) return 'medium'
    return 'low'
  }

  // 生成触发消息
  private generateTriggerMessage(diagnosis: any, severity: string): string {
    const baseMessage = '检测到需要改进的学习模式'
    switch (severity) {
      case 'high':
        return '🚨 ' + baseMessage + '，建议立即进行概念重建'
      case 'medium':
        return '⚠️ ' + baseMessage + '，推荐进行干预训练'
      case 'low':
        return '💡 ' + baseMessage + '，可选进行巩固练习'
      default:
        return baseMessage
    }
  }

  // 辅助方法
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  private async saveInterventionSession(session: InterventionSession): Promise<void> {
    // 这里应该保存到数据库
    console.log('Saving intervention session:', session)
  }

  private async saveTaskCompletion(
    sessionId: string,
    task: ReconstructionTask,
    userAnswer: string,
    isCorrect: boolean
  ): Promise<void> {
    // 这里应该保存到数据库
    console.log('Saving task completion:', { sessionId, taskId: task.id, userAnswer, isCorrect })
  }

  private async updateInterventionRecord(interventionId: string, status: string): Promise<void> {
    // 这里应该更新数据库
    console.log('Updating intervention record:', { interventionId, status })
  }

  private async createValidationPlan(userId: string, session: InterventionSession): Promise<void> {
    // 获取基线数据（干预前的表现）
    const baselineData = await this.getBaselineData(userId, session)
    
    // 使用验证系统创建验证计划
    const { validationSystem } = await import('./intervention-validation')
    await validationSystem.validationSystem.createValidationPlan(
      userId,
      session.interventionId,
      session.tasks[0]?.knowledgePointId || '', // 从任务中获取知识点ID
      baselineData
    )
    
    console.log('Created validation plan:', { userId, sessionId: session.id })
  }

  // 获取基线数据
  private async getBaselineData(userId: string, session: InterventionSession) {
    // 这里应该从数据库获取干预前的表现数据
    // 现在返回模拟数据
    return {
      accuracy: 0.35, // 干预前正确率35%
      avgDuration: 45 // 干预前平均用时45秒
    }
  }

  // 公共方法
  getActiveSession(userId: string): InterventionSession | null {
    return this.activeInterventions.get(userId) || null
  }

  getConfig(): InterventionConfig {
    return { ...this.config }
  }

  updateConfig(newConfig: Partial<InterventionConfig>): void {
    this.config = { ...this.config, ...newConfig }
  }
}

// 全局干预系统实例
export const interventionSystem = new InterventionSystem()