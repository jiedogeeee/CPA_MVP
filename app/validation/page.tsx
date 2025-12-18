'use client'

import { useState, useEffect } from 'react'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileButton } from '@/components/ui/MobileButton'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { BookOpen, BarChart3, User, Home, CheckCircle, Clock, Target, TrendingUp } from 'lucide-react'
import { validationSystem, type ValidationPlan, type ValidationResult } from '@/lib/intervention-validation'

interface ValidationState {
  hasPendingPlan: boolean
  currentPlan: ValidationPlan | null
  isValidationActive: boolean
  validationProgress: number
  currentQuestionIndex: number
  validationResults: ValidationResult[]
}

export default function ValidationPage() {
  const [state, setState] = useState<ValidationState>({
    hasPendingPlan: false,
    currentPlan: null,
    isValidationActive: false,
    validationProgress: 0,
    currentQuestionIndex: 0,
    validationResults: []
  })
  const [isLoading, setIsLoading] = useState(true)

  const navItems = [
    {
      id: 'home',
      label: '首页',
      icon: <Home className="w-5 h-5" />,
      href: '/'
    },
    {
      id: 'validation',
      label: '验证',
      icon: <Target className="w-5 h-5" />,
      href: '/validation'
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
    loadValidationState()
  }, [])

  const loadValidationState = async () => {
    try {
      // 这里应该从API加载实际状态，现在使用模拟数据
      const mockState: ValidationState = {
        hasPendingPlan: true,
        currentPlan: {
          id: 'validation_123',
          userId: 'current-user',
          interventionId: 'intervention_456',
          knowledgePointId: 'kp_789',
          baselineAccuracy: 0.35,
          baselineAvgDuration: 45,
          status: 'pending',
          scheduledAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2小时后
          questionsRequired: 5,
          validationQuestions: []
        },
        isValidationActive: false,
        validationProgress: 0,
        currentQuestionIndex: 0,
        validationResults: [
          {
            id: 'result_1',
            validationPlanId: 'validation_122',
            postInterventionAccuracy: 0.75,
            postInterventionAvgDuration: 38,
            accuracyImprovement: 0.40,
            durationChangeRatio: 0.84,
            errorPatternChange: {},
            isEffective: true,
            confidenceLevel: 85,
            recommendations: ['干预效果显著', '继续保持当前学习方法'],
            completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        ]
      }
      
      setState(mockState)
    } catch (error) {
      console.error('加载验证状态失败:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const startValidation = async () => {
    if (!state.currentPlan) return

    try {
      await validationSystem.startValidation(state.currentPlan.id)
      
      setState(prev => ({
        ...prev,
        isValidationActive: true,
        currentPlan: prev.currentPlan ? { ...prev.currentPlan, status: 'active' } : null
      }))
    } catch (error) {
      console.error('启动验证失败:', error)
    }
  }

  const formatTimeRemaining = (scheduledAt: Date) => {
    const now = new Date()
    const timeDiff = scheduledAt.getTime() - now.getTime()
    
    if (timeDiff <= 0) return '可立即开始'
    
    const hours = Math.floor(timeDiff / (1000 * 60 * 60))
    const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60))
    
    if (hours > 0) {
      return `${hours}小时${minutes}分钟后`
    }
    return `${minutes}分钟后`
  }

  const getEffectivenessIcon = (isEffective: boolean) => {
    return isEffective ? (
      <div className="w-10 h-10 bg-success/10 rounded-full flex items-center justify-center">
        <CheckCircle className="w-5 h-5 text-success" />
      </div>
    ) : (
      <div className="w-10 h-10 bg-warning/10 rounded-full flex items-center justify-center">
        <TrendingUp className="w-5 h-5 text-warning" />
      </div>
    )
  }

  if (isLoading) {
    return (
      <MobileLayout title="效果验证">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-text-secondary">加载验证信息中...</p>
          </div>
        </div>
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  if (state.isValidationActive && state.currentPlan) {
    return (
      <MobileLayout title="进行验证">
        <div className="p-4 space-y-6">
          {/* 验证进度 */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-blue-900">验证进度</h3>
              <span className="text-sm text-blue-700">
                {state.currentQuestionIndex + 1}/{state.currentPlan.questionsRequired}
              </span>
            </div>
            <div className="w-full bg-blue-200 rounded-full h-3">
              <div 
                className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                style={{ width: `${(state.currentQuestionIndex / state.currentPlan.questionsRequired) * 100}%` }}
              />
            </div>
          </div>

          {/* 基线数据对比 */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold mb-3">基线对比</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-700">
                  {Math.round(state.currentPlan.baselineAccuracy * 100)}%
                </div>
                <div className="text-xs text-text-secondary">干预前正确率</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-700">
                  {state.currentPlan.baselineAvgDuration}s
                </div>
                <div className="text-xs text-text-secondary">干预前平均用时</div>
              </div>
            </div>
          </div>

          {/* 提示信息 */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-amber-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-amber-900 mb-1">验证说明</h4>
                <p className="text-sm text-amber-800">
                  请完成{state.currentPlan.questionsRequired}道变式题来验证干预效果。
                  这些题目将检验您对概念的深入理解和知识迁移能力。
                </p>
              </div>
            </div>
          </div>

          {/* 开始验证按钮 */}
          <MobileButton
            variant="primary"
            fullWidth
            onClick={() => {
              // 这里应该跳转到验证练习页面
              console.log('开始验证练习')
            }}
          >
            开始验证练习
          </MobileButton>
        </div>
        
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  return (
    <MobileLayout title="效果验证">
      <div className="p-4 space-y-6">
        {/* 待验证计划 */}
        {state.hasPendingPlan && state.currentPlan && (
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg p-4">
            <h2 className="font-semibold text-lg mb-3">待进行验证</h2>
            
            <div className="bg-white/50 rounded-lg p-3 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">验证时间</span>
                <span className="text-sm text-primary">
                  {formatTimeRemaining(state.currentPlan.scheduledAt)}
                </span>
              </div>
              <div className="text-xs text-text-secondary">
                干预后24-48小时进行效果验证最有效
              </div>
            </div>

            {state.currentPlan.status === 'pending' && (
              <MobileButton
                variant="primary"
                fullWidth
                onClick={startValidation}
              >
                立即开始验证
              </MobileButton>
            )}
          </div>
        )}

        {/* 验证结果历史 */}
        <div className="space-y-3">
          <h2 className="font-semibold">验证历史</h2>
          
          {state.validationResults.map((result) => (
            <div key={result.id} className="bg-white border border-border rounded-lg p-4">
              <div className="flex items-start gap-3">
                {getEffectivenessIcon(result.isEffective)}
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium">
                      {result.isEffective ? '验证通过' : '需要改进'}
                    </h3>
                    <span className="text-xs text-text-secondary">
                      {new Date(result.completedAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm text-text-secondary">
                    <div>
                      准确率提升: <span className="text-success font-medium">
                        +{Math.round(result.accuracyImprovement * 100)}%
                      </span>
                    </div>
                    <div>
                      用时变化: <span className={
                        result.durationChangeRatio <= 1 ? 'text-success' : 'text-warning'
                      } font-medium>
                        {Math.round(result.durationChangeRatio * 100)}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-2">
                    <div className="text-xs text-text-secondary mb-1">
                      置信度: {result.confidenceLevel}%
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1">
                      <div 
                        className="bg-primary h-1 rounded-full"
                        style={{ width: `${result.confidenceLevel}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {state.validationResults.length === 0 && !state.hasPendingPlan && (
          <div className="text-center py-8">
            <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-text-secondary">暂无验证计划</p>
            <p className="text-xs text-text-secondary mt-2">
              完成干预训练后即可进行效果验证
            </p>
          </div>
        )}
      </div>
      
      <BottomNavigation items={navItems} />
    </MobileLayout>
  )
}