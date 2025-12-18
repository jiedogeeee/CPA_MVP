import { ReminderSettings, Subject } from '@/lib/types/cpa'
import { questionBankService } from './question-bank'
import { studyPlanService } from './study-plan'

// 通知服务
export class NotificationService {
  private settings: ReminderSettings | null = null
  private notificationPermission: NotificationPermission = 'default'

  constructor() {
    this.loadSettings()
    this.initNotificationPermission()
    this.setupScheduledNotifications()
  }

  // 初始化通知权限
  private async initNotificationPermission(): Promise<void> {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      this.notificationPermission = Notification.permission
      
      if (this.notificationPermission === 'default') {
        this.requestNotificationPermission()
      }
    }
  }

  // 请求通知权限
  async requestNotificationPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      console.warn('当前浏览器不支持通知功能')
      return false
    }

    try {
      const permission = await Notification.requestPermission()
      this.notificationPermission = permission
      return permission === 'granted'
    } catch (error) {
      console.error('请求通知权限失败:', error)
      return false
    }
  }

  // 检查通知权限
  hasNotificationPermission(): boolean {
    return this.notificationPermission === 'granted'
  }

  // 设置提醒设置
  updateSettings(settings: Partial<ReminderSettings>): void {
    const currentSettings = this.getSettings()
    const newSettings = { ...currentSettings, ...settings }
    
    // 设置默认值
    if (newSettings.dailyReminderTime === undefined) {
      newSettings.dailyReminderTime = '19:00'
    }
    if (newSettings.reminderDays === undefined) {
      newSettings.reminderDays = [1, 2, 3, 4, 5] // 周一到周五
    }
    if (newSettings.breakReminderInterval === undefined) {
      newSettings.breakReminderInterval = 45 // 45分钟
    }
    if (newSettings.enablePushNotifications === undefined) {
      newSettings.enablePushNotifications = true
    }

    this.settings = newSettings
    this.saveSettings()
    this.rescheduleNotifications()
  }

  // 获取提醒设置
  getSettings(): ReminderSettings {
    if (this.settings) {
      return this.settings
    }

    const defaultSettings: ReminderSettings = {
      id: 'default',
      userId: 'current-user',
      enabled: true,
      dailyReminderTime: '19:00',
      reminderDays: [1, 2, 3, 4, 5], // 周一到周五
      breakReminderInterval: 45,
      enablePushNotifications: true
    }

    this.settings = defaultSettings
    return defaultSettings
  }

  // 发送即时通知
  async sendNotification(title: string, options: {
    body?: string
    icon?: string
    badge?: string
    tag?: string
    requireInteraction?: boolean
    actions?: Array<{
      action: string
      title: string
      icon?: string
    }>
    onClick?: () => void
    type?: string
  } = {}): Promise<boolean> {
    if (!this.hasNotificationPermission() || !this.settings?.enabled) {
      return false
    }

    try {
      const notification = new Notification(title, {
        body: options.body,
        icon: options.icon || '/icon-192x192.png',
        badge: options.badge || '/icon-192x192.png',
        tag: options.tag,
        requireInteraction: options.requireInteraction || false,
        actions: options.actions
      })

      if (options.onClick) {
        notification.onclick = options.onClick
      }

      // 记录通知历史
      this.recordNotification(title, options.body || '', options.type || 'other')

      // 自动关闭通知（如果不要求交互）
      if (!options.requireInteraction) {
        setTimeout(() => {
          notification.close()
        }, 5000)
      }

      return true
    } catch (error) {
      console.error('发送通知失败:', error)
      return false
    }
  }

  // 更新通知设置（兼容通知页面）
  updateNotificationSettings(settings: any): void {
    this.updateSettings({
      enabled: settings.studyReminders || settings.dailyGoal || settings.achievementAlerts || settings.mistakeReview,
      dailyReminderTime: settings.reminderTime || '19:00',
      reminderDays: settings.reminderDays || [1, 2, 3, 4, 5],
      enablePushNotifications: true,
      breakReminderInterval: 45
    })
  }

  // 启用学习提醒（兼容学习计划）
  async enableStudyReminders(planId: string): Promise<boolean> {
    try {
      return this.sendNotification('学习提醒已启用', {
        body: '您的学习计划提醒已设置，将按时提醒您学习',
        type: 'study_reminder'
      })
    } catch (error) {
      console.error('启用学习提醒失败:', error)
      return false
    }
  }

  // 发送学习提醒
  async sendStudyReminder(): Promise<boolean> {
    const today = new Date().getDay() // 0 = 周日, 1 = 周一, ...
    const settings = this.getSettings()
    
    if (!settings.enabled || !settings.reminderDays.includes(today)) {
      return false
    }

    // 获取今日学习任务
    const todayTasks = studyPlanService.getTodayTasks()
    const hasUncompletedTasks = todayTasks.some(task => !task.completed)

    let title = 'CPA学习提醒'
    let body = '今天还没有完成学习任务，开始学习吧！'
    let actions = []

    if (hasUncompletedTasks && todayTasks.length > 0) {
      const subjects = todayTasks.map(t => questionBankService.getSubjectName(t.subject))
      body = `今日学习：${subjects.join('、')}等科目`
      
      actions = [
        { action: 'start_study', title: '开始学习' },
        { action: 'view_plan', title: '查看计划' }
      ]
    }

    return this.sendNotification(title, {
      body,
      tag: 'daily_study_reminder',
      requireInteraction: true,
      actions,
      onClick: () => {
        // 点击通知时的处理
        if (actions.length > 0) {
          window.location.href = '/practice'
        }
      }
    })
  }

  // 发送休息提醒
  async sendBreakReminder(studyDuration: number): Promise<boolean> {
    const settings = this.getSettings()
    if (!settings.enabled || !this.hasNotificationPermission()) {
      return false
    }

    const title = '休息提醒'
    const body = `您已经连续学习${Math.floor(studyDuration / 60)}分钟，建议休息一下！`
    
    return this.sendNotification(title, {
      body,
      tag: 'break_reminder',
      actions: [
        { action: 'take_break', title: '休息5分钟' },
        { action: 'continue', title: '继续学习' }
      ]
    })
  }

  // 发送学习目标提醒
  async sendGoalReminder(): Promise<boolean> {
    const settings = this.getSettings()
    if (!settings.enabled) {
      return false
    }

    const currentPlan = studyPlanService.getCurrentPlan()
    if (!currentPlan) {
      return false
    }

    const planStats = studyPlanService.getPlanStats(currentPlan.id)
    if (!planStats) {
      return false
    }

    const progress = planStats.overallProgress
    const title = '学习进度提醒'
    let body = `当前学习进度：${progress.toFixed(1)}%`

    if (progress < 30) {
      body += '，需要加快学习节奏！'
    } else if (progress >= 80) {
      body += '，即将完成计划，加油！'
    } else {
      body += '，保持良好的学习状态！'
    }

    return this.sendNotification(title, {
      body,
      tag: 'progress_reminder'
    })
  }

  // 发送成就通知
  async sendAchievementNotification(achievement: {
    type: string
    title: string
    description: string
    icon?: string
  }): Promise<boolean> {
    const title = '🎉 学习成就'
    const body = `${achievement.title}: ${achievement.description}`
    
    return this.sendNotification(title, {
      body,
      tag: `achievement_${achievement.type}`,
      requireInteraction: true,
      actions: [
        { action: 'view_achievements', title: '查看成就' }
      ]
    })
  }

  // 发送错题复习提醒
  async sendMistakeReviewReminder(mistakeCount: number): Promise<boolean> {
    if (mistakeCount === 0) {
      return false
    }

    const title = '错题复习提醒'
    const body = `您有${mistakeCount}道错题需要复习，建议今日复习`

    return this.sendNotification(title, {
      body,
      tag: 'mistake_review',
      requireInteraction: true,
      actions: [
        { action: 'review_mistakes', title: '开始复习' },
        { action: 'later', title: '稍后提醒' }
      ]
    })
  }

  // 设置定时通知
  private setupScheduledNotifications(): void {
    if (typeof window === 'undefined') return

    // 检查每日学习提醒
    this.scheduleDailyReminder()

    // 每小时检查一次学习状态
    setInterval(() => {
      this.checkStudyStatus()
    }, 60 * 1000)

    // 每30分钟检查一次学习提醒
    setInterval(() => {
      this.checkAndSendReminders()
    }, 30 * 60 * 1000)
  }

  // 设置每日提醒
  private scheduleDailyReminder(): void {
    const settings = this.getSettings()
    if (!settings.enabled) return

    const [hours, minutes] = settings.dailyReminderTime.split(':').map(Number)
    
    const now = new Date()
    const reminderTime = new Date()
    reminderTime.setHours(hours, minutes, 0, 0)

    // 如果今天的提醒时间已过，设置为明天
    if (reminderTime <= now) {
      reminderTime.setDate(reminderTime.getDate() + 1)
    }

    const timeUntilReminder = reminderTime.getTime() - now.getTime()
    
    setTimeout(() => {
      this.sendStudyReminder()
      // 设置明天同一时间的提醒
      this.scheduleDailyReminder()
    }, timeUntilReminder)
  }

  // 检查学习状态
  private checkStudyStatus(): void {
    const settings = this.getSettings()
    if (!settings.enabled) return

    // 这里应该检查用户是否正在学习
    // 简化实现，假设用户在学习
    const isCurrentlyStudying = document.visibilityState === 'visible'
    
    if (isCurrentlyStudying) {
      // 可以发送休息提醒
      // this.sendBreakReminder(studyDuration)
    }
  }

  // 检查并发送各种提醒
  private async checkAndSendReminders(): Promise<void> {
    const settings = this.getSettings()
    if (!settings.enabled) return

    // 检查是否需要发送目标提醒
    const now = new Date()
    const hour = now.getHours()
    
    if (hour === 12 || hour === 20) { // 中午12点和晚上8点
      await this.sendGoalReminder()
    }
  }

  // 重新安排通知
  private rescheduleNotifications(): void {
    // 重新设置定时器
    this.setupScheduledNotifications()
  }

  // 取消所有通知
  cancelAllNotifications(): void {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      // 关闭所有由这个域创建的通知
      Notification.getNotifications().forEach(notification => {
        notification.close()
      })
    }
  }

  // 获取通知历史
  getNotificationHistory(): Array<{
    id: string
    title: string
    body: string
    timestamp: Date
    type: string
    read: boolean
  }> {
    try {
      const history = localStorage.getItem('cpa_notification_history')
      if (history) {
        return JSON.parse(history).map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp)
        }))
      }
    } catch (error) {
      console.error('读取通知历史失败:', error)
    }
    return []
  }

  // 记录通知历史
  private recordNotification(title: string, body: string, type: string): void {
    try {
      const history = this.getNotificationHistory()
      const newRecord = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title,
        body,
        timestamp: new Date(),
        type,
        read: false
      }

      history.push(newRecord)
      
      // 只保留最近100条记录
      if (history.length > 100) {
        history.splice(0, history.length - 100)
      }

      localStorage.setItem('cpa_notification_history', JSON.stringify(history))
    } catch (error) {
      console.error('记录通知历史失败:', error)
    }
  }

  // 标记通知为已读
  markNotificationAsRead(notificationId: string): boolean {
    try {
      const history = this.getNotificationHistory()
      const notification = history.find(n => n.id === notificationId)
      if (notification) {
        notification.read = true
        localStorage.setItem('cpa_notification_history', JSON.stringify(history))
        return true
      }
    } catch (error) {
      console.error('标记通知已读失败:', error)
    }
    return false
  }

  // 清除通知历史
  clearNotificationHistory(): void {
    try {
      localStorage.removeItem('cpa_notification_history')
    } catch (error) {
      console.error('清除通知历史失败:', error)
    }
  }

  // 保存设置
  private saveSettings(): void {
    if (!this.settings) return
    
    try {
      localStorage.setItem('cpa_reminder_settings', JSON.stringify(this.settings))
    } catch (error) {
      console.error('保存提醒设置失败:', error)
    }
  }

  // 加载设置
  private loadSettings(): void {
    try {
      const data = localStorage.getItem('cpa_reminder_settings')
      if (data) {
        this.settings = JSON.parse(data)
      }
    } catch (error) {
      console.error('加载提醒设置失败:', error)
    }
  }

  // 测试通知功能
  async testNotification(): Promise<boolean> {
    return this.sendNotification('测试通知', {
      body: '这是一条测试通知，如果您看到这条消息，说明通知功能正常工作。',
      tag: 'test_notification',
      actions: [
        { action: 'ok', title: '好的' }
      ]
    })
  }

  // 获取通知统计
  getNotificationStats(): {
    totalSent: number
    totalRead: number
    byType: Record<string, number>
    recentNotifications: Array<{
      title: string
      timestamp: Date
      type: string
    }>
  } {
    const history = this.getNotificationHistory()
    const totalSent = history.length
    const totalRead = history.filter(n => n.read).length

    const byType: Record<string, number> = {}
    history.forEach(notification => {
      byType[notification.type] = (byType[notification.type] || 0) + 1
    })

    const recentNotifications = history
      .slice(-10)
      .reverse()
      .map(n => ({
        title: n.title,
        timestamp: n.timestamp,
        type: n.type
      }))

    return {
      totalSent,
      totalRead,
      byType,
      recentNotifications
    }
  }
}

// 单例实例
export const notificationService = new NotificationService()