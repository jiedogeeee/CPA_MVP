/**
 * 动态个性化学习路径生成引擎
 * 
 * 基于认知诊断结果、知识图谱和学习行为数据，
 * 动态生成和调整个性化学习路径，实现真正的自适应学习。
 */

import { 
  PersonalizedLearningPath,
  LearnerState,
  LearningGoal,
  DiagnosisResult,
  LearningModule,
  KnowledgeNode,
  PathAdaptation,
  PathChange
} from '../architecture/diagnosis-teaching-integration'
import { knowledgeGraphService } from './knowledge-graph'
import { diagnosisTeachingIntegration } from './diagnosis-teaching-integration'

export class PersonalizedPathEngine {
  private readonly MAX_PATH_MODULES = 10 // 单次生成最大模块数
  private readonly MIN_MASTERY_THRESHOLD = 0.7 // 最低掌握度阈值
  
  /**
   * 基于诊断结果生成初始个性化学习路径
   */
  async generateInitialPath(
    userId: string,
    diagnosisResult: DiagnosisResult,
    learningGoals: LearningGoal[]
  ): Promise<PersonalizedLearningPath> {
    try {
      // 1. 分析学习者状态
      const learnerState = await this.analyzeLearnerState(userId, diagnosisResult)
      
      // 2. 识别优先知识点
      const priorityKnowledgePoints = this.identifyPriorityKnowledgePoints(
        diagnosisResult, 
        learningGoals
      )
      
      // 3. 生成学习模块序列
      const modules = await this.generateOptimalModuleSequence(
        learnerState,
        priorityKnowledgePoints,
        learningGoals
      )
      
      // 4. 估算学习时长
      const estimatedDuration = this.estimateTotalDuration(modules)
      
      // 5. 生成预期成果
      const expectedOutcomes = this.generateExpectedOutcomes(modules, learnerState)
      
      return {
        userId,
        generatedAt: new Date(),
        estimatedDuration,
        modules,
        adaptationHistory: [],
        expectedOutcomes
      }
    } catch (error) {
      console.error('Error generating initial learning path:', error)
      throw error
    }
  }

  /**
   * 动态调整学习路径
   */
  async adaptLearningPath(
    currentPath: PersonalizedLearningPath,
    adaptationTrigger: AdaptationTrigger
  ): Promise<PersonalizedLearningPath> {
    try {
      const adaptedPath = { ...currentPath }
      const adaptation: PathAdaptation = {
        timestamp: new Date(),
        trigger: adaptationTrigger.type,
        changes: [],
        reason: adaptationTrigger.reason
      }

      // 根据触发类型执行相应调整
      switch (adaptationTrigger.type) {
        case 'poor_performance':
          adaptation.changes.push(...await this.handlePoorPerformance(currentPath, adaptationTrigger))
          break
        case 'high_performance':
          adaptation.changes.push(...await this.handleHighPerformance(currentPath, adaptationTrigger))
          break
        case 'time_pressure':
          adaptation.changes.push(...await this.handleTimePressure(currentPath, adaptationTrigger))
          break
        case 'goal_change':
          adaptation.changes.push(...await this.handleGoalChange(currentPath, adaptationTrigger))
          break
        case 'engagement_drop':
          adaptation.changes.push(...await this.handleEngagementDrop(currentPath, adaptationTrigger))
          break
      }

      // 应用调整
      adaptedPath.modules = this.applyPathChanges(currentPath.modules, adaptation.changes)
      adaptedPath.adaptationHistory.push(adaptation)
      
      // 更新预期成果
      adaptedPath.expectedOutcomes = this.updateExpectedOutcomes(
        adaptedPath.modules,
        currentPath.expectedOutcomes
      )

      return adaptedPath
    } catch (error) {
      console.error('Error adapting learning path:', error)
      throw error
    }
  }

