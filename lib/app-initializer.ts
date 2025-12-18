import { questionDataLoader } from './data/question-loader'
import { offlineSyncService } from './services/offline-sync'
import { notificationService } from './services/notification-service'

// 应用初始化器
export class AppInitializer {
  private static instance: AppInitializer
  private isInitialized = false

  private constructor() {}

  public static getInstance(): AppInitializer {
    if (!AppInitializer.instance) {
      AppInitializer.instance = new AppInitializer()
    }
    return AppInitializer.instance
  }

  // 初始化应用
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('应用已初始化')
      return
    }

    console.log('开始初始化CPA备考助手应用...')

    try {
      // 1. 加载专业题库数据
      await this.loadQuestionData()
      
      // 2. 初始化离线同步服务
      await this.initializeOfflineSync()
      
      // 3. 初始化通知服务
      await this.initializeNotifications()
      
      // 4. 检查和应用用户设置
      await this.applyUserSettings()
      
      // 5. 设置网络监听
      this.setupNetworkListeners()

      this.isInitialized = true
      console.log('CPA备考助手应用初始化完成 ✅')

    } catch (error) {
      console.error('应用初始化失败:', error)
      throw error
    }
  }

  // 加载题库数据
  private async loadQuestionData(): Promise<void> {
    console.log('📚 加载专业题库数据...')
    
    try {
      await questionDataLoader.loadAllData()
      const stats = questionDataLoader.getDataStats()
      console.log(`✅ 题库数据加载完成: ${stats.questions}道题目, ${stats.chapters}个章节`)
    } catch (error) {
      console.error('❌ 题库数据加载失败:', error)
      throw error
    }
  }

  // 初始化离线同步
  private async initializeOfflineSync(): Promise<void> {
    console.log('🔄 初始化离线同步服务...')
    
    try {
      // 设置网络监听
      offlineSyncService.setupNetworkListeners()
      
      // 启动自动同步
      offlineSyncService.startAutoSync()
      
      // 检查离线数据可用性
      const hasOfflineData = offlineSyncService.isOfflineDataAvailable()
      console.log(`✅ 离线同步服务初始化完成，离线数据可用: ${hasOfflineData}`)
    } catch (error) {
      console.error('❌ 离线同步服务初始化失败:', error)
      // 离线同步失败不影响应用正常运行
    }
  }

  // 初始化通知服务
  private async initializeNotifications(): Promise<void> {
    console.log('🔔 初始化通知服务...')
    
    try {
      // 检查通知权限
      const hasPermission = notificationService.hasNotificationPermission()
      console.log(`通知权限状态: ${hasPermission ? '已授权' : '未授权'}`)
      
      // 设置通知监听
      notificationService.setupScheduledNotifications()
      
      console.log('✅ 通知服务初始化完成')
    } catch (error) {
      console.error('❌ 通知服务初始化失败:', error)
      // 通知失败不影响应用正常运行
    }
  }

  // 应用用户设置
  private async applyUserSettings(): Promise<void> {
    console.log('⚙️ 应用用户设置...')
    
    try {
      // 这里可以加载和应用用户的个性化设置
      // 例如：主题、语言、学习偏好等
      
      console.log('✅ 用户设置应用完成')
    } catch (error) {
      console.error('❌ 用户设置应用失败:', error)
    }
  }

  // 设置网络监听
  private setupNetworkListeners(): void {
    if (typeof window === 'undefined') return

    console.log('🌐 设置网络状态监听...')
    
    // 监听网络状态变化
    window.addEventListener('online', () => {
      console.log('🟢 网络连接恢复')
      // 网络恢复时尝试同步数据
      offlineSyncService.processSyncQueue()
    })

    window.addEventListener('offline', () => {
      console.log('🔴 网络连接断开，进入离线模式')
    })

    // 监听页面可见性变化
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        console.log('👀 页面变为可见')
        // 页面可见时检查学习状态等
        this.onPageVisible()
      } else {
        console.log('👁️ 页面变为隐藏')
        this.onPageHidden()
      }
    })

    console.log('✅ 网络监听设置完成')
  }

  // 页面可见时的处理
  private onPageVisible(): void {
    // 可以在这里添加页面可见时的逻辑
    // 例如：检查学习提醒、更新统计数据等
  }

  // 页面隐藏时的处理
  private onPageHidden(): void {
    // 可以在这里添加页面隐藏时的逻辑
    // 例如：保存当前学习状态、暂停计时器等
  }

  // 检查应用是否已初始化
  isAppInitialized(): boolean {
    return this.isInitialized
  }

  // 获取初始化状态
  getInitializationStatus(): {
    initialized: boolean
    questionDataLoaded: boolean
    offlineSyncEnabled: boolean
    notificationsEnabled: boolean
    networkStatus: 'online' | 'offline' | 'unknown'
  } {
    return {
      initialized: this.isInitialized,
      questionDataLoaded: questionDataLoader.isDataLoaded(),
      offlineSyncEnabled: offlineSyncService.isOnline(),
      notificationsEnabled: notificationService.hasNotificationPermission(),
      networkStatus: typeof navigator !== 'undefined' && navigator.onLine ? 'online' : 
                    typeof navigator !== 'undefined' ? 'offline' : 'unknown'
    }
  }

  // 重置应用状态（用于调试）
  async reset(): Promise<void> {
    console.log('🔄 重置应用状态...')
    
    this.isInitialized = false
    
    // 清除本地存储（可选）
    // localStorage.clear()
    
    // 重新初始化
    await this.initialize()
  }

  // 获取应用诊断信息
  getDiagnostics(): {
    app: {
      initialized: boolean
      version: string
      userAgent: string
    }
    data: {
      questionsLoaded: boolean
      offlineDataAvailable: boolean
      storageUsage: any
    }
    services: {
      offlineSync: any
      notifications: any
    }
    network: {
      online: boolean
      connectionType: string
    }
  } {
    return {
      app: {
        initialized: this.isInitialized,
        version: '1.0.0', // 可以从package.json读取
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown'
      },
      data: {
        questionsLoaded: questionDataLoader.isDataLoaded(),
        offlineDataAvailable: offlineSyncService.isOfflineDataAvailable(),
        storageUsage: offlineSyncService.getStorageUsage()
      },
      services: {
        offlineSync: offlineSyncService.getSyncStatus(),
        notifications: notificationService.getNotificationStats()
      },
      network: {
        online: typeof navigator !== 'undefined' ? navigator.onLine : false,
        connectionType: 'unknown' // 可以通过Network API获取
      }
    }
  }
}

// 导出单例实例
export const appInitializer = AppInitializer.getInstance()