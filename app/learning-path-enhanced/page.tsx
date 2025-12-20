/**
 * 增强版个性化学习路径页面
 * 
 * 基于现代教育技术原则设计的个性化学习路径界面，
 * 提供动态学习路径可视化和自适应调整功能。
 */

'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
  Map, 
  Target, 
  Clock, 
  BookOpen, 
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Play,
  Pause,
  RotateCcw,
  BarChart3,
  Zap,
  Calendar,
  Award,
  ArrowRight,
  Settings,
  Lightbulb
} from 'lucide-react'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts'

// 模拟学习路径数据
const learningPathData = {
  id: 'path_001',
  userId: 'user_001',
  generatedAt: new Date('2023-11-01'),
  estimatedDuration: 45, // 小时
  modules: [
    {
      id: 'module_001',
      sequence: 1,
      title: '会计基础概念',
      description: '掌握会计的基本概念、假设和原则',
      knowledgePoints: ['accounting_basics', 'accounting_elements', 'accounting_equation'],
      status: 'completed',
      progress: 100,
      difficulty: 1,
      estimatedDuration: 8,
      actualDuration: 7.5,
      resources: [
        { type: 'video', title: '会计基础概念讲解', duration: 30 },
        { type: 'text', title: '会计要素详解', duration: 20 },
        { type: 'interactive', title: '会计等式互动练习', duration: 25 }
      ],
      assessments: [
        { type: 'quiz', title: '会计基础测验', score: 85, maxScore: 100 },
        { type: 'assignment', title: '会计要素分类练习', score: 90, maxScore: 100 }
      ],
      interventions: [],
      prerequisites: [],
      startDate: new Date('2023-11-01'),
      endDate: new Date('2023-11-05')
    },
    {
      id: 'module_002',
      sequence: 2,
      title: '资产',
      description: '理解资产的定义、分类、确认和计量',
      knowledgePoints: ['assets', 'current_assets', 'non_current_assets'],
      status: 'in_progress',
      progress: 75,
      difficulty: 3,
      estimatedDuration: 10,
      actualDuration: 7.5,
      resources: [
        { type: 'video', title: '资产概念讲解', duration: 45 },
        { type: 'text', title: '资产分类指南', duration: 30 },
        { type: 'interactive', title: '资产计量练习', duration: 35 }
      ],
      assessments: [
        { type: 'quiz', title: '资产基础知识测验', score: 72, maxScore: 100 }
      ],
      interventions: [
        { 
          type: 'concept_reconstruction', 
          title: '资产概念重建', 
          description: '针对资产分类的误区进行概念重建',
          status: 'pending',
          estimatedDuration: 20
        }
      ],
      prerequisites: ['module_001'],
      startDate: new Date('2023-11-06'),
      endDate: null
    },
    {
      id: 'module_003',
      sequence: 3,
      title: '负债',
      description: '掌握负债的定义、分类和会计处理',
      knowledgePoints: ['liabilities', 'current_liabilities', 'non_current_liabilities'],
      status: 'not_started',
      progress: 0,
      difficulty: 3,
      estimatedDuration: 8,
      actualDuration: 0,
      resources: [
        { type: 'video', title: '负债概念讲解', duration: 40 },
        { type: 'text', title: '负债分类指南', duration: 25 },
        { type: 'interactive', title: '负债计量练习', duration: 30 }
      ],
      assessments: [
        { type: 'quiz', title: '负债基础知识测验', score: 0, maxScore: 100 }
      ],
      interventions: [],
      prerequisites: ['module_001'],
      startDate: null,
      endDate: null
    },
    {
      id: 'module_004',
      sequence: 4,
      title: '所有者权益',
      description: '理解所有者权益的构成和会计处理',
      knowledgePoints: ['owners_equity', 'share_capital', 'retained_earnings'],
      status: 'not_started',
      progress: 0,
      difficulty: 3,
      estimatedDuration: 8,
      actualDuration: 0,
      resources: [
        { type: 'video', title: '所有者权益概念讲解', duration: 35 },
        { type: 'text', title: '权益构成指南', duration: 25 },
        { type: 'interactive', title: '权益变动练习', duration: 30 }
      ],
      assessments: [
        { type: 'quiz', title: '所有者权益测验', score: 0, maxScore: 100 }
      ],
      interventions: [],
      prerequisites: ['module_001'],
      startDate: null,
      endDate: null
    },
    {
      id: 'module_005',
      sequence: 5,
      title: '收入与费用',
      description: '掌握收入和费用的确认、计量和报告',
      knowledgePoints: ['revenue', 'expenses', 'income_recognition'],
      status: 'locked',
      progress: 0,
      difficulty: 4,
      estimatedDuration: 11,
      actualDuration: 0,
      resources: [
        { type: 'video', title: '收入费用概念讲解', duration: 50 },
        { type: 'text', title: '收入确认指南', duration: 30 },
        { type: 'interactive', title: '收入费用练习', duration: 40 }
      ],
      assessments: [
        { type: 'quiz', title: '收入费用测验', score: 0, maxScore: 100 }
      ],
      interventions: [],
      prerequisites: ['module_002', 'module_003', 'module_004'],
      startDate: null,
      endDate: null
    }
  ],
  adaptationHistory: [
    {
      timestamp: new Date('2023-11-10'),
      trigger: 'poor_performance',
      changes: [
        { type: 'add_module', target: 'module_002', details: { reason: 'add_reinforcement' } }
      ],
      reason: '检测到资产章节学习困难，添加强化模块'
    }
  ],
  expectedOutcomes: [
    { knowledgePointId: 'assets', expectedMastery: 0.85, timeToMastery: 10, confidence: 0.8 },
    { knowledgePointId: 'liabilities', expectedMastery: 0.8, timeToMastery: 8, confidence: 0.75 },
    { knowledgePointId: 'owners_equity', expectedMastery: 0.8, timeToMastery: 8, confidence: 0.75 }
  ]
}

