'use client'

import { useState, useEffect } from 'react'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileButton } from '@/components/ui/MobileButton'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { BookOpen, BarChart3, User, Home, AlertTriangle, CheckCircle, Clock, Target } from 'lucide-react'

interface DiagnosisResult {
  id: string
  knowledge_point_id: string
  knowledge_points?: {
    title: string
    description: string
  }
  diagnosis_type: string
  is_triggered: boolean
  confidence_score: number
  standard_accuracy: number
  variant_accuracy: number
  avg_duration_ratio: number
  standard_count: number
  variant_count: number
  metadata: any
  diagnosed_at: string
}

export default function DiagnosisPage() {
  const [diagnoses, setDiagnoses] = useState<DiagnosisResult[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedDiagnosis, setSelectedDiagnosis] = useState<DiagnosisResult | null>(null)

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
      id: 'diagnosis',
      label: '诊断',
      icon: <BarChart3 className="w-5 h-5" />,
      href: '/diagnosis'
    },
    {
      id: 'profile',
      label: '我的',
      icon: <User className="w-5 h-5" />,
      href: '/profile'
    }
  ]

  useEffect(() => {
    loadDiagnoses()
  }, [])

  const loadDiagnoses = async () => {
    try {
      // 这里应该从API获取诊断结果，现在先使用模拟数据
      const mockDiagnoses: DiagnosisResult[] = [
        {
          id: '1',
          knowledge_point_id: 'ff7c75ee-8a5e-42bc-8130-8aa57919358d',
          knowledge_points: {
            title: '一元二次方程',
            description: '学习一元二次方程的求解方法和应用'
          },
          diagnosis_type: 'D1',
          is_triggered: true,
          confidence_score: 85,
          standard_accuracy: 92,
          variant_accuracy: 35,
          avg_duration_ratio: 75,
          standard_count: 5,
          variant_count: 3,
          metadata: {
            explanation: '检测到典型的"背题依赖"学习模式',
            intervention_recommendation: '建议立即启动概念重建干预'
          },
          diagnosed_at: new Date().toISOString()
        },
        {
          id: '2',
          knowledge_point_id: '54af15d1-d9ae-43ce-b6b5-9f2dfc8dedf7',
          knowledge_points: {
            title: '二次函数图像',
            description: '理解二次函数的图像特征和性质'
          },
          diagnosis_type: 'D1',
          is_triggered: false,
          confidence_score: 0,
          standard_accuracy: 78,
          variant_accuracy: 82,
          avg_duration_ratio: 65,
          standard_count: 4,
          variant_count: 2,
          metadata: {},
          diagnosed_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
        }
      ]
      setDiagnoses(mockDiagnoses)
    } catch (error) {
      console.error('加载诊断结果失败:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const runDiagnosis = async (knowledgePointId: string) => {
    try {
      const response = await fetch('/api/diagnosis/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: 'current-user-id', // 应该从认证状态获取
          knowledge_point_id: knowledgePointId,
          force: true
        })
      })

      const result = await response.json()
      
      if (result.success) {
        // 刷新诊断结果列表
        loadDiagnoses()
      }
    } catch (error) {
      console.error('运行诊断失败:', error)
    }
  }

  if (isLoading) {
    return (
      <MobileLayout title="认知诊断">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-text-secondary">加载诊断结果中...</p>
          </div>
        </div>
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  if (selectedDiagnosis) {
    return (
      <MobileLayout 
        title="诊断详情" 
        showBackButton
        onBackClick={() => setSelectedDiagnosis(null)}
      >
        <div className="p-4 space-y-6">
          {/* 状态卡片 */}
          <div className={`rounded-lg p-4 ${
            selectedDiagnosis.is_triggered 
              ? 'bg-error/10 border border-error/20' 
              : 'bg-success/10 border border-success/20'
          }`}>
            <div className="flex items-center gap-3 mb-3">
              {selectedDiagnosis.is_triggered ? (
                <AlertTriangle className="w-6 h-6 text-error" />
              ) : (
                <CheckCircle className="w-6 h-6 text-success" />
              )}
              <div>
                <h2 className="font-semibold text-lg">
                  {selectedDiagnosis.is_triggered ? '需要干预' : '学习正常'}
                </h2>
                <p className="text-text-secondary text-sm">
                  {selectedDiagnosis.knowledge_points?.title}
                </p>
              </div>
            </div>
            
            {selectedDiagnosis.is_triggered && (
              <div className="bg-white/50 rounded-lg p-3">
                <p className="text-sm font-medium text-error mb-1">
                  {selectedDiagnosis.metadata?.explanation}
                </p>
                <p className="text-xs text-text-secondary">
                  置信度：{selectedDiagnosis.confidence_score}%
                </p>
              </div>
            )}
          </div>

          {/* 详细指标 */}
          <div className="bg-white border border-border rounded-lg p-4">
            <h3 className="font-semibold mb-4">诊断指标</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-text-secondary">标准题正确率</span>
                <span className="font-medium">{selectedDiagnosis.standard_accuracy}%</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-text-secondary">变式题正确率</span>
                <span className="font-medium">{selectedDiagnosis.variant_accuracy}%</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-text-secondary">学习稳定性</span>
                <span className="font-medium">{selectedDiagnosis.avg_duration_ratio}%</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-text-secondary">标准题数量</span>
                <span className="font-medium">{selectedDiagnosis.standard_count}道</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-text-secondary">变式题数量</span>
                <span className="font-medium">{selectedDiagnosis.variant_count}道</span>
              </div>
            </div>
          </div>

          {/* 干预建议 */}
          {selectedDiagnosis.is_triggered && selectedDiagnosis.metadata?.intervention_recommendation && (
            <div className="bg-white border border-border rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                干预建议
              </h3>
              <p className="text-sm leading-relaxed text-gray-700">
                {selectedDiagnosis.metadata.intervention_recommendation}
              </p>
              
              <MobileButton
                variant="primary"
                className="w-full mt-4"
              >
                开始干预训练
              </MobileButton>
            </div>
          )}

          {/* 诊断时间 */}
          <div className="text-center text-xs text-text-secondary">
            <Clock className="w-4 h-4 inline mr-1" />
            诊断时间：{new Date(selectedDiagnosis.diagnosed_at).toLocaleString()}
          </div>
        </div>
        
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  return (
    <MobileLayout title="认知诊断">
      <div className="p-4 space-y-4">
        {/* 诊断概览 */}
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg p-4">
          <h2 className="font-semibold text-lg mb-2">诊断概览</h2>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary">{diagnoses.length}</div>
              <div className="text-xs text-text-secondary">总诊断数</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-error">
                {diagnoses.filter(d => d.is_triggered).length}
              </div>
              <div className="text-xs text-text-secondary">需干预</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-success">
                {diagnoses.filter(d => !d.is_triggered).length}
              </div>
              <div className="text-xs text-text-secondary">正常</div>
            </div>
          </div>
        </div>

        {/* 诊断结果列表 */}
        <div className="space-y-3">
          <h2 className="font-semibold">诊断结果</h2>
          
          {diagnoses.map((diagnosis) => (
            <div
              key={diagnosis.id}
              onClick={() => setSelectedDiagnosis(diagnosis)}
              className="bg-white border border-border rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium">
                  {diagnosis.knowledge_points?.title || '未知知识点'}
                </h3>
                {diagnosis.is_triggered ? (
                  <span className="px-2 py-1 bg-error/10 text-error text-xs rounded-full">
                    需干预
                  </span>
                ) : (
                  <span className="px-2 py-1 bg-success/10 text-success text-xs rounded-full">
                    正常
                  </span>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm text-text-secondary">
                <div>
                  标准题: {diagnosis.standard_accuracy}%
                </div>
                <div>
                  变式题: {diagnosis.variant_accuracy}%
                </div>
              </div>
              
              <div className="text-xs text-text-secondary mt-2">
                {new Date(diagnosis.diagnosed_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>

        {diagnoses.length === 0 && (
          <div className="text-center py-8">
            <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-text-secondary">暂无诊断结果</p>
            <p className="text-xs text-text-secondary mt-2">
              完成更多练习后即可查看认知诊断
            </p>
          </div>
        )}
      </div>
      
      <BottomNavigation items={navItems} />
    </MobileLayout>
  )
}