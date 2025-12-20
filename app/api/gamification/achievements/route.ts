/**
 * 成就系统API
 * 
 * 提供成就解锁、进度查询和徽章管理功能，
 * 支持游戏化学习体验。
 */

import { NextRequest, NextResponse } from 'next/server'
import { gamificationService } from '@/lib/services/gamification'
import { Achievement, Badge, UserProfile } from '@/lib/services/gamification'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const type = searchParams.get('type') // 'all', 'user', 'progress'
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // 模拟获取用户资料
    // 实际应用中，这应该从数据库获取
    const userProfile: UserProfile = {
      userId,
      username: 'user123',
      avatar: '/avatars/default.png',
      level: 5,
      experience: 450,
      points: 1250,
      streak: 7,
      longestStreak: 14,
      totalStudyTime: 2850,
      modulesCompleted: 12,
      averageAccuracy: 82,
      achievements: ['first_step', 'dedicated_learner', 'week_streak'],
      badges: ['early_bird', 'consistent'],
      leaderboardRank: {
        daily: 15,
        weekly: 23,
        monthly: 42,
        allTime: 128
      },
      preferences: {
        notifications: true,
        publicProfile: false,
        soundEffects: true,
        animations: true
      }
    }

    switch (type) {
      case 'all':
        // 获取所有成就
        const allAchievements = gamificationService.getAllAchievements()
        return NextResponse.json({
          success: true,
          data: {
            achievements: allAchievements,
            badges: gamificationService.getAllBadges()
          }
        })

      case 'user':
        // 获取用户已解锁的成就和徽章
        const userAchievements = gamificationService.getUserAchievements(userId, userProfile.achievements)
        const userBadges = gamificationService.getUserBadges(userId, userProfile.badges)
        return NextResponse.json({
          success: true,
          data: {
            achievements: userAchievements,
            badges: userBadges
          }
        })

      case 'progress':
        // 获取用户成就进度
        const allAchievements = gamificationService.getAllAchievements()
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
        
        return NextResponse.json({
          success: true,
          data: {
            achievements: achievementsWithProgress,
            totalProgress: Math.round((userProfile.achievements.length / allAchievements.length) * 100)
          }
        })

      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid type parameter. Use "all", "user", or "progress"'
        }, { status: 400 })
    }
  } catch (error) {
    console.error('Error fetching achievements:', error)
    return NextResponse.json(
      { error: 'Failed to fetch achievements' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, action, achievementId, badgeId } = body

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // 模拟获取用户资料
    const userProfile: UserProfile = {
      userId,
      username: 'user123',
      avatar: '/avatars/default.png',
      level: 5,
      experience: 450,
      points: 1250,
      streak: 7,
      longestStreak: 14,
      totalStudyTime: 2850,
      modulesCompleted: 12,
      averageAccuracy: 82,
      achievements: ['first_step', 'dedicated_learner', 'week_streak'],
      badges: ['early_bird', 'consistent'],
      leaderboardRank: {
        daily: 15,
        weekly: 23,
        monthly: 42,
        allTime: 128
      },
      preferences: {
        notifications: true,
        publicProfile: false,
        soundEffects: true,
        animations: true
      }
    }

    switch (action) {
      case 'check_achievements':
        // 检查并解锁新成就
        const unlockedAchievements = await gamificationService.checkAchievements(userId, userProfile)
        const unlockedBadges = await gamificationService.checkBadges(userId, userProfile)
        
        return NextResponse.json({
          success: true,
          data: {
            newAchievements: unlockedAchievements,
            newBadges: unlockedBadges,
            pointsEarned: unlockedAchievements.reduce((total, achievement) => total + achievement.points, 0)
          }
        })

      case 'unlock_achievement':
        // 手动解锁成就（管理员功能）
        if (!achievementId) {
          return NextResponse.json(
            { error: 'Achievement ID is required' },
            { status: 400 }
          )
        }
        
        const achievement = gamificationService.getAchievement(achievementId)
        if (!achievement) {
          return NextResponse.json(
            { error: 'Achievement not found' },
            { status: 404 }
          )
        }
        
        return NextResponse.json({
          success: true,
          data: {
            achievement: {
              ...achievement,
              unlockedAt: new Date()
            },
            pointsAdded: achievement.points
          }
        })

      case 'unlock_badge':
        // 手动解锁徽章（管理员功能）
        if (!badgeId) {
          return NextResponse.json(
            { error: 'Badge ID is required' },
            { status: 400 }
          )
        }
        
        const badge = gamificationService.getBadge(badgeId)
        if (!badge) {
          return NextResponse.json(
            { error: 'Badge not found' },
            { status: 404 }
          )
        }
        
        return NextResponse.json({
          success: true,
          data: {
            badge: {
              ...badge,
              unlockedAt: new Date()
            }
          }
        })

      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid action parameter'
        }, { status: 400 })
    }
  } catch (error) {
    console.error('Error processing achievement action:', error)
    return NextResponse.json(
      { error: 'Failed to process achievement action' },
      { status: 500 }
    )
  }
}