// 学习进度数据
const progressData = [
  { date: '11/01', completedModules: 0, progress: 0 },
  { date: '11/05', completedModules: 1, progress: 20 },
  { date: '11/10', completedModules: 1, progress: 35 },
  { date: '11/15', completedModules: 1, progress: 50 },
  { date: '11/20', completedModules: 1, progress: 65 },
  { date: '11/25', completedModules: 1, progress: 75 },
  { date: '11/30', completedModules: 1, progress: 75 }
]

export default function LearningPathEnhanced() {
  const [selectedModule, setSelectedModule] = useState<any>(null)
  const [selectedTab, setSelectedTab] = useState('path')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // 模拟数据加载
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)
    
    return () => clearTimeout(timer)
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'in_progress':
        return <Play className="h-5 w-5 text-blue-500" />
      case 'not_started':
        return <Pause className="h-5 w-5 text-gray-400" />
      case 'locked':
        return <AlertCircle className="h-5 w-5 text-amber-500" />
      default:
        return <Pause className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">已完成</Badge>
      case 'in_progress':
        return <Badge className="bg-blue-100 text-blue-800">学习中</Badge>
      case 'not_started':
        return <Badge className="bg-gray-100 text-gray-800">未开始</Badge>
      case 'locked':
        return <Badge className="bg-amber-100 text-amber-800">未解锁</Badge>
      default:
        return null
    }
  }

  const getDifficultyBadge = (difficulty: number) => {
    if (difficulty <= 2) return <Badge className="bg-green-100 text-green-800">简单</Badge>
    if (difficulty <= 3) return <Badge className="bg-amber-100 text-amber-800">中等</Badge>
    return <Badge className="bg-red-100 text-red-800">困难</Badge>
  }

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Play className="h-4 w-4 text-blue-500" />
      case 'text':
        return <BookOpen className="h-4 w-4 text-green-500" />
      case 'interactive':
        return <Zap className="h-4 w-4 text-purple-500" />
      default:
        return <BookOpen className="h-4 w-4 text-gray-500" />
    }
  }

  const calculateOverallProgress = () => {
    const totalModules = learningPathData.modules.length
    const completedModules = learningPathData.modules.filter(m => m.status === 'completed').length
    const inProgressModules = learningPathData.modules.filter(m => m.status === 'in_progress')
    
    let totalProgress = completedModules * 100
    
    inProgressModules.forEach(module => {
      totalProgress += module.progress
    })
    
    return Math.round(totalProgress / totalModules)
  }

  const handleModuleSelect = (module: any) => {
    setSelectedModule(module)
  }

  const handleStartModule = (moduleId: string) => {
    // 跳转到学习页面
    console.log(`Starting module: ${moduleId}`)
  }

  const handleAdaptPath = (trigger: string) => {
    // 调用学习路径适应API
    console.log(`Adapting path with trigger: ${trigger}`)
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-4 text-lg font-medium text-muted-foreground">加载学习路径中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 pt-6 md:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* 页面标题 */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">个性化学习路径</h1>
            <p className="text-muted-foreground">基于认知诊断结果定制的自适应学习计划</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Settings className="mr-2 h-4 w-4" />
              调整路径
            </Button>
            <Button variant="outline" size="sm">
              <BarChart3 className="mr-2 h-4 w-4" />
              学习报告
            </Button>
          </div>
        </div>

        {/* 学习路径概览卡片 */}
        <div className="grid gap-4 md:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">总体进度</CardTitle>
                <Target className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{calculateOverallProgress()}%</div>
                <Progress value={calculateOverallProgress()} className="mt-2 h-2" />
                <p className="mt-2 text-xs text-muted-foreground">
                  已完成 {learningPathData.modules.filter(m => m.status === 'completed').length} / {learningPathData.modules.length} 个模块
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">预计完成时间</CardTitle>
                <Calendar className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12月15日</div>
                <p className="mt-2 text-xs text-muted-foreground">
                  剩余 15 天
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">学习效率</CardTitle>
                <TrendingUp className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">92%</div>
                <p className="mt-2 text-xs text-muted-foreground">
                  高于平均效率
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* 详细内容标签页 */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="path">学习路径</TabsTrigger>
            <TabsTrigger value="progress">进度分析</TabsTrigger>
            <TabsTrigger value="outcomes">预期成果</TabsTrigger>
          </TabsList>

          {/* 学习路径标签页 */}
          <TabsContent value="path" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Map className="h-5 w-5 text-blue-500" />
                  学习路径地图
                </CardTitle>
                <CardDescription>
                  您的个性化学习路径，模块按依赖关系排序
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {learningPathData.modules.map((module, index) => (
                    <motion.div
                      key={module.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                    >
                      <Card 
                        className={`cursor-pointer transition-all hover:shadow-md ${
                          module.status === 'locked' ? 'opacity-60' : ''
                        } ${
                          selectedModule?.id === module.id ? 'ring-2 ring-blue-500' : ''
                        }`}
                        onClick={() => module.status !== 'locked' && handleModuleSelect(module)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-medium">
                                {module.sequence}
                              </div>
                              <div className="flex-1">
                                <h3 className="font-semibold">{module.title}</h3>
                                <p className="mt-1 text-sm text-muted-foreground">
                                  {module.description}
                                </p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {getStatusBadge(module.status)}
                                  {getDifficultyBadge(module.difficulty)}
                                  <Badge variant="outline" className="text-xs">
                                    <Clock className="mr-1 h-3 w-3" />
                                    {module.estimatedDuration}小时
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center">
                              {getStatusIcon(module.status)}
                            </div>
                          </div>
                          
                          {module.status === 'in_progress' && (
                            <div className="mt-3">
                              <div className="flex items-center justify-between text-sm">
                                <span>进度</span>
                                <span>{module.progress}%</span>
                              </div>
                              <Progress value={module.progress} className="mt-1 h-2" />
                            </div>
                          )}
                          
                          {module.status === 'completed' && (
                            <div className="mt-3 flex items-center justify-between">
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {module.actualDuration}小时
                                </div>
                                <div className="flex items-center gap-1">
                                  <Award className="h-3 w-3" />
                                  {module.assessments[0]?.score || 0}分
                                </div>
                              </div>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  // 复习模块
                                  console.log(`Reviewing module: ${module.id}`)
                                }}
                              >
                                复习
                              </Button>
                            </div>
                          )}
                          
                          {module.status === 'not_started' && (
                            <div className="mt-3">
                              <Button 
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleStartModule(module.id)
                                }}
                              >
                                开始学习
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 进度分析标签页 */}
          <TabsContent value="progress" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>学习进度趋势</CardTitle>
                  <CardDescription>过去30天的学习进度变化</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={progressData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="progress" 
                        stroke="#3b82f6" 
                        fill="#3b82f6" 
                        fillOpacity={0.3} 
                        name="完成进度(%)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>模块完成情况</CardTitle>
                  <CardDescription>各模块的完成状态和评分</CardDescription>
                </CardHeader>
                <CardContent className="h-80 overflow-auto">
                  <div className="space-y-4">
                    {learningPathData.modules.map((module, index) => (
                      <div key={module.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-xs font-medium">
                              {module.sequence}
                            </div>
                            <span className="text-sm font-medium">{module.title}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusBadge(module.status)}
                            {module.status === 'completed' && (
                              <span className="text-sm font-medium">
                                {module.assessments[0]?.score || 0}分
                              </span>
                            )}
                          </div>
                        </div>
                        {module.status === 'in_progress' && (
                          <Progress value={module.progress} className="h-2" />
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 预期成果标签页 */}
          <TabsContent value="outcomes" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-amber-500" />
                  预期学习成果
                </CardTitle>
                <CardDescription>
                  基于当前学习路径预测的学习成果
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {learningPathData.expectedOutcomes.map((outcome, index) => (
                    <div key={index} className="rounded-lg border p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">
                          {outcome.knowledgePointId === 'assets' && '资产'}
                          {outcome.knowledgePointId === 'liabilities' && '负债'}
                          {outcome.knowledgePointId === 'owners_equity' && '所有者权益'}
                        </h3>
                        <Badge variant="outline">
                          置信度: {Math.round(outcome.confidence * 100)}%
                        </Badge>
                      </div>
                      <div className="mt-3 grid gap-4 md:grid-cols-2">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {Math.round(outcome.expectedMastery * 100)}%
                          </div>
                          <p className="text-sm text-muted-foreground">预期掌握度</p>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {outcome.timeToMastery}h
                          </div>
                          <p className="text-sm text-muted-foreground">预计学习时间</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* 模块详情对话框 */}
        <Dialog open={!!selectedModule} onOpenChange={() => setSelectedModule(null)}>
          <DialogContent className="max-w-2xl">
            {selectedModule && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-blue-500" />
                    {selectedModule.title}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedModule.description}
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-6">
                  {/* 基本信息 */}
                  <div>
                    <h3 className="mb-3 font-semibold">基本信息</h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">状态:</span>
                        {getStatusBadge(selectedModule.status)}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">难度:</span>
                        {getDifficultyBadge(selectedModule.difficulty)}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">预计时长:</span>
                        <span className="text-sm font-medium">{selectedModule.estimatedDuration}小时</span>
                      </div>
                      {selectedModule.actualDuration > 0 && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">实际时长:</span>
                          <span className="text-sm font-medium">{selectedModule.actualDuration}小时</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* 学习资源 */}
                  <div>
                    <h3 className="mb-3 font-semibold">学习资源</h3>
                    <div className="space-y-3">
                      {selectedModule.resources.map((resource: any, index: number) => (
                        <div key={index} className="flex items-center gap-3 rounded-lg border p-3">
                          {getResourceIcon(resource.type)}
                          <div className="flex-1">
                            <h4 className="font-medium">{resource.title}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <span>{resource.type}</span>
                              <span>•</span>
                              <span>{resource.duration}分钟</span>
                            </div>
                          </div>
                          <Button size="sm" variant="outline">
                            开始学习
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* 干预任务 */}
                  {selectedModule.interventions && selectedModule.interventions.length > 0 && (
                    <div>
                      <h3 className="mb-3 font-semibold">干预任务</h3>
                      <div className="space-y-3">
                        {selectedModule.interventions.map((intervention: any, index: number) => (
                          <div key={index} className="rounded-lg border p-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-medium">{intervention.title}</h4>
                                <p className="mt-1 text-sm text-muted-foreground">
                                  {intervention.description}
                                </p>
                              </div>
                              <Badge variant="outline">
                                {intervention.status === 'pending' ? '待完成' : intervention.status}
                              </Badge>
                            </div>
                            <div className="mt-2 flex items-center justify-between">
                              <span className="text-sm text-muted-foreground">
                                预计时长: {intervention.estimatedDuration}分钟
                              </span>
                              <Button size="sm" variant="outline">
                                开始干预
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* 评估结果 */}
                  {selectedModule.assessments && selectedModule.assessments.length > 0 && (
                    <div>
                      <h3 className="mb-3 font-semibold">评估结果</h3>
                      <div className="space-y-3">
                        {selectedModule.assessments.map((assessment: any, index: number) => (
                          <div key={index} className="flex items-center justify-between rounded-lg border p-3">
                            <div>
                              <h4 className="font-medium">{assessment.title}</h4>
                              <span className="text-sm text-muted-foreground">
                                {assessment.type}
                              </span>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-semibold">
                                {assessment.score}/{assessment.maxScore}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {Math.round((assessment.score / assessment.maxScore) * 100)}%
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}