  /**
   * 分析学习者状态
   */
  private async analyzeLearnerState(
    userId: string,
    diagnosisResult: DiagnosisResult
  ): Promise<LearnerState> {
    // 从诊断结果提取知识状态
    const knowledgeState = diagnosisResult.knowledgePointScores
    
    // 分析认知特征
    const cognitiveProfile = this.analyzeCognitiveProfile(diagnosisResult)
    
    // 推断学习风格（简化版）
    const learningStyle = this.inferLearningStyle(userId)
    
    // 评估动机水平
    const motivationLevel = this.assessMotivationLevel(diagnosisResult)
    
    // 获取可用时间（简化版）
    const availableTime = 120 // 分钟/天

    return {
      knowledgeState,
      cognitiveProfile,
      learningStyle,
      motivationLevel,
      availableTime
    }
  }

  /**
   * 分析认知特征
   */
  private analyzeCognitiveProfile(diagnosisResult: DiagnosisResult): any {
    // 基于认知模式推断认知特征
    const d1Patterns = diagnosisResult.cognitivePatterns.filter(p => p.type === 'D1')
    const hasD1Pattern = d1Patterns.length > 0 && d1Patterns.some(p => p.severity === 'high')
    
    return {
      workingMemoryCapacity: hasD1Pattern ? 0.6 : 0.8,
      processingSpeed: 0.7,
      metacognitiveAbility: 0.65,
      priorKnowledge: diagnosisResult.knowledgePointScores
    }
  }

  /**
   * 推断学习风格
   */
  private inferLearningStyle(userId: string): any {
    // 这里应该基于历史学习行为分析学习风格
    // 为了简化，返回默认值
    return {
      visualPreference: 0.7,
      auditoryPreference: 0.5,
      kinestheticPreference: 0.6,
      readingPreference: 0.8
    }
  }

  /**
   * 评估动机水平
   */
  private assessMotivationLevel(diagnosisResult: DiagnosisResult): number {
    // 基于诊断结果中的置信度和表现评估动机
    const overallScore = Object.values(diagnosisResult.knowledgePointScores)
      .reduce((sum, score) => sum + score, 0) / Object.values(diagnosisResult.knowledgePointScores).length
    
    return Math.min(1.0, overallScore + 0.1)
  }

  /**
   * 识别优先知识点
   */
  private identifyPriorityKnowledgePoints(
    diagnosisResult: DiagnosisResult,
    learningGoals: LearningGoal[]
  ): string[] {
    const priorityPoints: string[] = []
    const addedPoints = new Set<string>()

    // 1. 添加目标知识点
    learningGoals.forEach(goal => {
      if (!addedPoints.has(goal.knowledgePointId)) {
        priorityPoints.push(goal.knowledgePointId)
        addedPoints.add(goal.knowledgePointId)
      }
    })

    // 2. 添加学习缺口中的知识点
    diagnosisResult.learningGaps.forEach(gap => {
      if (!addedPoints.has(gap)) {
        priorityPoints.push(gap)
        addedPoints.add(gap)
      }
    })

    // 3. 添加认知模式对应的知识点
    diagnosisResult.cognitivePatterns.forEach(pattern => {
      pattern.affectedKnowledgePoints.forEach(point => {
        if (!addedPoints.has(point)) {
          priorityPoints.push(point)
          addedPoints.add(point)
        }
      })
    })

    // 4. 按优先级排序
    priorityPoints.sort((a, b) => {
      const scoreA = diagnosisResult.knowledgePointScores[a] || 0
      const scoreB = diagnosisResult.knowledgePointScores[b] || 0
      return scoreA - scoreB // 升序，低分优先
    })

    return priorityPoints
  }

