'use client'

import { useState, useEffect } from 'react'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileCard } from '@/components/ui/cpa/MobileCard'
import { MobileButton } from '@/components/ui/cpa/MobileButton'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { 
  Bell, 
  BellRing, 
  BellOff,
  Clock,
  Calendar,
  Target,
  BookOpen,
  CheckCircle,
  Settings,
  Volume2,
  Vibrate,
  Smartphone,
  Coffee,
  Award,
  Loader2,
  Home,
  BarChart3,
  User
} from 'lucide-react'
import { notificationService } from '@/lib/services/notification-service'
import { studyPlanService } from '@/lib/services/study-plan'

interface NotificationSettings {
  studyReminders: boolean
  reminderTime: string
  reminderDays: number[]
  dailyGoal: boolean
  dailyGoalTime: number
  achievementAlerts: boolean
  mistakeReview: boolean
  soundEnabled: boolean
  vibrationEnabled: boolean
}

export default function NotificationsPage() {
  const [loading, setLoading] = useState(true)
  const [settings, setSettings] = useState<NotificationSettings>({
    studyReminders: true,
    reminderTime: '19:00',
    reminderDays: [1, 2, 3, 4, 5], // 周一到周五
    dailyGoal: true,
    dailyGoalTime: 60,
    achievementAlerts: true,
    mistakeReview: true,
    soundEnabled: true,
    vibrationEnabled: true
  })
  const [studyPlans, setStudyPlans] = useState<any[]>([])
  const [notificationHistory, setNotificationHistory] = useState<any[]>([])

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
    loadSettings()
    loadStudyPlans()
    loadNotificationHistory()
  }, [])

  const loadSettings = async () => {
    try {
      const savedSettings = localStorage.getItem('notification-settings')
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings))
      }
    } catch (error) {
      console.error('加载通知设置失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadStudyPlans = () => {
    try {
      const plans = studyPlanService.getAllPlans('current-user')
      setStudyPlans(plans.filter(p => p.status === 'active'))
    } catch (error) {
      console.error('加载学习计划失败:', error)
    }
  }

  const loadNotificationHistory = () => {
    try {
      const history = notificationService.getNotificationHistory()
      setNotificationHistory(history.slice(0, 10)) // 只显示最近10条
    } catch (error) {
      console.error('加载通知历史失败:', error)
    }
  }

  const updateSetting = (key: keyof NotificationSettings, value: any) => {
    const newSettings = { ...settings, [key]: value }
    setSettings(newSettings)
    localStorage.setItem('notification-settings', JSON.stringify(newSettings))
    
    // 实时应用设置
    notificationService.updateNotificationSettings(newSettings)
  }

  const requestNotificationPermission = async () => {
    try {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        alert('通知权限已授权')
      } else {
        alert('请在浏览器设置中允许通知权限')
      }
    } catch (error) {
      console.error('请求通知权限失败:', error)
    }
  }

  const testNotification = async () => {
    try {
      await notificationService.sendNotification({
        title: '测试通知',
        body: '这是一条测试通知消息',
        icon: '/icon-192x192.png',
        tag: 'test'
      })
    } catch (error) {
      console.error('发送测试通知失败:', error)
      alert('发送测试通知失败，请检查浏览器通知权限')
    }
  }

  const getDayName = (day: number) => {
    const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    return days[day]
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'study_reminder': return <Clock className="w-5 h-5" />
      case 'daily_goal': return <Target className="w-5 h-5" />
      case 'achievement': return <Award className="w-5 h-5" />
      case 'mistake_review': return <BookOpen className="w-5 h-5" />
      default: return <Bell className="w-5 h-5" />
    }
  }

  const getNotificationTypeName = (type: string) => {
    switch (type) {
      case 'study_reminder': return '学习提醒'
      case 'daily_goal': return '每日目标'
      case 'achievement': return '成就达成'
      case 'mistake_review': return '错题复习'
      default: return '其他通知'
    }
  }

  if (loading) {
    return (
      <MobileLayout title="通知设置">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
            <p className="text-gray-600">加载通知设置...</p>
          </div>
        </div>
      </MobileLayout>
    )
  }

  return (
    <MobileLayout title="通知设置">
      <div className="space-y-6">
        {/* 通知权限状态 */}
        <MobileCard>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Bell className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">通知权限</h3>
                <p className="text-sm text-gray-600">
                  {Notification.permission === 'granted' ? '已授权' : '未授权'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {Notification.permission === 'granted' ? (
                <CheckCircle className="w-5 h-5 text-green-600" />
              ) : (
                <MobileButton size="sm" onClick={requestNotificationPermission}>
                  授权
                </MobileButton>
              )}
            </div>
          </div>
        </MobileCard>

        {/* 学习提醒设置 */}
        <MobileCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">学习提醒</h3>
            <Clock className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">启用学习提醒</p>
                <p className="text-sm text-gray-600">在设定时间提醒学习</p>
              </div>
              <button
                onClick={() => updateSetting('studyReminders', !settings.studyReminders)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.studyReminders ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.studyReminders ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>

            {settings.studyReminders && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    提醒时间
                  </label>
                  <input
                    type="time"
                    value={settings.reminderTime}
                    onChange={(e) => updateSetting('reminderTime', e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    提醒日期
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                      <button
                        key={day}
                        onClick={() => {
                          const newDays = settings.reminderDays.includes(day)
                            ? settings.reminderDays.filter(d => d !== day)
                            : [...settings.reminderDays, day]
                          updateSetting('reminderDays', newDays)
                        }}
                        className={`p-2 text-xs rounded-lg transition-colors ${
                          settings.reminderDays.includes(day)
                            ? 'bg-blue-100 text-blue-800 border border-blue-300'
                            : 'bg-gray-100 text-gray-600 border border-gray-200'
                        }`}
                      >
                        {getDayName(day)}
                      </button>
                    ))}
                  </div>
                </div>

                {studyPlans.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      关联学习计划
                    </label>
                    <div className="space-y-2">
                      {studyPlans.slice(0, 3).map((plan) => (
                        <div key={plan.id} className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span className="text-sm text-gray-900">{plan.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </MobileCard>

        {/* 每日目标提醒 */}
        <MobileCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">每日目标</h3>
            <Target className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">目标完成提醒</p>
                <p className="text-sm text-gray-600">达成每日学习目标时通知</p>
              </div>
              <button
                onClick={() => updateSetting('dailyGoal', !settings.dailyGoal)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.dailyGoal ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.dailyGoal ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>

            {settings.dailyGoal && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  每日学习目标: {settings.dailyGoalTime}分钟
                </label>
                <input
                  type="range"
                  min="30"
                  max="240"
                  step="30"
                  value={settings.dailyGoalTime}
                  onChange={(e) => updateSetting('dailyGoalTime', Number(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>30分钟</span>
                  <span>4小时</span>
                </div>
              </div>
            )}
          </div>
        </MobileCard>

        {/* 其他通知设置 */}
        <MobileCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">其他通知</h3>
            <Settings className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">成就提醒</p>
                <p className="text-sm text-gray-600">获得新成就时通知</p>
              </div>
              <button
                onClick={() => updateSetting('achievementAlerts', !settings.achievementAlerts)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.achievementAlerts ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.achievementAlerts ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">错题复习提醒</p>
                <p className="text-sm text-gray-600">提醒复习错题本内容</p>
              </div>
              <button
                onClick={() => updateSetting('mistakeReview', !settings.mistakeReview)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.mistakeReview ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.mistakeReview ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>
          </div>
        </MobileCard>

        {/* 通知方式设置 */}
        <MobileCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">通知方式</h3>
            <Smartphone className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Volume2 className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="font-medium text-gray-900">声音提醒</p>
                  <p className="text-sm text-gray-600">播放提示音</p>
                </div>
              </div>
              <button
                onClick={() => updateSetting('soundEnabled', !settings.soundEnabled)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.soundEnabled ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.soundEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Vibrate className="w-5 h-5 text-gray-600" />
                <div>
                  <p className="font-medium text-gray-900">震动提醒</p>
                  <p className="text-sm text-gray-600">设备震动提示</p>
                </div>
              </div>
              <button
                onClick={() => updateSetting('vibrationEnabled', !settings.vibrationEnabled)}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.vibrationEnabled ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.vibrationEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>
          </div>
        </MobileCard>

        {/* 测试通知 */}
        <MobileButton
          onClick={testNotification}
          fullWidth
          className="flex items-center justify-center"
        >
          <BellRing className="w-5 h-5 mr-2" />
          发送测试通知
        </MobileButton>

        {/* 通知历史 */}
        <MobileCard>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">最近通知</h3>
            <Calendar className="w-5 h-5 text-gray-400" />
          </div>
          
          <div className="space-y-3">
            {notificationHistory.map((notification, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 text-sm">{notification.title}</h4>
                  <p className="text-xs text-gray-600 mt-1">{notification.body}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-gray-500">
                      {getNotificationTypeName(notification.type)}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(notification.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {notificationHistory.length === 0 && (
              <div className="text-center py-6">
                <BellOff className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600 text-sm">暂无通知记录</p>
              </div>
            )}
          </div>
        </MobileCard>

        {/* 底部间距 */}
        <div className="h-20" />
      </div>
      
      <BottomNavigation items={navItems} />
    </MobileLayout>
  )
}