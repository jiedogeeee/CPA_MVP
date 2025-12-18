'use client'

import React, { useState, useEffect } from 'react'
import { MobileButton } from '@/components/ui/MobileButton'
import { interventionSystem, type InterventionTrigger, type InterventionSession, type ReconstructionTask } from '@/lib/intervention-system'
import { AlertTriangle, Brain, Clock, Target, X, ArrowRight, CheckCircle } from 'lucide-react'

interface InterventionModalProps {
  trigger: InterventionTrigger | null
  onOpen?: () => void
  onClose?: () => void
  onComplete?: (session: InterventionSession) => void
  onSkip?: (reason?: string) => void
}

export function InterventionModal({ 
  trigger, 
  onOpen, 
  onClose, 
  onComplete, 
  onSkip 
}: InterventionModalProps) {
  const [session, setSession] = useState<InterventionSession | null>(null)
  const [currentTask, setCurrentTask] = useState<ReconstructionTask | null>(null)
  const [userAnswer, setUserAnswer] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showExplanation, setShowExplanation] = useState(false)
  const [startTime, setStartTime] = useState<Date | null>(null)

  useEffect(() => {
    if (trigger && !session) {
      handleStartIntervention()
    }
  }, [trigger])

  const handleStartIntervention = async () => {
    if (!trigger) return

    onOpen?.()
    
    try {
      const interventionSession = await interventionSystem.startIntervention(trigger)
      setSession(interventionSession)
      if (interventionSession.tasks.length > 0) {
        setCurrentTask(interventionSession.tasks[0])
        setStartTime(new Date())
      }
    } catch (error) {
      console.error('启动干预失败:', error)
      handleSkip('启动失败')
    }
  }

  const handleTaskSubmit = async () => {
    if (!currentTask || !session || !userAnswer.trim()) return

    setIsSubmitting(true)

    try {
      await interventionSystem.completeTask(trigger!.userId, currentTask.id, userAnswer)
      
      // 显示解释
      setShowExplanation(true)
      
      // 延迟后进入下一题或结束
      setTimeout(() => {
        moveToNextTask()
      }, 3000)
      
    } catch (error) {
      console.error('提交任务失败:', error)
      setIsSubmitting(false)
    }
  }

  const moveToNextTask = () => {
    if (!session) return

    const nextIndex = session.currentTaskIndex + 1
    
    if (nextIndex < session.tasks.length) {
      // 进入下一题
      const nextTask = session.tasks[nextIndex]
      setCurrentTask(nextTask)
      setUserAnswer('')
      setShowExplanation(false)
      setStartTime(new Date())
      
      // 更新session状态
      setSession(prev => prev ? {
        ...prev,
        currentTaskIndex: nextIndex,
        progress: Math.round((nextIndex / prev.tasks.length) * 100)
      } : null)
    } else {
      // 完成所有任务
      handleCompleteIntervention()
    }
    
    setIsSubmitting(false)
  }

  const handleCompleteIntervention = async () => {
    if (!session) return

    try {
      await interventionSystem.completeIntervention(trigger!.userId)
      onComplete?.(session)
    } catch (error) {
      console.error('完成干预失败:', error)
    }
  }

  const handleSkip = (reason?: string) => {
    if (trigger) {
      interventionSystem.skipIntervention(trigger.userId, reason)
    }
    onSkip?.(reason)
    handleClose()
  }

  const handleClose = () => {
    setSession(null)
    setCurrentTask(null)
    setUserAnswer('')
    setShowExplanation(false)
    setStartTime(null)
    setIsSubmitting(false)
    onClose?.()
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-error bg-error/10'
      case 'medium': return 'text-warning bg-warning/10'
      case 'low': return 'text-info bg-info/10'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high': return <AlertTriangle className="w-5 h-5" />
      case 'medium': return <AlertTriangle className="w-5 h-5" />
      case 'low': return <Brain className="w-5 h-5" />
      default: return <AlertTriangle className="w-5 h-5" />
    }
  }

  if (!trigger) return null

  if (!session) {
    // 显示触发确认界面
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <div className="bg-background rounded-2xl max-w-md w-full max-h-[90vh] overflow-auto">
          <div className="p-6">
            {/* 头部 */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">学习干预提醒</h2>
              <button
                onClick={handleClose}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 严重程度指示 */}
            <div className={`flex items-center gap-3 p-3 rounded-lg mb-4 ${getSeverityColor(trigger.severity)}`}>
              {getSeverityIcon(trigger.severity)}
              <span className="font-medium">{trigger.message}</span>
            </div>

            {/* 说明 */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-700 leading-relaxed">
                {trigger.explanation}
              </p>
            </div>

            {/* 预估时间 */}
            <div className="flex items-center gap-2 text-sm text-text-secondary mb-6">
              <Clock className="w-4 h-4" />
              <span>预计需要 10-20 分钟完成</span>
            </div>

            {/* 操作按钮 */}
            <div className="space-y-3">
              <MobileButton
                variant="primary"
                fullWidth
                onClick={handleStartIntervention}
              >
                开始干预训练
              </MobileButton>
              
      <MobileButton
        variant="ghost"
        fullWidth
        onClick={() => handleSkip()}
      >
        暂时跳过
      </MobileButton>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 显示干预任务界面
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-background rounded-2xl max-w-lg w-full max-h-[90vh] overflow-auto">
        {/* 进度条 */}
        <div className="sticky top-0 bg-background border-b border-border p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold">概念重建训练</h3>
            <span className="text-sm text-text-secondary">
              {session.currentTaskIndex + 1}/{session.tasks.length}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${session.progress}%` }}
            />
          </div>
        </div>

        {currentTask && (
          <div className="p-6">
            {/* 任务类型和标题 */}
            <div className="flex items-center gap-2 mb-4">
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                currentTask.type === 'sorting' ? 'bg-blue-100 text-blue-700' :
                currentTask.type === 'judgment' ? 'bg-green-100 text-green-700' :
                currentTask.type === 'attribution' ? 'bg-purple-100 text-purple-700' :
                'bg-orange-100 text-orange-700'
              }`}>
                {currentTask.type === 'sorting' ? '排序题' :
                 currentTask.type === 'judgment' ? '判断题' :
                 currentTask.type === 'attribution' ? '归因题' : '场景推演'}
              </div>
              <div className="flex items-center gap-1 text-sm text-text-secondary">
                <Clock className="w-4 h-4" />
                <span>{currentTask.estimatedDuration}分钟</span>
              </div>
            </div>

            <h4 className="text-lg font-semibold mb-4">{currentTask.title}</h4>

            {/* 任务内容 */}
            <div className="space-y-4 mb-6">
              {renderTaskContent(currentTask)}
            </div>

            {/* 用户答案输入 */}
            {!showExplanation && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    你的答案：
                  </label>
                  {renderAnswerInput(currentTask, userAnswer, setUserAnswer)}
                </div>

                {/* 提交按钮 */}
                <MobileButton
                  variant="primary"
                  fullWidth
                  onClick={handleTaskSubmit}
                  disabled={!userAnswer.trim() || isSubmitting}
                  loading={isSubmitting}
                >
                  提交答案
                </MobileButton>
              </div>
            )}

            {/* 解释显示 */}
            {showExplanation && (
              <div className="bg-success/10 border border-success/20 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-medium text-success mb-2">正确答案与解析</h5>
                    <p className="text-sm font-medium mb-2">{currentTask.correctAnswer}</p>
                    <p className="text-sm text-gray-700">{currentTask.explanation}</p>
                  </div>
                </div>
                
                {/* 自动进入下一题的提示 */}
                {session.currentTaskIndex < session.tasks.length - 1 && (
                  <div className="flex items-center gap-2 text-sm text-text-secondary mt-3">
                    <ArrowRight className="w-4 h-4" />
                    <span>即将进入下一题...</span>
                  </div>
                )}
              </div>
            )}

            {/* 跳过按钮 */}
            {!currentTask.isRequired && !showExplanation && (
              <div className="pt-4 border-t border-border">
                <MobileButton
                  variant="ghost"
                  fullWidth
                  onClick={() => handleSkip('跳过非必需任务')}
                >
                  跳过此题
                </MobileButton>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// 渲染不同类型任务的内容
function renderTaskContent(task: ReconstructionTask) {
  switch (task.type) {
    case 'sorting':
      return (
        <div>
          <p className="text-sm text-gray-700 mb-3">{task.content.instruction}</p>
          <div className="space-y-2">
            {task.content.items.map((item: string, index: number) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg text-sm">
                {item}
              </div>
            ))}
          </div>
        </div>
      )
    
    case 'judgment':
      return (
        <div>
          <p className="text-sm text-gray-700 mb-3">{task.content.instruction}</p>
          <div className="space-y-3">
            {task.content.statements.map((statement: any) => (
              <div key={statement.id} className="p-3 bg-gray-50 rounded-lg">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    className="mr-3 w-4 h-4"
                    onChange={(e) => {
                      // 这里需要实现复选框逻辑
                    }}
                  />
                  <span className="text-sm">{statement.text}</span>
                </label>
              </div>
            ))}
          </div>
        </div>
      )
    
    case 'attribution':
      return (
        <div>
          <p className="text-sm text-gray-700 mb-3">{task.content.instruction}</p>
          <div className="space-y-2">
            {task.content.options.map((option: string, index: number) => (
              <label key={index} className="block p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100">
                <input
                  type="radio"
                  name="attribution"
                  value={option}
                  className="mr-3"
                />
                <span className="text-sm">{option}</span>
              </label>
            ))}
          </div>
        </div>
      )
    
    case 'scenario':
      return (
        <div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-gray-700">{task.content.scenario}</p>
          </div>
          <div className="space-y-3">
            {task.content.questions.map((question: string, index: number) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium">问题 {index + 1}：</p>
                <p className="text-sm mt-1">{question}</p>
              </div>
            ))}
          </div>
        </div>
      )
    
    default:
      return <div>未知任务类型</div>
  }
}

// 渲染答案输入组件
function renderAnswerInput(task: ReconstructionTask, value: string, onChange: (value: string) => void) {
  switch (task.type) {
    case 'sorting':
      return (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="请输入排序结果，如：1,2,3,4,5"
          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
        />
      )
    
    case 'judgment':
      return (
        <div>
          <p className="text-sm text-text-secondary mb-2">请选择所有正确的选项编号，用逗号分隔</p>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="如：1,3,4"
            className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
          />
        </div>
      )
    
    case 'attribution':
      return (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="请输入你的分析..."
          rows={4}
          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary resize-none"
        />
      )
    
    case 'scenario':
      return (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="请详细回答以上问题..."
          rows={6}
          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary resize-none"
        />
      )
    
    default:
      return (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="请输入答案"
          className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary"
        />
      )
  }
}