  /**
   * 生成最优模块序列
   */
  private async generateOptimalModuleSequence(
    learnerState: LearnerState,
    priorityKnowledgePoints: string[],
    learningGoals: LearningGoal[]
  ): Promise<LearningModule[]> {
    const modules: LearningModule[] = []
    const processedPoints = new Set<string>()
    let moduleCount = 0

    // 获取知识图谱
    const knowledgeGraph = await knowledgeGraphService.getKnowledgeGraph()

    // 为每个优先知识点生成模块
    for (const pointId of priorityKnowledgePoints) {
      if (processedPoints.has(pointId) || moduleCount >= this.MAX_PATH_MODULES) {
        continue
      }

      // 获取知识点
      const knowledgeNode = knowledgeGraph.nodes.get(pointId)
      if (!knowledgeNode) continue

      // 确保前置条件满足
      const prerequisites = await this.ensurePrerequisites(
        knowledgeNode.prerequisites,
        learnerState.knowledgeState,
        processedPoints
      )

      // 如果有未处理的前置条件，先处理前置条件
      for (const prereq of prerequisites) {
        if (!processedPoints.has(prereq) && moduleCount < this.MAX_PATH_MODULES) {
          const prereqModule = await this.createModuleForKnowledgePoint(
            prereq,
            learnerState,
            learningGoals
          )
          if (prereqModule) {
            modules.push(prereqModule)
            processedPoints.add(prereq)
            moduleCount++
          }
        }
      }

      // 创建当前知识点的模块
      const module = await this.createModuleForKnowledgePoint(
        pointId,
        learnerState,
        learningGoals
      )

      if (module) {
        modules.push(module)
        processedPoints.add(pointId)
        moduleCount++
      }
    }

    // 按依赖关系重新排序模块
    return this.orderModulesByDependencies(modules, knowledgeGraph)
  }

  /**
   * 确保前置条件
   */
  private ensurePrerequisites(
    prerequisites: string[],
    knowledgeState: Record<string, number>,
    processedPoints: Set<string>
  ): string[] {
    const unsatisfiedPrereqs: string[] = []

    prerequisites.forEach(prereq => {
      const mastery = knowledgeState[prereq] || 0
      if (mastery < this.MIN_MASTERY_THRESHOLD && !processedPoints.has(prereq)) {
        unsatisfiedPrereqs.push(prereq)
      }
    })

    return unsatisfiedPrereqs
  }

  /**
   * 为知识点创建学习模块
   */
  private async createModuleForKnowledgePoint(
    pointId: string,
    learnerState: LearnerState,
    learningGoals: LearningGoal[]
  ): Promise<LearningModule | null> {
    try {
      // 使用诊断教学整合服务创建模块
      const mockDiagnosisResult: DiagnosisResult = {
        userId: 'current_user',
        timestamp: new Date(),
        overallScore: 0.7, // 简化值
        knowledgePointScores: learnerState.knowledgeState,
        cognitivePatterns: [], // 简化
        identifiedMisconceptions: [], // 简化
        learningGaps: [], // 简化
        strengths: [], // 简化
        recommendedFocus: [], // 简化
        confidence: 0.8
      }

      const personalizedPath = await diagnosisTeachingIntegration.generatePersonalizedPath(
        mockDiagnosisResult
      )

      // 从生成的路径中找到对应知识点的模块
      const module = personalizedPath.modules.find(m => m.knowledgePoints.includes(pointId))
      
      if (module) {
        // 自适应调整模块
        return this.adaptModuleForLearner(module, learnerState, learningGoals)
      }

      return null
    } catch (error) {
      console.error(`Error creating module for knowledge point ${pointId}:`, error)
      return null
    }
  }

  /**
   * 为学习者调整模块
   */
  private adaptModuleForLearner(
    module: LearningModule,
    learnerState: LearnerState,
    learningGoals: LearningGoal[]
  ): LearningModule {
    const adaptedModule = { ...module }

    // 基于认知特征调整难度
    const avgDifficulty = module.resources.reduce((sum, resource) => sum + resource.difficulty, 0) / module.resources.length
    const difficultyAdjustment = learnerState.cognitiveProfile.workingMemoryCapacity - 0.7
    
    // 调整模块时长
    const timeAdjustment = learnerState.motivationLevel > 0.7 ? 0.8 : 1.2
    adaptedModule.estimatedDuration = Math.round(module.estimatedDuration * timeAdjustment)

    // 基于学习偏好调整资源
    adaptedModule.resources = this.adjustResourcesForLearningStyle(
      module.resources,
      learnerState.learningStyle
    )

    // 添加适应性规则
    adaptedModule.adaptiveRules = [
      ...module.adaptiveRules,
      this.generateMotivationBasedRule(learnerState.motivationLevel)
    ]

    return adaptedModule
  }

