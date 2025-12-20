/**
 * 性能监控服务
 * 
 * 提供实时性能监控、分析和优化建议，
 * 确保应用的最佳性能表现。
 */

import { PerformanceMetrics as LearningPerformanceMetrics } from './feedback-loop'
import { TestUtils } from '../testing/test-config'

export interface PerformanceMetrics {
  pageLoad: PageLoadMetrics
  apiResponse: ApiResponseMetrics
  userInteraction: UserInteractionMetrics
  resourceLoading: ResourceLoadingMetrics
  memoryUsage: MemoryMetrics
  batteryImpact: BatteryImpactMetrics
}

export interface PageLoadMetrics {
  domContentLoaded: number
  loadComplete: number
  firstContentfulPaint: number
  largestContentfulPaint: number
  firstInputDelay: number
  cumulativeLayoutShift: number
}

export interface ApiResponseMetrics {
  endpoint: string
  method: string
  status: number
  duration: number
  size: number
  cacheHit: boolean
}

export interface UserInteractionMetrics {
  type: 'click' | 'scroll' | 'input' | 'navigation'
  timestamp: number
  responseTime: number
  target: string
}

export interface ResourceLoadingMetrics {
  type: 'script' | 'style' | 'image' | 'font'
  url: string
  duration: number
  size: number
  cached: boolean
}

export interface MemoryMetrics {
  usedJSHeapSize: number
  totalJSHeapSize: number
  jsHeapSizeLimit: number
  memoryPressure: 'low' | 'medium' | 'high'
}

export interface BatteryImpactMetrics {
  cpuUsage: number
  networkActivity: number
  animationFrames: number
  impactScore: number
}

export interface PerformanceReport {
  timestamp: Date
  sessionId: string
  page: string
  metrics: PerformanceMetrics
  issues: PerformanceIssue[]
  recommendations: OptimizationRecommendation[]
  overallScore: number
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
}

export interface PerformanceIssue {
  type: 'slow_page_load' | 'slow_api_response' | 'memory_leak' | 'layout_shift' | 'blocking_script'
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  location: string
  value?: number
  threshold?: number
}

export interface OptimizationRecommendation {
  category: 'frontend' | 'backend' | 'infrastructure'
  priority: 'low' | 'medium' | 'high'
  title: string
  description: string
  impact: string
  effort: 'low' | 'medium' | 'high'
  implementation: string[]
}

export class PerformanceMonitor {
  private static instance: PerformanceMonitor
  private observers: PerformanceObserver[] = []
  private metrics: PerformanceMetrics
  private reports: PerformanceReport[] = []
  private isRecording: boolean = false
  private startTime: number = 0
  private sessionId: string
  private apiRequests: ApiResponseMetrics[] = []
  private userInteractions: UserInteractionMetrics[] = []
  private resourceLoads: ResourceLoadingMetrics[] = []

