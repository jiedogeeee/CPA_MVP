'use client'

import Link from 'next/link'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileButton } from '@/components/ui/MobileButton'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { BookOpen, BarChart3, User, Home, Brain, Target, TrendingUp } from 'lucide-react'

export default function HomePage() {
  const navItems = [
    {
      id: 'home',
      label: '首页',
      icon: <Home className="w-5 h-5" />,
      href: '/'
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

  return (
    <MobileLayout>
      <div className="p-4 space-y-6">
        {/* 欢迎区域 */}
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                智能学习助手
              </h1>
              <p className="text-text-secondary mt-1">
                基于认知诊断的个性化学习系统
              </p>
            </div>
            <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary" />
            </div>
          </div>
          
          {/* 今日学习概览 */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">12</div>
              <div className="text-xs text-text-secondary">已做题数</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-success">85%</div>
              <div className="text-xs text-text-secondary">正确率</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-warning">3</div>
              <div className="text-xs text-text-secondary">待干预</div>
            </div>
          </div>
        </div>

        {/* 快速操作 */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">快速开始</h2>
          
          <Link href="/practice">
            <MobileButton
              variant="primary"
              fullWidth
              className="flex items-center justify-between py-4"
            >
              <div className="flex items-center">
                <BookOpen className="w-5 h-5 mr-3" />
                <span>开始练习</span>
              </div>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </MobileButton>
          </Link>
        </div>

        {/* 功能特色 */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">智能特色</h2>
          
          <div className="grid gap-3">
            <div className="bg-white border border-border rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Target className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium">认知诊断</h3>
                  <p className="text-sm text-text-secondary mt-1">
                    识别学习模式，发现潜在问题
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-border rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Brain className="w-5 h-5 text-warning" />
                </div>
                <div>
                  <h3 className="font-medium">智能干预</h3>
                  <p className="text-sm text-text-secondary mt-1">
                    针对性概念重建，提升理解深度
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-border rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-success" />
                </div>
                <div>
                  <h3 className="font-medium">效果追踪</h3>
                  <p className="text-sm text-text-secondary mt-1">
                    量化进步，验证干预效果
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 最近学习 */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">最近学习</h2>
          
          <div className="bg-white border border-border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">一元二次方程</span>
              <span className="text-sm text-success">掌握度 85%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-success h-2 rounded-full" style={{ width: '85%' }}></div>
            </div>
            <p className="text-xs text-text-secondary mt-2">
              练习时间：2小时前
            </p>
          </div>
        </div>

        {/* 底部间距 */}
        <div className="h-20" />
      </div>
      
      <BottomNavigation items={navItems} />
    </MobileLayout>
  )
}