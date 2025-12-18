'use client'

import { useState } from 'react'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileCard } from '@/components/ui/cpa/MobileCard'
import { MobileButton } from '@/components/ui/cpa/MobileButton'
import { MobileProgress } from '@/components/ui/cpa/MobileProgress'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { 
  Home, 
  BookOpen, 
  BarChart3, 
  User, 
  Settings, 
  Bell, 
  HelpCircle, 
  LogOut,
  Award,
  Target,
  Clock,
  Star
} from 'lucide-react'

export default function ProfilePage() {
  const [user, setUser] = useState({
    name: '张三',
    email: 'zhangsan@example.com',
    avatar: '',
    level: 3,
    experience: 450,
    nextLevelExp: 600,
    joinDate: '2024-01-01',
    totalStudyTime: 245, // 分钟
    totalQuestions: 86,
    totalCorrect: 73
  })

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

  const menuItems = [
    {
      id: 'settings',
      label: '设置',
      icon: <Settings className="w-5 h-5" />,
      onClick: () => console.log('打开设置')
    },
    {
      id: 'notifications',
      label: '通知',
      icon: <Bell className="w-5 h-5" />,
      onClick: () => console.log('打开通知')
    },
    {
      id: 'help',
      label: '帮助与反馈',
      icon: <HelpCircle className="w-5 h-5" />,
      onClick: () => console.log('打开帮助')
    },
    {
      id: 'logout',
      label: '退出登录',
      icon: <LogOut className="w-5 h-5" />,
      onClick: () => console.log('退出登录'),
      variant: 'error' as const
    }
  ]

  const achievements = [
    {
      id: 'first_steps',
      title: '初次尝试',
      description: '完成第一次练习',
      icon: <Star className="w-6 h-6" />,
      unlocked: true,
      unlockedAt: '2024-01-01'
    },
    {
      id: 'quick_learner',
      title: '快速学习者',
      description: '连续3天完成练习',
      icon: <Award className="w-6 h-6" />,
      unlocked: true,
      unlockedAt: '2024-01-04'
    },
    {
      id: 'accuracy_master',
      title: '准确度大师',
      description: '单次练习正确率达到90%以上',
      icon: <Target className="w-6 h-6" />,
      unlocked: false
    },
    {
      id: 'time_investor',
      title: '时间投资者',
      description: '累计学习时间超过5小时',
      icon: <Clock className="w-6 h-6" />,
      unlocked: false
    }
  ]

  const progressPercentage = (user.experience / user.nextLevelExp) * 100

  return (
    <MobileLayout title="个人中心">
      <div className="space-y-6">
        {/* 用户信息卡片 */}
        <MobileCard>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold text-gray-900">{user.name}</h1>
              <p className="text-gray-600 text-sm">{user.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                  等级 {user.level}
                </span>
                <span className="text-xs text-gray-500">
                  加入于 {new Date(user.joinDate).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* 经验进度条 */}
          <div className="mb-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>经验值</span>
              <span>{user.experience}/{user.nextLevelExp}</span>
            </div>
            <MobileProgress value={progressPercentage} variant="primary" />
          </div>

          {/* 学习数据概览 */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">{user.totalStudyTime}</div>
              <div className="text-xs text-gray-500">学习分钟</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">{user.totalCorrect}</div>
              <div className="text-xs text-gray-500">正确题数</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-yellow-600">
                {Math.round((user.totalCorrect / user.totalQuestions) * 100)}%
              </div>
              <div className="text-xs text-gray-500">正确率</div>
            </div>
          </div>
        </MobileCard>

        {/* 成就展示 */}
        <MobileCard>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-yellow-600" />
            我的成就
          </h2>
          
          <div className="grid grid-cols-2 gap-3">
            {achievements.map((achievement) => (
              <div 
                key={achievement.id}
                className={`rounded-lg p-3 border-2 transition-all ${
                  achievement.unlocked
                    ? 'bg-green-50 border-green-200'
                    : 'bg-gray-100 border-gray-200 opacity-50'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={`
                    w-8 h-8 rounded-full flex items-center justify-center
                    ${achievement.unlocked ? 'bg-green-100 text-green-600' : 'bg-gray-200 text-gray-400'}
                  `}>
                    {achievement.icon}
                  </div>
                  <h3 className={`font-medium text-sm ${
                    achievement.unlocked ? 'text-gray-900' : 'text-gray-400'
                  }`}>
                    {achievement.title}
                  </h3>
                </div>
                <p className="text-xs text-gray-500">
                  {achievement.description}
                </p>
                {achievement.unlocked && achievement.unlockedAt && (
                  <p className="text-xs text-green-600 mt-1">
                    解锁于 {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        </MobileCard>

        {/* 功能菜单 */}
        <div className="space-y-2">
          <h2 className="text-lg font-semibold mb-3">功能设置</h2>
          
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={item.onClick}
              className={`
                w-full flex items-center justify-between p-4 rounded-lg border border-gray-200
                transition-all hover:shadow-md active:scale-95
                ${item.variant === 'error' ? 'hover:bg-red-50' : 'hover:bg-blue-50'}
              `}
            >
              <div className="flex items-center gap-3">
                <div className={`
                  w-10 h-10 rounded-lg flex items-center justify-center
                  ${item.variant === 'error' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}
                `}>
                  {item.icon}
                </div>
                <span className={`font-medium ${
                  item.variant === 'error' ? 'text-red-600' : 'text-gray-900'
                }`}>
                  {item.label}
                </span>
              </div>
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>

        {/* 版本信息 */}
        <div className="text-center text-xs text-gray-500">
          <p>智能学习助手 v1.0.0</p>
          <p className="mt-1">基于认知诊断的个性化学习系统</p>
        </div>

        {/* 底部间距 */}
        <div className="h-20" />
      </div>
      
      <BottomNavigation items={navItems} />
    </MobileLayout>
  )
}