  constructor() {
    this.metrics = this.initializeMetrics()
    this.sessionId = this.generateSessionId()
  }

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor()
    }
    return PerformanceMonitor.instance
  }

  /**
   * 初始化性能指标
   */
  private initializeMetrics(): PerformanceMetrics {
    return {
      pageLoad: {
        domContentLoaded: 0,
        loadComplete: 0,
        firstContentfulPaint: 0,
        largestContentfulPaint: 0,
        firstInputDelay: 0,
        cumulativeLayoutShift: 0
      },
      apiResponse: {
        endpoint: '',
        method: '',
        status: 0,
        duration: 0,
        size: 0,
        cacheHit: false
      },
      userInteraction: {
        type: 'click',
        timestamp: 0,
        responseTime: 0,
        target: ''
      },
      resourceLoading: {
        type: 'script',
        url: '',
        duration: 0,
        size: 0,
        cached: false
      },
      memoryUsage: {
        usedJSHeapSize: 0,
        totalJSHeapSize: 0,
        jsHeapSizeLimit: 0,
        memoryPressure: 'low'
      },
      batteryImpact: {
        cpuUsage: 0,
        networkActivity: 0,
        animationFrames: 0,
        impactScore: 0
      }
    }
  }

  /**
   * 生成会话ID
   */
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * 开始性能监控
   */
  startMonitoring(): void {
    if (this.isRecording) return
    
    this.isRecording = true
    this.startTime = Date.now()
    
    // 设置页面加载监控
    this.setupPageLoadMonitoring()
    
    // 设置API请求监控
    this.setupApiMonitoring()
    
    // 设置用户交互监控
    this.setupUserInteractionMonitoring()
    
    // 设置资源加载监控
    this.setupResourceLoadingMonitoring()
    
    // 设置内存使用监控
    this.setupMemoryMonitoring()
    
    // 设置电池影响监控
    this.setupBatteryImpactMonitoring()
    
    console.log(`Performance monitoring started for session: ${this.sessionId}`)
  }

  /**
   * 停止性能监控
   */
  stopMonitoring(): void {
    if (!this.isRecording) return
    
    this.isRecording = false
    
    // 停止所有观察者
    this.observers.forEach(observer => observer.disconnect())
    this.observers = []
    
    console.log(`Performance monitoring stopped for session: ${this.sessionId}`)
  }

  /**
   * 设置页面加载监控
   */
  private setupPageLoadMonitoring(): void {
    if (typeof window === 'undefined' || !window.performance) return
    
    // 监听页面加载事件
    window.addEventListener('load', () => {
      const navigation = window.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      
      if (navigation) {
        this.metrics.pageLoad = {
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.navigationStart,
          loadComplete: navigation.loadEventEnd - navigation.navigationStart,
          firstContentfulPaint: navigation.loadEventEnd - navigation.navigationStart, // 简化处理
          largestContentfulPaint: navigation.loadEventEnd - navigation.navigationStart, // 简化处理
          firstInputDelay: 0, // 需要其他方式获取
          cumulativeLayoutShift: 0 // 需要其他方式获取
        }
      }
    })
    
    // 使用PerformanceObserver监控paint指标
    if ('PerformanceObserver' in window) {
      try {
        const paintObserver = new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            if (entry.name === 'first-contentful-paint') {
              this.metrics.pageLoad.firstContentfulPaint = entry.startTime
            }
            if (entry.name === 'largest-contentful-paint') {
              this.metrics.pageLoad.largestContentfulPaint = entry.startTime
            }
          }
        })
        
        paintObserver.observe({ entryTypes: ['paint'] })
        this.observers.push(paintObserver)
      } catch (error) {
        console.error('Error setting up paint observer:', error)
      }
    }
  }

  /**
   * 设置API请求监控
   */
  private setupApiMonitoring(): void {
    // 拦截fetch请求
    const originalFetch = window.fetch
    
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const startTime = Date.now()
      const url = typeof input === 'string' ? input : input.url
      const method = init?.method || 'GET'
      
      try {
        const response = await originalFetch(input, init)
        const endTime = Date.now()
        const duration = endTime - startTime
        
        // 只监控API请求
        if (url.includes('/api/')) {
          const apiMetrics: ApiResponseMetrics = {
            endpoint: url,
            method,
            status: response.status,
            duration,
            size: parseInt(response.headers.get('content-length') || '0'),
            cacheHit: response.headers.get('x-cache') === 'HIT'
          }
          
          this.apiRequests.push(apiMetrics)
          this.metrics.apiResponse = apiMetrics
        }
        
        return response
      } catch (error) {
        const endTime = Date.now()
        const duration = endTime - startTime
        
        const apiMetrics: ApiResponseMetrics = {
          endpoint: url,
          method,
          status: 0,
          duration,
          size: 0,
          cacheHit: false
        }
        
        this.apiRequests.push(apiMetrics)
        this.metrics.apiResponse = apiMetrics
        
        throw error
      }
    }
  }

  /**
   * 设置用户交互监控
   */
  private setupUserInteractionMonitoring(): void {
    if (typeof document === 'undefined') return
    
    // 监听点击事件
    document.addEventListener('click', (event) => {
      const interactionTime = Date.now()
      
      // 计算响应时间（简化处理）
      const responseTime = 0 // 需要更复杂的逻辑来计算
      
      const userInteraction: UserInteractionMetrics = {
        type: 'click',
        timestamp: interactionTime,
        responseTime,
        target: (event.target as Element).tagName.toLowerCase()
      }
      
      this.userInteractions.push(userInteraction)
      this.metrics.userInteraction = userInteraction
    })
    
    // 监听滚动事件
    document.addEventListener('scroll', () => {
      const interactionTime = Date.now()
      
      const userInteraction: UserInteractionMetrics = {
        type: 'scroll',
        timestamp: interactionTime,
        responseTime: 0,
        target: 'window'
      }
      
      this.userInteractions.push(userInteraction)
      this.metrics.userInteraction = userInteraction
    })
  }

  /**
   * 设置资源加载监控
   */
  private setupResourceLoadingMonitoring(): void {
    if (typeof window === 'undefined' || !window.performance) return
    
    // 使用PerformanceObserver监控资源加载
    if ('PerformanceObserver' in window) {
      try {
        const resourceObserver = new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            const resource = entry as PerformanceResourceTiming
            
            // 只监控特定类型的资源
            const resourceTypes: Array<ResourceLoadingMetrics['type']> = ['script', 'style', 'image', 'font']
            const resourceType = resource.initiatorType as any
            
            if (resourceTypes.includes(resourceType)) {
              const resourceMetrics: ResourceLoadingMetrics = {
                type: resourceType,
                url: resource.name,
                duration: resource.duration,
                size: resource.transferSize,
                cached: resource.transferSize === 0 && resource.duration < 10
              }
              
              this.resourceLoads.push(resourceMetrics)
              this.metrics.resourceLoading = resourceMetrics
            }
          }
        })
        
        resourceObserver.observe({ entryTypes: ['resource'] })
        this.observers.push(resourceObserver)
      } catch (error) {
        console.error('Error setting up resource observer:', error)
      }
    }
  }

  /**
   * 设置内存使用监控
   */
  private setupMemoryMonitoring(): void {
    if (typeof window === 'undefined' || !window.performance) return
    
    // 定期检查内存使用情况
    const checkMemoryUsage = () => {
      if ('memory' in window.performance) {
        const memory = (window.performance as any).memory
        
        let memoryPressure: 'low' | 'medium' | 'high' = 'low'
        const usedRatio = memory.usedJSHeapSize / memory.jsHeapSizeLimit
        
        if (usedRatio > 0.8) {
          memoryPressure = 'high'
        } else if (usedRatio > 0.6) {
          memoryPressure = 'medium'
        }
        
        this.metrics.memoryUsage = {
          usedJSHeapSize: memory.usedJSHeapSize,
          totalJSHeapSize: memory.totalJSHeapSize,
          jsHeapSizeLimit: memory.jsHeapSizeLimit,
          memoryPressure
        }
      }
    }
    
    // 每5秒检查一次
    setInterval(checkMemoryUsage, 5000)
  }

  /**
   * 设置电池影响监控
   */
  private setupBatteryImpactMonitoring(): void {
    if (typeof window === 'undefined') return
    
    // 监控动画帧率
    let frameCount = 0
    let lastTime = Date.now()
    
    const measureFrameRate = () => {
      frameCount++
      const currentTime = Date.now()
      
      if (currentTime - lastTime >= 1000) {
        const animationFrames = frameCount
        frameCount = 0
        lastTime = currentTime
        
        // 计算CPU使用率（简化处理）
        const cpuUsage = Math.min(100, animationFrames * 3) // 假设每帧消耗3ms CPU时间
        
        // 计算网络活动（简化处理）
        const networkActivity = this.apiRequests.filter(req => 
          Date.now() - req.duration < 60000 // 最近1分钟内的请求
        ).length
        
        // 计算影响评分
        const impactScore = (cpuUsage * 0.4) + (networkActivity * 2) + (animationFrames * 0.2)
        
        this.metrics.batteryImpact = {
          cpuUsage,
          networkActivity,
          animationFrames,
          impactScore
        }
      }
    }
    
    // 使用requestAnimationFrame监控帧率
    const animate = () => {
      measureFrameRate()
      requestAnimationFrame(animate)
    }
    
    requestAnimationFrame(animate)
  }

  /**
   * 生成性能报告
   */
  generateReport(page: string): PerformanceReport {
    const issues = this.detectPerformanceIssues()
    const recommendations = this.generateOptimizationRecommendations(issues)
    const overallScore = this.calculateOverallScore(issues)
    const grade = this.calculateGrade(overallScore)
    
    const report: PerformanceReport = {
      timestamp: new Date(),
      sessionId: this.sessionId,
      page,
      metrics: this.metrics,
      issues,
      recommendations,
      overallScore,
      grade
    }
    
    this.reports.push(report)
    
    // 只保留最近100份报告
    if (this.reports.length > 100) {
      this.reports = this.reports.slice(-100)
    }
    
    return report
  }

  /**
   * 检测性能问题
   */
  private detectPerformanceIssues(): PerformanceIssue[] {
    const issues: PerformanceIssue[] = []
    const config = TestUtils.getConfig()
    
    // 检测页面加载问题
    if (this.metrics.pageLoad.loadComplete > config.performanceThresholds.pageLoad) {
      issues.push({
        type: 'slow_page_load',
        severity: 'high',
        description: `页面加载时间过长: ${this.metrics.pageLoad.loadComplete}ms`,
        location: 'window',
        value: this.metrics.pageLoad.loadComplete,
        threshold: config.performanceThresholds.pageLoad
      })
    }
    
    // 检测API响应问题
    if (this.metrics.apiResponse.duration > config.performanceThresholds.apiResponse) {
      issues.push({
        type: 'slow_api_response',
        severity: 'medium',
        description: `API响应时间过长: ${this.metrics.apiResponse.duration}ms`,
        location: this.metrics.apiResponse.endpoint,
        value: this.metrics.apiResponse.duration,
        threshold: config.performanceThresholds.apiResponse
      })
    }
    
    // 检测内存泄漏问题
    if (this.metrics.memoryUsage.memoryPressure === 'high') {
      issues.push({
        type: 'memory_leak',
        severity: 'high',
        description: `内存使用率过高: ${Math.round((this.metrics.memoryUsage.usedJSHeapSize / this.metrics.memoryUsage.jsHeapSizeLimit) * 100)}%`,
        location: 'heap',
        value: this.metrics.memoryUsage.usedJSHeapSize / this.metrics.memoryUsage.jsHeapSizeLimit,
        threshold: 0.8
      })
    }
    
    return issues
  }

  /**
   * 生成优化建议
   */
  private generateOptimizationRecommendations(issues: PerformanceIssue[]): OptimizationRecommendation[] {
    const recommendations: OptimizationRecommendation[] = []
    
    // 基于检测到的问题生成建议
    issues.forEach(issue => {
      switch (issue.type) {
        case 'slow_page_load':
          recommendations.push({
            category: 'frontend',
            priority: 'high',
            title: '优化页面加载性能',
            description: '页面加载时间过长，影响用户体验',
            impact: '改善首次访问体验，降低跳出率',
            effort: 'medium',
            implementation: [
              '压缩和优化图片资源',
              '使用代码分割和懒加载',
              '优化关键渲染路径',
              '启用Gzip压缩'
            ]
          })
          break
          
        case 'slow_api_response':
          recommendations.push({
            category: 'backend',
            priority: 'medium',
            title: '优化API响应性能',
            description: 'API响应时间过长，影响应用交互体验',
            impact: '提高数据加载速度，改善用户交互流畅度',
            effort: 'medium',
            implementation: [
              '添加API响应缓存',
              '优化数据库查询',
              '使用CDN加速资源加载',
              '实施API响应压缩'
            ]
          })
          break
          
        case 'memory_leak':
          recommendations.push({
            category: 'frontend',
            priority: 'high',
            title: '解决内存泄漏问题',
            description: '内存使用率过高，可能导致应用崩溃',
            impact: '提高应用稳定性，降低崩溃率',
            effort: 'high',
            implementation: [
              '检查和修复事件监听器泄漏',
              '优化对象生命周期管理',
              '使用内存分析工具定位泄漏源',
              '实现组件卸载时的资源清理'
            ]
          })
          break
      }
    })
    
    // 去重建议
    return recommendations.filter((rec, index, array) => 
      array.findIndex(r => r.title === rec.title) === index
    )
  }

  /**
   * 计算总体性能评分
   */
  private calculateOverallScore(issues: PerformanceIssue[]): number {
    let score = 100
    
    issues.forEach(issue => {
      switch (issue.severity) {
        case 'critical':
          score -= 25
          break
        case 'high':
          score -= 15
          break
        case 'medium':
          score -= 10
          break
        case 'low':
          score -= 5
          break
      }
    })
    
    return Math.max(0, score)
  }

  /**
   * 计算性能等级
   */
  private calculateGrade(score: number): 'A' | 'B' | 'C' | 'D' | 'F' {
    if (score >= 90) return 'A'
    if (score >= 80) return 'B'
    if (score >= 70) return 'C'
    if (score >= 60) return 'D'
    return 'F'
  }

  /**
   * 获取当前性能指标
   */
  getCurrentMetrics(): PerformanceMetrics {
    return this.metrics
  }

  /**
   * 获取性能报告
   */
  getReports(limit?: number): PerformanceReport[] {
    if (limit) {
      return this.reports.slice(-limit)
    }
    return this.reports
  }

  /**
   * 获取API请求指标
   */
  getApiMetrics(): ApiResponseMetrics[] {
    return this.apiRequests
  }

  /**
   * 清除性能数据
   */
  clearData(): void {
    this.reports = []
    this.apiRequests = []
    this.userInteractions = []
    this.resourceLoads = []
    this.metrics = this.initializeMetrics()
  }
}

// 导出单例实例
export const performanceMonitor = PerformanceMonitor.getInstance()