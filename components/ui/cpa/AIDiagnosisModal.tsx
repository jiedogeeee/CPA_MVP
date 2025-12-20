'use client'

import { useState } from 'react'
import { MobileCard } from './MobileCard'
import { MobileButton } from './MobileButton'
import { 
  Brain, 
  AlertTriangle, 
  Target, 
  Zap, 
  Shield, 
  TrendingUp,
  X,
  Loader2,
  CheckCircle,
  AlertCircle,
  Lightbulb
} from 'lucide-react'

interface AIDiagnosisData {
  errorType: {
    primary: string
    secondary: string[]
  }
  cognitiveBreakpoint: {
    chapter: string
    knowledgePoint: string
    description: string
  }
  errorMechanism: {
    explanation: string
  }
  minimalFixPath: {
    coreCognition: string
    judgmentRule: string
    validationExercise: string
  }
  transferRisk: {
    riskLevel: string
    affectedTypes: string[]
  }
}

interface AIDiagnosisModalProps {
  isOpen: boolean
  onClose: () => void
  questionData: {
    subject: string
    questionContent: string
    correctAnswer: string
    userAnswer: string
    userProcess?: string
    historySummary?: string
  }
}

export function AIDiagnosisModal({ 
  isOpen, 
  onClose, 
  questionData 
}: AIDiagnosisModalProps) {
  const [isDiagnosing, setIsDiagnosing] = useState(false)
  const [diagnosisResult, setDiagnosisResult] = useState<AIDiagnosisData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const runDiagnosis = async () => {
    setIsDiagnosing(true)
    setError(null)
    
    try {
      const response = await fetch('/api/ai-diagnosis', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(questionData)
      })
      
      const result = await response.json()
      
      if (result.success) {
        setDiagnosisResult(result.data)
      } else {
        setError(result.error || '诊断失败')
      }
    } catch (err) {
      setError('网络错误，请稍后重试')
    } finally {
      setIsDiagnosing(false)
    }
  }

  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case '高风险': return 'text-red-600 bg-red-50 border-red-200'
      case '中风险': return 'text-orange-600 bg-orange-50 border-orange-200'
      case '低风险': return 'text-green-600 bg-green-50 border-green-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getRiskLevelIcon = (level: string) => {
    switch (level) {
      case '高风险': return <AlertTriangle className="w-5 h-5" />
      case '中风险': return <AlertCircle className="w-5 h-5" />
      case '低风险': return <CheckCircle className="w-5 h-5" />
      default: return <Shield className="w-5 h-5" />
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* 头部 */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">AI智能诊断</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* 题目信息 */}
          <MobileCard>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                  {questionData.subject}
                </span>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">题目内容：</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {questionData.questionContent.length > 100 
                    ? questionData.questionContent.substring(0, 100) + '...'
                    : questionData.questionContent
                  }
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-green-600 font-medium">正确答案：</span>
                  <span className="text-gray-600">{questionData.correctAnswer}</span>
                </div>
                <div>
                  <span className="text-red-600 font-medium">用户答案：</span>
                  <span className="text-gray-600">{questionData.userAnswer}</span>
                </div>
              </div>
            </div>
          </MobileCard>

          {/* 诊断按钮或结果 */}
          {!diagnosisResult ? (
            <div className="text-center py-8">
              {isDiagnosing ? (
                <div className="space-y-4">
                  <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto" />
                  <div className="space-y-2">
                    <p className="text-gray-900 font-medium">AI正在分析中...</p>
                    <p className="text-sm text-gray-500">这可能需要几秒钟时间</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <Brain className="w-12 h-12 text-blue-600 mx-auto" />
                  <div className="space-y-2">
                    <p className="text-gray-900 font-medium">准备好进行AI诊断了吗？</p>
                    <p className="text-sm text-gray-500">我们的CPA专家AI将深度分析您的错误原因</p>
                  </div>
                  <MobileButton onClick={runDiagnosis} className="mx-auto">
                    <Brain className="w-5 h-5 mr-2" />
                    开始AI诊断
                  </MobileButton>
                </div>
              )}
              
              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* 错误类型 */}
              <MobileCard>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <h3 className="font-semibold text-gray-900">错误类型分析</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm font-medium text-red-800">主要错误类型</p>
                      <p className="text-red-700">{diagnosisResult.errorType.primary}</p>
                    </div>
                    {diagnosisResult.errorType.secondary.length > 0 && (
                      <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                        <p className="text-sm font-medium text-orange-800">次要因素</p>
                        <ul className="text-orange-700 text-sm space-y-1">
                          {diagnosisResult.errorType.secondary.map((item, index) => (
                            <li key={index}>• {item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </MobileCard>

              {/* 认知断点 */}
              <MobileCard>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Target className="w-5 h-5 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">认知断点定位</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <p className="text-xs font-medium text-purple-600 mb-1">所属章节</p>
                        <p className="text-sm text-purple-900">{diagnosisResult.cognitiveBreakpoint.chapter}</p>
                      </div>
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <p className="text-xs font-medium text-purple-600 mb-1">知识点</p>
                        <p className="text-sm text-purple-900">{diagnosisResult.cognitiveBreakpoint.knowledgePoint}</p>
                      </div>
                    </div>
                    <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                      <p className="text-sm font-medium text-purple-800 mb-2">断点描述</p>
                      <p className="text-purple-700 text-sm leading-relaxed">
                        {diagnosisResult.cognitiveBreakpoint.description}
                      </p>
                    </div>
                  </div>
                </div>
              </MobileCard>

              {/* 错误机制 */}
              <MobileCard>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Lightbulb className="w-5 h-5 text-yellow-600" />
                    <h3 className="font-semibold text-gray-900">错误形成机制</h3>
                  </div>
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800 leading-relaxed">
                      {diagnosisResult.errorMechanism.explanation}
                    </p>
                  </div>
                </div>
              </MobileCard>

              {/* 最小纠正路径 */}
              <MobileCard>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Zap className="w-5 h-5 text-green-600" />
                    <h3 className="font-semibold text-gray-900">最小纠正路径</h3>
                  </div>
                  <div className="space-y-3">
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm font-medium text-green-800 mb-1">核心认知</p>
                      <p className="text-green-700 text-sm">{diagnosisResult.minimalFixPath.coreCognition}</p>
                    </div>
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm font-medium text-green-800 mb-1">判断规则</p>
                      <p className="text-green-700 text-sm">{diagnosisResult.minimalFixPath.judgmentRule}</p>
                    </div>
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm font-medium text-green-800 mb-1">校验练习</p>
                      <p className="text-green-700 text-sm">{diagnosisResult.minimalFixPath.validationExercise}</p>
                    </div>
                  </div>
                </div>
              </MobileCard>

              {/* 迁移风险评估 */}
              <MobileCard>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-semibold text-gray-900">迁移风险评估</h3>
                  </div>
                  <div className="space-y-3">
                    <div className={`p-3 border rounded-lg flex items-center space-x-3 ${getRiskLevelColor(diagnosisResult.transferRisk.riskLevel)}`}>
                      {getRiskLevelIcon(diagnosisResult.transferRisk.riskLevel)}
                      <div>
                        <p className="text-sm font-medium">风险等级</p>
                        <p className="text-base font-bold">{diagnosisResult.transferRisk.riskLevel}</p>
                      </div>
                    </div>
                    {diagnosisResult.transferRisk.affectedTypes.length > 0 && (
                      <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                        <p className="text-sm font-medium text-indigo-800 mb-2">易受影响题型</p>
                        <div className="flex flex-wrap gap-2">
                          {diagnosisResult.transferRisk.affectedTypes.map((type, index) => (
                            <span key={index} className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full">
                              {type}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </MobileCard>

              {/* 操作按钮 */}
              <div className="flex space-x-3 pt-4">
                <MobileButton
                  variant="outline"
                  onClick={runDiagnosis}
                  disabled={isDiagnosing}
                  className="flex-1"
                >
                  {isDiagnosing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      重新诊断中...
                    </>
                  ) : (
                    <>
                      <Brain className="w-4 h-4 mr-2" />
                      重新诊断
                    </>
                  )}
                </MobileButton>
                <MobileButton onClick={onClose} className="flex-1">
                  关闭
                </MobileButton>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}