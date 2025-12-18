'use client'

import { useState, useEffect } from 'react'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileCard } from '@/components/ui/cpa/MobileCard'
import { MobileButton } from '@/components/ui/cpa/MobileButton'
import { MobileProgress } from '@/components/ui/cpa/MobileProgress'
import { 
  Calendar, 
  Clock, 
  Target, 
  TrendingUp,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  AlertCircle,
  BookOpen,
  Award,
  Play,
  Pause,
  RotateCcw,
  BarChart3,
  Users,
  Coffee,
  Brain,
  Loader2,
  ChevronRight,
  User,
  Home
} from 'lucide-react'
import { Subject, StudyPlan, StudyTask, StudySession } from '@/lib/types/cpa'
import { studyPlanService } from '@/lib/services/study-plan'
import { progressTrackerService } from '@/lib/services/progress-tracker'
import { notificationService } from '@/lib/services/notification-service'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import Link from 'next/link'

type PlanView = 'overview' | 'create' | 'detail' | 'edit'

export default function StudyPlanPage() {
  const [loading, setLoading] = useState(true)
  const [currentView, setCurrentView] = useState<PlanView>('overview')
  const [studyPlans, setStudyPlans] = useState<StudyPlan[]>([])
  const [selectedPlan, setSelectedPlan] = useState<StudyPlan | null>(null)
  const [todaySessions, setTodaySessions] = useState<StudySession[]>([])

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

  // 新建计划表单状态
  const [newPlan, setNewPlan] = useState({
    name: '',
    description: '',
    subjects: [] as Subject[],
    difficulty: 'intermediate' as 'beginner' | 'intermediate' | 'advanced',
    dailyHours: 2,
    weeklyDays: 5,
    targetDate: '',
    examDate: ''
  })

  // 新建任务表单状态
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    type: 'practice' as 'practice' | 'review' | 'mock_exam' | 'study_concepts',
    subject: Subject.ACCOUNTING,
    duration: 60, // 分钟
    priority: 'medium' as 'low' | 'medium' | 'high'
  })

  useEffect(() => {
    loadStudyPlans()
    loadTodaySessions()
  }, [])

  const loadStudyPlans = async () => {
    try {
      const plans = studyPlanService.getAllPlans('current-user')
      setStudyPlans(plans)
      setLoading(false)
    } catch (error) {
      console.error('加载学习计划失败:', error)
      setLoading(false)
    }
  }

  const loadTodaySessions = () => {
    const sessions = studyPlanService.getTodaySessions('current-user')
    setTodaySessions(sessions)
  }

  const createStudyPlan = async () => {
    try {
      const plan = studyPlanService.createStudyPlan('current-user', {
        name: newPlan.name,
        description: newPlan.description,
        subjects: newPlan.subjects,
        difficulty: newPlan.difficulty,
        dailyHours: newPlan.dailyHours,
        weeklyDays: newPlan.weeklyDays,
        targetDate: new Date(newPlan.targetDate),
        examDate: new Date(newPlan.examDate)
      })
      
      setStudyPlans([...studyPlans, plan])
      setCurrentView('overview')
      resetNewPlanForm()
      
      // 启用学习提醒
      await notification.enableStudyReminders(plan.id)
    } catch (error) {
      console.error('创建学习计划失败:', error)
    }
  }

  const addTaskToPlan = (planId: string) => {
    try {
      const task = studyPlanService.addTaskToPlan(planId, {
        title: newTask.title,
        description: newTask.description,
        type: newTask.type,
        subject: newTask.subject,
        estimatedDuration: newTask.duration,
        priority: newTask.priority,
        dueDate: new Date()
      })
      
      // 更新选中的计划
      if (selectedPlan && selectedPlan.id === planId) {
        setSelectedPlan({
          ...selectedPlan,
          tasks: [...selectedPlan.tasks, task]
        })
      }
      
      resetNewTaskForm()
    } catch (error) {
      console.error('添加任务失败:', error)
    }
  }

  const startStudySession = async (taskId: string) => {
    try {
      const session = studyPlanService.startStudySession('current-user', taskId)
      loadTodaySessions()
      
      // 这里可以跳转到学习页面或启动计时器
      console.log('开始学习会话:', session)
    } catch (error) {
      console.error('开始学习会话失败:', error)
    }
  }

  const completeStudySession = async (sessionId: string) => {
    try {
      studyPlanService.completeStudySession(sessionId, true)
      loadTodaySessions()
      
      // 重新加载计划数据
      await loadStudyPlans()
    } catch (error) {
      console.error('完成学习会话失败:', error)
    }
  }

  const deletePlan = (planId: string) => {
    try {
      studyPlanService.deletePlan(planId)
      setStudyPlans(studyPlans.filter(p => p.id !== planId))
      if (selectedPlan && selectedPlan.id === planId) {
        setSelectedPlan(null)
        setCurrentView('overview')
      }
    } catch (error) {
      console.error('删除计划失败:', error)
    }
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

  const getTaskIcon = (type: string) => {
    const icons = {
      practice: <BookOpen className="w-5 h-5" />,
      review: <RotateCcw className="w-5 h-5" />,
      mock_exam: <Target className="w-5 h-5" />,
      study_concepts: <Brain className="w-5 h-5" />
    }
    return icons[type] || <BookOpen className="w-5 h-5" />
  }

  const getTaskTypeName = (type: string) => {
    const names = {
      practice: '练习',
      review: '复习',
      mock_exam: '模拟考试',
      study_concepts: '概念学习'
    }
    return names[type] || '其他'
  }

  const resetNewPlanForm = () => {
    setNewPlan({
      name: '',
      description: '',
      subjects: [],
      difficulty: 'intermediate',
      dailyHours: 2,
      weeklyDays: 5,
      targetDate: '',
      examDate: ''
    })
  }

  const resetNewTaskForm = () => {
    setNewTask({
      title: '',
      description: '',
      type: 'practice',
      subject: Subject.ACCOUNTING,
      duration: 60,
      priority: 'medium'
    })
  }

  const notification = notificationService

  if (loading) {
    return (
      <MobileLayout title="学习计划">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
            <p className="text-gray-600">加载学习计划...</p>
          </div>
        </div>
      </MobileLayout>
    )
  }

  if (currentView === 'create') {
    return (
      <MobileLayout title="创建学习计划">
        <div className="space-y-6">
          {/* 基本信息 */}
          <MobileCard>
            <h3 className="text-lg font-semibold mb-4">基本信息</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  计划名称
                </label>
                <input
                  type="text"
                  value={newPlan.name}
                  onChange={(e) => setNewPlan({...newPlan, name: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="例：3个月CPA备考计划"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  计划描述
                </label>
                <textarea
                  value={newPlan.description}
                  onChange={(e) => setNewPlan({...newPlan, description: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="描述你的学习目标和计划..."
                />
              </div>
            </div>
          </MobileCard>

          {/* 学习设置 */}
          <MobileCard>
            <h3 className="text-lg font-semibold mb-4">学习设置</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  难度水平
                </label>
                <select
                  value={newPlan.difficulty}
                  onChange={(e) => setNewPlan({...newPlan, difficulty: e.target.value as any})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="beginner">初学者</option>
                  <option value="intermediate">中等水平</option>
                  <option value="advanced">高级水平</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  每日学习时间: {newPlan.dailyHours}小时
                </label>
                <input
                  type="range"
                  min="1"
                  max="8"
                  value={newPlan.dailyHours}
                  onChange={(e) => setNewPlan({...newPlan, dailyHours: Number(e.target.value)})}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  每周学习天数: {newPlan.weeklyDays}天
                </label>
                <input
                  type="range"
                  min="3"
                  max="7"
                  value={newPlan.weeklyDays}
                  onChange={(e) => setNewPlan({...newPlan, weeklyDays: Number(e.target.value)})}
                  className="w-full"
                />
              </div>
            </div>
          </MobileCard>

          {/* 科目选择 */}
          <MobileCard>
            <h3 className="text-lg font-semibold mb-4">学习科目</h3>
            <div className="space-y-3">
              {Object.values(Subject).map((subject) => (
                <label key={subject} className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={newPlan.subjects.includes(subject)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setNewPlan({...newPlan, subjects: [...newPlan.subjects, subject]})
                      } else {
                        setNewPlan({...newPlan, subjects: newPlan.subjects.filter(s => s !== subject)})
                      }
                    }}
                    className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-2xl">{getSubjectIcon(subject)}</span>
                  <span className="text-gray-900">{getSubjectName(subject)}</span>
                </label>
              ))}
            </div>
          </MobileCard>

          {/* 时间安排 */}
          <MobileCard>
            <h3 className="text-lg font-semibold mb-4">时间安排</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  目标完成日期
                </label>
                <input
                  type="date"
                  value={newPlan.targetDate}
                  onChange={(e) => setNewPlan({...newPlan, targetDate: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  考试日期
                </label>
                <input
                  type="date"
                  value={newPlan.examDate}
                  onChange={(e) => setNewPlan({...newPlan, examDate: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </MobileCard>

          {/* 操作按钮 */}
          <div className="space-y-3">
            <MobileButton
              onClick={createStudyPlan}
              disabled={!newPlan.name || newPlan.subjects.length === 0}
              fullWidth
            >
              创建计划
            </MobileButton>
            
            <MobileButton
              variant="outline"
              onClick={() => {
                setCurrentView('overview')
                resetNewPlanForm()
              }}
              fullWidth
            >
              取消
            </MobileButton>
          </div>
        </div>
        
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  if (currentView === 'detail' && selectedPlan) {
    return (
      <MobileLayout title={selectedPlan.name}>
        <div className="space-y-6">
          {/* 计划概览 */}
          <MobileCard>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">学习进度</h3>
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  <span className="text-blue-600 font-medium">
                    {selectedPlan.progress.toFixed(1)}%
                  </span>
                </div>
              </div>
              
              <MobileProgress value={selectedPlan.progress} variant="primary" />
              
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-lg font-semibold text-blue-600">
                    {selectedPlan.tasks.filter(t => t.completed).length}
                  </p>
                  <p className="text-xs text-gray-500">已完成</p>
                </div>
                <div>
                  <p className="text-lg font-semibold text-orange-600">
                    {selectedPlan.tasks.filter(t => !t.completed).length}
                  </p>
                  <p className="text-xs text-gray-500">待完成</p>
                </div>
                <div>
                  <p className="text-lg font-semibold text-green-600">
                    {Math.floor((Date.now() - selectedPlan.createdAt.getTime()) / (1000 * 60 * 60 * 24))}
                  </p>
                  <p className="text-xs text-gray-500">学习天数</p>
                </div>
              </div>
            </div>
          </MobileCard>

          {/* 今日任务 */}
          {todaySessions.filter(s => selectedPlan.tasks.some(t => t.id === s.taskId)).length > 0 && (
            <MobileCard>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">今日任务</h3>
                <Calendar className="w-5 h-5 text-gray-400" />
              </div>
              
              <div className="space-y-3">
                {todaySessions
                  .filter(s => selectedPlan.tasks.some(t => t.id === s.taskId))
                  .map((session) => {
                    const task = selectedPlan.tasks.find(t => t.id === session.taskId)
                    if (!task) return null
                    
                    return (
                      <div key={session.id} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            {getTaskIcon(task.type)}
                            <div>
                              <p className="font-medium text-gray-900">{task.title}</p>
                              <p className="text-xs text-gray-500">{getTaskTypeName(task.type)}</p>
                            </div>
                          </div>
                          {session.completed ? (
                            <CheckCircle className="w-5 h-5 text-green-600" />
                          ) : (
                            <MobileButton
                              size="sm"
                              onClick={() => completeStudySession(session.id)}
                            >
                              完成
                            </MobileButton>
                          )}
                        </div>
                      </div>
                    )
                  })}
              </div>
            </MobileCard>
          )}

          {/* 任务列表 */}
          <MobileCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">学习任务</h3>
              <Plus 
                className="w-5 h-5 text-blue-600 cursor-pointer"
                onClick={() => {/* 打开添加任务表单 */}}
              />
            </div>
            
            <div className="space-y-3">
              {selectedPlan.tasks.map((task) => (
                <div key={task.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      {getTaskIcon(task.type)}
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{task.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <span>{getSubjectName(task.subject)}</span>
                          <span>{task.estimatedDuration}分钟</span>
                          <span className={`px-2 py-1 rounded-full ${
                            task.priority === 'high' ? 'bg-red-100 text-red-800' :
                            task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}优先级
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {task.completed ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <MobileButton
                          size="sm"
                          onClick={() => startStudySession(task.id)}
                        >
                          <Play className="w-4 h-4" />
                        </MobileButton>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </MobileCard>

          {/* 学习统计 */}
          <MobileCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">学习统计</h3>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">总学习时间</span>
                <span className="font-medium">{selectedPlan.totalStudyTime}小时</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">平均每日</span>
                <span className="font-medium">{(selectedPlan.totalStudyTime / Math.max(1, Math.floor((Date.now() - selectedPlan.createdAt.getTime()) / (1000 * 60 * 60 * 24)))).toFixed(1)}小时</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">剩余时间</span>
                <span className="font-medium text-orange-600">
                  {Math.max(0, Math.floor((selectedPlan.targetDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))}天
                </span>
              </div>
            </div>
          </MobileCard>

          {/* 操作按钮 */}
          <div className="space-y-3">
            <Link href="/practice">
              <MobileButton fullWidth className="flex items-center justify-center">
                <BookOpen className="w-5 h-5 mr-2" />
                开始学习
              </MobileButton>
            </Link>
            
            <MobileButton
              variant="outline"
              onClick={() => setCurrentView('overview')}
              fullWidth
            >
              返回计划列表
            </MobileButton>
          </div>
        </div>
        
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  // 主视图 - 计划列表
  return (
    <MobileLayout title="学习计划">
      <div className="space-y-6">
        {/* 概览统计 */}
        <MobileCard>
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">{studyPlans.length}</h2>
              <p className="text-gray-600">个学习计划</p>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-lg font-semibold text-blue-600">
                  {studyPlans.filter(p => p.status === 'active').length}
                </p>
                <p className="text-xs text-gray-500">进行中</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-green-600">
                  {studyPlans.filter(p => p.status === 'completed').length}
                </p>
                <p className="text-xs text-gray-500">已完成</p>
              </div>
              <div>
                <p className="text-lg font-semibold text-orange-600">
                  {todaySessions.filter(s => !s.completed).length}
                </p>
                <p className="text-xs text-gray-500">今日待办</p>
              </div>
            </div>
          </div>
        </MobileCard>

        {/* 今日学习会话 */}
        {todaySessions.length > 0 && (
          <MobileCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">今日学习</h3>
              <Clock className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="space-y-3">
              {todaySessions.map((session) => {
                const plan = studyPlans.find(p => p.tasks.some(t => t.id === session.taskId))
                const task = plan?.tasks.find(t => t.id === session.taskId)
                
                return (
                  <div key={session.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      {task && getTaskIcon(task.type)}
                      <div>
                        <p className="font-medium text-gray-900">
                          {task?.title || '未知任务'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {plan?.name || '未知计划'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {session.completed ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                          <span className="text-xs text-gray-600">进行中</span>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </MobileCard>
        )}

        {/* 创建新计划按钮 */}
        <MobileButton
          onClick={() => setCurrentView('create')}
          className="flex items-center justify-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          创建学习计划
        </MobileButton>

        {/* 计划列表 */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">我的计划</h3>
          {studyPlans.map((plan) => (
            <MobileCard 
              key={plan.id} 
              className="cursor-pointer active:scale-[0.98] transition-transform"
              onClick={() => {
                setSelectedPlan(plan)
                setCurrentView('detail')
              }}
            >
              <div className="space-y-3">
                {/* 计划头部 */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{plan.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">{plan.description}</p>
                  </div>
                  <div className={`px-2 py-1 text-xs rounded-full ${
                    plan.status === 'active' ? 'bg-blue-100 text-blue-800' :
                    plan.status === 'completed' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {plan.status === 'active' ? '进行中' : plan.status === 'completed' ? '已完成' : '暂停'}
                  </div>
                </div>

                {/* 进度条 */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">学习进度</span>
                    <span className="font-medium">{plan.progress.toFixed(1)}%</span>
                  </div>
                  <MobileProgress value={plan.progress} variant="default" size="sm" />
                </div>

                {/* 计划信息 */}
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <div className="flex items-center space-x-4">
                    <span>{plan.subjects.length}个科目</span>
                    <span>{plan.tasks.length}个任务</span>
                  </div>
                  <ChevronRight className="w-5 h-5" />
                </div>

                {/* 科目标签 */}
                <div className="flex flex-wrap gap-2">
                  {plan.subjects.map((subject) => (
                    <span key={subject} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                      {getSubjectIcon(subject)} {getSubjectName(subject)}
                    </span>
                  ))}
                </div>
              </div>
            </MobileCard>
          ))}

          {studyPlans.length === 0 && (
            <MobileCard>
              <div className="text-center py-8">
                <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">还没有学习计划</h3>
                <p className="text-gray-600 text-sm mb-4">
                  创建个性化的学习计划，系统化备考CPA
                </p>
                <MobileButton onClick={() => setCurrentView('create')}>
                  <Plus className="w-5 h-5 mr-2" />
                  创建第一个计划
                </MobileButton>
              </div>
            </MobileCard>
          )}
        </div>

        {/* 底部间距 */}
        <div className="h-20" />
      </div>
      
      <BottomNavigation items={navItems} />
    </MobileLayout>
  )
}