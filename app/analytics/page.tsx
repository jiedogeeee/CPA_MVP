/**
 * 全面学习分析仪表板
 * 
 * 提供深入的学习数据分析、可视化图表和个性化洞察，
 * 帮助学习者全面了解自己的学习状态和进步。
 */

'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  TrendingUp, 
  TrendingDown, 
  Brain, 
  Target, 
  Clock, 
  BookOpen,
  Award,
  BarChart3,
  PieChart,
  Activity,
  Users,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Eye,
  Zap,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart as RePieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter,
  ComposedChart
} from 'recharts'

// 模拟学习数据
const learningData = {
  // 长期学习趋势（过去12个月）
  monthlyProgress: [
    { month: '1月', hours: 45, accuracy: 65, modules: 2, engagement: 70 },
    { month: '2月', hours: 52, accuracy: 68, modules: 3, engagement: 72 },
    { month: '3月', hours: 48, accuracy: 70, modules: 2, engagement: 75 },
    { month: '4月', hours: 60, accuracy: 72, modules: 3, engagement: 78 },
    { month: '5月', hours: 65, accuracy: 75, modules: 4, engagement: 80 },
    { month: '6月', hours: 58, accuracy: 73, modules: 3, engagement: 76 },
    { month: '7月', hours: 62, accuracy: 76, modules: 4, engagement: 79 },
    { month: '8月', hours: 70, accuracy: 78, modules: 5, engagement: 82 },
    { month: '9月', hours: 68, accuracy: 77, modules: 4, engagement: 81 },
    { month: '10月', hours: 72, accuracy: 80, modules: 5, engagement: 84 },
    { month: '11月', hours: 75, accuracy: 82, modules: 5, engagement: 85 },
    { month: '12月', hours: 0, accuracy: 0, modules: 0, engagement: 0 } // 当前月
  ],
  
  // 每日学习数据（过去30天）
  dailyActivity: Array.from({ length: 30 }, (_, i) => {
    const day = i + 1
    const baseHours = Math.random() * 2 + 1
    const weekendMultiplier = (day % 7 === 0 || day % 7 === 6) ? 0.7 : 1
    const hours = Math.round((baseHours + Math.random()) * weekendMultiplier * 10) / 10
    
    return {
      day,
      hours,
      modulesCompleted: Math.random() > 0.7 ? 1 : 0,
      accuracy: Math.round((60 + Math.random() * 30) * 10) / 10,
      engagement: Math.round((60 + Math.random() * 30) * 10) / 10
    }
  }),
  
  // 知识点掌握详情
  knowledgePointMastery: [
    { 
      category: '会计',
      points: [
        { name: '会计基础', mastery: 90, timeSpent: 8, difficulty: 1, status: 'mastered' },
        { name: '会计要素', mastery: 85, timeSpent: 6, difficulty: 2, status: 'mastered' },
        { name: '会计等式', mastery: 80, timeSpent: 5, difficulty: 2, status: 'good' },
        { name: '资产', mastery: 75, timeSpent: 10, difficulty: 3, status: 'good' },
        { name: '流动资产', mastery: 70, timeSpent: 8, difficulty: 3, status: 'average' },
        { name: '非流动资产', mastery: 65, timeSpent: 12, difficulty: 4, status: 'average' }
      ]
    },
    { 
      category: '审计',
      points: [
        { name: '审计基础', mastery: 78, timeSpent: 7, difficulty: 2, status: 'good' },
        { name: '审计证据', mastery: 72, timeSpent: 9, difficulty: 3, status: 'average' },
        { name: '审计程序', mastery: 68, timeSpent: 11, difficulty: 4, status: 'needs_attention' },
        { name: '审计风险', mastery: 65, timeSpent: 10, difficulty: 3, status: 'needs_attention' }
      ]
    },
    { 
      category: '财务管理',
      points: [
        { name: '财务分析', mastery: 82, timeSpent: 8, difficulty: 3, status: 'good' },
        { name: '资本预算', mastery: 75, timeSpent: 12, difficulty: 4, status: 'average' },
        { name: '资本成本', mastery: 70, timeSpent: 10, difficulty: 3, status: 'average' }
      ]
    }
  ],
  
  // 认知能力分析
  cognitiveAbilities: [
    { ability: '记忆力', value: 75, change: 5, benchmark: 70 },
    { ability: '理解力', value: 85, change: 8, benchmark: 75 },
    { ability: '应用力', value: 60, change: -2, benchmark: 70 },
    { ability: '分析力', value: 72, change: 3, benchmark: 70 },
    { ability: '综合力', value: 68, change: 1, benchmark: 70 },
    { ability: '评价力', value: 55, change: -3, benchmark: 65 }
  ],
  
  // 学习时间分布
  timeDistribution: [
    { day: '周一', hours: 2.5, modules: 1 },
    { day: '周二', hours: 3.2, modules: 2 },
    { day: '周三', hours: 2.8, modules: 1 },
    { day: '周四', hours: 3.5, modules: 2 },
    { day: '周五', hours: 2.2, modules: 1 },
    { day: '周六', hours: 1.8, modules: 1 },
    { day: '周日', hours: 1.5, modules: 0 }
  ],
  
  // 学习效率分析
  efficiencyMetrics: {
    overall: 82,
    byDifficulty: [
      { difficulty: '简单', efficiency: 92 },
      { difficulty: '中等', efficiency: 85 },
      { difficulty: '困难', efficiency: 70 }
    ],
    byTimeOfDay: [
      { timeSlot: '早晨(6-12)', efficiency: 88 },
      { timeSlot: '下午(12-18)', efficiency: 85 },
      { timeSlot: '晚上(18-24)', efficiency: 75 }
    ]
  },
  
  // 学习目标达成情况
  goalAchievement: [
    { 
      title: '掌握会计基础概念', 
      deadline: '2023-11-15', 
      target: 90, 
      current: 90, 
      status: 'completed',
      priority: 'high'
    },
    { 
      title: '完成资产章节学习', 
      deadline: '2023-11-30', 
      target: 100, 
      current: 75, 
      status: 'in_progress',
      priority: 'medium'
    },
    { 
      title: '提高答题速度', 
      deadline: '2023-12-31', 
      target: 80, 
      current: 65, 
      status: 'in_progress',
      priority: 'medium'
    },
    { 
      title: '完成审计基础学习', 
      deadline: '2023-12-15', 
      target: 80, 
      current: 78, 
      status: 'in_progress',
      priority: 'high'
    }
  ]
}

