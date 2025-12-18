import { 
  StudyPlan, 
  DailyTask, 
  Subject,
  UserStudyStats
} from '@/lib/types/cpa'
import { questionBankService } from './question-bank'
import { progressTrackerService } from './progress-tracker'

// 学习计划服务
export class StudyPlanService {
  private plans: Map<string, StudyPlan> = new Map()
  private currentPlanId: string | null = null

  constructor() {
    this.loadPlans()
  }

  // 创建学习计划
  createPlan(config: {
    title: string
    description: string
    subjects: Subject[]
    duration: number // 计划天数
    dailyMinutes: number
    targetDate?: Date
    difficulty?: 'basic' | 'intermediate' | 'advanced'
  }): StudyPlan {
    const plan: StudyPlan = {
      id: `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: config.title,
      description: config.description,
      subjects: config.subjects,
      duration: config.duration,
      dailyTargetMinutes: config.dailyMinutes,
      createdAt: new Date(),
      isActive: false,
      dailyTasks: this.generateDailyTasks(config)
    }

    this.plans.set(plan.id, plan)
    this.savePlans()
    
    return plan
  }

  // 生成每日任务
  private generateDailyTasks(config: {
    subjects: Subject[]
    duration: number
    dailyMinutes: number
    difficulty?: 'basic' | 'intermediate' | 'advanced'
  }): DailyTask[] {
    const tasks: DailyTask[] = []
    const startDate = new Date()
    
    // 计算每个科目需要的天数
    const subjects = config.subjects
    const daysPerSubject = Math.floor(config.duration / subjects.length)
    const extraDays = config.duration % subjects.length

    let currentDay = 0

    subjects.forEach((subject, subjectIndex) => {
      const subjectDays = daysPerSubject + (subjectIndex < extraDays ? 1 : 0)
      const subjectChapters = questionBankService.getChapters(subject)
      
      for (let day = 0; day < subjectDays; day++) {
        const taskDate = new Date(startDate)
        taskDate.setDate(startDate.getDate() + currentDay)
        
        // 分配章节
        const chapterIndex = Math.floor((day / subjectDays) * subjectChapters.length)
        const chapters = subjectChapters.slice(chapterIndex, chapterIndex + 1)
        
        // 计算目标题目数量
        const targetQuestions = this.calculateTargetQuestions(
          config.dailyMinutes, 
          config.difficulty || 'intermediate'
        )

        const task: DailyTask = {
          id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          planId: '', // 稍后设置
          date: taskDate.toISOString().split('T')[0],
          subject,
          chapterIds: chapters.map(c => c.id),
          targetQuestions,
          completedQuestions: 0,
          timeSpent: 0,
          completed: false
        }

        tasks.push(task)
        currentDay++
      }
    })

    // 设置planId
    tasks.forEach(task => {
      task.planId = this.plans.size > 0 ? 
        Array.from(this.plans.keys())[this.plans.size - 1] : ''
    })

    return tasks
  }

  // 计算目标题目数量
  private calculateTargetQuestions(dailyMinutes: number, difficulty: string): number {
    const timePerQuestion = {
      basic: 2,    // 基础题2分钟
      intermediate: 3, // 中等题3分钟
      advanced: 4  // 困难题4分钟
    }

    const minutesPerQuestion = timePerQuestion[difficulty as keyof typeof timePerQuestion] || 3
    return Math.max(5, Math.floor(dailyMinutes / minutesPerQuestion))
  }

  // 获取所有计划
  getPlans(): StudyPlan[] {
    return Array.from(this.plans.values()).sort((a, b) => 
      b.createdAt.getTime() - a.createdAt.getTime()
    )
  }

  // 获取当前活跃计划
  getCurrentPlan(): StudyPlan | null {
    if (!this.currentPlanId) return null
    return this.plans.get(this.currentPlanId) || null
  }

  // 激活计划
  activatePlan(planId: string): boolean {
    const plan = this.plans.get(planId)
    if (!plan) return false

    // 停用其他计划
    this.plans.forEach(p => {
      if (p.id !== planId) {
        p.isActive = false
      }
    })

    plan.isActive = true
    this.currentPlanId = planId
    this.savePlans()
    
    return true
  }

  // 停用计划
  deactivatePlan(planId: string): boolean {
    const plan = this.plans.get(planId)
    if (!plan) return false

    plan.isActive = false
    if (this.currentPlanId === planId) {
      this.currentPlanId = null
    }
    
    this.savePlans()
    return true
  }

  // 删除计划
  deletePlan(planId: string): boolean {
    const plan = this.plans.get(planId)
    if (!plan) return false

    this.plans.delete(planId)
    if (this.currentPlanId === planId) {
      this.currentPlanId = null
    }
    
    this.savePlans()
    return true
  }

  // 更新每日任务
  updateDailyTask(taskId: string, updates: Partial<DailyTask>): boolean {
    // 在所有计划中查找任务
    for (const plan of this.plans.values()) {
      const task = plan.dailyTasks.find(t => t.id === taskId)
      if (task) {
        Object.assign(task, updates)
        this.savePlans()
        return true
      }
    }
    return false
  }

  // 获取今日任务
  getTodayTasks(): DailyTask[] {
    const today = new Date().toISOString().split('T')[0]
    const tasks: DailyTask[] = []

    for (const plan of this.plans.values()) {
      if (plan.isActive) {
        const todayTasks = plan.dailyTasks.filter(task => task.date === today)
        tasks.push(...todayTasks)
      }
    }

    return tasks
  }

  // 获取本周任务
  getWeekTasks(): DailyTask[] {
    const today = new Date()
    const weekStart = new Date(today)
    weekStart.setDate(today.getDate() - today.getDay())
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekStart.getDate() + 6)

    const tasks: DailyTask[] = []

    for (const plan of this.plans.values()) {
      if (plan.isActive) {
        const weekTasks = plan.dailyTasks.filter(task => {
          const taskDate = new Date(task.date)
          return taskDate >= weekStart && taskDate <= weekEnd
        })
        tasks.push(...weekTasks)
      }
    }

    return tasks
  }

  // 获取计划统计
  getPlanStats(planId: string): {
    totalDays: number
    completedDays: number
    totalTasks: number
    completedTasks: number
    overallProgress: number
    timeSpent: number
    targetTime: number
    subjectsProgress: Record<Subject, number>
  } | null {
    const plan = this.plans.get(planId)
    if (!plan) return null

    const totalTasks = plan.dailyTasks.length
    const completedTasks = plan.dailyTasks.filter(t => t.completed).length
    const totalDays = plan.duration
    const completedDays = new Set(plan.dailyTasks.filter(t => t.completed).map(t => t.date)).size
    const timeSpent = plan.dailyTasks.reduce((sum, t) => sum + t.timeSpent, 0)
    const targetTime = totalTasks * (plan.dailyTargetMinutes / 5) // 估算总目标时间
    const overallProgress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0

    // 计算各科目进度
    const subjectsProgress: Record<string, number> = {}
    plan.subjects.forEach(subject => {
      const subjectTasks = plan.dailyTasks.filter(t => t.subject === subject)
      const subjectCompleted = subjectTasks.filter(t => t.completed).length
      subjectsProgress[subject] = subjectTasks.length > 0 ? 
        (subjectCompleted / subjectTasks.length) * 100 : 0
    })

    return {
      totalDays,
      completedDays,
      totalTasks,
      completedTasks,
      overallProgress,
      timeSpent,
      targetTime,
      subjectsProgress: subjectsProgress as Record<Subject, number>
    }
  }

  // 生成智能学习建议
  generateSmartSuggestions(stats: UserStudyStats): Array<{
    type: 'adjustment' | 'focus' | 'schedule' | 'reminder'
    priority: 'high' | 'medium' | 'low'
    title: string
    description: string
    action?: string
  }> {
    const suggestions = []

    // 基于学习时间的建议
    if (stats.totalStudyTime < 180) { // 少于3小时
      suggestions.push({
        type: 'adjustment' as const,
        priority: 'high' as const,
        title: '增加学习时间',
        description: '建议每天至少学习1小时，每周累计7小时以上',
        action: 'adjust_daily_target'
      })
    }

    // 基于正确率的建议
    const weakSubjects = stats.subjectStats.filter(s => s.accuracy < 60)
    if (weakSubjects.length > 0) {
      suggestions.push({
        type: 'focus' as const,
        priority: 'high' as const,
        title: '重点学习薄弱科目',
        description: `${weakSubjects.map(s => questionBankService.getSubjectName(s.subject)).join('、')}正确率偏低`,
        action: 'focus_weak_subjects'
      })
    }

    // 基于连续性的建议
    if (stats.streak < 3) {
      suggestions.push({
        type: 'reminder' as const,
        priority: 'medium' as const,
        title: '保持学习连续性',
        description: '建议每天坚持学习，形成良好习惯',
        action: 'set_daily_reminder'
      })
    }

    // 基于进度的建议
    const currentPlan = this.getCurrentPlan()
    if (currentPlan) {
      const planStats = this.getPlanStats(currentPlan.id)
      if (planStats && planStats.overallProgress < 30) {
        suggestions.push({
          type: 'schedule' as const,
          priority: 'medium' as const,
          title: '调整学习计划',
          description: '当前进度较慢，建议调整每日学习任务',
          action: 'adjust_plan_schedule'
        })
      }
    }

    return suggestions.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 }
      return priorityOrder[b.priority] - priorityOrder[a.priority]
    })
  }

  // 自动调整计划
  autoAdjustPlan(planId: string, stats: UserStudyStats): boolean {
    const plan = this.plans.get(planId)
    if (!plan) return false

    const planStats = this.getPlanStats(planId)
    if (!planStats) return false

    // 根据实际学习情况调整
    const averageDailyTime = planStats.timeSpent / Math.max(1, planStats.completedDays)
    const targetDailyTime = plan.dailyTargetMinutes

    // 如果实际学习时间远超目标，可以增加题目数量
    if (averageDailyTime > targetDailyTime * 1.5) {
      // 增加未来任务的题目数量
      const futureTasks = plan.dailyTasks.filter(t => !t.completed && new Date(t.date) > new Date())
      futureTasks.forEach(task => {
        task.targetQuestions = Math.ceil(task.targetQuestions * 1.2)
      })
    }
    // 如果实际学习时间远低于目标，减少题目数量
    else if (averageDailyTime < targetDailyTime * 0.5 && planStats.completedDays > 3) {
      const futureTasks = plan.dailyTasks.filter(t => !t.completed && new Date(t.date) > new Date())
      futureTasks.forEach(task => {
        task.targetQuestions = Math.max(3, Math.floor(task.targetQuestions * 0.8))
      })
    }

    this.savePlans()
    return true
  }

  // 生成学习报告
  generateReport(planId: string): {
    plan: StudyPlan
    stats: any
    achievements: Array<{
      type: 'streak' | 'consistency' | 'completion' | 'accuracy'
      title: string
      description: string
      icon: string
    }>
    recommendations: string[]
  } | null {
    const plan = this.plans.get(planId)
    if (!plan) return null

    const stats = this.getPlanStats(planId)
    if (!stats) return null

    const achievements = []

    // 连续学习成就
    if (stats.completedDays >= 7) {
      achievements.push({
        type: 'streak',
        title: '学习达人',
        description: `连续学习${stats.completedDays}天`,
        icon: '🔥'
      })
    }

    // 完成度成就
    if (stats.overallProgress >= 80) {
      achievements.push({
        type: 'completion',
        title: '计划执行者',
        description: `完成${stats.overallProgress.toFixed(1)}%的学习计划`,
        icon: '📋'
      })
    }

    // 时间投入成就
    if (stats.timeSpent >= 600) { // 10小时
      achievements.push({
        type: 'consistency',
        title: '时间管理大师',
        description: `累计学习${Math.floor(stats.timeSpent / 60)}小时`,
        icon: '⏰'
      })
    }

    const recommendations = []

    if (stats.overallProgress < 50) {
      recommendations.push('建议增加每日学习时间或调整计划难度')
    }

    if (stats.timeSpent < stats.targetTime * 0.5) {
      recommendations.push('实际学习时间低于预期，建议调整学习计划')
    }

    return {
      plan,
      stats,
      achievements,
      recommendations
    }
  }

  // 保存计划数据
  private savePlans(): void {
    try {
      const data = JSON.stringify(Array.from(this.plans.entries()))
      localStorage.setItem('cpa_study_plans', data)
      if (this.currentPlanId) {
        localStorage.setItem('cpa_current_plan', this.currentPlanId)
      }
    } catch (error) {
      console.error('保存学习计划失败:', error)
    }
  }

  // 加载计划数据
  private loadPlans(): void {
    try {
      const data = localStorage.getItem('cpa_study_plans')
      if (data) {
        const entries = JSON.parse(data)
        this.plans = new Map(entries.map(([id, plan]: [string, any]) => [
          id,
          {
            ...plan,
            createdAt: new Date(plan.createdAt),
            completedAt: plan.completedAt ? new Date(plan.completedAt) : undefined,
            dailyTasks: plan.dailyTasks.map((task: any) => ({
              ...task,
              completedAt: task.completedAt ? new Date(task.completedAt) : undefined
            }))
          }
        ]))
      }

      const currentPlanId = localStorage.getItem('cpa_current_plan')
      if (currentPlanId) {
        this.currentPlanId = currentPlanId
      }
    } catch (error) {
      console.error('加载学习计划失败:', error)
    }
  }

  // 导出计划数据
  exportPlans(): StudyPlan[] {
    return Array.from(this.plans.values())
  }

  // 导入计划数据
  importPlans(plans: StudyPlan[]): void {
    plans.forEach(plan => {
      this.plans.set(plan.id, plan)
    })
    this.savePlans()
  }
}

// 单例实例
export const studyPlanService = new StudyPlanService()