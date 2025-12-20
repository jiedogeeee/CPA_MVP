/**
 * PWA提供者组件
 * 
 * 处理PWA安装提示、离线状态检测和后台同步功能。
 */

'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { 
  Download, 
  Wifi, 
  WifiOff, 
  X, 
  RefreshCw,
  Smartphone,
  Monitor
} from 'lucide-react'

interface PWAContextType {
  isOnline: boolean
  isOffline: boolean
  isInstallable: boolean
  isInstalled: boolean
  installPrompt: any
  installApp: () => Promise<void>
  refreshCache: () => Promise<void>
  showToast: (message: string, options?: any) => void
}

const PWAContext = createContext<PWAContextType | undefined>(undefined)

export function usePWA() {
  const context = useContext(PWAContext)
  if (!context) {
    throw new Error('usePWA must be used within a PWAProvider')
  }
  return context
}

interface PWAProviderProps {
  children: ReactNode
}

export function PWAProvider({ children }: PWAProviderProps) {
  const [isOnline, setIsOnline] = useState(true)
  const [isOffline, setIsOffline] = useState(false)
  const [isInstallable, setIsInstallable] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [installPrompt, setInstallPrompt] = useState<any>(null)
  const [showInstallDialog, setShowInstallDialog] = useState(false)
  const [showOfflineToast, setShowOfflineToast] = useState(false)
  const [appRefreshed, setAppRefreshed] = useState(false)

  // 检测网络状态
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      setIsOffline(false)
      setShowOfflineToast(false)
    }
    
    const handleOffline = () => {
      setIsOnline(false)
      setIsOffline(true)
      setShowOfflineToast(true)
    }
    
    // 初始状态检测
    setIsOnline(navigator.onLine)
    setIsOffline(!navigator.onLine)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // 检测PWA安装状态
  useEffect(() => {
    // 检查是否已经安装
    const isStandalone = 
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone ||
      document.referrer.includes('android-app://')
    
    setIsInstalled(isStandalone)
    
    // 监听beforeinstallprompt事件
    const handleInstallPrompt = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e)
      setIsInstallable(true)
    }
    
    window.addEventListener('beforeinstallprompt', handleInstallPrompt)
    
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt)
    }
  }, [])

  // 检测应用更新
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('Service Worker registered with scope:', registration.scope)
          
          // 监听更新
          registration.addEventListener('updatefound', () => {
            const newWorker = registration.installing
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  setAppRefreshed(true)
                }
              })
            }
          })
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error)
        })
    }
  }, [])

  // 安装PWA
  const installApp = async () => {
    if (!installPrompt) return
    
    try {
      const result = await installPrompt.prompt()
      if (result.outcome === 'accepted') {
        setInstallPrompt(null)
        setIsInstallable(false)
        setShowInstallDialog(false)
      }
    } catch (error) {
      console.error('PWA installation failed:', error)
    }
  }

  // 刷新缓存
  const refreshCache = async () => {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration()
      if (registration) {
        registration.update()
      }
    }
  }

  // 显示Toast通知
  const showToast = (message: string, options: any = {}) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(message, {
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        ...options
      })
    }
  }

  const contextValue: PWAContextType = {
    isOnline,
    isOffline,
    isInstallable,
    isInstalled,
    installPrompt,
    installApp,
    refreshCache,
    showToast
  }

  return (
    <PWAContext.Provider value={contextValue}>
      {children}
      
      {/* 安装提示对话框 */}
      {isInstallable && !isInstalled && (
        <Dialog open={showInstallDialog} onOpenChange={setShowInstallDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Download className="h-5 w-5 text-blue-500" />
                安装应用
              </DialogTitle>
              <DialogDescription>
                将CPA智能学习助手安装到您的设备，享受更流畅的学习体验。
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-4 py-4">
                <div className="flex flex-col items-center">
                  <Smartphone className="h-8 w-8 text-blue-500 mb-2" />
                  <span className="text-sm text-muted-foreground">移动设备</span>
                </div>
                <div className="flex flex-col items-center">
                  <Monitor className="h-8 w-8 text-green-500 mb-2" />
                  <span className="text-sm text-muted-foreground">桌面设备</span>
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <p>安装后您将获得：</p>
                <ul className="ml-4 list-disc space-y-1 text-muted-foreground">
                  <li>离线学习支持</li>
                  <li>更快的加载速度</li>
                  <li>原生应用体验</li>
                  <li>学习提醒通知</li>
                </ul>
              </div>
              
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setShowInstallDialog(false)}>
                  暂不安装
                </Button>
                <Button onClick={installApp}>
                  <Download className="mr-2 h-4 w-4" />
                  安装应用
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
      
      {/* 安装提示横幅 */}
      {isInstallable && !isInstalled && !showInstallDialog && (
        <motion.div
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          className="fixed top-0 left-0 right-0 z-50 bg-blue-500 text-white p-3 shadow-lg"
        >
          <div className="mx-auto flex max-w-md items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              <span className="text-sm font-medium">安装CPA学习助手，享受离线学习体验</span>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                size="sm" 
                variant="secondary" 
                onClick={() => setShowInstallDialog(true)}
                className="bg-white/20 text-white hover:bg-white/30"
              >
                了解更多
              </Button>
              <Button 
                size="sm" 
                onClick={installApp}
                className="bg-white text-blue-600 hover:bg-blue-50"
              >
                安装
              </Button>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setIsInstallable(false)}
                className="ml-2 h-6 w-6 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      )}
      
      {/* 离线提示 */}
      <AnimatePresence>
        {isOffline && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed top-20 left-0 right-0 z-40 p-4"
          >
            <Card className="mx-auto max-w-md border-amber-200 bg-amber-50">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-amber-700">
                  <WifiOff className="h-5 w-5" />
                  离线模式
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <CardDescription className="text-amber-600">
                  您当前处于离线状态。您可以继续访问已缓存的学习内容，但部分功能可能受限。
                </CardDescription>
                <div className="mt-3 flex justify-center">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={refreshCache}
                    className="border-amber-300 text-amber-700 hover:bg-amber-100"
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    重试连接
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* 应用更新提示 */}
      <AnimatePresence>
        {appRefreshed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-20 left-0 right-0 z-40 p-4"
          >
            <Card className="mx-auto max-w-md border-blue-200 bg-blue-50">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-blue-700">
                  <RefreshCw className="h-5 w-5" />
                  应用更新
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <CardDescription className="text-blue-600">
                  应用有新版本可用，请刷新以获取最新功能和改进。
                </CardDescription>
                <div className="mt-3 flex justify-center">
                  <Button 
                    size="sm"
                    onClick={() => window.location.reload()}
                    className="bg-blue-600 text-white hover:bg-blue-700"
                  >
                    立即刷新
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </PWAContext.Provider>
  )
}

// 连接状态指示器组件
export function ConnectionIndicator() {
  const { isOnline, isOffline } = usePWA()
  
  return (
    <div className="fixed top-20 right-4 z-30">
      <AnimatePresence>
        {isOffline && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="flex items-center gap-2 rounded-full bg-amber-100 px-3 py-2 text-amber-800 shadow-md"
          >
            <WifiOff className="h-4 w-4" />
            <span className="text-sm font-medium">离线</span>
          </motion.div>
        )}
        {isOnline && !isOffline && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="flex items-center gap-2 rounded-full bg-green-100 px-3 py-2 text-green-800 shadow-md"
          >
            <Wifi className="h-4 w-4" />
            <span className="text-sm font-medium">在线</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}