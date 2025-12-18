'use client'

import { useState, useEffect } from 'react'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileCard } from '@/components/ui/cpa/MobileCard'
import { MobileProgress } from '@/components/ui/cpa/MobileProgress'
import { Subject, StudyProgress } from '@/lib/types/cpa'
import { progressTrackerService } from '@/lib/services/progress-tracker'
import { questionBankService } from '@/lib/services/question-bank'
import Link from 'next/link'

export default function SubjectsPage() {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null)
  const [subjectProgress, setSubjectProgress] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSubjectProgress()
  }, [])

  const loadSubjectProgress = () => {
    try {
      const progressData = []
      
      for (const subject of Object.values(Subject)) {
        const progress = progressTrackerService.getSubjectProgress(subject)
        progressData.push({
          subject,
          ...progress
        })
      }
      
      setSubjectProgress(progressData)
      setLoading(false)
    } catch (error) {
      console.error('加载科目进度失败:', error)
      setLoading(false)
    }
  }

  const getSubjectInfo = (subject: Subject) => {
    const subjectInfo = {
      [Subject.ACCOUNTING]: {
        name: '会计',
        icon: '💰',
        color: 'blue',
        description: '企业会计准则、财务报表',
        chapters: 20
      },
      [Subject.AUDITING]: {
        name: '审计',
        icon: '🔍',
        color: 'purple',
        description: '审计准则、审计程序',
        chapters: 18
      },
      [Subject.TAX_LAW]: {
        name: '税法',
        icon: '📊',
        color: 'green',
        description: '增值税、所得税等税收法规',
        chapters: 15
      },
      [Subject.ECONOMIC_LAW]: {
        name: '经济法',
        icon: '⚖️',
        color: 'orange',
        description: '合同法、公司法等',
        chapters: 12
      },
      [Subject.FINANCIAL_MANAGEMENT]: {
        name: '财管',
        icon: '📈',
        color: 'red',
        description: '财务分析、投资决策',
        chapters: 16
      },
      [Subject.STRATEGY]: {
        name: '战略',
        icon: '🎯',
        color: 'indigo',
        description: '战略管理、风险管理',
        chapters: 10
      }
    }
    
    return subjectInfo[subject] || {
      name: '未知科目',
      icon: '📚',
      color: 'gray',
      description: '',
      chapters: 0
    }
  }

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: {
        bg: 'bg-blue-100',
        text: 'text-blue-600',
        border: 'border-blue-200',
        progress: 'default'
      },
      purple: {
        bg: 'bg-purple-100',
        text: 'text-purple-600',
        border: 'border-purple-200',
        progress: 'default'
      },
      green: {
        bg: 'bg-green-100',
        text: 'text-green-600',
        border: 'border-green-200',
        progress: 'success'
      },
      orange: {
        bg: 'bg-orange-100',
        text: 'text-orange-600',
        border: 'border-orange-200',
        progress: 'warning'
      },
      red: {
        bg: 'bg-red-100',
        text: 'text-red-600',
        border: 'border-red-200',
        progress: 'danger'
      },
      indigo: {
        bg: 'bg-indigo-100',
        text: 'text-indigo-600',
        border: 'border-indigo-200',
        progress: 'default'
      },
      gray: {
        bg: 'bg-gray-100',
        text: 'text-gray-600',
        border: 'border-gray-200',
        progress: 'default'
      }
    }
    
    return colorMap[color as keyof typeof colorMap] || colorMap.gray
  }

  if (loading) {
    return (
      <MobileLayout title="选择科目">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">加载中...</div>
        </div>
      </MobileLayout>
    )
  }

  return (
    <MobileLayout title="选择科目">
      <div className="space-y-4 pb-20">
        {/* 科目概览统计 */}
        <MobileCard>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-blue-600">
                {subjectProgress.length}
              </p>
              <p className="text-xs text-gray-500">总科目</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">
                {subjectProgress.filter(p => p.overallAccuracy >= 70).length}
              </p>
              <p className="text-xs text-gray-500">已掌握</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-600">
                {subjectProgress.filter(p => p.overallAccuracy < 70).length}
              </p>
              <p className="text-xs text-gray-500">需加强</p>
            </div>
          </div>
        </MobileCard>

        {/* 科目列表 */}
        <div className="space-y-4">
          {subjectProgress.map((progress) => {
            const info = getSubjectInfo(progress.subject)
            const colors = getColorClasses(info.color)
            
            return (
              <Link key={progress.subject} href={`/subjects/${progress.subject}`}>
                <MobileCard className={`border-2 ${colors.border} active:scale-[0.98] transition-transform cursor-pointer`}>
                  <div className="flex items-start space-x-4">
                    <div className={`w-16 h-16 ${colors.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <span className="text-3xl">{info.icon}</span>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {info.name}
                        </h3>
                        <span className={`text-sm font-medium ${colors.text}`}>
                          {progress.overallAccuracy.toFixed(1)}%
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-3">
                        {info.description}
                      </p>
                      
                      <div className="space-y-2">
                        <MobileProgress 
                          value={progress.overallAccuracy} 
                          variant={colors.progress as any}
                          size="sm"
                        />
                        
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>章节进度: {progress.completedChapters}/{progress.totalChapters}</span>
                          <span>题目: {progress.completedQuestions}/{progress.totalQuestions}</span>
                        </div>
                        
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>学习时间: {Math.floor(progress.totalTimeSpent / 60)}分钟</span>
                          <span>正确题数: {progress.correctAnswers}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </MobileCard>
              </Link>
            )
          })}
        </div>

        {/* 学习建议 */}
        <MobileCard>
          <h3 className="font-medium text-gray-900 mb-3">学习建议</h3>
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              <span>正确率≥80%：可以进入下一章节学习</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
              <span>正确率60-80%：建议先复习当前章节</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span className="w-2 h-2 bg-red-500 rounded-full"></span>
              <span>正确率&lt;60%：需要重新学习基础知识</span>
            </div>
          </div>
        </MobileCard>
      </div>
    </MobileLayout>
  )
}