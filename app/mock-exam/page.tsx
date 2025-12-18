'use client'

import { useState, useEffect } from 'react'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileCard } from '@/components/ui/cpa/MobileCard'
import { MobileButton } from '@/components/ui/cpa/MobileButton'
import { MobileProgress } from '@/components/ui/cpa/MobileProgress'
import { 
  Clock, 
  FileText, 
  Play, 
  RotateCcw,
  CheckCircle,
  AlertCircle,
  BarChart3,
  Calendar,
  Loader2,
  Award,
  BookOpen,
  User,
  Home
} from 'lucide-react'
import { Subject, MockExam, Question } from '@/lib/types/cpa'
import { mockExamService } from '@/lib/services/mock-exam'
import { progressTrackerService } from '@/lib/services/progress-tracker'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import Link from 'next/link'

type ExamState = 'setup' | 'taking' | 'review' | 'results'

// 考试进行中状态
interface ExamSession {
  examId: string
  title: string
  subject: Subject
  duration: number // 考试时长（分钟）
  passingScore: number
  questions: Question[]
  answers: (number | undefined)[]
  currentQuestionIndex: number
  startTime: Date
  endTime: Date
}

// 考试结果
interface ExamResult {
  examId: string
  title: string
  subject: Subject
  score: number
  totalQuestions: number
  correctAnswers: number
  incorrectAnswers: number
  accuracy: number
  timeSpent: number
  passed: boolean
  subjectScores: Array<{
    subject: Subject
    score: number
  }>
}