  /**
   * 基于学习风格调整资源
   */
  private adjustResourcesForLearningStyle(
    resources: any[],
    learningStyle: any
  ): any[] {
    // 根据学习偏好重新排序资源
    return resources.sort((a, b) => {
      const scoreA = this.calculateResourceScore(a, learningStyle)
      const scoreB = this.calculateResourceScore(b, learningStyle)
      return scoreB - scoreA // 降序
    })
  }

  /**
   * 计算资源与学习风格的匹配度
   */
  private calculateResourceScore(resource: any, learningStyle: any): number {
    let score = 0.5 // 基础分数

    // 根据资源类型和学习偏好调整分数
    switch (resource.type) {
      case 'video':
        score += learningStyle.visualPreference * 0.3
        score += learningStyle.auditoryPreference * 0.2
        break
      case 'text':
        score += learningStyle.readingPreference * 0.3
        break
      case 'interactive':
        score += learningStyle.kinestheticPreference * 0.3
        score += learningStyle.visualPreference * 0.2
        break
    }

    return score
  }

  /**
   * 生成基于动机的适应性规则
   */
  private generateMotivationBasedRule(motivationLevel: number): any {
    if (motivationLevel < 0.5) {
      return {
        condition: 'completion_rate < 0.7',
        action: 'provide_motivation',
        parameters: { 
          type: 'encouragement',
          message: '你在进步中！继续加油！' 
        }
      }
    } else if (motivationLevel > 0.8) {
      return {
        condition: 'accuracy > 0.9',
        action: 'increase_challenge',
        parameters: { 
          difficultyIncrease: 0.2 
        }
      }
    }

    return {
      condition: 'time_spent > estimated_time * 1.5',
      action: 'provide_hint',
      parameters: { 
        hintLevel: 'moderate' 
      }
    }
  }

  /**
   * 按依赖关系排序模块
   */
  private orderModulesByDependencies(
    modules: LearningModule[],
    knowledgeGraph: any
  ): LearningModule[] {
    // 使用拓扑排序
    const orderedModules: LearningModule[] = []
    const processedModules = new Set<string>()

    // 创建模块ID到模块的映射
    const moduleMap = new Map<string, LearningModule>()
    modules.forEach(module => {
      // 使用第一个知识点作为模块ID
      const moduleId = module.knowledgePoints[0]
      if (moduleId) {
        moduleMap.set(moduleId, module)
      }
    })

    // 递归处理依赖
    const processModule = (moduleId: string): void => {
      if (processedModules.has(moduleId)) return

      const module = moduleMap.get(moduleId)
      if (!module) return

      // 先处理前置条件
      const node = knowledgeGraph.nodes.get(moduleId)
      if (node) {
        node.prerequisites.forEach(prereq => {
          if (moduleMap.has(prereq)) {
            processModule(prereq)
          }
        })
      }

      // 处理当前模块
      if (!processedModules.has(moduleId)) {
        orderedModules.push(module)
        processedModules.add(moduleId)
      }
    }

    // 处理所有模块
    modules.forEach(module => {
      const moduleId = module.knowledgePoints[0]
      if (moduleId) {
        processModule(moduleId)
      }
    })

    return orderedModules
  }

  /**
   * 估算总学习时长
   */
  private estimateTotalDuration(modules: LearningModule[]): number {
    return modules.reduce((total, module) => total + module.estimatedDuration, 0)
  }

  /**
   * 生成预期成果
   */
  private generateExpectedOutcomes(
    modules: LearningModule[],
    learnerState: LearnerState
  ): any[] {
    return modules.map(module => {
      const pointId = module.knowledgePoints[0]
      if (!pointId) return null

      const currentMastery = learnerState.knowledgeState[pointId] || 0
      const expectedImprovement = 0.3 // 预期提升30%

      return {
        knowledgePointId: pointId,
        expectedMastery: Math.min(0.95, currentMastery + expectedImprovement),
        timeToMastery: module.estimatedDuration,
        confidence: 0.8
      }
    }).filter(Boolean)
  }

