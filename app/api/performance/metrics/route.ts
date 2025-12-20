/**
 * 性能监控API
 * 
 * 提供性能数据收集、分析和报告功能，
 * 支持实时性能监控和优化建议。
 */

import { NextRequest, NextResponse } from 'next/server'
import { performanceMonitor } from '@/lib/services/performance-monitor'
import { PerformanceReport, PerformanceMetrics } from '@/lib/services/performance-monitor'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') // 'current', 'reports', 'summary'
    const page = searchParams.get('page')
    const limit = searchParams.get('limit')
    
    switch (type) {
      case 'current':
        // 获取当前性能指标
        const currentMetrics = performanceMonitor.getCurrentMetrics()
        return NextResponse.json({
          success: true,
          data: {
            metrics: currentMetrics,
            timestamp: new Date().toISOString()
          }
        })

      case 'reports':
        // 获取性能报告
        const reports = performanceMonitor.getReports(
          limit ? parseInt(limit, 10) : undefined
        )
        return NextResponse.json({
          success: true,
          data: {
            reports,
            count: reports.length
          }
        })

      case 'summary':
        // 获取性能摘要
        const allReports = performanceMonitor.getReports()
        if (allReports.length === 0) {
          return NextResponse.json({
            success: true,
            data: {
              message: 'No performance data available'
            }
          })
        }
        
        // 计算摘要统计
        const recentReports = allReports.slice(-10) // 最近10份报告
        
        // 计算平均分
        const avgScore = recentReports.reduce((sum, report) => sum + report.overallScore, 0) / recentReports.length
        
        // 计算等级分布
        const gradeDistribution = {
          A: recentReports.filter(report => report.grade === 'A').length,
          B: recentReports.filter(report => report.grade === 'B').length,
          C: recentReports.filter(report => report.grade === 'C').length,
          D: recentReports.filter(report => report.grade === 'D').length,
          F: recentReports.filter(report => report.grade === 'F').length
        }
        
        // 计算最常见的问题
        const issueFrequency: Record<string, number> = {}
        recentReports.forEach(report => {
          report.issues.forEach(issue => {
            issue.type = issue.type
            issueFrequency[issue.type] = (issueFrequency[issue.type] || 0) + 1
          })
        })
        
        const sortedIssues = Object.entries(issueFrequency)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5)
        
        return NextResponse.json({
          success: true,
          data: {
            totalReports: allReports.length,
            recentReports: recentReports.length,
            averageScore: Math.round(avgScore),
            gradeDistribution,
            topIssues: sortedIssues,
            lastUpdated: recentReports.length > 0 ? 
              recentReports[recentReports.length - 1].timestamp.toISOString() : 
              new Date().toISOString()
          }
        }
        })

      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid type parameter. Use "current", "reports", or "summary"'
        }, { status: 400 })
    }
  } catch (error) {
    console.error('Error fetching performance metrics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch performance metrics' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, page } = body

    switch (action) {
      case 'start_monitoring':
        // 开始性能监控
        performanceMonitor.startMonitoring()
        return NextResponse.json({
          success: true,
          data: {
            message: 'Performance monitoring started',
            sessionId: 'generated_session_id' // 实际应用中应从性能监控实例获取
          }
        })

      case 'stop_monitoring':
        // 停止性能监控
        performanceMonitor.stopMonitoring()
        return NextResponse.json({
          success: true,
          data: {
            message: 'Performance monitoring stopped'
          }
        })

      case 'generate_report':
        // 生成性能报告
        if (!page) {
          return NextResponse.json({
            success: false,
            error: 'Page parameter is required for report generation'
          }, { status: 400 })
        }
        
        const report = performanceMonitor.generateReport(page)
        return NextResponse.json({
          success: true,
          data: {
            report,
            summary: {
              overallScore: report.overallScore,
              grade: report.grade,
              issueCount: report.issues.length,
              recommendationCount: report.recommendations.length
            }
          }
        })

      case 'clear_data':
        // 清除性能数据
        performanceMonitor.clearData()
        return NextResponse.json({
          success: true,
          data: {
            message: 'Performance data cleared'
          }
        })

      case 'benchmark':
        // 运行性能基准测试
        const benchmarks = await (async () => {
          // 这里应该调用TestUtils.runPerformanceBenchmarks()
          // 简化实现，返回模拟基准测试结果
          return {
            timestamp: new Date(),
            pageLoad: {
              results: { '/dashboard': 1200, '/diagnosis': 1500, '/learning-path': 1800 },
              averageLoadTime: 1500,
              maxLoadTime: 1800,
              passesThreshold: false,
              status: 'fail'
            },
            apiResponse: {
              results: { '/api/knowledge-graph': 300, '/api/personalized-path': 500, '/api/feedback': 200 },
              averageResponseTime: 333,
              maxResponseTime: 500,
              passesThreshold: false,
              status: 'fail'
            },
            memoryUsage: {
              initialMemory: 45,
              peakMemory: 65,
              finalMemory: 50,
              memoryGrowth: 5,
              passesThreshold: true,
              status: 'pass'
            },
            batteryImpact: {
              cpuUsage: 35,
              networkActivity: 12,
              animationIntensity: 5,
              impactScore: 22,
              impactLevel: 'medium',
              passesThreshold: true,
              status: 'pass'
            },
            overall: {
              score: 75,
              grade: 'C',
              status: 'pass'
            }
          }
        })()
        
        return benchmarks
        })()
        
        return NextResponse.json({
          success: true,
          data: {
            benchmarks,
            generatedAt: new Date().toISOString()
          }
        })

      default:
        return NextResponse.json({
          success: false,
          error: 'Invalid action parameter'
        }, { status: 400 })
    }
  } catch (error) {
    console.error('Error in performance API:', error)
    return NextResponse.json(
      { error: 'Failed to process performance request' },
      { status: 500 }
    )
  }
}