'use client'

import { useState, useEffect } from 'react'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileCard } from '@/components/ui/cpa/MobileCard'
import { MobileButton } from '@/components/ui/cpa/MobileButton'
import { MobileTabs } from '@/components/ui/cpa/MobileTabs'
import { MobileProgress } from '@/components/ui/cpa/MobileProgress'
import { 
  Target, 
  RefreshCw, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  BookOpen,
  Search,
  Filter,
  Clock,
  AlertCircle,
  Trash2,
  Star,
  Loader2,
  BarChart3,
  User,
  Home,
  Brain
} from 'lucide-react'
import { Subject, Question, MistakeRecord } from '@/lib/types/cpa'
import { mistakeBookService } from '@/lib/services/mistake-book'
import { questionBankService } from '@/lib/services/question-bank'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { AIDiagnosisModal } from '@/components/ui/cpa/AIDiagnosisModal'
import Link from 'next/link'

export default function MistakesPage() {
  const [mistakes, setMistakes] = useState<MistakeRecord[]>([])
  const [filteredMistakes, setFilteredMistakes] = useState<MistakeRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'all'>('all')
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [reviewMode, setReviewMode] = useState(false)
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0)
  const [reviewQuestions, setReviewQuestions] = useState<Question[]>([])
  const [isDiagnosisModalOpen, setIsDiagnosisModalOpen] = useState(false)
  const [selectedMistakeForDiagnosis, setSelectedMistakeForDiagnosis] = useState<MistakeRecord | null>(null)

  const navItems = [
    {
      id: 'home',
      label: '首页',
      icon: <Home className="w-5 h-5" />,
      href: '/home'
    },
    {
      id: 'practice',
      label: '练习',
      icon: <BookOpen className="w-5 h-5" />,
      href: '/practice'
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
    loadMistakes()
  }, [])

  useEffect(() => {
    filterMistakes()
  }, [mistakes, selectedSubject, selectedDifficulty, searchTerm])

  const loadMistakes = async () => {
    try {
      const allMistakes = mistakeBookService.getMistakes()
      setMistakes(allMistakes)
      setLoading(false)
    } catch (error) {
      console.error('加载错题失败:', error)
      setLoading(false)
    }
  }

  const filterMistakes = () => {
    let filtered = mistakes

    // 按科目过滤
    if (selectedSubject !== 'all') {
      filtered = filtered.filter(mistake => mistake.subject === selectedSubject)
    }

    // 按难度过滤 - 需要通过questionId获取题目
    if (selectedDifficulty !== 'all') {
      filtered = filtered.filter(mistake => {
        const question = questionBankService.getQuestion(mistake.questionId)
        return question?.difficulty === selectedDifficulty
      })
    }

    // 按搜索词过滤
    if (searchTerm) {
      filtered = filtered.filter(mistake => {
        const question = questionBankService.getQuestion(mistake.questionId)
        if (!question) return false
        
        return question.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (question.options && question.options.some(option => 
            option.toLowerCase().includes(searchTerm.toLowerCase())
          ))
      })
    }

    setFilteredMistakes(filtered)
  }

  const startReview = async () => {
    if (filteredMistakes.length === 0) return

    setLoading(true)
    try {
      // 获取推荐复习的错题
      const reviewRecommendations = mistakeBookService.getRecommendedReview(20)
      const questions = reviewRecommendations.map(rec => rec.question)
      setReviewQuestions(questions)
      setReviewMode(true)
      setCurrentReviewIndex(0)
    } catch (error) {
      console.error('开始复习失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAsMastered = (mistakeId: string) => {
    mistakeBookService.markAsMastered(mistakeId)
    loadMistakes()
  }

  const deleteMistake = (mistakeId: string) => {
    // Since deleteMistake doesn't exist in the service, we'll just mark as mastered
    mistakeBookService.markAsMastered(mistakeId)
    loadMistakes()
  }

  const startAIDiagnosis = (mistake: MistakeRecord) => {
    setSelectedMistakeForDiagnosis(mistake)
    setIsDiagnosisModalOpen(true)
  }

  const closeDiagnosisModal = () => {
    setIsDiagnosisModalOpen(false)
    setSelectedMistakeForDiagnosis(null)
  }

  const getSubjectName = (subject: Subject) => {
    const names = {
      [Subject.ACCOUNTING]: '会计',
      [Subject.AUDITING]: '审计',
      [Subject.TAX_LAW]: '税法',
      [Subject.ECONOMIC_LAW]: '经济法',
      [Subject.FINANCIAL_MANAGEMENT]: '财管',
      [Subject.STRATEGY]: '战略'
    }
    return names[subject] || '未知科目'
  }

  const getQuestionForMistake = (mistake: MistakeRecord) => {
    return questionBankService.getQuestion(mistake.questionId)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getMistakeFrequencyColor = (frequency: number) => {
    if (frequency >= 5) return 'text-red-600'
    if (frequency >= 3) return 'text-orange-600'
    return 'text-gray-600'
  }

  const tabs = [
    { id: 'all', label: '全部错题', count: mistakes.length },
    { id: 'frequent', label: '高频错题', count: mistakes.filter(m => m.mistakeCount >= 3).length },
    { id: 'recent', label: '最近错题', count: mistakes.filter(m => {
  const lastMistakeDate = m.lastMistakeAt ? m.lastMistakeAt.getTime() : null;
  if (!lastMistakeDate) return false; // Return false if the date is undefined or null
  const daysSince = Math.floor((Date.now() - lastMistakeDate) / (1000 * 60 * 60 * 24));
  return daysSince <= 7;
}).length },

    { id: 'unmastered', label: '未掌握', count: mistakes.filter(m => !m.mastered).length }
  ]

  if (loading && !reviewMode) {
    return (
      <MobileLayout title="错题本">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
            <p className="text-gray-600">加载错题数据...</p>
          </div>
        </div>
      </MobileLayout>
    )
  }

  if (reviewMode && reviewQuestions.length > 0) {
    const currentQuestion = reviewQuestions[currentReviewIndex]
    const progress = ((currentReviewIndex + 1) / reviewQuestions.length) * 100

    return (
      <MobileLayout title={`错题复习 ${currentReviewIndex + 1}/${reviewQuestions.length}`}>
        <div className="space-y-4">
          {/* 进度条 */}
          <MobileProgress value={progress} variant="primary" />

          {/* 题目内容 */}
          <MobileCard>
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                  {getSubjectName(currentQuestion.subject)}
                </span>
                <span className={`px-2 py-1 text-xs rounded-full ${getDifficultyColor(currentQuestion.difficulty)}`}>
                  {currentQuestion.difficulty}
                </span>
              </div>
              
              <h3 className="text-lg font-medium text-gray-900 leading-relaxed">
                {currentQuestion.content}
              </h3>

              {currentQuestion.source && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-xs text-yellow-800">
                    <strong>来源：</strong>{currentQuestion.source}
                  </p>
                </div>
              )}
            </div>
          </MobileCard>

          {/* 选项 */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => {
              const isCorrect = index === currentQuestion.correctAnswer
              return (
                <div
                  key={index}
                  className={`w-full p-4 rounded-lg border-2 ${
                    isCorrect 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      isCorrect 
                        ? 'border-green-500 bg-green-500' 
                        : 'border-gray-300'
                    }`}>
                      {isCorrect && (
                        <div className="w-2 h-2 bg-white rounded-full" />
                      )}
                    </div>
                    <span className={`flex-1 ${isCorrect ? 'text-green-900 font-medium' : 'text-gray-600'}`}>
                      {option}
                    </span>
                    {isCorrect && <CheckCircle className="w-5 h-5 text-green-600" />}
                  </div>
                </div>
              )
            })}
          </div>

          {/* 答案解析 */}
          <MobileCard>
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">答案解析</h4>
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  {currentQuestion.explanation || '暂无解析'}
                </p>
              </div>
            </div>
          </MobileCard>

          {/* 操作按钮 */}
          <div className="flex space-x-3">
            <MobileButton
              variant="outline"
              onClick={() => {
                if (currentReviewIndex > 0) {
                  setCurrentReviewIndex(currentReviewIndex - 1)
                }
              }}
              disabled={currentReviewIndex === 0}
            >
              上一题
            </MobileButton>

            {currentReviewIndex === reviewQuestions.length - 1 ? (
              <Link href="/mistakes">
                <MobileButton className="flex-1">
                  完成复习
                </MobileButton>
              </Link>
            ) : (
              <MobileButton
                onClick={() => {
                  setCurrentReviewIndex(currentReviewIndex + 1)
                }}
                className="flex-1"
              >
                下一题
              </MobileButton>
            )}
          </div>

          <MobileButton
            variant="outline"
            onClick={() => setReviewMode(false)}
            fullWidth
          >
            退出复习
          </MobileButton>
        </div>
        
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  return (
    <MobileLayout title="错题本">
      <div className="space-y-6">
        {/* 统计概览 */}
        <MobileCard>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <Target className="w-8 h-8 text-red-600" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">{mistakes.length}</h2>
              <p className="text-gray-600">道错题</p>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-lg font-semibold text-orange-600">
                  {mistakes.filter(m => m.mistakeCount >= 3).length}
                </p>
                <p className="text-xs text-gray-500">高频错题</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-red-600">
                  {mistakes.filter(m => !m.mastered).length}
                </p>
                <p className="text-xs text-gray-500">未掌握</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-green-600">
                  {mistakes.filter(m => m.mastered).length}
                </p>
                <p className="text-xs text-gray-500">已掌握</p>
              </div>
            </div>
          </div>
        </MobileCard>

        {/* 快速操作 */}
        <div className="grid grid-cols-2 gap-4">
          <MobileButton
            onClick={startReview}
            disabled={filteredMistakes.length === 0}
            className="flex items-center justify-center"
          >
            <RefreshCw className="w-5 h-5 mr-2" />
            智能复习
          </MobileButton>
          
          <Link href="/practice">
            <MobileButton
              variant="outline"
              className="flex items-center justify-center"
            >
              <BookOpen className="w-5 h-5 mr-2" />
              专项练习
            </MobileButton>
          </Link>
        </div>

        {/* 筛选和搜索 */}
        <MobileCard>
          <div className="space-y-4">
            {/* 搜索框 */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索错题内容..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* 筛选选项 */}
            <div className="grid grid-cols-2 gap-3">
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value as Subject | 'all')}
                className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">所有科目</option>
                <option value={Subject.ACCOUNTING}>会计</option>
                <option value={Subject.AUDITING}>审计</option>
                <option value={Subject.TAX_LAW}>税法</option>
                <option value={Subject.ECONOMIC_LAW}>经济法</option>
                <option value={Subject.FINANCIAL_MANAGEMENT}>财管</option>
                <option value={Subject.STRATEGY}>战略</option>
              </select>

              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">所有难度</option>
                <option value="easy">简单</option>
                <option value="medium">中等</option>
                <option value="hard">困难</option>
              </select>
            </div>
          </div>
        </MobileCard>

        {/* 标签页 */}
        <MobileTabs
          tabs={tabs}
          activeTab="all"
          onTabChange={(tabId) => {
            // 这里可以实现标签切换逻辑
            console.log('切换到标签:', tabId)
          }}
        />

        {/* 错题列表 */}
        <div className="space-y-4">
          {filteredMistakes.map((mistake) => {
            const question = getQuestionForMistake(mistake)
            if (!question) return null
            
            return (
              <MobileCard key={mistake.id} className="relative">
                <div className="space-y-3">
                  {/* 题目头部信息 */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {getSubjectName(mistake.subject)}
                      </span>
                      <span className={`px-2 py-1 text-xs rounded-full ${getDifficultyColor(question.difficulty)}`}>
                        {question.difficulty}
                      </span>
                      {mistake.mastered && (
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                      )}
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <Clock className="w-4 h-4" />
                      <span>{Math.floor((Date.now() - mistake.createdAt.getTime()) / (1000 * 60 * 60 * 24))}天前</span>
                    </div>
                  </div>

                  {/* 题目内容 */}
                  <div>
                    <p className="text-gray-900 text-sm leading-relaxed line-clamp-3">
                      {question.content}
                    </p>
                  </div>

                  {/* 错误统计 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-xs">
                      <div className="flex items-center space-x-1">
                        <XCircle className="w-4 h-4 text-red-500" />
                        <span className={`font-medium ${getMistakeFrequencyColor(mistake.mistakeCount)}`}>
                          错{mistake.mistakeCount}次
                        </span>
                      </div>
                      {mistake.attemptCount > 0 && (
                        <div className="flex items-center space-x-1">
                          <TrendingUp className="w-4 h-4 text-green-600" />
                          <span>{mistake.attemptCount}次练习</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <MobileButton
                        variant="outline"
                        onClick={() => startAIDiagnosis(mistake)}
                        className="flex items-center"
                      >
                        <Brain className="w-4 h-4 mr-1" />
                        AI诊断
                      </MobileButton>
                      <MobileButton
                        variant="outline"
                        onClick={() => markAsMastered(mistake.id)}
                      >
                        {mistake.mastered ? '已掌握' : '标记掌握'}
                      </MobileButton>
                      <MobileButton
                        variant="outline"
                        onClick={() => deleteMistake(mistake.id)}
                      >
                        删除
                      </MobileButton>
                    </div>
                  </div>
                </div>
              </MobileCard>
            )
          })}
        </div>

        {/* 页脚导航 */}
        <BottomNavigation items={navItems} />
      </div>

      {/* AI诊断模态框 */}
      {selectedMistakeForDiagnosis && (
        <AIDiagnosisModal
          isOpen={isDiagnosisModalOpen}
          onClose={closeDiagnosisModal}
          questionData={{
            subject: getSubjectName(selectedMistakeForDiagnosis.subject),
            questionContent: getQuestionForMistake(selectedMistakeForDiagnosis)?.content || '',
            correctAnswer: String.fromCharCode(65 + (getQuestionForMistake(selectedMistakeForDiagnosis)?.correctAnswer || 0)),
            userAnswer: selectedMistakeForDiagnosis.wrongAnswer,
            userProcess: '', // 可以根据实际需求添加
            historySummary: '' // 可以根据实际需求添加
          }}
        />
      )}
    </MobileLayout>
  )
}
