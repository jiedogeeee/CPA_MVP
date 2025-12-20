/**
 * 数据驱动的学习反馈循环系统
 * 
 * 收集、分析学习行为数据，生成个性化反馈，
 * 驱动学习路径调整和教学优化，形成完整的学习闭环。
 */

import { 
  LearningBehavior,
  PerformanceMetrics,
  TeachingSession,
  EffectivenessReport,
  EngagementMetrics,
  InterventionData,
  DiagnosisResult
} from '../architecture/diagnosis-teaching-integration'
import { supabase } from '../supabase'
import { diagnosisTeachingIntegration } from './diagnosis-teaching-integration'

export interface FeedbackLoop {
  userId: string
  sessionId?: string
  feedbackType: 'real_time' | 'session_end' | 'daily_summary' | 'weekly_report'
  triggerEvent: string
  data: any
  generatedAt: Date
  content: FeedbackContent
  actionTaken?: boolean
  actionTakenAt?: Date
}

export interface FeedbackContent {
  message: string
  level: 'info' | 'success' | 'warning' | 'error'
  recommendations: FeedbackRecommendation[]
  visualizations?: FeedbackVisualization[]
  nextSteps?: string[]
}

export interface FeedbackRecommendation {
  type: 'study_adjustment' | 'strategy_change' | 'resource_recommendation' | 'goal_setting'
  title: string
  description: string
  priority: 'low' | 'medium' | 'high'
  actionItems: string[]
  expectedOutcome: string
  resources?: string[]
}

export interface FeedbackVisualization {
  type: 'chart' | 'progress_bar' | 'heat_map' | 'comparison'
  title: string
  data: any
  config: any
}

export interface LearningTrend {
  metric: string
  value: number
  change: number
  changePercent: number
  trend: 'improving' | 'stable' | 'declining'
  period: string
}

export interface LearningInsight {
  category: 'strength' | 'weakness' | 'opportunity' | 'threat'
  title: string
  description: string
  evidence: string[]
  impact: 'low' | 'medium' | 'high'
  actionable: boolean
}

export class FeedbackLoopService {
  private readonly feedbackHistory: Map<string, FeedbackLoop[]> = new Map()
  private readonly learningPatterns: Map<string, any> = new Map()
  
  constructor() {
    this.initializeService()
  }

  /**
   * 初始化服务
   */
  private async initializeService(): Promise<void> {
    // 这里可以加载历史反馈数据和学习模式
  }

  /**
   * 处理学习行为并生成反馈
   */
  async processLearningBehavior(behavior: LearningBehavior): Promise<FeedbackLoop | null> {
    try {
      // 1. 分析行为数据
      const behaviorAnalysis = await this.analyzeBehavior(behavior)
      
      // 2. 识别需要反馈的事件
      const feedbackTriggers = this.identifyFeedbackTriggers(behaviorAnalysis)
      
      if (feedbackTriggers.length === 0) {
        return null
      }

      // 3. 生成反馈内容
      const feedbackContent = await this.generateFeedbackContent(
        behavior.userId,
        feedbackTriggers,
        behaviorAnalysis
      )

      // 4. 创建反馈对象
      const feedbackLoop: FeedbackLoop = {
        userId: behavior.userId,
        feedbackType: 'real_time',
        triggerEvent: behavior.activity,
        data: behavior,
        generatedAt: new Date(),
        content: feedbackContent,
        actionTaken: false
      }

      // 5. 存储反馈
      await this.storeFeedback(feedbackLoop)

      return feedbackLoop
    } catch (error) {
      console.error('Error processing learning behavior:', error)
      return null
    }
  }

  /**
   * 生成学习会话结束反馈
   */
  async generateSessionFeedback(session: TeachingSession): Promise<FeedbackLoop> {
    try {
      // 1. 分析会话表现
      const sessionAnalysis = await this.analyzeSession(session)
      
      // 2. 生成学习洞察
      const insights = await this.generateLearningInsights(session, sessionAnalysis)
      
      // 3. 分析学习趋势
      const trends = await this.analyzeLearningTrends(session.userId)
      
      // 4. 生成反馈内容
      const feedbackContent = await this.generateSessionFeedbackContent(
        sessionAnalysis,
        insights,
        trends
      )

      // 5. 创建反馈对象
      const feedbackLoop: FeedbackLoop = {
        userId: session.userId,
        sessionId: session.sessionId,
        feedbackType: 'session_end',
        triggerEvent: 'session_completed',
        data: session,
        generatedAt: new Date(),
        content: feedbackContent,
        actionTaken: false
      }

      // 6. 存储反馈
      await this.storeFeedback(feedbackLoop)

      return feedbackLoop
    } catch (error) {
      console.error('Error generating session feedback:', error)
      throw error
    }
  }

