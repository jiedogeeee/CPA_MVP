/**
 * 移动端优化布局组件
 * 
 * 针对移动设备优化的布局组件，提供响应式设计和触摸友好的交互体验。
 */

'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { 
  Menu, 
  X, 
  Home, 
  BookOpen, 
  Brain, 
  BarChart3,
  Settings,
  User,
  Bell,
  Search
} from 'lucide-react'

interface MobileLayoutProps {
  children: React.ReactNode
  title?: string
  showBack?: boolean
  showSearch?: boolean
  showNotification?: boolean
  onBack?: () => void
  onSearch?: (query: string) => void
  rightAction?: React.ReactNode
  bottomNav?: boolean
}

const navigationItems = [
  { id: 'home', label: '首页', icon: Home, href: '/' },
  { id: 'practice', label: '练习', icon: BookOpen, href: '/practice' },
  { id: 'diagnosis', label: '诊断', icon: Brain, href: '/diagnosis-enhanced' },
  { id: 'dashboard', label: '分析', icon: BarChart3, href: '/dashboard' },
  { id: 'profile', label: '我的', icon: User, href: '/profile' }
]

export default function MobileLayout({
  children,
  title,
  showBack = false,
  showSearch = false,
  showNotification = true,
  onBack,
  onSearch,
  rightAction,
  bottomNav = true
}: MobileLayoutProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isScrolled, setIsScrolled] = useState(false)
  const [showBottomNav, setShowBottomNav] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      setIsScrolled(currentScrollY > 10)
      
      // 隐藏/显示底部导航
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setShowBottomNav(false)
      } else {
        setShowBottomNav(true)
      }
      
      setLastScrollY(currentScrollY)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [lastScrollY])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (onSearch && searchQuery.trim()) {
      onSearch(searchQuery.trim())
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {/* 顶部导航栏 */}
      <motion.header
        className={`fixed top-0 left-0 right-0 z-50 bg-white shadow-sm transition-shadow duration-300 ${
          isScrolled ? 'shadow-md' : ''
        }`}
        initial={{ y: 0 }}
        animate={{ y: 0 }}
      >
        <div className="flex items-center justify-between p-4 pb-2">
          {/* 左侧区域 */}
          <div className="flex items-center gap-3">
            {showBack ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                className="h-9 w-9"
              >
                <X className="h-5 w-5" />
              </Button>
            ) : (
              <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0">
                  <div className="flex h-full flex-col">
                    {/* 侧边栏头部 */}
                    <div className="border-b p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                          U
                        </div>
                        <div>
                          <h3 className="font-medium">用户名</h3>
                          <p className="text-sm text-muted-foreground">user@example.com</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* 导航菜单 */}
                    <nav className="flex-1 overflow-auto p-4">
                      <ul className="space-y-2">
                        {navigationItems.map((item) => {
                          const Icon = item.icon
                          return (
                            <li key={item.id}>
                              <a
                                href={item.href}
                                className="flex items-center gap-3 rounded-lg p-3 text-gray-700 transition-colors hover:bg-gray-100"
                                onClick={() => setIsMenuOpen(false)}
                              >
                                <Icon className="h-5 w-5" />
                                <span className="font-medium">{item.label}</span>
                              </a>
                            </li>
                          )
                        })}
                      </ul>
                    </nav>
                    
                    {/* 侧边栏底部 */}
                    <div className="border-t p-4">
                      <Button variant="ghost" className="w-full justify-start gap-2">
                        <Settings className="h-4 w-4" />
                        设置
                      </Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            )}
            
            {title && (
              <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
            )}
          </div>

          {/* 中间区域 - 搜索框 */}
          {showSearch && (
            <div className="flex-1 max-w-md mx-4">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索知识点、题目..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-full border border-gray-200 bg-gray-50 py-2 pl-10 pr-4 text-sm focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </form>
            </div>
          )}

          {/* 右侧区域 */}
          <div className="flex items-center gap-2">
            {showNotification && (
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Bell className="h-5 w-5" />
              </Button>
            )}
            {rightAction}
          </div>
        </div>
      </motion.header>

      {/* 主内容区域 */}
      <main className={`flex-1 overflow-auto transition-all duration-300 ${
        bottomNav ? 'mb-16' : 'mb-0'
      }`}>
        {children}
      </main>

      {/* 底部导航栏 */}
      <AnimatePresence>
        {bottomNav && bottomNav && (
          <motion.nav
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200"
          >
            <div className="flex items-center justify-around py-2">
              {navigationItems.map((item) => {
                const Icon = item.icon
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    className="flex flex-col items-center gap-1 p-2 text-gray-600 transition-colors hover:text-blue-600 active:text-blue-600"
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-xs">{item.label}</span>
                  </a>
                )
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  )
}