export default function Analytics() {
  const [selectedPeriod, setSelectedPeriod] = useState('month')
  const [selectedTab, setSelectedTab] = useState('overview')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // 模拟数据加载
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)
    
    return () => clearTimeout(timer)
  }, [])

  // 计算月度平均值
  const calculateMonthlyAverage = (key: string) => {
    const completedMonths = learningData.monthlyProgress.filter(m => m.hours > 0)
    if (completedMonths.length === 0) return 0
    
    const sum = completedMonths.reduce((total, month) => total + (month as any)[key], 0)
    return Math.round(sum / completedMonths.length)
  }

  // 获取状态徽章
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'mastered':
        return <Badge className="bg-green-100 text-green-800">已掌握</Badge>
      case 'good':
        return <Badge className="bg-blue-100 text-blue-800">良好</Badge>
      case 'average':
        return <Badge className="bg-amber-100 text-amber-800">一般</Badge>
      case 'needs_attention':
        return <Badge className="bg-red-100 text-red-800">需关注</Badge>
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">已完成</Badge>
      case 'in_progress':
        return <Badge className="bg-blue-100 text-blue-800">进行中</Badge>
      default:
        return null
    }
  }

  // 获取优先级徽章
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge variant="destructive">高优先级</Badge>
      case 'medium':
        return <Badge className="bg-amber-100 text-amber-800">中优先级</Badge>
      case 'low':
        return <Badge className="bg-gray-100 text-gray-800">低优先级</Badge>
      default:
        return null
    }
  }

  // 计算变化趋势
  const getTrendIcon = (value: number) => {
    if (value > 0) {
      return <TrendingUp className="h-4 w-4 text-green-500" />
    } else if (value < 0) {
      return <TrendingDown className="h-4 w-4 text-red-500" />
    } else {
      return null
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-4 text-lg font-medium text-muted-foreground">加载分析数据中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 pt-6 md:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* 页面标题和控制栏 */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">学习分析报告</h1>
            <p className="text-muted-foreground">全面分析您的学习表现和进步趋势</p>
          </div>
          <div className="flex gap-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="选择时间范围" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">最近一周</SelectItem>
                <SelectItem value="month">最近一月</SelectItem>
                <SelectItem value="quarter">最近三月</SelectItem>
                <SelectItem value="year">最近一年</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <RefreshCw className="mr-2 h-4 w-4" />
              刷新
            </Button>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              导出
            </Button>
          </div>
        </div>

        {/* 关键指标概览 */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">月均学习时长</CardTitle>
                <Clock className="h-4 w-4 text-blue-100" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{calculateMonthlyAverage('hours')}小时</div>
                <p className="text-xs text-blue-100">
                  {getTrendIcon(5)}
                  较上月提升 8.3%
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">平均正确率</CardTitle>
                <Target className="h-4 w-4 text-green-100" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{calculateMonthlyAverage('accuracy')}%</div>
                <p className="text-xs text-green-100">
                  {getTrendIcon(3)}
                  较上月提升 2.1%
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">完成模块数</CardTitle>
                <BookOpen className="h-4 w-4 text-purple-100" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{calculateMonthlyAverage('modules')}</div>
                <p className="text-xs text-purple-100">
                  {getTrendIcon(1)}
                  较上月持平
                </p>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <Card className="bg-gradient-to-r from-amber-500 to-amber-600 text-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">学习参与度</CardTitle>
                <Activity className="h-4 w-4 text-amber-100" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{calculateMonthlyAverage('engagement')}%</div>
                <p className="text-xs text-amber-100">
                  {getTrendIcon(2)}
                  较上月提升 1.5%
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* 详细分析标签页 */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">学习概览</TabsTrigger>
            <TabsTrigger value="knowledge">知识掌握</TabsTrigger>
            <TabsTrigger value="cognitive">认知能力</TabsTrigger>
            <TabsTrigger value="efficiency">效率分析</TabsTrigger>
          </TabsList>

          {/* 学习概览标签页 */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>月度学习趋势</CardTitle>
                  <CardDescription>过去12个月的学习时长变化</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={learningData.monthlyProgress.filter(m => m.hours > 0)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Area 
                        type="monotone" 
                        dataKey="hours" 
                        stroke="#3b82f6" 
                        fill="#3b82f6" 
                        fillOpacity={0.3} 
                        name="学习时长(小时)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>每日学习活动</CardTitle>
                  <CardDescription>过去30天的学习活跃度</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={learningData.dailyActivity}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Bar yAxisId="left" dataKey="hours" fill="#3b82f6" name="学习时长" />
                      <Line 
                        yAxisId="right" 
                        type="monotone" 
                        dataKey="accuracy" 
                        stroke="#10b981" 
                        strokeWidth={2} 
                        name="正确率(%)" 
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>学习时间分布</CardTitle>
                <CardDescription>每周各天的学习时间分配</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={learningData.timeDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="hours" fill="#8b5cf6" name="学习时长" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 知识掌握标签页 */}
          <TabsContent value="knowledge" className="space-y-4">
            {learningData.knowledgePointMastery.map((category, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle>{category.category}知识点掌握情况</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {category.points.map((point, pointIndex) => (
                      <div key={pointIndex} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{point.name}</span>
                          <div className="flex items-center gap-2">
                            {getStatusBadge(point.status)}
                            <span className="text-sm text-muted-foreground">
                              {point.mastery}% 掌握度
                            </span>
                          </div>
                        </div>
                        <Progress value={point.mastery} className="h-2" />
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>学习时长: {point.timeSpent}小时</span>
                          <span>难度: {
                            point.difficulty === 1 ? '简单' : 
                            point.difficulty === 2 ? '中等' : 
                            point.difficulty === 3 ? '困难' : '非常困难'
                          }</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* 认知能力标签页 */}
          <TabsContent value="cognitive" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>认知能力雷达图</CardTitle>
                  <CardDescription>各项认知能力的评估结果</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={learningData.cognitiveAbilities}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="ability" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} />
                      <Radar 
                        name="当前能力" 
                        dataKey="value" 
                        stroke="#3b82f6" 
                        fill="#3b82f6" 
                        fillOpacity={0.6} 
                      />
                      <Radar 
                        name="平均水平" 
                        dataKey="benchmark" 
                        stroke="#ef4444" 
                        fill="#ef4444" 
                        fillOpacity={0.1} 
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>认知能力分析</CardTitle>
                  <CardDescription>各能力的发展趋势</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {learningData.cognitiveAbilities.map((ability, index) => (
                      <div key={index} className="flex items-center justify-between rounded-lg border p-3">
                        <div className="flex-1">
                          <h4 className="font-medium">{ability.ability}</h4>
                          <div className="mt-1 flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">当前值: {ability.value}</span>
                            <span className="text-sm text-muted-foreground">平均水平: {ability.benchmark}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <div className={`text-lg font-semibold ${
                              ability.value >= ability.benchmark ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {ability.value >= ability.benchmark ? '高于' : '低于'}平均
                            </div>
                            <div className="flex items-center gap-1">
                              {getTrendIcon(ability.change)}
                              <span className="text-sm text-muted-foreground">
                                {ability.change > 0 ? '提升' : ability.change < 0 ? '下降' : '持平'} {Math.abs(ability.change)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 效率分析标签页 */}
          <TabsContent value="efficiency" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>按难度分析效率</CardTitle>
                  <CardDescription>不同难度下的学习效率对比</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={learningData.efficiencyMetrics.byDifficulty}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="difficulty" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="efficiency" fill="#10b981" name="效率(%)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>按时间段分析效率</CardTitle>
                  <CardDescription>不同时间段的学习效率对比</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={learningData.efficiencyMetrics.byTimeOfDay}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="timeSlot" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="efficiency" fill="#8b5cf6" name="效率(%)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-amber-500" />
                  总体学习效率
                </CardTitle>
                <CardDescription>基于学习时间和效果评估的综合效率</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-medium">综合效率评分</span>
                    <div className="flex items-center gap-2">
                      <span className="text-3xl font-bold text-amber-600">
                        {learningData.efficiencyMetrics.overall}
                      </span>
                      <span className="text-muted-foreground">/100</span>
                    </div>
                  </div>
                  
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg bg-green-50 p-4">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <span className="font-medium text-green-700">优势</span>
                      </div>
                      <ul className="mt-2 text-sm text-green-700 space-y-1">
                        <li>简单题目解答速度快</li>
                        <li>概念理解能力强</li>
                        <li>早晨学习效率高</li>
                      </ul>
                    </div>
                    
                    <div className="rounded-lg bg-amber-50 p-4">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-amber-500" />
                        <span className="font-medium text-amber-700">待改进</span>
                      </div>
                      <ul className="mt-2 text-sm text-amber-700 space-y-1">
                        <li>困难题目正确率低</li>
                        <li>应用能力需加强</li>
                        <li>晚间学习效率下降</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}