export default function MockExamPage() {
  const [examState, setExamState] = useState<ExamState>('setup')
  const [currentExam, setCurrentExam] = useState<ExamSession | null>(null)
  const [examResult, setExamResult] = useState<ExamResult | null>(null)
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'all'>('all')
  const [questionCount, setQuestionCount] = useState(50)
  const [timeLimit, setTimeLimit] = useState(120) // 分钟
  const [loading, setLoading] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(0)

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
    if (examState === 'taking' && timeRemaining > 0) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else if (examState === 'taking' && timeRemaining === 0) {
      handleTimeUp()
    }
  }, [examState, timeRemaining])

  const startExam = async () => {
    setLoading(true)
    try {
      console.log('开始创建模拟考试:', { selectedSubject, questionCount, timeLimit })
      const mockExam = await mockExamService.createMockExam({
        title: `${getSubjectName(selectedSubject === 'all' ? Subject.ACCOUNTING : selectedSubject)}模拟考试`,
        subject: selectedSubject === 'all' ? Subject.ACCOUNTING : selectedSubject,
        duration: timeLimit,
        questionCount: questionCount
      })
      
      console.log('创建的模拟考试:', mockExam)
      
      if (!mockExam.questions || mockExam.questions.length === 0) {
        console.error('模拟考试题目为空')
        setLoading(false)
        return
      }
      
      const startTime = new Date()
      const endTime = new Date(startTime.getTime() + timeLimit * 60 * 1000)
      
      const examSession: ExamSession = {
        examId: mockExam.id,
        title: mockExam.title,
        subject: mockExam.subject,
        duration: mockExam.duration,
        passingScore: mockExam.passingScore,
        questions: mockExam.questions,
        answers: new Array(mockExam.questions.length).fill(undefined),
        currentQuestionIndex: 0,
        startTime,
        endTime
      }
      
      console.log('创建的考试会话:', examSession)
      
      setCurrentExam(examSession)
      setTimeRemaining(timeLimit * 60) // 转换为秒
      setExamState('taking')
    } catch (error) {
      console.error('创建模拟考试失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const submitAnswer = (questionIndex: number, answerIndex: number) => {
    if (!currentExam) return

    const updatedAnswers = [...currentExam.answers]
    updatedAnswers[questionIndex] = answerIndex
    
    setCurrentExam({
      ...currentExam,
      answers: updatedAnswers
    })
  }

  const finishExam = async () => {
    if (!currentExam) return

    setLoading(true)
    try {
      // 准备答案数据
      const answers = currentExam.answers.map((answer, index) => {
        const question = currentExam.questions[index]
        return {
          questionId: question.id,
          userAnswer: answer !== undefined ? question.options![answer] : '',
          timeSpent: 60 // 平均答题时间，这里简化处理
        }
      }).filter(answer => answer.userAnswer !== '')

      // 提交考试答案
      const examRecord = await mockExamService.submitExam(
        currentExam.examId,
        'current-user',
        answers,
        currentExam.startTime
      )

      // 创建考试结果对象
      const result: ExamResult = {
        examId: currentExam.examId,
        title: currentExam.title,
        subject: currentExam.subject,
        score: examRecord.score,
        totalQuestions: currentExam.questions.length,
        correctAnswers: examRecord.correctAnswers,
        incorrectAnswers: currentExam.questions.length - examRecord.correctAnswers,
        accuracy: (examRecord.correctAnswers / currentExam.questions.length) * 100,
        timeSpent: Math.floor(examRecord.timeSpent / 60), // 转换为分钟
        passed: examRecord.passed,
        subjectScores: [{
          subject: currentExam.subject,
          score: examRecord.score
        }]
      }

      setExamResult(result)
      setExamState('results')
    } catch (error) {
      console.error('完成考试失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTimeUp = () => {
    if (currentExam) {
      finishExam()
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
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

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 80) return 'text-blue-600'
    if (score >= 70) return 'text-yellow-600'
    if (score >= 60) return 'text-orange-600'
    return 'text-red-600'
  }

  if (loading) {
    return (
      <MobileLayout title="模拟考试">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
            <p className="text-gray-600">正在准备考试...</p>
          </div>
        </div>
        
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  if (examState === 'setup') {
    return (
      <MobileLayout title="模拟考试">
        <div className="space-y-6">
          {/* 考试说明 */}
          <MobileCard>
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">模拟考试</h2>
              <p className="text-sm text-gray-600">
                模拟真实考试环境，检验学习成果
              </p>
            </div>
          </MobileCard>

          {/* 考试设置 */}
          <MobileCard>
            <h3 className="text-lg font-semibold mb-4">考试设置</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  考试科目
                </label>
                <select 
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value as Subject | 'all')}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">综合模拟</option>
                  <option value={Subject.ACCOUNTING}>会计</option>
                  <option value={Subject.AUDITING}>审计</option>
                  <option value={Subject.TAX_LAW}>税法</option>
                  <option value={Subject.ECONOMIC_LAW}>经济法</option>
                  <option value={Subject.FINANCIAL_MANAGEMENT}>财管</option>
                  <option value={Subject.STRATEGY}>战略</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  题目数量: {questionCount}
                </label>
                <input
                  type="range"
                  min="20"
                  max="100"
                  step="10"
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  时间限制: {timeLimit}分钟
                </label>
                <input
                  type="range"
                  min="30"
                  max="180"
                  step="30"
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </MobileCard>

          {/* 历史成绩 */}
          <MobileCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">历史成绩</h3>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="space-y-3">
              {mockExamService.getExamHistory().slice(0, 3).map((result, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">
                      {result.subject ? getSubjectName(result.subject) : '综合模拟'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(result.completedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${getScoreColor(result.score)}`}>
                      {result.score.toFixed(1)}分
                    </p>
                    <p className="text-xs text-gray-500">
                      正确率 {((result.correctAnswers / result.answers.length) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              ))}
              
              {mockExamService.getExamHistory().length === 0 && (
                <div className="text-center py-4">
                  <p className="text-gray-500 text-sm">暂无考试记录</p>
                </div>
              )}
            </div>
          </MobileCard>

          {/* 开始考试按钮 */}
            <MobileButton
            onClick={startExam}
            fullWidth
            size="lg"
            className="flex items-center justify-center"
          >
            <Play className="w-5 h-5 mr-2" />
            开始考试
          </MobileButton>
        </div>
        
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  if (examState === 'taking' && currentExam) {
    const currentQuestion = currentExam.questions[currentExam.currentQuestionIndex]
    const progress = ((currentExam.currentQuestionIndex + 1) / currentExam.questions.length) * 100

    return (
      <MobileLayout title={`第 ${currentExam.currentQuestionIndex + 1}/${currentExam.questions.length} 题`}>
        <div className="space-y-4">
          {/* 时间和进度 */}
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-blue-900">
                {formatTime(timeRemaining)}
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
                <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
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
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => submitAnswer(currentExam.currentQuestionIndex, index)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  currentExam.answers[currentExam.currentQuestionIndex] === index
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    currentExam.answers[currentExam.currentQuestionIndex] === index
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                  }`}>
                    {currentExam.answers[currentExam.currentQuestionIndex] === index && (
                      <div className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </div>
                  <span className="flex-1 text-gray-900">{option}</span>
                </div>
              </button>
            ))}
          </div>

          {/* 导航按钮 */}
          <div className="flex space-x-3">
            <MobileButton
              variant="outline"
              onClick={() => {
                if (currentExam.currentQuestionIndex > 0) {
                  setCurrentExam({
                    ...currentExam,
                    currentQuestionIndex: currentExam.currentQuestionIndex - 1
                  })
                }
              }}
              disabled={currentExam.currentQuestionIndex === 0}
            >
              上一题
            </MobileButton>

            {currentExam.currentQuestionIndex === currentExam.questions.length - 1 ? (
              <MobileButton
                onClick={finishExam}
                className="flex-1"
              >
                提交试卷
              </MobileButton>
            ) : (
              <MobileButton
                onClick={() => {
                  setCurrentExam({
                    ...currentExam,
                    currentQuestionIndex: currentExam.currentQuestionIndex + 1
                  })
                }}
                className="flex-1"
              >
                下一题
              </MobileButton>
            )}
          </div>

          {/* 题目导航 */}
          <MobileCard>
            <h4 className="text-sm font-medium mb-3">题目导航</h4>
            <div className="grid grid-cols-10 gap-2">
              {currentExam.questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setCurrentExam({
                      ...currentExam,
                      currentQuestionIndex: index
                    })
                  }}
                  className={`w-8 h-8 rounded text-xs font-medium ${
                    currentExam.answers[index] !== undefined
                      ? 'bg-green-100 text-green-800 border border-green-300'
                      : currentExam.currentQuestionIndex === index
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600 border border-gray-200'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </MobileCard>
        </div>
        
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  if (examState === 'results' && examResult) {
    return (
      <MobileLayout title="考试结果">
        <div className="space-y-6">
          {/* 总分 */}
          <MobileCard>
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <Award className="w-10 h-10 text-blue-600" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900">
                  {examResult.score.toFixed(1)}
                </h2>
                <p className="text-gray-600">考试得分</p>
              </div>
              <div className={`text-lg font-medium ${getScoreColor(examResult.score)}`}>
                {examResult.score >= 60 ? '通过' : '未通过'}
              </div>
            </div>
          </MobileCard>

          {/* 详细统计 */}
          <MobileCard>
            <h3 className="text-lg font-semibold mb-4">详细统计</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">正确率</span>
                <span className="font-medium">{examResult.accuracy.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">答题总数</span>
                <span className="font-medium">{examResult.totalQuestions}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">正确题数</span>
                <span className="font-medium text-green-600">{examResult.correctAnswers}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">错误题数</span>
                <span className="font-medium text-red-600">{examResult.incorrectAnswers}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">用时</span>
                <span className="font-medium">{examResult.timeSpent}分钟</span>
              </div>
            </div>
          </MobileCard>

          {/* 各科成绩 */}
          {examResult.subjectScores.length > 1 && (
            <MobileCard>
              <h3 className="text-lg font-semibold mb-4">各科成绩</h3>
              <div className="space-y-3">
                {examResult.subjectScores.map((score, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">{getSubjectName(score.subject)}</span>
                      <span className={`font-medium ${getScoreColor(score.score)}`}>
                        {score.score.toFixed(1)}%
                      </span>
                    </div>
                    <MobileProgress value={score.score} variant="default" size="sm" />
                  </div>
                ))}
              </div>
            </MobileCard>
          )}

          {/* 操作按钮 */}
          <div className="space-y-3">
            <MobileButton
              onClick={() => {
                setExamState('review')
              }}
              fullWidth
              className="flex items-center justify-center"
            >
              <CheckCircle className="w-5 h-5 mr-2" />
              查看答案
            </MobileButton>

            <Link href="/practice">
              <MobileButton
                variant="outline"
                fullWidth
              >
                返回练习
              </MobileButton>
            </Link>

            <MobileButton
              onClick={() => {
                setExamState('setup')
                setCurrentExam(null)
                setExamResult(null)
              }}
              variant="outline"
              fullWidth
              className="flex items-center justify-center"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              再考一次
            </MobileButton>
          </div>
        </div>
        
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  return null
}