  /**
   * 处理表现不佳的情况
   */
  private async handlePoorPerformance(
    path: PersonalizedLearningPath,
    trigger: AdaptationTrigger
  ): Promise<PathChange[]> {
    const changes: PathChange[] = []

    // 降低当前模块难度
    changes.push({
      type: 'modify_content',
      target: trigger.moduleId || '',
      details: {
        difficulty: 'reduce',
        additionalResources: 'add_practice'
      }
    })

    // 插入强化模块
    if (trigger.knowledgePointId) {
      const reinforcementModule = await this.createReinforcementModule(
        trigger.knowledgePointId,
        'difficulty_reduction'
      )
      if (reinforcementModule) {
        changes.push({
          type: 'add_module',
          target: trigger.moduleId || '',
          details: {
            module: reinforcementModule,
            position: 'before'
          }
        })
      }
    }

    return changes
  }

  /**
   * 处理表现优异的情况
   */
  private async handleHighPerformance(
    path: PersonalizedLearningPath,
    trigger: AdaptationTrigger
  ): Promise<PathChange[]> {
    const changes: PathChange[] = []

    // 提高后续模块难度
    changes.push({
      type: 'modify_content',
      target: trigger.moduleId || '',
      details: {
        difficulty: 'increase',
        skipContent: 'basic_concepts'
      }
    })

    // 跳过已掌握的模块
    const masteredModules = path.modules.filter(module => 
      module.knowledgePoints.some(point => 
        (trigger.currentMastery as any)?.[point] > 0.9
      )
    )

    masteredModules.forEach(module => {
      changes.push({
        type: 'remove_module',
        target: module.id,
        details: { reason: 'already_mastered' }
      })
    })

    return changes
  }

  /**
   * 处理时间压力
   */
  private async handleTimePressure(
    path: PersonalizedLearningPath,
    trigger: AdaptationTrigger
  ): Promise<PathChange[]> {
    const changes: PathChange[] = []

    // 缩短模块时长
    changes.push({
      type: 'modify_content',
      target: trigger.moduleId || '',
      details: {
        duration: 'reduce',
        focus: 'key_concepts'
      }
    })

    // 移除非核心模块
    const nonEssentialModules = path.modules.filter(module => 
      module.sequence > 5 // 简化：只保留前5个核心模块
    )

    nonEssentialModules.forEach(module => {
      changes.push({
        type: 'remove_module',
        target: module.id,
        details: { reason: 'time_constraint' }
      })
    })

    return changes
  }

  /**
   * 处理目标变化
   */
  private async handleGoalChange(
    path: PersonalizedLearningPath,
    trigger: AdaptationTrigger
  ): Promise<PathChange[]> {
    const changes: PathChange[] = []

    // 添加新的目标相关模块
    if (trigger.newGoals) {
      for (const goal of trigger.newGoals) {
        const module = await this.createModuleForKnowledgePoint(
          goal.knowledgePointId,
          trigger.learnerState!,
          [goal]
        )
        if (module) {
          changes.push({
            type: 'add_module',
            target: '',
            details: {
              module,
              position: 'end'
            }
          })
        }
      }
    }

    return changes
  }

  /**
   * 处理参与度下降
   */
  private async handleEngagementDrop(
    path: PersonalizedLearningPath,
    trigger: AdaptationTrigger
  ): Promise<PathChange[]> {
    const changes: PathChange[] = []

    // 增加互动元素
    changes.push({
      type: 'modify_content',
      target: trigger.moduleId || '',
      details: {
        addInteraction: 'gamification',
        contentType: 'more_visual'
      }
    })

    // 插入参与度提升模块
    const engagementModule = await this.createEngagementBoostModule()
    if (engagementModule) {
      changes.push({
        type: 'add_module',
        target: trigger.moduleId || '',
        details: {
          module: engagementModule,
          position: 'after'
        }
      })
    }

    return changes
  }

  /**
   * 创建强化模块
   */
  private async createReinforcementModule(
    knowledgePointId: string,
    reinforcementType: string
  ): Promise<LearningModule | null> {
    // 创建针对特定知识点的强化模块
    return {
      id: `reinforcement_${knowledgePointId}_${Date.now()}`,
      sequence: 0,
      knowledgePoints: [knowledgePointId],
      teachingStrategy: {
        id: 'reinforcement',
        name: '强化教学策略',
        description: '针对学习困难的强化教学',
        applicableMisconceptions: [],
        sequence: [
          {
            type: 'presentation',
            content: [],
            duration: 10,
            interactive: true
          },
          {
            type: 'practice',
            content: [],
            duration: 20,
            interactive: true
          }
        ],
        adaptations: {}
      },
      resources: [],
      assessments: [],
      interventions: [],
      estimatedDuration: 30,
      prerequisites: [],
      adaptiveRules: []
    }
  }

