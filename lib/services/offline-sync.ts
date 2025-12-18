import { 
  OfflineData, 
  Question, 
  StudyProgress, 
  MistakeRecord,
  KnowledgeReference
} from '@/lib/types/cpa'
import { questionBankService } from './question-bank'
import { progressTrackerService } from './progress-tracker'
import { mistakeBookService } from './mistake-book'
import { knowledgeReferenceService } from './knowledge-reference'

// 离线数据和同步服务
export class OfflineSyncService {
  private readonly STORAGE_KEYS = {
    OFFLINE_DATA: 'cpa_offline_data',
    SYNC_QUEUE: 'cpa_sync_queue',
    LAST_SYNC: 'cpa_last_sync',
    SYNC_SETTINGS: 'cpa_sync_settings'
  }

  private syncQueue: Array<{
    id: string
    type: 'progress' | 'mistake' | 'bookmark' | 'note'
    data: any
    timestamp: number
    retryCount: number
  }> = []

  constructor() {
    this.loadSyncQueue()
  }

  // 检查在线状态
  isOnline(): boolean {
    return typeof navigator !== 'undefined' && navigator.onLine
  }

  // 获取同步设置
  getSyncSettings(): {
    autoSync: boolean
    wifiOnly: boolean
    syncInterval: number // 分钟
    maxRetries: number
  } {
    try {
      const settings = localStorage.getItem(this.STORAGE_KEYS.SYNC_SETTINGS)
      return settings ? JSON.parse(settings) : {
        autoSync: true,
        wifiOnly: false,
        syncInterval: 30,
        maxRetries: 3
      }
    } catch (error) {
      console.error('读取同步设置失败:', error)
      return {
        autoSync: true,
        wifiOnly: false,
        syncInterval: 30,
        maxRetries: 3
      }
    }
  }

  // 更新同步设置
  updateSyncSettings(settings: Partial<{
    autoSync: boolean
    wifiOnly: boolean
    syncInterval: number
    maxRetries: number
  }>): void {
    try {
      const currentSettings = this.getSyncSettings()
      const newSettings = { ...currentSettings, ...settings }
      localStorage.setItem(this.STORAGE_KEYS.SYNC_SETTINGS, JSON.stringify(newSettings))
    } catch (error) {
      console.error('保存同步设置失败:', error)
    }
  }

  // 准备离线数据
  async prepareOfflineData(subjects?: string[]): Promise<void> {
    try {
      console.log('开始准备离线数据...')
      
      const offlineData: OfflineData = {
        questions: [],
        progress: [],
        mistakes: [],
        lastSyncAt: new Date()
      }

      // 获取题目数据
      if (subjects && subjects.length > 0) {
        for (const subject of subjects) {
          const questions = await questionBankService.getQuestions({
            subject: subject as any,
            limit: 200 // 每个科目最多200题
          })
          offlineData.questions.push(...questions)
        }
      } else {
        // 获取所有科目的部分题目
        const allSubjects = questionBankService.getSubjects()
        for (const subject of allSubjects) {
          const questions = await questionBankService.getQuestions({
            subject,
            limit: 100 // 每个科目最多100题
          })
          offlineData.questions.push(...questions)
        }
      }

      // 获取学习进度
      offlineData.progress = progressTrackerService.exportProgress()

      // 获取错题记录
      offlineData.mistakes = mistakeBookService.exportMistakes()

      // 保存离线数据
      localStorage.setItem(this.STORAGE_KEYS.OFFLINE_DATA, JSON.stringify(offlineData))
      
      console.log(`离线数据准备完成: ${offlineData.questions.length}题, ${offlineData.progress.length}进度, ${offlineData.mistakes.length}错题`)
    } catch (error) {
      console.error('准备离线数据失败:', error)
      throw error
    }
  }

  // 获取离线数据
  getOfflineData(): OfflineData | null {
    try {
      const data = localStorage.getItem(this.STORAGE_KEYS.OFFLINE_DATA)
      if (data) {
        const offlineData = JSON.parse(data)
        return {
          ...offlineData,
          lastSyncAt: new Date(offlineData.lastSyncAt)
        }
      }
    } catch (error) {
      console.error('读取离线数据失败:', error)
    }
    return null
  }

