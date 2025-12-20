/**
 * 游戏化系统服务
 * 
 * 提供学习成就、积分、排行榜、徽章等游戏化元素，
 * 增强学习动力和参与度。
 */

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  category: 'learning' | 'consistency' | 'mastery' | 'social'
  points: number
  requirements: AchievementRequirement[]
  unlockedAt?: Date
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  progress?: number
  totalRequired?: number
}

export interface AchievementRequirement {
  type: 'study_time' | 'modules_completed' | 'accuracy_threshold' | 'streak_days' | 'topics_mastered'
  value: number
  operator: 'equals' | 'greater_than' | 'less_than'
}

export interface UserProfile {
  userId: string
  username: string
  avatar: string
  level: number
  experience: number
  points: number
  streak: number
  longestStreak: number
  totalStudyTime: number
  modulesCompleted: number
  averageAccuracy: number
  achievements: string[]
  badges: string[]
  leaderboardRank: {
    daily: number
    weekly: number
    monthly: number
    allTime: number
  }
  preferences: {
    notifications: boolean
    publicProfile: boolean
    soundEffects: boolean
    animations: boolean
  }
}

export interface Leaderboard {
  id: string
  name: string
  type: 'daily' | 'weekly' | 'monthly' | 'allTime'
  category: 'points' | 'study_time' | 'accuracy' | 'streak'
  entries: LeaderboardEntry[]
  lastUpdated: Date
}

export interface LeaderboardEntry {
  userId: string
  username: string
  avatar: string
  value: number
  rank: number
  change: number // 相较上一次的变化
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  category: string
  unlockedAt?: Date
  isEquipped?: boolean
}

export interface Challenge {
  id: string
  name: string
  description: string
  type: 'individual' | 'group'
  category: 'study_time' | 'accuracy' | 'modules' | 'special'
  startDate: Date
  endDate: Date
  participants: string[]
  rewards: ChallengeReward[]
  requirements: ChallengeRequirement[]
  status: 'upcoming' | 'active' | 'completed'
}

export interface ChallengeReward {
  type: 'points' | 'badge' | 'achievement' | 'avatar'
  value: string | number
  description: string
}

export interface ChallengeRequirement {
  type: 'study_time' | 'modules_completed' | 'accuracy' | 'streak_days'
  value: number
}

export interface PointTransaction {
  id: string
  userId: string
  amount: number
  type: 'earn' | 'spend'
  category: string
  description: string
  timestamp: Date
  relatedActivity?: string
}

export class GamificationService {
  private achievements: Map<string, Achievement> = new Map()
  private badges: Map<string, Badge> = new Map()
  private leaderboards: Map<string, Leaderboard> = new Map()
  
  constructor() {
    this.initializeAchievements()
    this.initializeBadges()
    this.initializeLeaderboards()
  }

  /**
   * 初始化成就系统
   */
  private initializeAchievements(): void {
    const defaultAchievements: Achievement[] = [
      // 学习成就
      {
        id: 'first_step',
        name: '初学者',
        description: '完成第一个学习模块',
        icon: '🎓',
        category: 'learning',
        points: 10,
        rarity: 'common',
        requirements: [
          { type: 'modules_completed', value: 1, operator: 'greater_than' }
        ]
      },
      {
        id: 'dedicated_learner',
        name: '专注学习者',
        description: '单次学习超过2小时',
        icon: '⏰',
        category: 'learning',
        points: 25,
        rarity: 'common',
        requirements: [
          { type: 'study_time', value: 120, operator: 'greater_than' }
        ]
      },
      {
        id: 'knowledge_seeker',
        name: '知识探索者',
        description: '完成10个学习模块',
        icon: '📚',
        category: 'learning',
        points: 100,
        rarity: 'rare',
        requirements: [
          { type: 'modules_completed', value: 10, operator: 'greater_than' }
        ]
      },
      
      // 连续性成就
      {
        id: 'week_streak',
        name: '一周坚持',
        description: '连续学习7天',
        icon: '🔥',
        category: 'consistency',
        points: 50,
        rarity: 'common',
        requirements: [
          { type: 'streak_days', value: 7, operator: 'greater_than' }
        ]
      },
      {
        id: 'month_streak',
        name: '月度冠军',
        description: '连续学习30天',
        icon: '🏆',
        category: 'consistency',
        points: 200,
        rarity: 'epic',
        requirements: [
          { type: 'streak_days', value: 30, operator: 'greater_than' }
        ]
      },
      
      // 掌握度成就
      {
        id: 'perfectionist',
        name: '完美主义者',
        description: '单次测试获得100%正确率',
        icon: '💯',
        category: 'mastery',
        points: 30,
        rarity: 'common',
        requirements: [
          { type: 'accuracy_threshold', value: 100, operator: 'equals' }
        ]
      },
      {
        id: 'subject_master',
        name: '科目大师',
        description: '任一科目掌握度达到90%',
        icon: '🌟',
        category: 'mastery',
        points: 150,
        rarity: 'rare',
        requirements: [
          { type: 'topics_mastered', value: 90, operator: 'greater_than' }
        ]
      },
      
      // 社交成就
      {
        id: 'helpful_friend',
        name: '乐于助人',
        description: '帮助其他用户解答10个问题',
        icon: '🤝',
        category: 'social',
        points: 75,
        rarity: 'common',
        requirements: [
          { type: 'social_help', value: 10, operator: 'greater_than' }
        ]
      }
    ]

    defaultAchievements.forEach(achievement => {
      this.achievements.set(achievement.id, achievement)
    })
  }