  /**
   * 创建参与度提升模块
   */
  private async createEngagementBoostModule(): Promise<LearningModule | null> {
    return {
      id: `engagement_boost_${Date.now()}`,
      sequence: 0,
      knowledgePoints: [],
      teachingStrategy: {
        id: 'engagement',
        name: '参与度提升策略',
        description: '提升学习参与度的特殊模块',
        applicableMisconceptions: [],
        sequence: [
          {
            type: 'interactive',
            content: [],
            duration: 15,
            interactive: true
          }
        ],
        adaptations: {}
      },
      resources: [],
      assessments: [],
      interventions: [],
      estimatedDuration: 15,
      prerequisites: [],
      adaptiveRules: []
    }
  }

  /**
   * 应用路径变化
   */
  private applyPathChanges(
    modules: LearningModule[],
    changes: PathChange[]
  ): LearningModule[] {
    let updatedModules = [...modules]

    changes.forEach(change => {
      switch (change.type) {
        case 'add_module':
          const module = change.details.module as LearningModule
          const position = change.details.position
          
          if (position === 'before' && change.target) {
            const targetIndex = updatedModules.findIndex(m => m.id === change.target)
            if (targetIndex !== -1) {
              updatedModules.splice(targetIndex, 0, module)
            }
          } else if (position === 'after' && change.target) {
            const targetIndex = updatedModules.findIndex(m => m.id === change.target)
            if (targetIndex !== -1) {
              updatedModules.splice(targetIndex + 1, 0, module)
            }
          } else if (position === 'end') {
            updatedModules.push(module)
          }
          break

        case 'remove_module':
          updatedModules = updatedModules.filter(m => m.id !== change.target)
          break

        case 'modify_content':
          const targetModule = updatedModules.find(m => m.id === change.target)
          if (targetModule) {
            this.applyModuleModification(targetModule, change.details)
          }
          break

        case 'reorder':
          // 简化实现，暂不支持
          break
      }
    })

    // 重新编号序列
    updatedModules.forEach((module, index) => {
      module.sequence = index + 1
    })

    return updatedModules
  }

  /**
   * 应用模块修改
   */
  private applyModuleModification(module: LearningModule, details: any): void {
    if (details.difficulty === 'reduce') {
      module.estimatedDuration = Math.round(module.estimatedDuration * 1.3)
    } else if (details.difficulty === 'increase') {
      module.estimatedDuration = Math.round(module.estimatedDuration * 0.8)
    }

    if (details.duration === 'reduce') {
      module.estimatedDuration = Math.round(module.estimatedDuration * 0.7)
    }

    // 其他修改...
  }

  /**
   * 更新预期成果
   */
  private updateExpectedOutcomes(
    modules: LearningModule[],
    currentOutcomes: any[]
  ): any[] {
    // 重新计算预期成果
    return modules.map(module => {
      const pointId = module.knowledgePoints[0]
      if (!pointId) return null

      // 查找当前成果
      const currentOutcome = currentOutcomes.find(o => o.knowledgePointId === pointId)
      
      if (currentOutcome) {
        // 基于模块变化调整预期
        return {
          ...currentOutcome,
          timeToMastery: module.estimatedDuration
        }
      }

      // 创建新成果
      return {
        knowledgePointId: pointId,
        expectedMastery: 0.8,
        timeToMastery: module.estimatedDuration,
        confidence: 0.75
      }
    }).filter(Boolean)
  }
}

// 支持类型
interface AdaptationTrigger {
  type: 'poor_performance' | 'high_performance' | 'time_pressure' | 'goal_change' | 'engagement_drop'
  moduleId?: string
  knowledgePointId?: string
  reason: string
  currentMastery?: Record<string, number>
  newGoals?: LearningGoal[]
  learnerState?: LearnerState
}

// 导出单例实例
export const personalizedPathEngine = new PersonalizedPathEngine()