  // 检查离线数据是否可用
  isOfflineDataAvailable(): boolean {
    const data = this.getOfflineData()
    return data && data.questions.length > 0
  }

  // 添加到同步队列
  addToSyncQueue(type: 'progress' | 'mistake' | 'bookmark' | 'note', data: any): void {
    const queueItem = {
      id: `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      data,
      timestamp: Date.now(),
      retryCount: 0
    }

    this.syncQueue.push(queueItem)
    this.saveSyncQueue()

    // 如果在线且启用自动同步，尝试立即同步
    if (this.isOnline() && this.getSyncSettings().autoSync) {
      this.processSyncQueue()
    }
  }

  // 处理同步队列
  async processSyncQueue(): Promise<void> {
    if (!this.isOnline()) {
      console.log('离线状态，跳过同步')
      return
    }

    const settings = this.getSyncSettings()
    const maxRetries = settings.maxRetries

    // 过滤出需要重试的项目
    const itemsToSync = this.syncQueue.filter(item => item.retryCount < maxRetries)
    
    if (itemsToSync.length === 0) {
      console.log('没有需要同步的数据')
      return
    }

    console.log(`开始同步 ${itemsToSync.length} 项数据`)

    for (const item of itemsToSync) {
      try {
        await this.syncItem(item)
        
        // 同步成功，从队列中移除
        const index = this.syncQueue.findIndex(q => q.id === item.id)
        if (index > -1) {
          this.syncQueue.splice(index, 1)
        }
      } catch (error) {
        console.error(`同步失败 ${item.id}:`, error)
        
        // 增加重试次数
        item.retryCount++
        
        // 如果重试次数超过限制，标记为失败
        if (item.retryCount >= maxRetries) {
          console.error(`同步失败，达到最大重试次数: ${item.id}`)
        }
      }
    }

    this.saveSyncQueue()
    this.updateLastSyncTime()
  }

  // 同步单个项目
  private async syncItem(item: any): Promise<void> {
    // 这里应该调用实际的API进行同步
    // 现在模拟API调用
    
    switch (item.type) {
      case 'progress':
        // 同步学习进度
        await this.syncProgress(item.data)
        break
      case 'mistake':
        // 同步错题记录
        await this.syncMistake(item.data)
        break
      case 'bookmark':
        // 同步收藏
        await this.syncBookmark(item.data)
        break
      case 'note':
        // 同步笔记
        await this.syncNote(item.data)
        break
    }
  }

  // 模拟API调用 - 实际项目中应该是真实的API
  private async syncProgress(data: any): Promise<void> {
    console.log('同步学习进度:', data)
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 100))
    
    // 模拟可能的失败（10%概率）
    if (Math.random() < 0.1) {
      throw new Error('网络错误')
    }
  }

  private async syncMistake(data: any): Promise<void> {
    console.log('同步错题记录:', data)
    await new Promise(resolve => setTimeout(resolve, 150))
    
    if (Math.random() < 0.1) {
      throw new Error('网络错误')
    }
  }

  private async syncBookmark(data: any): Promise<void> {
    console.log('同步收藏:', data)
    await new Promise(resolve => setTimeout(resolve, 80))
    
    if (Math.random() < 0.1) {
      throw new Error('网络错误')
    }
  }

  private async syncNote(data: any): Promise<void> {
    console.log('同步笔记:', data)
    await new Promise(resolve => setTimeout(resolve, 80))
    
    if (Math.random() < 0.1) {
      throw new Error('网络错误')
    }
  }

  // 手动同步
  async manualSync(): Promise<{
    success: boolean
    syncedItems: number
    failedItems: number
    error?: string
  }> {
    try {
      if (!this.isOnline()) {
        return {
          success: false,
          syncedItems: 0,
          failedItems: 0,
          error: '网络连接不可用'
        }
      }

      const initialQueueLength = this.syncQueue.length
      await this.processSyncQueue()
      const finalQueueLength = this.syncQueue.length
      
      const syncedItems = initialQueueLength - finalQueueLength
      const failedItems = this.syncQueue.filter(item => 
        item.retryCount >= this.getSyncSettings().maxRetries
      ).length

      return {
        success: true,
        syncedItems,
        failedItems
      }
    } catch (error) {
      return {
        success: false,
        syncedItems: 0,
        failedItems: this.syncQueue.length,
        error: error instanceof Error ? error.message : '未知错误'
      }
    }
  }

  // 获取同步状态
  getSyncStatus(): {
    isOnline: boolean
    lastSyncTime: Date | null
    queueLength: number
    pendingItems: number
    failedItems: number
    offlineDataAvailable: boolean
    offlineDataSize: number
  } {
    const lastSyncData = localStorage.getItem(this.STORAGE_KEYS.LAST_SYNC)
    const lastSyncTime = lastSyncData ? new Date(lastSyncData) : null
    
    const pendingItems = this.syncQueue.filter(item => 
      item.retryCount < this.getSyncSettings().maxRetries
    ).length
    
    const failedItems = this.syncQueue.filter(item => 
      item.retryCount >= this.getSyncSettings().maxRetries
    ).length

    const offlineData = this.getOfflineData()
    const offlineDataSize = offlineData ? 
      JSON.stringify(offlineData).length : 0

    return {
      isOnline: this.isOnline(),
      lastSyncTime,
      queueLength: this.syncQueue.length,
      pendingItems,
      failedItems,
      offlineDataAvailable: this.isOfflineDataAvailable(),
      offlineDataSize
    }
  }

  // 清理同步队列中的失败项目
  clearFailedItems(): number {
    const maxRetries = this.getSyncSettings().maxRetries
    const failedItems = this.syncQueue.filter(item => item.retryCount >= maxRetries)
    
    this.syncQueue = this.syncQueue.filter(item => item.retryCount < maxRetries)
    this.saveSyncQueue()
    
    return failedItems.length
  }

  // 清空所有离线数据
  clearOfflineData(): void {
    localStorage.removeItem(this.STORAGE_KEYS.OFFLINE_DATA)
    console.log('离线数据已清空')
  }

  // 更新最后同步时间
  private updateLastSyncTime(): void {
    try {
      localStorage.setItem(this.STORAGE_KEYS.LAST_SYNC, new Date().toISOString())
    } catch (error) {
      console.error('更新最后同步时间失败:', error)
    }
  }

  // 保存同步队列
  private saveSyncQueue(): void {
    try {
      localStorage.setItem(this.STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(this.syncQueue))
    } catch (error) {
      console.error('保存同步队列失败:', error)
    }
  }

  // 加载同步队列
  private loadSyncQueue(): void {
    try {
      const data = localStorage.getItem(this.STORAGE_KEYS.SYNC_QUEUE)
      if (data) {
        this.syncQueue = JSON.parse(data)
      }
    } catch (error) {
      console.error('加载同步队列失败:', error)
      this.syncQueue = []
    }
  }

  // 设置网络状态监听
  setupNetworkListeners(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        console.log('网络连接恢复')
        if (this.getSyncSettings().autoSync) {
          this.processSyncQueue()
        }
      })

      window.addEventListener('offline', () => {
        console.log('网络连接断开，进入离线模式')
      })
    }
  }

  // 自动同步检查
  startAutoSync(): void {
    const settings = this.getSyncSettings()
    if (!settings.autoSync) return

    setInterval(() => {
      if (this.isOnline() && this.syncQueue.length > 0) {
        this.processSyncQueue()
      }
    }, settings.syncInterval * 60 * 1000) // 转换为毫秒
  }

  // 估算离线存储空间使用情况
  getStorageUsage(): {
    used: number
    available: number
    percentage: number
    breakdown: Record<string, number>
  } {
    const breakdown: Record<string, number> = {}
    let total = 0

    // 计算各项存储使用量
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith('cpa_')) {
        const value = localStorage.getItem(key)
        const size = value ? value.length * 2 : 0 // UTF-16 字符
        breakdown[key] = size
        total += size
      }
    }

    // 估算可用空间（localStorage 通常限制5-10MB）
    const estimated = 5 * 1024 * 1024 // 5MB
    const available = estimated - total
    const percentage = (total / estimated) * 100

    return {
      used: total,
      available: Math.max(0, available),
      percentage: Math.min(100, percentage),
      breakdown
    }
  }
}

// 单例实例
export const offlineSyncService = new OfflineSyncService()