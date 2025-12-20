/**
 * 成就面板组件
 * 
 * 展示用户的学习成就、徽章和进度，
 * 提供游戏化的学习体验。
 */

'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Trophy, 
  Star, 
  Lock, 
  Unlock, 
  Zap, 
  Calendar,
  Target,
  Award,
  Crown,
  Medal,
  Gem
} from 'lucide-react'
import { Achievement, Badge as BadgeType, UserProfile, gamificationService } from '@/lib/services/gamification'

interface AchievementPanelProps {
  userProfile: UserProfile
  onClaimReward?: (rewardId: string) => void
  onViewDetail?: (achievementId: string) => void
}

export default function AchievementPanel({ userProfile, onClaimReward, onViewDetail }: AchievementPanelProps) {
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [badges, setBadges] = useState<BadgeType[]>([])
  const [userAchievements, setUserAchievements] = useState<Achievement[]>([])
  const [userBadges, setUserBadges] = useState<BadgeType[]>([])
  const [selectedTab, setSelectedTab] = useState('achievements')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // 加载游戏化数据
    const loadData = async () => {
      setIsLoading(true)
      
      // 获取所有成就和徽章
      const allAchievements = gamificationService.getAllAchievements()
      const allBadges = gamificationService.getAllBadges()
      
      // 获取用户已解锁的成就和徽章
      const unlockedAchievements = gamificationService.getUserAchievements(userProfile.userId, userProfile.achievements)
      const unlockedBadges = gamificationService.getUserBadges(userProfile.userId, userProfile.badges)
      
      // 更新进度
      const achievementsWithProgress = allAchievements.map(achievement => {
        if (userProfile.achievements.includes(achievement.id)) {
          return { ...achievement, unlockedAt: new Date() }
        }
        
        const progress = gamificationService.getAchievementProgress(achievement.id, userProfile)
        return { 
          ...achievement, 
          progress,
          totalRequired: achievement.requirements[0]?.value || 100
        }
      })
      
      setAchievements(achievementsWithProgress)
      setBadges(allBadges)
      setUserAchievements(unlockedAchievements)
      setUserBadges(unlockedBadges)
      setIsLoading(false)
    }
    
    loadData()
  }, [userProfile])

  // 获取稀有度颜色
  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common':
        return 'border-gray-200 bg-gray-50'
      case 'rare':
        return 'border-blue-200 bg-blue-50'
      case 'epic':
        return 'border-purple-200 bg-purple-50'
      case 'legendary':
        return 'border-amber-200 bg-amber-50'
      default:
        return 'border-gray-200 bg-gray-50'
    }
  }

  // 获取稀有度文本
  const getRarityText = (rarity: string) => {
    switch (rarity) {
      case 'common':
        return '常见'
      case 'rare':
        return '稀有'
      case 'epic':
        return '史诗'
      case 'legendary':
        return '传说'
      default:
        return '常见'
    }
  }

  // 获取稀有度图标
  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case 'common':
        return <Trophy className="h-4 w-4 text-gray-500" />
      case 'rare':
        return <Star className="h-4 w-4 text-blue-500" />
      case 'epic':
        return <Crown className="h-4 w-4 text-purple-500" />
      case 'legendary':
        return <Gem className="h-4 w-4 text-amber-500" />
      default:
        return <Trophy className="h-4 w-4 text-gray-500" />
    }
  }

  // 计算总体完成进度
  const calculateOverallProgress = () => {
    if (achievements.length === 0) return 0
    
    const unlockedCount = userAchievements.length
    return Math.round((unlockedCount / achievements.length) * 100)
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-4 text-lg font-medium text-muted-foreground">加载成就数据中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 总体进度 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            成就总览
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold">{userAchievements.length}/{achievements.length}</div>
              <p className="text-muted-foreground">已解锁成就</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{calculateOverallProgress()}%</div>
              <p className="text-muted-foreground">总体完成度</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{userProfile.points}</div>
              <p className="text-muted-foreground">总积分</p>
            </div>
          </div>
          <Progress value={calculateOverallProgress()} className="mt-4 h-3" />
        </CardContent>
      </Card>

      {/* 详细内容标签页 */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="achievements">成就</TabsTrigger>
          <TabsTrigger value="badges">徽章</TabsTrigger>
          <TabsTrigger value="rewards">奖励</TabsTrigger>
        </TabsList>

        {/* 成就标签页 */}
        <TabsContent value="achievements" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {achievements.map((achievement, index) => {
              const isUnlocked = userAchievements.some(ua => ua.id === achievement.id)
              
              return (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ scale: 1.03 }}
                  className="cursor-pointer"
                  onClick={() => onViewDetail && onViewDetail(achievement.id)}
                >
                  <Card className={`h-full overflow-hidden ${getRarityColor(achievement.rarity)} ${
                    isUnlocked ? '' : 'opacity-75'
                  }`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="text-3xl">{achievement.icon}</div>
                        <div className="flex items-center gap-1">
                          {getRarityIcon(achievement.rarity)}
                          <span className="text-xs font-medium">
                            {getRarityText(achievement.rarity)}
                          </span>
                        </div>
                        {isUnlocked ? (
                          <Unlock className="h-4 w-4 text-green-500" />
                        ) : (
                          <Lock className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                      
                      <h3 className="mt-2 font-semibold">{achievement.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {achievement.description}
                      </p>
                      
                      <div className="mt-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">积分奖励</span>
                          <span className="font-medium">{achievement.points}</span>
                        </div>
                        
                        {!isUnlocked && achievement.progress !== undefined && (
                          <div>
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span>进度</span>
                              <span>{achievement.progress}%</span>
                            </div>
                            <Progress 
                              value={achievement.progress} 
                              className="h-2" 
                            />
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </TabsContent>

        {/* 徽章标签页 */}
        <TabsContent value="badges" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
            {badges.map((badge, index) => {
              const isUnlocked = userBadges.some(ub => ub.id === badge.id)
              
              return (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ scale: 1.05 }}
                  className="cursor-pointer"
                  onClick={() => onViewDetail && onViewDetail(badge.id)}
                >
                  <Card className={`h-full overflow-hidden ${
                    isUnlocked ? 'bg-white' : 'bg-gray-100 opacity-75'
                  }`}>
                    <CardContent className="p-4 text-center">
                      <div className="relative">
                        <div className={`text-5xl mb-2 ${!isUnlocked ? 'grayscale' : ''}`}>
                          {badge.icon}
                        </div>
                        {!isUnlocked && (
                          <div className="absolute top-0 right-0">
                            <Lock className="h-4 w-4 text-gray-400" />
                          </div>
                        )}
                        {isUnlocked && badge.unlockedAt && (
                          <div className="absolute -bottom-1 -right-1">
                            <div className="text-xs text-green-600">
                              {new Date(badge.unlockedAt).toLocaleDateString()}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <h3 className="font-semibold text-sm">{badge.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {badge.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </TabsContent>

        {/* 奖励标签页 */}
        <TabsContent value="rewards" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-amber-500" />
                  积分商城
                </CardTitle>
                <CardDescription>使用积分兑换学习资源</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-blue-500" />
                      <span>延长学习期限</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">500</div>
                      <div className="text-sm text-muted-foreground">积分</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-green-500" />
                      <span>学习主题解锁</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">300</div>
                      <div className="text-sm text-muted-foreground">积分</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between rounded-lg border p-3">
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-purple-500" />
                      <span>专属徽章</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">800</div>
                      <div className="text-sm text-muted-foreground">积分</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Medal className="h-5 w-5 text-blue-500" />
                  积分统计
                </CardTitle>
                <CardDescription>您的积分获取和消费情况</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">当前积分</span>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold">{userProfile.points}</span>
                      <Gem className="h-4 w-4 text-amber-500" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">本月获得</span>
                      <span className="font-medium">+{Math.floor(Math.random() * 200 + 100)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">本月消费</span>
                      <span className="font-medium">-{Math.floor(Math.random() * 50)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}