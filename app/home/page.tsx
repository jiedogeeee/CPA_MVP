'use client'

import { useState, useEffect } from 'react'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileCard } from '@/components/ui/cpa/MobileCard'
import { MobileButton } from '@/components/ui/cpa/MobileButton'
import { MobileProgress, CircularProgress } from '@/components/ui/cpa/MobileProgress'
import { 
  BookOpen, 
  TrendingUp, 
  Target, 
  Clock,
  Award,
  Brain,
  FileText,
  Calendar,
  Loader2,
  BarChart3,
  User,
  Home
} from 'lucide-react'
import { Subject, UserStudyStats } from '@/lib/types/cpa'
import { progressTrackerService } from '@/lib/services/progress-tracker'
import { mockExamService } from '@/lib/services/mock-exam'
import { mistakeBookService } from '@/lib/services/mistake-book'
import { appInitializer } from '@/lib/app-initializer'
import { questionDataLoader } from '@/lib/data/question-loader'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import Link from 'next/link'

export default function HomePage() {
  const [userStats, setUserStats] = useState<UserStudyStats | null>(null)
  const [todayStudyTime, setTodayStudyTime] = useState(0)
  const [loading, setLoading] = useState(true)
  const [initializing, setInitializing] = useState(true)

  const navItems = [
    {
      id: 'home',
      label: '首页',
      icon: <Home className="w-5 h-5" />,
      href: '/home'
    },
    {
      id: 'practice',
      label: '练习',
      icon: <BookOpen className="w-5 h-5" />,
      href: '/practice'
    },
    {
      id: 'stats',
      label: '统计',
      icon: <BarChart3 className="w-5 h-5" />,
      href: '/stats'
    },
    {
      id: 'profile',
      label: '我的',
      icon: <User className="w-5 h-5" />,
      href: '/profile'
    }
  ]

  useEffect(() => {
    initializeApp()
  }, [])

  const initializeApp = async () => {
    try {
      // 初始化应用
      setInitializing(true)
      await appInitializer.initialize()
      setInitializing(false)
      
      // 加载用户数据
      await loadUserStats()
    } catch (error) {
      console.error('应用初始化失败:', error)
      setInitializing(false)
    }
  }

  const loadUserStats = async () => {
    try {
      const stats = progressTrackerService.getUserStudyStats('current-user')
      setUserStats(stats)
      
      // 计算今日学习时间
      const today = new Date().toDateString()
      const todayProgress = progressTrackerService.getProgress().filter(p => 
        p.lastStudiedAt.toDateString() === today
      )
      const todayTime = todayProgress.reduce((sum, p) => sum + p.timeSpent, 0)
      setTodayStudyTime(Math.floor(todayTime / 60)) // 转换为分钟
      
      setLoading(false)
    } catch (error) {
      console.error('加载统计数据失败:', error)
      setLoading(false)
    }
  }

  const getSubjectIcon = (subject: Subject) => {
    const icons = {
      [Subject.ACCOUNTING]: '💰',
      [Subject.AUDITING]: '🔍',
      [Subject.TAX_LAW]: '📊',
      [Subject.ECONOMIC_LAW]: '⚖️',
      [Subject.FINANCIAL_MANAGEMENT]: '📈',
      [Subject.STRATEGY]: '🎯'
    }
    return icons[subject] || '📚'
  }

  const getSubjectName = (subject: Subject) => {
    const names = {
      [Subject.ACCOUNTING]: '会计',
      [Subject.AUDITING]: '审计',
      [Subject.TAX_LAW]: '税法',
      [Subject.ECONOMIC_LAW]: '经济法',
      [Subject.FINANCIAL_MANAGEMENT]: '财管',
      [Subject.STRATEGY]: '战略'
    }
    return names[subject] || '未知科目'
  }

  if (initializing) {
    return (
      <MobileLayout title="CPA备考助手">
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <div className="text-center">
            <p className="text-gray-600">正在初始化CPA备考助手...</p>
            <p className="text-sm text-gray-500 mt-2">加载专业题库数据</p>
        </div>
      </div>
      
      <BottomNavigation items={navItems} />
    </MobileLayout>
  )
}

  if (loading) {
    return (
      <MobileLayout title="CPA备考助手">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">加载中...</div>
        </div>
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  return (
    <MobileLayout title="CPA备考助手">
      <div className="space-y-6 pb-20">
        {/* 欢迎信息 */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-xl">
          <h1 className="text-xl font-bold mb-2">欢迎回来！</h1>
          <p className="text-blue-100">今天是备考的第 {userStats?.streak || 0} 天</p>
          <p className="text-blue-200 text-sm mt-2">
            已加载 {questionDataLoader.getDataStats().questions} 道专业题目
          </p>
        </div>

        {/* 今日学习统计 */}
        <MobileCard>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">今日学习</h2>
            <Calendar className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <CircularProgress 
                value={todayStudyTime} 
                max={120} 
                size={60}
                variant="default"
              />
              <p className="text-xs text-gray-500 mt-2">学习时间</p>
              <p className="text-sm font-medium">{todayStudyTime}分钟</p>
            </div>
            
            <div className="text-center">
              <CircularProgress 
                value={userStats?.overallAccuracy || 0} 
                size={60}
                variant="success"
              />
              <p className="text-xs text-gray-500 mt-2">正确率</p>
              <p className="text-sm font-medium">{Math.round(userStats?.overallAccuracy || 0)}%</p>
            </div>
            
            <div className="text-center">
              <CircularProgress 
                value={Math.min((todayStudyTime / 60) * 100, 100)} 
                max={100}
                size={60}
                variant="warning"
                label="目标"
              />
              <p className="text-xs text-gray-500 mt-2">每日目标</p>
              <p className="text-sm font-medium">{Math.min(todayStudyTime, 60)}/60分</p>
            </div>
          </div>
        </MobileCard>

        {/* 学习目标设置 */}
        <MobileCard>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">学习目标</h2>
            <Target className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-xs text-gray-500">每日练习</p>
              <p className="text-sm font-medium text-gray-900">10题/天</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Award className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-xs text-gray-500">目标正确率</p>
              <p className="text-sm font-medium text-gray-900">85%</p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <p className="text-xs text-gray-500">连续学习</p>
              <p className="text-sm font-medium text-gray-900">7天</p>
            </div>
          </div>
          
          <MobileButton variant="outline" className="w-full mt-4">
            修改目标
          </MobileButton>
        </MobileCard>

        {/* 学习进度概览 */}
        <MobileCard>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">科目进度</h2>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-3">
            {userStats?.subjectStats.map((stat) => (
              <div key={stat.subject} className="flex items-center space-x-3">
                <span className="text-2xl">{getSubjectIcon(stat.subject)}</span>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {getSubjectName(stat.subject)}
                    </span>
                    <span className="text-xs text-gray-500">
                      {stat.progress.toFixed(1)}%
                    </span>
                  </div>
                  <MobileProgress 
                    value={stat.progress} 
                    variant="default"
                    size="sm"
                  />
                </div>
              </div>
            ))}
          </div>
        </MobileCard>

        {/* 快速功能入口 */}
        <div className="grid grid-cols-2 gap-4">
          <Link href="/practice">
            <MobileCard className="active:scale-[0.98] transition-transform cursor-pointer">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-medium text-gray-900 mb-1">开始练习</h3>
                <p className="text-xs text-gray-500">按章节练习题目</p>
              </div>
            </MobileCard>
          </Link>

          <Link href="/mock-exam">
            <MobileCard className="active:scale-[0.98] transition-transform cursor-pointer">
              <div className="text-center">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="font-medium text-gray-900 mb-1">模拟考试</h3>
                <p className="text-xs text-gray-500">真题模拟测试</p>
              </div>
            </MobileCard>
          </Link>

          <Link href="/mistakes">
            <MobileCard className="active:scale-[0.98] transition-transform cursor-pointer">
              <div className="text-center">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Target className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="font-medium text-gray-900 mb-1">错题本</h3>
                <p className="text-xs text-gray-500">智能错题复习</p>
              </div>
            </MobileCard>
          </Link>

          <Link href="/knowledge">
            <MobileCard className="active:scale-[0.98] transition-transform cursor-pointer">
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Brain className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-medium text-gray-900 mb-1">知识点</h3>
                <p className="text-xs text-gray-500">速查手册</p>
              </div>
            </MobileCard>
          </Link>
        </div>

        {/* 学习建议 */}
        <MobileCard>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">学习建议</h2>
            <Award className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-3">
            {todayStudyTime < 30 && (
              <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                <Clock className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-900">增加学习时间</p>
                  <p className="text-xs text-blue-700">建议每天至少学习30-60分钟</p>
                </div>
              </div>
            )}
            
            {(userStats?.overallAccuracy || 0) < 70 && (userStats?.totalQuestionsAnswered || 0) > 10 && (
              <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
                <Target className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-yellow-900">提高正确率</p>
                  <p className="text-xs text-yellow-700">建议多做基础题巩固知识点</p>
                </div>
              </div>
            )}
            
            {userStats && userStats.streak >= 3 && (
              <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
                <Award className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-green-900">保持良好习惯</p>
                  <p className="text-xs text-green-700">连续学习{userStats.streak}天，继续保持！</p>
                </div>
              </div>
            )}
          </div>
        </MobileCard>


      </div>
      <BottomNavigation items={navItems} />
    </MobileLayout>
  )
}