  /**
   * 初始化徽章系统
   */
  private initializeBadges(): void {
    const defaultBadges: Badge[] = [
      {
        id: 'early_bird',
        name: '早起鸟',
        description: '在早晨6-9点学习超过5次',
        icon: '🐦',
        category: 'time',
        unlockedAt: undefined
      },
      {
        id: 'night_owl',
        name: '夜猫子',
        description: '在晚上9-12点学习超过5次',
        icon: '🦉',
        category: 'time',
        unlockedAt: undefined
      },
      {
        id: 'speed_learner',
        name: '快速学习者',
        description: '平均答题时间少于标准时间',
        icon: '⚡',
        category: 'speed',
        unlockedAt: undefined
      },
      {
        id: 'perfectionist',
        name: '完美主义者',
        description: '连续10次测试正确率超过95%',
        icon: '🎯',
        category: 'accuracy',
        unlockedAt: undefined
      },
      {
        id: 'consistent',
        name: '坚持不懈',
        description: '连续学习超过14天',
        icon: '🔥',
        category: 'consistency',
        unlockedAt: undefined
      },
      {
        id: 'knowledge_seeker',
        name: '知识探索者',
        description: '完成超过50个学习模块',
        icon: '🧠',
        category: 'knowledge',
        unlockedAt: undefined
      }
    ]

    defaultBadges.forEach(badge => {
      this.badges.set(badge.id, badge)
    })
  }

  /**
   * 初始化排行榜
   */
  private initializeLeaderboards(): void {
    this.leaderboards.set('daily_points', {
      id: 'daily_points',
      name: '今日积分排行榜',
      type: 'daily',
      category: 'points',
      entries: [],
      lastUpdated: new Date()
    })
    
    this.leaderboards.set('weekly_points', {
      id: 'weekly_points',
      name: '本周积分排行榜',
      type: 'weekly',
      category: 'points',
      entries: [],
      lastUpdated: new Date()
    })
    
    this.leaderboards.set('monthly_points', {
      id: 'monthly_points',
      name: '本月积分排行榜',
      type: 'monthly',
      category: 'points',
      entries: [],
      lastUpdated: new Date()
    })
    
    this.leaderboards.set('all_time_points', {
      id: 'all_time_points',
      name: '总积分排行榜',
      type: 'allTime',
      category: 'points',
      entries: [],
      lastUpdated: new Date()
    })
  }

  /**
   * 检查成就解锁
   */
  async checkAchievements(userId: string, userProfile: UserProfile): Promise<Achievement[]> {
    const unlockedAchievements: Achievement[] = []
    
    for (const [achievementId, achievement] of this.achievements) {
      // 跳过已解锁的成就
      if (userProfile.achievements.includes(achievementId)) {
        continue
      }
      
      // 检查成就要求
      const isUnlocked = this.checkAchievementRequirements(achievement.requirements, userProfile)
      
      if (isUnlocked) {
        unlockedAchievements.push({
          ...achievement,
          unlockedAt: new Date()
        })
      }
    }
    
    return unlockedAchievements
  }

  /**
   * 检查徽章解锁
   */
  async checkBadges(userId: string, userProfile: UserProfile): Promise<Badge[]> {
    const unlockedBadges: Badge[] = []
    
    // 这里应该根据用户行为数据检查徽章解锁条件
    // 简化实现：根据学习数据检查徽章
    
    if (userProfile.streak >= 14) {
      const consistentBadge = this.badges.get('consistent')
      if (consistentBadge && !userProfile.badges.includes('consistent')) {
        unlockedBadges.push({
          ...consistentBadge,
          unlockedAt: new Date()
        })
      }
    }
    
    return unlockedBadges
  }

