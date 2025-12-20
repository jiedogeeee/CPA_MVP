'use client'

import { useState, useEffect } from 'react'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileCard } from '@/components/ui/cpa/MobileCard'
import { MobileButton } from '@/components/ui/cpa/MobileButton'
import { MobileProgress } from '@/components/ui/cpa/MobileProgress'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { 
  BookOpen, 
  BarChart3, 
  User, 
  Home,
  Clock,
  CheckCircle,
  XCircle,
  RotateCcw,
  Target,
  Filter,
  Search,
  Loader2,
  AlertCircle,
  Star,
  ChevronRight
} from 'lucide-react'
import { Subject, Question } from '@/lib/types/cpa'
import { questionBankService } from '@/lib/services/question-bank'
import { mistakeBookService } from '@/lib/services/mistake-book'
import { progressTrackerService } from '@/lib/services/progress-tracker'
import Link from 'next/link'

type PracticeMode = 'subject' | 'chapter' | 'difficulty' | 'mixed'

export default function PracticePage() {
  const [loading, setLoading] = useState(true)
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('subject')
  const [selectedSubject, setSelectedSubject] = useState<Subject>(Subject.ACCOUNTING)
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>('all')
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [answerHistory, setAnswerHistory] = useState<{
    questionIndex: number
    selectedAnswer: number
    isCorrect: boolean
    timeSpent: number
  }[]>([])
  const [startTime, setStartTime] = useState<Date | null>(null)
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now())
  const [showExplanation, setShowExplanation] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)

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
    // 初始化时不自动加载题目，等待用户选择
    setLoading(false)
  }, [])

  const loadQuestions = async () => {
    try {
      setLoading(true)
      console.log('开始加载题目数据...')
      
      // 首先检查是否有题目数据
      const allQuestions = await questionBankService.getQuestions({})
      console.log(`题库总题目数: ${allQuestions.length}`)
      
      // 获取指定科目的题目
      const filter = {
        subject: selectedSubject,
        limit: 20
      }
      const questionsData = await questionBankService.getQuestions(filter)
      setQuestions(questionsData)
      console.log(`加载了 ${questionsData.length} 道${getSubjectName(selectedSubject)}题目`)
      
      // 打印第一道题目的内容用于调试
      if (questionsData.length > 0) {
        console.log('第一道题目:', questionsData[0])
      }
    } catch (error) {
      console.error('加载题目失败:', error)
    } finally {
      setLoading(false)
    }
  }

  // 当选择科目或难度变化时，如果已开始练习则重新加载题目
  useEffect(() => {
    // 只有在已开始练习(questions有数据)且用户重新选择时才重新加载
    // 默认情况下不自动加载，等待用户点击"开始练习"
  }, [selectedSubject, selectedDifficulty])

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

  const getSubjectIcon = (subject: Subject) => {
    const icons = {
      [Subject.ACCOUNTING]: '💰',
      [Subject.AUDITING]: '🔍',
      [Subject.TAX_LAW]: '📊',
      [Subject.ECONOMIC_LAW]: '⚖️',
      [Subject.FINANCIAL_MANAGEMENT]: '📈',
      [Subject.STRATEGY]: '🎯'
    }
    return icons[subject] || '📚'
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const startPractice = async () => {
    setLoading(true)
    try {
      let practiceQuestions: Question[] = []

      switch (practiceMode) {
        case 'subject':
          practiceQuestions = await questionBankService.getQuestions({
            subject: selectedSubject,
            limit: 20
          })
          break
        case 'difficulty':
          if (selectedDifficulty === 'all') {
            practiceQuestions = await questionBankService.getQuestions({
              subject: selectedSubject,
              limit: 20
            })
          } else {
            practiceQuestions = await questionBankService.getQuestions({
              subject: selectedSubject,
              difficulty: selectedDifficulty as any,
              limit: 20
            })
          }
          break
        case 'mixed':
          practiceQuestions = questionBankService.getRandomQuestions(20)
          break
        default:
          practiceQuestions = await questionBankService.getQuestions({
            subject: selectedSubject,
            limit: 20
          })
      }

      if (practiceQuestions.length === 0) {
        practiceQuestions = questionBankService.getRandomQuestions(10)
      }

      setQuestions(practiceQuestions)
      setCurrentQuestionIndex(0)
      setSelectedAnswer(null)
      setShowResult(false)
      setAnswerHistory([])
      setStartTime(new Date())
      setQuestionStartTime(Date.now())
      setShowExplanation(false)
      setIsCorrect(false)
    } catch (error) {
      console.error('开始练习失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerSelect = (answerIndex: number) => {
    if (showResult) return
    
    setSelectedAnswer(answerIndex)
  }

  const submitAnswer = () => {
    if (selectedAnswer === null || !questions[currentQuestionIndex]) return

    const currentQuestion = questions[currentQuestionIndex]
    const selectedAnswerText = currentQuestion.options[selectedAnswer]
    
    // 处理不同类型的正确答案
    let isCorrect = false
    if (Array.isArray(currentQuestion.correctAnswer)) {
      // 多选题：检查选中的答案是否在正确答案数组中
      isCorrect = currentQuestion.correctAnswer.includes(selectedAnswerText)
    } else if (typeof currentQuestion.correctAnswer === 'string') {
      // 单选题：检查答案文本是否匹配
      isCorrect = selectedAnswerText === currentQuestion.correctAnswer
    } else if (typeof currentQuestion.correctAnswer === 'number') {
      // 数字索引：直接比较索引
      isCorrect = selectedAnswer === currentQuestion.correctAnswer
    }
    
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000)
    
    // 保存答题结果
    setIsCorrect(isCorrect)

    // 记录答案历史
    setAnswerHistory([
      ...answerHistory,
      {
        questionIndex: currentQuestionIndex,
        selectedAnswer,
        isCorrect,
        timeSpent
      }
    ])

    // 记录学习进度
    progressTrackerService.recordAnswer(
      'current-user',
      currentQuestion.id,
      isCorrect,
      timeSpent
    )

    // 如果答错了，记录到错题本
    if (!isCorrect) {
      const answerRecord: any = {
        id: `answer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        questionId: currentQuestion.id,
        userAnswer: typeof selectedAnswer === 'number' ? 
          (currentQuestion.options ? currentQuestion.options[selectedAnswer] : selectedAnswer.toString()) : 
          selectedAnswer,
        isCorrect: false,
        timeSpent: timeSpent,
        attempts: 1,
        answeredAt: new Date(),
        sessionId: 'practice-session'
      }
      
      mistakeBookService.recordMistake(answerRecord)
    }

    setShowResult(true)
  }

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setSelectedAnswer(null)
      setShowResult(false)
      setShowExplanation(false)
      setQuestionStartTime(Date.now())
      setIsCorrect(false)
    } else {
      // 练习结束，显示结果
      finishPractice()
    }
  }

  const finishPractice = () => {
    // 计算总体统计
    const correctCount = answerHistory.filter(h => h.isCorrect).length
    const totalTime = answerHistory.reduce((sum, h) => sum + h.timeSpent, 0)
    const accuracy = questions.length > 0 ? (correctCount / questions.length) * 100 : 0

    // 这里可以跳转到结果页面或显示模态框
    console.log('练习完成:', { correctCount, totalTime, accuracy })
  }

  const restartPractice = () => {
    startPractice()
  }

  const exitPractice = () => {
    setQuestions([])
    setCurrentQuestionIndex(0)
    setSelectedAnswer(null)
    setShowResult(false)
    setAnswerHistory([])
    setStartTime(null)
    setShowExplanation(false)
    setIsCorrect(false)
  }

  if (loading && questions.length === 0) {
    return (
      <MobileLayout title="题库练习">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
            <p className="text-gray-600">加载题库数据...</p>
          </div>
        </div>
      </MobileLayout>
    )
  }

  // 练习设置页面
  if (questions.length === 0) {
    return (
      <MobileLayout title="题库练习">
        <div className="space-y-6">
          {/* 欢迎信息 */}
          <MobileCard>
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">题库练习</h2>
                <p className="text-gray-600">选择科目和难度开始练习</p>
              </div>
            </div>
          </MobileCard>

          {/* 练习模式选择 */}
          <MobileCard>
            <h3 className="text-lg font-semibold mb-4">练习模式</h3>
            <div className="space-y-3">
              {[
                { mode: 'subject' as PracticeMode, label: '按科目练习', desc: '选择特定科目进行针对性练习' },
                { mode: 'difficulty' as PracticeMode, label: '按难度练习', desc: '根据难度等级循序渐进' },
                { mode: 'mixed' as PracticeMode, label: '随机混合', desc: '随机抽取各科目题目' }
              ].map(({ mode, label, desc }) => (
                <button
                  key={mode}
                  onClick={() => setPracticeMode(mode)}
                  className={`w-full p-4 border-2 rounded-lg text-left transition-colors ${
                    practiceMode === mode
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <h4 className="font-medium text-gray-900">{label}</h4>
                  <p className="text-sm text-gray-600 mt-1">{desc}</p>
                </button>
              ))}
            </div>
          </MobileCard>

          {/* 科目选择 */}
          {(practiceMode === 'subject' || practiceMode === 'difficulty') && (
            <MobileCard>
              <h3 className="text-lg font-semibold mb-4">选择科目</h3>
              <div className="grid grid-cols-2 gap-3">
                {Object.values(Subject).map((subject) => (
                  <button
                    key={subject}
                    onClick={() => setSelectedSubject(subject)}
                    className={`p-4 border-2 rounded-lg transition-colors ${
                      selectedSubject === subject
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-center">
                      <div className="text-2xl mb-2">{getSubjectIcon(subject)}</div>
                      <div className="font-medium text-gray-900">{getSubjectName(subject)}</div>
                    </div>
                  </button>
                ))}
              </div>
            </MobileCard>
          )}

          {/* 难度选择 */}
          {practiceMode === 'difficulty' && (
            <MobileCard>
              <h3 className="text-lg font-semibold mb-4">选择难度</h3>
              <div className="space-y-3">
                {[
                  { value: 'all', label: '全部难度', desc: '包含所有难度的题目' },
                  { value: 'easy', label: '简单', desc: '基础题目，适合入门' },
                  { value: 'medium', label: '中等', desc: '标准难度，适合练习' },
                  { value: 'hard', label: '困难', desc: '高难度题目，挑战自我' }
                ].map(({ value, label, desc }) => (
                  <button
                    key={value}
                    onClick={() => setSelectedDifficulty(value as any)}
                    className={`w-full p-4 border-2 rounded-lg text-left transition-colors ${
                      selectedDifficulty === value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <h4 className="font-medium text-gray-900">{label}</h4>
                    <p className="text-sm text-gray-600 mt-1">{desc}</p>
                  </button>
                ))}
              </div>
            </MobileCard>
          )}

          {/* 开始练习按钮 */}
          <MobileButton
            onClick={startPractice}
            fullWidth
            size="lg"
            className="flex items-center justify-center"
          >
            <Target className="w-5 h-5 mr-2" />
            开始练习
          </MobileButton>

          {/* 快速访问 */}
          <div className="grid grid-cols-2 gap-4">
            <Link href="/mock-exam">
              <MobileCard className="active:scale-[0.98] transition-transform cursor-pointer">
                <div className="text-center">
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Target className="w-6 h-6 text-red-600" />
                  </div>
                  <h3 className="font-medium text-gray-900 mb-1">模拟考试</h3>
                  <p className="text-xs text-gray-500">真题模拟</p>
                </div>
              </MobileCard>
            </Link>

            <Link href="/mistakes">
              <MobileCard className="active:scale-[0.98] transition-transform cursor-pointer">
                <div className="text-center">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <RotateCcw className="w-6 h-6 text-orange-600" />
                  </div>
                  <h3 className="font-medium text-gray-900 mb-1">错题复习</h3>
                  <p className="text-xs text-gray-500">智能复习</p>
                </div>
              </MobileCard>
            </Link>
          </div>

          {/* 底部间距 */}
          <div className="h-20" />
        </div>
        
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  // 练习进行中页面
  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100
  const totalTime = startTime ? Math.floor((Date.now() - startTime.getTime()) / 1000) : 0

  return (
    <MobileLayout title={`第 ${currentQuestionIndex + 1}/${questions.length} 题`}>
      <div className="space-y-4">
        {/* 进度和时间 */}
        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <span className="font-medium text-blue-900">
              {Math.floor(totalTime / 60)}:{(totalTime % 60).toString().padStart(2, '0')}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-blue-700">
              {Math.round(progress)}%
            </span>
          </div>
        </div>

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
            const isSelected = selectedAnswer === index
            
            // 处理不同类型的正确答案判断
            let isCorrect = false
            if (showResult) {
              if (Array.isArray(currentQuestion.correctAnswer)) {
                // 多选题：检查当前选项是否在正确答案数组中
                isCorrect = currentQuestion.correctAnswer.includes(option)
              } else if (typeof currentQuestion.correctAnswer === 'string') {
                // 单选题：检查选项文本是否匹配正确答案
                isCorrect = option === currentQuestion.correctAnswer
              } else if (typeof currentQuestion.correctAnswer === 'number') {
                // 数字索引：检查索引是否匹配
                isCorrect = index === currentQuestion.correctAnswer
              }
            }
            
            const isWrong = showResult && isSelected && !isCorrect

            return (
              <button
                key={index}
                onClick={() => handleAnswerSelect(index)}
                disabled={showResult}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  isCorrect
                    ? 'border-green-500 bg-green-50'
                    : isWrong
                    ? 'border-red-500 bg-red-50'
                    : isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                } ${showResult ? 'cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    isCorrect
                      ? 'border-green-500 bg-green-500'
                      : isWrong
                      ? 'border-red-500 bg-red-500'
                      : isSelected
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  }`}>
                    {(isCorrect || isWrong || isSelected) && (
                      <div className={`w-2 h-2 rounded-full ${
                        isCorrect || (isSelected && !showResult)
                          ? 'bg-white'
                          : 'bg-white'
                      }`} />
                    )}
                  </div>
                  <span className={`flex-1 ${
                    isCorrect ? 'text-green-900 font-medium' :
                    isWrong ? 'text-red-900' :
                    isSelected ? 'text-blue-900 font-medium' :
                    'text-gray-900'
                  }`}>
                    {option}
                  </span>
                  {isCorrect && <CheckCircle className="w-5 h-5 text-green-600" />}
                  {isWrong && <XCircle className="w-5 h-5 text-red-600" />}
                </div>
              </button>
            )
          })}
        </div>

        {/* 答案解析 */}
        {showResult && (
          <MobileCard>
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center">
                {isCorrect ? (
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 mr-2" />
                )}
                {isCorrect ? '回答正确' : '回答错误'}
              </h4>
              
              {currentQuestion.explanation && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>解析：</strong>{currentQuestion.explanation}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  用时：{Math.floor((Date.now() - questionStartTime) / 1000)}秒
                </span>
                
                {!showExplanation && (
                  <button
                    onClick={() => setShowExplanation(true)}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    查看详细解析
                  </button>
                )}
              </div>
            </div>
          </MobileCard>
        )}

        {/* 操作按钮 */}
        <div className="flex space-x-3">
          {!showResult ? (
            <MobileButton
              onClick={submitAnswer}
              disabled={selectedAnswer === null}
              className="flex-1"
            >
              提交答案
            </MobileButton>
          ) : (
            <>
              <MobileButton
                variant="outline"
                onClick={() => setShowExplanation(!showExplanation)}
                className="flex-1"
              >
                {showExplanation ? '收起解析' : '详细解析'}
              </MobileButton>
              
              <MobileButton
                onClick={nextQuestion}
                className="flex-1"
              >
                {currentQuestionIndex < questions.length - 1 ? '下一题' : '完成练习'}
              </MobileButton>
            </>
          )}
        </div>

        {/* 题目导航 */}
        <MobileCard>
          <h4 className="text-sm font-medium mb-3">题目导航</h4>
          <div className="grid grid-cols-10 gap-2">
            {questions.map((_, index) => {
              const history = answerHistory.find(h => h.questionIndex === index)
              const isCurrent = index === currentQuestionIndex
              
              return (
                <button
                  key={index}
                  disabled
                  className={`w-8 h-8 rounded text-xs font-medium ${
                    history?.isCorrect
                      ? 'bg-green-100 text-green-800 border border-green-300'
                      : history
                      ? 'bg-red-100 text-red-800 border border-red-300'
                      : isCurrent
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600 border border-gray-200'
                  }`}
                >
                  {index + 1}
                </button>
              )
            })}
          </div>
        </MobileCard>

        {/* 退出练习按钮 */}
        <MobileButton
          variant="outline"
          onClick={exitPractice}
          fullWidth
          className="flex items-center justify-center"
        >
          退出练习
        </MobileButton>

        {/* 底部间距 */}
        <div className="h-20" />
      </div>
      
      <BottomNavigation items={navItems} />
    </MobileLayout>
  )
}