  /**
   * 生成日/周学习报告
   */
  async generatePeriodicReport(
    userId: string,
    period: 'daily' | 'weekly',
    endDate: Date = new Date()
  ): Promise<FeedbackLoop> {
    try {
      // 1. 计算报告时间范围
      const startDate = period === 'daily' 
        ? new Date(endDate.getTime() - 24 * 60 * 60 * 1000) // 1天前
        : new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000) // 7天前

      // 2. 收集期间学习数据
      const learningData = await this.collectLearningData(userId, startDate, endDate)
      
      // 3. 分析学习表现
      const performanceAnalysis = await this.analyzePerformance(learningData)
      
      // 4. 生成学习洞察
      const insights = await this.generatePeriodicInsights(learningData, performanceAnalysis)
      
      // 5. 生成趋势分析
      const trends = await this.analyzePeriodicTrends(userId, period, startDate, endDate)
      
      // 6. 生成反馈内容
      const feedbackContent = await this.generatePeriodicFeedbackContent(
        performanceAnalysis,
        insights,
        trends,
        period
      )

      // 7. 创建反馈对象
      const feedbackLoop: FeedbackLoop = {
        userId,
        feedbackType: period === 'daily' ? 'daily_summary' : 'weekly_report',
        triggerEvent: 'periodic_report',
        data: {
          period,
          startDate,
          endDate,
          learningData,
          performanceAnalysis
        },
        generatedAt: new Date(),
        content: feedbackContent,
        actionTaken: false
      }

      // 8. 存储反馈
      await this.storeFeedback(feedbackLoop)

      return feedbackLoop
    } catch (error) {
      console.error('Error generating periodic report:', error)
      throw error
    }
  }

  /**
   * 分析学习行为
   */
  private async analyzeBehavior(behavior: LearningBehavior): Promise<any> {
    const analysis = {
      userId: behavior.userId,
      activity: behavior.activity,
      timestamp: behavior.timestamp,
      performance: behavior.performance,
      timeSpent: behavior.timeSpent,
      engagement: this.calculateEngagement(behavior),
      efficiency: this.calculateEfficiency(behavior),
      difficulty: this.estimateDifficulty(behavior),
      consistency: this.calculateConsistency(behavior),
      helpDependency: this.calculateHelpDependency(behavior)
    }

    // 更新学习模式
    await this.updateLearningPatterns(behavior.userId, analysis)

    return analysis
  }

  /**
   * 计算参与度
   */
  private calculateEngagement(behavior: LearningBehavior): number {
    // 基于交互频率、停留时间和点击模式计算参与度
    let engagement = 0.5 // 基础值
    
    // 时间投入
    const expectedTime = this.getExpectedTimeForActivity(behavior.activity)
    if (behavior.timeSpent > expectedTime * 0.8) {
      engagement += 0.2
    }
    
    // 交互模式
    const interactionScore = this.scoreInteractionPattern(behavior.interactionPattern)
    engagement += interactionScore * 0.3
    
    return Math.min(1.0, engagement)
  }

  /**
   * 计算效率
   */
  private calculateEfficiency(behavior: LearningBehavior): number {
    const accuracy = behavior.performance.accuracy
    const speed = behavior.performance.speed
    const expectedTime = this.getExpectedTimeForActivity(behavior.activity)
    
    // 效率 = 正确率 × (期望时间 / 实际时间) × 速度因子
    const timeEfficiency = Math.min(1.0, expectedTime / behavior.timeSpent)
    const speedEfficiency = Math.min(1.0, speed / 1.0) // 标准化速度
    
    return accuracy * 0.5 + timeEfficiency * 0.3 + speedEfficiency * 0.2
  }

  /**
   * 估算难度
   */
  private estimateDifficulty(behavior: LearningBehavior): number {
    // 基于表现和帮助需求估算难度
    const accuracy = behavior.performance.accuracy
    const helpRequests = behavior.performance.helpRequests
    const timeRatio = behavior.timeSpent / this.getExpectedTimeForActivity(behavior.activity)
    
    // 难度 = 低正确率 + 高帮助需求 + 高时间比率
    let difficulty = (1.0 - accuracy) * 0.4
    difficulty += Math.min(1.0, helpRequests / 5) * 0.3
    difficulty += Math.min(1.0, timeRatio - 1.0) * 0.3
    
    return Math.min(1.0, Math.max(0.0, difficulty))
  }

  /**
   * 计算一致性
   */
  private calculateConsistency(behavior: LearningBehavior): number {
    // 基于表现的稳定性计算一致性
    return behavior.performance.consistency
  }

  /**
   * 计算帮助依赖度
   */
  private calculateHelpDependency(behavior: LearningBehavior): number {
    return Math.min(1.0, behavior.performance.helpRequests / 10)
  }

  /**
   * 获取活动期望时间
   */
  private getExpectedTimeForActivity(activity: string): number {
    // 活动期望时间（秒）
    const expectedTimes: Record<string, number> = {
      'video_watching': 300,
      'reading': 240,
      'practice_question': 120,
      'assessment': 180,
      'intervention_task': 180,
      'review': 150
    }
    
    return expectedTimes[activity] || 180 // 默认3分钟
  }

  /**
   * 评分交互模式
   */
  private scoreInteractionPattern(pattern: any): number {
    // 基于点击、滚动、暂停等交互模式评分
    let score = 0.5
    
    if (pattern.clicks > 0) score += 0.1
    if (pattern.scrolls > 0) score += 0.1
    if (pattern.pauses === 0) score += 0.2
    if (pattern.replayCount === 0) score += 0.1
    
    return Math.min(1.0, score)
  }

  /**
   * 更新学习模式
   */
  private async updateLearningPatterns(userId: string, analysis: any): Promise<void> {
    if (!this.learningPatterns.has(userId)) {
      this.learningPatterns.set(userId, {
        behaviors: [],
        performance: {
          averageAccuracy: 0,
          averageSpeed: 0,
          averageEngagement: 0,
          learningVelocity: 0
        }
      })
    }

    const patterns = this.learningPatterns.get(userId)!
    patterns.behaviors.push(analysis)
    
    // 保持最近50条行为记录
    if (patterns.behaviors.length > 50) {
      patterns.behaviors = patterns.behaviors.slice(-50)
    }

    // 更新性能指标
    this.updatePerformanceMetrics(userId)
  }

  /**
   * 更新性能指标
   */
  private updatePerformanceMetrics(userId: string): void {
    const patterns = this.learningPatterns.get(userId)
    if (!patterns || patterns.behaviors.length === 0) return

    const recentBehaviors = patterns.behaviors.slice(-10) // 最近10条

    patterns.performance.averageAccuracy = this.calculateAverage(
      recentBehaviors, 
      (b: any) => b.performance.accuracy
    )
    
    patterns.performance.averageSpeed = this.calculateAverage(
      recentBehaviors, 
      (b: any) => b.performance.speed
    )
    
    patterns.performance.averageEngagement = this.calculateAverage(
      recentBehaviors, 
      (b: any) => b.engagement
    )
    
    // 计算学习速度（变化率）
    patterns.performance.learningVelocity = this.calculateLearningVelocity(recentBehaviors)
  }

  /**
   * 计算平均值
   */
  private calculateAverage(items: any[], getValue: (item: any) => number): number {
    if (items.length === 0) return 0
    
    const sum = items.reduce((total, item) => total + getValue(item), 0)
    return sum / items.length
  }

  /**
   * 计算学习速度
   */
  private calculateLearningVelocity(behaviors: any[]): number {
    if (behaviors.length < 2) return 0

    const firstHalf = behaviors.slice(0, Math.floor(behaviors.length / 2))
    const secondHalf = behaviors.slice(Math.floor(behaviors.length / 2))

    const firstHalfAccuracy = this.calculateAverage(firstHalf, (b: any) => b.performance.accuracy)
    const secondHalfAccuracy = this.calculateAverage(secondHalf, (b: any) => b.performance.accuracy)

    return secondHalfAccuracy - firstHalfAccuracy
  }

  /**
   * 识别反馈触发器
   */
  private identifyFeedbackTriggers(analysis: any): string[] {
    const triggers: string[] = []

    // 表现不佳触发器
    if (analysis.performance.accuracy < 0.5) {
      triggers.push('low_accuracy')
    }
    
    // 参与度低触发器
    if (analysis.engagement < 0.4) {
      triggers.push('low_engagement')
    }
    
    // 效率低触发器
    if (analysis.efficiency < 0.4) {
      triggers.push('low_efficiency')
    }
    
    // 高难度触发器
    if (analysis.difficulty > 0.8) {
      triggers.push('high_difficulty')
    }
    
    // 帮助依赖触发器
    if (analysis.helpDependency > 0.6) {
      triggers.push('high_help_dependency')
    }
    
    // 表现优异触发器
    if (analysis.performance.accuracy > 0.9 && analysis.difficulty > 0.6) {
      triggers.push('excellent_performance')
    }

    return triggers
  }

  /**
   * 生成反馈内容
   */
  private async generateFeedbackContent(
    userId: string,
    triggers: string[],
    analysis: any
  ): Promise<FeedbackContent> {
    // 生成主要消息
    const message = this.generateMainMessage(triggers, analysis)
    
    // 确定反馈级别
    const level = this.determineFeedbackLevel(triggers, analysis)
    
    // 生成推荐
    const recommendations = await this.generateRecommendations(userId, triggers, analysis)
    
    // 生成可视化
    const visualizations = this.generateVisualizations(triggers, analysis)
    
    // 生成下一步
    const nextSteps = this.generateNextSteps(triggers, analysis)

    return {
      message,
      level,
      recommendations,
      visualizations,
      nextSteps
    }
  }

  /**
   * 生成主要消息
   */
  private generateMainMessage(triggers: string[], analysis: any): string {
    if (triggers.includes('low_accuracy')) {
      return '检测到您的答题正确率较低，建议重点关注基础概念的理解。'
    } else if (triggers.includes('low_engagement')) {
      return '注意到您的学习参与度有所下降，可以尝试调整学习方法或增加休息。'
    } else if (triggers.includes('low_efficiency')) {
      return '当前学习效率偏低，可能需要调整学习节奏或寻求额外指导。'
    } else if (triggers.includes('high_difficulty')) {
      return '内容难度对您来说可能偏高，建议先回顾相关基础知识。'
    } else if (triggers.includes('high_help_dependency')) {
      return '您频繁使用帮助功能，这表明可能需要强化基础概念的掌握。'
    } else if (triggers.includes('excellent_performance')) {
      return '表现非常出色！您已经掌握了当前内容，可以尝试更有挑战性的题目。'
    } else {
      return '继续努力！您正在稳步提升。'
    }
  }

  /**
   * 确定反馈级别
   */
  private determineFeedbackLevel(triggers: string[], analysis: any): 'info' | 'success' | 'warning' | 'error' {
    if (triggers.includes('low_accuracy') || triggers.includes('low_engagement') || triggers.includes('low_efficiency')) {
      return 'warning'
    } else if (triggers.includes('high_difficulty') || triggers.includes('high_help_dependency')) {
      return 'info'
    } else if (triggers.includes('excellent_performance')) {
      return 'success'
    } else {
      return 'info'
    }
  }

  /**
   * 生成推荐
   */
  private async generateRecommendations(
    userId: string,
    triggers: string[],
    analysis: any
  ): Promise<FeedbackRecommendation[]> {
    const recommendations: FeedbackRecommendation[] = []

    for (const trigger of triggers) {
      switch (trigger) {
        case 'low_accuracy':
          recommendations.push({
            type: 'study_adjustment',
            title: '加强基础概念学习',
            description: '正确率偏低可能表示基础概念理解不够牢固，建议回顾基础知识。',
            priority: 'high',
            actionItems: [
              '重新学习相关理论知识',
              '完成基础练习题',
              '观看教学视频'
            ],
            expectedOutcome: '提高基础概念理解，提升答题正确率',
            resources: ['基础理论视频', '概念解释文档', '基础练习题库']
          })
          break

        case 'low_engagement':
          recommendations.push({
            type: 'strategy_change',
            title: '调整学习策略',
            description: '参与度下降可能是因为当前学习方法不适合，建议尝试不同的学习方式。',
            priority: 'medium',
            actionItems: [
              '尝试更互动的学习方式',
              '增加学习间隔',
              '设置短期学习目标'
            ],
            expectedOutcome: '提高学习参与度和动力'
          })
          break

        case 'low_efficiency':
          recommendations.push({
            type: 'study_adjustment',
            title: '优化学习效率',
            description: '效率偏低可能是因为学习方法不当或注意力分散，建议优化学习过程。',
            priority: 'medium',
            actionItems: [
              '减少学习时的干扰',
              '使用番茄工作法',
              '专注核心概念'
            ],
            expectedOutcome: '提高学习效率，缩短学习时间'
          })
          break

        case 'high_difficulty':
          recommendations.push({
            type: 'resource_recommendation',
            title: '获取额外支持',
            description: '内容难度较高，建议获取额外学习资源或指导。',
            priority: 'high',
            actionItems: [
              '寻找更基础的学习材料',
              '咨询教师或同学',
              '使用学习社区资源'
            ],
            expectedOutcome: '降低学习难度，稳步提升能力'
          })
          break

        case 'excellent_performance':
          recommendations.push({
            type: 'goal_setting',
            title: '挑战更高目标',
            description: '表现非常出色，可以设置更高的学习目标或尝试更有挑战性的内容。',
            priority: 'medium',
            actionItems: [
              '尝试更难的题目',
              '探索相关进阶内容',
              '设置新的学习目标'
            ],
            expectedOutcome: '充分利用当前能力，实现更高成就'
          })
          break
      }
    }

    return recommendations
  }

  /**
   * 生成可视化
   */
  private generateVisualizations(triggers: string[], analysis: any): FeedbackVisualization[] {
    const visualizations: FeedbackVisualization[] = []

    // 添加性能雷达图
    visualizations.push({
      type: 'chart',
      title: '学习表现分析',
      data: {
        labels: ['正确率', '效率', '参与度', '一致性'],
        datasets: [{
          label: '当前表现',
          data: [
            analysis.performance.accuracy * 100,
            analysis.efficiency * 100,
            analysis.engagement * 100,
            analysis.consistency * 100
          ],
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          borderColor: 'rgba(54, 162, 235, 1)',
          pointBackgroundColor: 'rgba(54, 162, 235, 1)',
        }]
      },
      config: {
        type: 'radar',
        options: {
          responsive: true,
          scales: {
            r: {
              beginAtZero: true,
              max: 100
            }
          }
        }
      }
    })

    // 如果有特定触发器，添加相关可视化
    if (triggers.includes('low_accuracy')) {
      visualizations.push({
        type: 'progress_bar',
        title: '正确率趋势',
        data: {
          current: analysis.performance.accuracy,
          target: 0.8,
          status: 'below_target'
        },
        config: {
          min: 0,
          max: 1,
          threshold: 0.8,
          color: '#ff6b6b'
        }
      })
    }

    return visualizations
  }

  /**
   * 生成下一步
   */
  private generateNextSteps(triggers: string[], analysis: any): string[] {
    const nextSteps: string[] = []

    if (triggers.includes('low_accuracy')) {
      nextSteps.push('回顾相关理论知识', '完成基础练习题')
    } else if (triggers.includes('low_engagement')) {
      nextSteps.push('调整学习节奏', '尝试互动学习方式')
    } else if (triggers.includes('low_efficiency')) {
      nextSteps.push('优化学习环境', '使用时间管理技巧')
    } else if (triggers.includes('high_difficulty')) {
      nextSteps.push('寻找基础学习资源', '咨询学习建议')
    } else if (triggers.includes('excellent_performance')) {
      nextSteps.push('尝试更难的内容', '设置更高目标')
    } else {
      nextSteps.push('继续当前学习计划', '保持学习节奏')
    }

    return nextSteps
  }

  /**
   * 分析学习会话
   */
  private async analyzeSession(session: TeachingSession): Promise<any> {
    // 计算会话总体表现
    const overallScore = this.calculateSessionOverallScore(session)
    
    // 计算知识点掌握度
    const knowledgePointMastery = this.calculateKnowledgePointMastery(session)
    
    // 计算参与度指标
    const engagementMetrics = this.calculateSessionEngagement(session)
    
    // 计算改进情况
    const improvement = this.calculateSessionImprovement(session)

    return {
      overallScore,
      knowledgePointMastery,
      engagementMetrics,
      improvement,
      duration: session.endTime ? session.endTime.getTime() - session.startTime.getTime() : 0,
     知识点覆盖: session.knowledgePointsCovered.length,
     干预完成: session.interventionsDelivered.length
    }
  }

  /**
   * 计算会话总体分数
   */
  private calculateSessionOverallScore(session: TeachingSession): number {
    if (session.assessments.length === 0) return 0

    const totalScore = session.assessments.reduce((sum, assessment) => sum + assessment.score, 0)
    return totalScore / session.assessments.length
  }

  /**
   * 计算知识点掌握度
   */
  private calculateKnowledgePointMastery(session: TeachingSession): Record<string, number> {
    const mastery: Record<string, number> = {}

    session.knowledgePointsCovered.forEach(pointId => {
      // 简化实现：假设每个知识点的掌握度等于相关评估的平均分
      const pointAssessments = session.assessments.filter(assessment => 
        // 这里应该检查评估是否针对特定知识点
        true
      )
      
      if (pointAssessments.length > 0) {
        const averageScore = pointAssessments.reduce((sum, assessment) => sum + assessment.score, 0) / pointAssessments.length
        mastery[pointId] = averageScore
      } else {
        mastery[pointId] = 0.5 // 默认值
      }
    })

    return mastery
  }

  /**
   * 计算会话参与度
   */
  private calculateSessionEngagement(session: TeachingSession): EngagementMetrics {
    const totalTimeSpent = session.behavioralData.reduce((sum, behavior) => sum + behavior.timeSpent, 0)
    const interactionFrequency = session.behavioralData.length
    const helpRequestFrequency = session.behavioralData.filter(behavior => 
      behavior.activity.includes('help') || behavior.activity.includes('hint')
    ).length

    return {
      timeOnTask: totalTimeSpent,
      interactionFrequency,
      taskCompletionRate: 0.8, // 简化值
      helpRequestFrequency,
      sentimentScore: 0.7 // 简化值
    }
  }

  /**
   * 计算会话改进情况
   */
  private calculateSessionImprovement(session: TeachingSession): number {
    if (session.assessments.length < 2) return 0

    // 简化实现：计算第一次和最后一次评估的分数差
    const firstScore = session.assessments[0].score
    const lastScore = session.assessments[session.assessments.length - 1].score
    
    return lastScore - firstScore
  }

  /**
   * 生成学习洞察
   */
  private async generateLearningInsights(session: TeachingSession, analysis: any): Promise<LearningInsight[]> {
    const insights: LearningInsight[] = []

    // 分析优势
    const strongPoints = Object.entries(analysis.knowledgePointMastery)
      .filter(([pointId, mastery]) => mastery > 0.8)
    
    if (strongPoints.length > 0) {
      insights.push({
        category: 'strength',
        title: '掌握良好的知识点',
        description: `您在以下知识点上表现优秀：${strongPoints.map(([pointId]) => pointId).join('、')}`,
        evidence: strongPoints.map(([pointId, mastery]) => `${pointId}掌握度${Math.round(mastery * 100)}%`),
        impact: 'high',
        actionable: false
      })
    }

    // 分析弱点
    const weakPoints = Object.entries(analysis.knowledgePointMastery)
      .filter(([pointId, mastery]) => mastery < 0.6)
    
    if (weakPoints.length > 0) {
      insights.push({
        category: 'weakness',
        title: '需要加强的知识点',
        description: `您在以下知识点上需要更多练习：${weakPoints.map(([pointId]) => pointId).join('、')}`,
        evidence: weakPoints.map(([pointId, mastery]) => `${pointId}掌握度${Math.round(mastery * 100)}%`),
        impact: 'high',
        actionable: true
      })
    }

    // 分析参与度
    if (analysis.engagementMetrics.helpRequestFrequency > 3) {
      insights.push({
        category: 'weakness',
        title: '过度依赖帮助功能',
        description: '您频繁使用帮助功能，这可能表明基础概念理解不够扎实。',
        evidence: [`共请求帮助${analysis.engagementMetrics.helpRequestFrequency}次`],
        impact: 'medium',
        actionable: true
      })
    }

    return insights
  }

  /**
   * 分析学习趋势
   */
  private async analyzeLearningTrends(userId: string): Promise<LearningTrend[]> {
    // 获取最近的学习行为
    const patterns = this.learningPatterns.get(userId)
    if (!patterns || patterns.behaviors.length < 2) {
      return []
    }

    const recentBehaviors = patterns.behaviors.slice(-10)
    const previousBehaviors = patterns.behaviors.slice(-20, -10)

    const trends: LearningTrend[] = []

    // 分析准确率趋势
    const recentAccuracy = this.calculateAverage(recentBehaviors, (b: any) => b.performance.accuracy)
    const previousAccuracy = previousBehaviors.length > 0 
      ? this.calculateAverage(previousBehaviors, (b: any) => b.performance.accuracy)
      : recentAccuracy

    trends.push({
      metric: 'accuracy',
      value: recentAccuracy,
      change: recentAccuracy - previousAccuracy,
      changePercent: previousAccuracy > 0 ? ((recentAccuracy - previousAccuracy) / previousAccuracy) * 100 : 0,
      trend: recentAccuracy > previousAccuracy ? 'improving' : recentAccuracy < previousAccuracy ? 'declining' : 'stable',
      period: '最近10次活动'
    })

    // 分析参与度趋势
    const recentEngagement = this.calculateAverage(recentBehaviors, (b: any) => b.engagement)
    const previousEngagement = previousBehaviors.length > 0
      ? this.calculateAverage(previousBehaviors, (b: any) => b.engagement)
      : recentEngagement

    trends.push({
      metric: 'engagement',
      value: recentEngagement,
      change: recentEngagement - previousEngagement,
      changePercent: previousEngagement > 0 ? ((recentEngagement - previousEngagement) / previousEngagement) * 100 : 0,
      trend: recentEngagement > previousEngagement ? 'improving' : recentEngagement < previousEngagement ? 'declining' : 'stable',
      period: '最近10次活动'
    })

    return trends
  }

  /**
   * 生成会话反馈内容
   */
  private async generateSessionFeedbackContent(
    sessionAnalysis: any,
    insights: LearningInsight[],
    trends: LearningTrend[]
  ): Promise<FeedbackContent> {
    // 生成主要消息
    const message = this.generateSessionMainMessage(sessionAnalysis, insights)
    
    // 确定反馈级别
    const level = this.determineSessionFeedbackLevel(sessionAnalysis)
    
    // 生成推荐
    const recommendations = await this.generateSessionRecommendations(insights, trends)
    
    // 生成可视化
    const visualizations = this.generateSessionVisualizations(sessionAnalysis, trends)
    
    // 生成下一步
    const nextSteps = this.generateSessionNextSteps(insights)

    return {
      message,
      level,
      recommendations,
      visualizations,
      nextSteps
    }
  }

  /**
   * 生成会话主要消息
   */
  private generateSessionMainMessage(analysis: any, insights: LearningInsight[]): string {
    const weaknesses = insights.filter(insight => insight.category === 'weakness')
    const strengths = insights.filter(insight => insight.category === 'strength')

    if (weaknesses.length > 0 && strengths.length > 0) {
      return `本次学习表现总体良好（得分${Math.round(analysis.overallScore * 100)}%），在${strengths.length}个知识点上表现出色，但${weaknesses.length}个知识点需要加强。`
    } else if (weaknesses.length > 0) {
      return `本次学习表现有待提高（得分${Math.round(analysis.overallScore * 100)}%），重点关注${weaknesses.length}个需要加强的知识点。`
    } else if (strengths.length > 0) {
      return `本次学习表现优秀（得分${Math.round(analysis.overallScore * 100)}%），在${strengths.length}个知识点上表现出色！`
    } else {
      return `本次学习表现一般（得分${Math.round(analysis.overallScore * 100)}%），继续努力！`
    }
  }

  /**
   * 确定会话反馈级别
   */
  private determineSessionFeedbackLevel(analysis: any): 'info' | 'success' | 'warning' | 'error' {
    if (analysis.overallScore < 0.5) {
      return 'warning'
    } else if (analysis.overallScore > 0.8) {
      return 'success'
    } else {
      return 'info'
    }
  }

  /**
   * 生成会话推荐
   */
  private async generateSessionRecommendations(
    insights: LearningInsight[],
    trends: LearningTrend[]
  ): Promise<FeedbackRecommendation[]> {
    const recommendations: FeedbackRecommendation[] = []

    // 基于弱点生成推荐
    const weaknesses = insights.filter(insight => insight.category === 'weakness')
    weaknesses.forEach(weakness => {
      recommendations.push({
        type: 'study_adjustment',
        title: `解决${weakness.title}`,
        description: weakness.description,
        priority: weakness.impact as 'low' | 'medium' | 'high',
        actionItems: weakness.description.includes('帮助') 
          ? ['复习基础概念', '减少对帮助的依赖', '尝试独立解决问题']
          : ['加强相关知识点的学习', '完成针对性练习', '寻求额外指导'],
        expectedOutcome: '提高相关知识点掌握度',
        resources: weakness.description.includes('帮助')
          ? ['基础概念复习材料', '自助学习指南']
          : ['针对性练习题', '进阶学习资源']
      })
    })

    // 基于趋势生成推荐
    const decliningTrends = trends.filter(trend => trend.trend === 'declining')
    decliningTrends.forEach(trend => {
      const metricMap: Record<string, string> = {
        'accuracy': '答题准确率',
        'engagement': '学习参与度'
      }
      
      const metric = metricMap[trend.metric] || trend.metric
      
      recommendations.push({
        type: 'strategy_change',
        title: `改善${metric}下降`,
        description: `您的${metric}呈下降趋势，建议调整学习策略。`,
        priority: 'medium',
        actionItems: [
          '分析导致下降的原因',
          '尝试不同的学习方法',
          '调整学习节奏和频率'
        ],
        expectedOutcome: `扭转${metric}下降趋势`,
        resources: ['学习方法指南', '学习策略建议']
      })
    })

    return recommendations
  }

  /**
   * 生成会话可视化
   */
  private generateSessionVisualizations(analysis: any, trends: LearningTrend[]): FeedbackVisualization[] {
    const visualizations: FeedbackVisualization[] = []

    // 添加知识点掌握度图
    const knowledgePoints = Object.entries(analysis.knowledgePointMastery).map(([pointId, mastery]) => ({
      label: pointId,
      value: mastery * 100
    }))

    visualizations.push({
      type: 'chart',
      title: '知识点掌握度',
      data: {
        labels: knowledgePoints.map(kp => kp.label),
        datasets: [{
          label: '掌握度',
          data: knowledgePoints.map(kp => kp.value),
          backgroundColor: knowledgePoints.map(kp => 
            kp.value >= 80 ? '#4CAF50' : kp.value >= 60 ? '#FF9800' : '#F44336'
          )
        }]
      },
      config: {
        type: 'bar',
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: true,
              max: 100
            }
          }
        }
      }
    })

    // 添加趋势图
    if (trends.length > 0) {
      visualizations.push({
        type: 'chart',
        title: '学习趋势',
        data: {
          labels: trends.map(t => t.metric),
          datasets: [{
            label: '变化率(%)',
            data: trends.map(t => Math.round(t.changePercent)),
            backgroundColor: trends.map(t => 
              t.trend === 'improving' ? '#4CAF50' : t.trend === 'declining' ? '#F44336' : '#FF9800'
            )
          }]
        },
        config: {
          type: 'bar',
          options: {
            responsive: true,
            scales: {
              y: {
                beginAtZero: true
              }
            }
          }
        }
      })
    }

    return visualizations
  }

  /**
   * 生成会话下一步
   */
  private generateSessionNextSteps(insights: LearningInsight[]): string[] {
    const nextSteps: string[] = []
    const actionableInsights = insights.filter(insight => insight.actionable)

    actionableInsights.forEach(insight => {
      if (insight.category === 'weakness' && insight.description.includes('知识点')) {
        nextSteps.push('加强薄弱知识点学习')
        nextSteps.push('完成针对性练习题')
      } else if (insight.category === 'weakness' && insight.description.includes('帮助')) {
        nextSteps.push('减少对帮助功能的依赖')
        nextSteps.push('强化基础概念理解')
      }
    })

    // 如果没有特定的行动建议，添加通用建议
    if (nextSteps.length === 0) {
      nextSteps.push('继续当前学习计划')
      nextSteps.push('保持学习节奏')
    }

    return nextSteps
  }

  /**
   * 收集学习数据
   */
  private async collectLearningData(userId: string, startDate: Date, endDate: Date): Promise<any[]> {
    // 这里应该从数据库收集指定时间范围内的学习数据
    // 为了简化，返回空数组
    return []
  }

  /**
   * 分析表现
   */
  private async analyzePerformance(learningData: any[]): Promise<any> {
    // 这里应该实现基于学习数据的性能分析
    // 为了简化，返回空对象
    return {}
  }

  /**
   * 生成期间洞察
   */
  private async generatePeriodicInsights(learningData: any[], performanceAnalysis: any): Promise<LearningInsight[]> {
    // 这里应该实现基于期间数据的洞察生成
    // 为了简化，返回空数组
    return []
  }

  /**
   * 分析期间趋势
   */
  private async analyzePeriodicTrends(userId: string, period: 'daily' | 'weekly', startDate: Date, endDate: Date): Promise<LearningTrend[]> {
    // 这里应该实现期间趋势分析
    // 为了简化，返回空数组
    return []
  }

  /**
   * 生成期间反馈内容
   */
  private async generatePeriodicFeedbackContent(
    performanceAnalysis: any,
    insights: LearningInsight[],
    trends: LearningTrend[],
    period: 'daily' | 'weekly'
  ): Promise<FeedbackContent> {
    // 这里应该实现期间反馈内容生成
    // 为了简化，返回基本结构
    return {
      message: `您的${period === 'daily' ? '日' : '周'}学习报告已生成，请查看详细分析。`,
      level: 'info',
      recommendations: [],
      visualizations: [],
      nextSteps: ['继续学习计划', '关注重点知识点']
    }
  }

  /**
   * 存储反馈
   */
  private async storeFeedback(feedback: FeedbackLoop): Promise<void> {
    // 存储到内存
    if (!this.feedbackHistory.has(feedback.userId)) {
      this.feedbackHistory.set(feedback.userId, [])
    }
    
    const userFeedbacks = this.feedbackHistory.get(feedback.userId)!
    userFeedbacks.push(feedback)
    
    // 保留最近100条反馈
    if (userFeedbacks.length > 100) {
      this.feedbackHistory.set(feedback.userId, userFeedbacks.slice(-100))
    }

    // 存储到数据库（可选）
    try {
      const { error } = await supabase
        .from('feedback_loops')
        .insert({
          user_id: feedback.userId,
          session_id: feedback.sessionId,
          feedback_type: feedback.feedbackType,
          trigger_event: feedback.triggerEvent,
          data: feedback.data,
          generated_at: feedback.generatedAt.toISOString(),
          content: feedback.content,
          action_taken: feedback.actionTaken,
          action_taken_at: feedback.actionTakenAt?.toISOString()
        })
      
      if (error) {
        console.error('Error storing feedback to database:', error)
      }
    } catch (error) {
      console.error('Error storing feedback to database:', error)
    }
  }

  /**
   * 获取用户反馈历史
   */
  async getFeedbackHistory(userId: string, limit: number = 20): Promise<FeedbackLoop[]> {
    // 先从内存获取
    const memoryFeedbacks = this.feedbackHistory.get(userId) || []
    
    if (memoryFeedbacks.length >= limit) {
      return memoryFeedbacks.slice(-limit)
    }

    // 如果内存数据不足，从数据库获取
    try {
      const { data, error } = await supabase
        .from('feedback_loops')
        .select('*')
        .eq('user_id', userId)
        .order('generated_at', { ascending: false })
        .limit(limit)

      if (error) {
        console.error('Error fetching feedback from database:', error)
        return memoryFeedbacks
      }

      // 转换数据库格式为内存格式
      const dbFeedbacks = data.map(item => ({
        userId: item.user_id,
        sessionId: item.session_id,
        feedbackType: item.feedback_type,
        triggerEvent: item.trigger_event,
        data: item.data,
        generatedAt: new Date(item.generated_at),
        content: item.content,
        actionTaken: item.action_taken,
        actionTakenAt: item.action_taken_at ? new Date(item.action_taken_at) : undefined
      }))

      // 合并并去重
      const allFeedbacks = [...memoryFeedbacks, ...dbFeedbacks]
      const uniqueFeedbacks = this.deduplicateFeedbacks(allFeedbacks)
      
      return uniqueFeedbacks.slice(-limit)
    } catch (error) {
      console.error('Error fetching feedback from database:', error)
      return memoryFeedbacks
    }
  }

  /**
   * 去重反馈
   */
  private deduplicateFeedbacks(feedbacks: FeedbackLoop[]): FeedbackLoop[] {
    const unique = new Map<string, FeedbackLoop>()
    
    feedbacks.forEach(feedback => {
      const key = `${feedback.userId}_${feedback.generatedAt.getTime()}`
      if (!unique.has(key)) {
        unique.set(key, feedback)
      }
    })
    
    return Array.from(unique.values()).sort((a, b) => a.generatedAt.getTime() - b.generatedAt.getTime())
  }

  /**
   * 标记反馈为已处理
   */
  async markFeedbackAsProcessed(userId: string, feedbackId: string): Promise<boolean> {
    try {
      // 在内存中标记
      const userFeedbacks = this.feedbackHistory.get(userId)
      if (userFeedbacks) {
        const feedback = userFeedbacks.find(f => `${f.userId}_${f.generatedAt.getTime()}` === feedbackId)
        if (feedback) {
          feedback.actionTaken = true
          feedback.actionTakenAt = new Date()
        }
      }

      // 在数据库中标记
      const { error } = await supabase
        .from('feedback_loops')
        .update({ 
          action_taken: true, 
          action_taken_at: new Date().toISOString() 
        })
        .eq('user_id', userId)
        .eq('feedback_id', feedbackId) // 假设有feedback_id字段

      return !error
    } catch (error) {
      console.error('Error marking feedback as processed:', error)
      return false
    }
  }
}

// 导出单例实例
export const feedbackLoopService = new FeedbackLoopService()