  /**
   * 检查成就要求
   */
  private checkAchievementRequirements(requirements: AchievementRequirement[], userProfile: UserProfile): boolean {
    return requirements.every(req => {
      switch (req.type) {
        case 'study_time':
          return this.compareValues(userProfile.totalStudyTime, req.value, req.operator)
        case 'modules_completed':
          return this.compareValues(userProfile.modulesCompleted, req.value, req.operator)
        case 'accuracy_threshold':
          return this.compareValues(userProfile.averageAccuracy, req.value, req.operator)
        case 'streak_days':
          return this.compareValues(userProfile.streak, req.value, req.operator)
        case 'topics_mastered':
          // 这里应该检查特定知识点的掌握度，简化处理
          return this.compareValues(userProfile.averageAccuracy, req.value, req.operator)
        default:
          return false
      }
    })
  }

  /**
   * 比较值
   */
  private compareValues(actual: number, required: number, operator: string): boolean {
    switch (operator) {
      case 'equals':
        return actual === required
      case 'greater_than':
        return actual > required
      case 'less_than':
        return actual < required
      default:
        return false
    }
  }

  /**
   * 计算用户等级和经验
   */
  calculateLevel(experience: number): { level: number, currentLevelExp: number, nextLevelExp: number } {
    // 简化的等级计算：每100经验升一级
    const level = Math.floor(experience / 100) + 1
    const currentLevelExp = experience % 100
    const nextLevelExp = 100
    
    return { level, currentLevelExp, nextLevelExp }
  }

  /**
   * 计算连续学习天数
   */
  calculateStreak(studyDates: Date[]): number {
    if (studyDates.length === 0) return 0
    
    // 按日期排序
    const sortedDates = [...studyDates].sort((a, b) => a.getTime() - b.getTime())
    
    let streak = 1
    let currentStreak = 1
    
    // 从最近日期开始计算连续天数
    for (let i = sortedDates.length - 1; i > 0; i--) {
      const currentDate = sortedDates[i]
      const prevDate = sortedDates[i - 1]
      
      // 检查是否是连续的日期（相差一天）
      const diffTime = currentDate.getTime() - prevDate.getTime()
      const diffDays = Math.abs(diffTime) / (1000 * 60 * 60 * 24)
      
      if (diffDays <= 1) {
        currentStreak++
      } else {
        break
      }
    }
    
    return Math.max(streak, currentStreak)
  }

  /**
   * 生成积分交易
   */
  generatePointTransaction(
    userId: string,
    amount: number,
    type: 'earn' | 'spend',
    category: string,
    description: string,
    relatedActivity?: string
  ): PointTransaction {
    return {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      amount,
      type,
      category,
      description,
      timestamp: new Date(),
      relatedActivity
    }
  }

  /**
   * 获取成就
   */
  getAchievement(achievementId: string): Achievement | null {
    return this.achievements.get(achievementId) || null
  }

  /**
   * 获取所有成就
   */
  getAllAchievements(): Achievement[] {
    return Array.from(this.achievements.values())
  }

  /**
   * 获取用户成就
   */
  getUserAchievements(userId: string, unlockedAchievementIds: string[]): Achievement[] {
    return Array.from(this.achievements.values()).filter(achievement => 
      unlockedAchievementIds.includes(achievement.id)
    )
  }

  /**
   * 获取徽章
   */
  getBadge(badgeId: string): Badge | null {
    return this.badges.get(badgeId) || null
  }

  /**
   * 获取所有徽章
   */
  getAllBadges(): Badge[] {
    return Array.from(this.badges.values())
  }

  /**
   * 获取用户徽章
   */
  getUserBadges(userId: string, unlockedBadgeIds: string[]): Badge[] {
    return Array.from(this.badges.values()).filter(badge => 
      unlockedBadgeIds.includes(badge.id)
    )
  }

  /**
   * 获取排行榜
   */
  getLeaderboard(leaderboardId: string): Leaderboard | null {
    return this.leaderboards.get(leaderboardId) || null
  }

  /**
   * 获取用户排行榜排名
   */
  getUserLeaderboardRank(userId: string, userProfile: UserProfile): {
    daily: number
    weekly: number
    monthly: number
    allTime: number
  } {
    // 这里应该根据用户数据在各个排行榜中计算排名
    // 简化实现，返回模拟数据
    return {
      daily: userProfile.leaderboardRank.daily,
      weekly: userProfile.leaderboardRank.weekly,
      monthly: userProfile.leaderboardRank.monthly,
      allTime: userProfile.leaderboardRank.allTime
    }
  }

  /**
   * 更新排行榜
   */
  updateLeaderboard(leaderboardId: string, userId: string, value: number): void {
    const leaderboard = this.leaderboards.get(leaderboardId)
    if (!leaderboard) return
    
    // 查找用户是否已在排行榜中
    const existingEntryIndex = leaderboard.entries.findIndex(entry => entry.userId === userId)
    
    if (existingEntryIndex !== -1) {
      // 更新现有条目
      const oldRank = leaderboard.entries[existingEntryIndex].rank
      leaderboard.entries[existingEntryIndex].value = value
      
      // 重新排序
      leaderboard.entries.sort((a, b) => b.value - a.value)
      
      // 更新排名
      const newRank = leaderboard.entries.findIndex(entry => entry.userId === userId) + 1
      leaderboard.entries[existingEntryIndex].rank = newRank
      leaderboard.entries[existingEntryIndex].change = oldRank - newRank
    } else {
      // 添加新条目
      const newEntry: LeaderboardEntry = {
        userId,
        username: '', // 需要从用户数据获取
        avatar: '',
        value,
        rank: 0, // 将在排序后设置
        change: 0
      }
      
      leaderboard.entries.push(newEntry)
      leaderboard.entries.sort((a, b) => b.value - a.value)
      
      // 设置排名
      const rank = leaderboard.entries.findIndex(entry => entry.userId === userId) + 1
      newEntry.rank = rank
    }
    
    leaderboard.lastUpdated = new Date()
    this.leaderboards.set(leaderboardId, leaderboard)
  }

  /**
   * 创建挑战
   */
  createChallenge(
    name: string,
    description: string,
    type: 'individual' | 'group',
    category: 'study_time' | 'accuracy' | 'modules' | 'special',
    startDate: Date,
    endDate: Date,
    rewards: ChallengeReward[],
    requirements: ChallengeRequirement[]
  ): Challenge {
    return {
      id: `challenge_${Date.now()}`,
      name,
      description,
      type,
      category,
      startDate,
      endDate,
      participants: [],
      rewards,
      requirements,
      status: 'upcoming'
    }
  }

  /**
   * 生成每日挑战
   */
  generateDailyChallenge(): Challenge {
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    // 随机生成挑战类型
    const challengeTypes = [
      { category: 'study_time', name: '学习时长挑战', description: '今天学习满3小时' },
      { category: 'accuracy', name: '准确率挑战', description: '今天所有测试准确率达到90%以上' },
      { category: 'modules', name: '模块挑战', description: '今天完成2个学习模块' }
    ]
    
    const randomChallenge = challengeTypes[Math.floor(Math.random() * challengeTypes.length)]
    
    return this.createChallenge(
      randomChallenge.name,
      randomChallenge.description,
      'individual',
      randomChallenge.category as any,
      today,
      tomorrow,
      [
        { type: 'points', value: '50', description: '完成挑战获得50积分' },
        { type: 'badge', value: 'daily_challenger', description: '每日挑战者徽章' }
      ],
      [
        { type: randomChallenge.category as any, value: randomChallenge.category === 'study_time' ? 180 : randomChallenge.category === 'accuracy' ? 90 : 2 }
      ]
    )
  }

  /**
   * 生成每周挑战
   */
  generateWeeklyChallenge(): Challenge {
    const today = new Date()
    const nextWeek = new Date(today)
    nextWeek.setDate(nextWeek.getDate() + 7)
    
    // 随机生成挑战类型
    const challengeTypes = [
      { category: 'study_time', name: '学习时长挑战', description: '本周学习满20小时' },
      { category: 'accuracy', name: '准确率挑战', description: '本周所有测试平均准确率达到85%以上' },
      { category: 'modules', name: '模块挑战', description: '本周完成10个学习模块' }
    ]
    
    const randomChallenge = challengeTypes[Math.floor(Math.random() * challengeTypes.length)]
    
    return this.createChallenge(
      randomChallenge.name,
      randomChallenge.description,
      'individual',
      randomChallenge.category as any,
      today,
      nextWeek,
      [
        { type: 'points', value: '200', description: '完成挑战获得200积分' },
        { type: 'badge', value: 'weekly_challenger', description: '每周挑战者徽章' }
      ],
      [
        { type: randomChallenge.category as any, value: randomChallenge.category === 'study_time' ? 1200 : randomChallenge.category === 'accuracy' ? 85 : 10 }
      ]
    )
  }

  /**
   * 获取成就进度
   */
  getAchievementProgress(achievementId: string, userProfile: UserProfile): number | null {
    const achievement = this.achievements.get(achievementId)
    if (!achievement) return null
    
    // 根据成就类型计算进度
    if (achievement.requirements.length === 0) return 0
    
    const requirement = achievement.requirements[0]
    let currentValue = 0
    
    switch (requirement.type) {
      case 'study_time':
        currentValue = userProfile.totalStudyTime
        break
      case 'modules_completed':
        currentValue = userProfile.modulesCompleted
        break
      case 'accuracy_threshold':
        currentValue = userProfile.averageAccuracy
        break
      case 'streak_days':
        currentValue = userProfile.streak
        break
      case 'topics_mastered':
        // 简化处理：使用平均准确率代替掌握度
        currentValue = userProfile.averageAccuracy
        break
    }
    
    // 计算进度百分比
    const progress = Math.min(100, Math.round((currentValue / requirement.value) * 100))
    
    return progress
  }
}

// 导出单例实例
export const gamificationService = new GamificationService()