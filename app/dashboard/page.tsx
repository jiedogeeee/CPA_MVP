/**
 * 学习分析仪表板
 * 
 * 基于现代教育技术原则设计的综合学习仪表板，
 * 提供学习进度可视化、认知诊断结果和个性化反馈。
 */

'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  TrendingUp, 
  TrendingDown, 
  Brain, 
  Target, 
  Clock, 
  BookOpen,
  Award,
  AlertCircle,
  CheckCircle,
  BarChart3,
  PieChart,
  Activity,
  Zap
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
  ResponsiveContainer 
} from 'recharts'

// 模拟数据
const learningProgressData = [
  { date: '11/01', accuracy: 65, engagement: 70, efficiency: 60 },
  { date: '11/05', accuracy: 68, engagement: 75, efficiency: 65 },
  { date: '11/10', accuracy: 72, engagement: 72, efficiency: 70 },
  { date: '11/15', accuracy: 75, engagement: 78, efficiency: 72 },
  { date: '11/20', accuracy: 78, engagement: 80, efficiency: 75 },
  { date: '11/25', accuracy: 82, engagement: 82, efficiency: 78 },
  { date: '11/30', accuracy: 85, engagement: 85, efficiency: 80 }
]

const subjectMasteryData = [
  { name: '会计', value: 78, color: '#3b82f6' },
  { name: '审计', value: 65, color: '#8b5cf6' },
  { name: '财务成本管理', value: 72, color: '#06b6d4' },
  { name: '税法', value: 68, color: '#10b981' },
  { name: '经济法', value: 70, color: '#f59e0b' },
  { name: '公司战略', value: 75, color: '#ef4444' }
]

const knowledgePointData = [
  { name: '会计基础', progress: 90, status: 'mastered' },
  { name: '资产', progress: 75, status: 'in_progress' },
  { name: '负债', progress: 60, status: 'needs_attention' },
  { name: '所有者权益', progress: 45, status: 'needs_attention' },
  { name: '收入', progress: 30, status: 'not_started' },
  { name: '费用', progress: 25, status: 'not_started' }
]

const recentFeedbackData = [
  { 
    id: 1, 
    type: 'warning', 
    message: '负债相关知识点掌握不足，建议加强学习', 
    time: '2小时前',
    category: 'knowledge_gap'
  },
  { 
    id: 2, 
    type: 'success', 
    message: '会计基础概念掌握优秀，可以尝试更高难度题目', 
    time: '1天前',
    category: 'achievement'
  },
  { 
    id: 3, 
    type: 'info', 
    message: '本周学习时长较上周增加20%，继续保持', 
    time: '2天前',
    category: 'engagement'
  }
]

const cognitivePatterns = [
  {
    id: 1,
    name: 'D1模式',
    description: '标准题正确率高，变式题正确率低',
    severity: 'medium',
    affectedKnowledgePoints: ['资产', '负债'],
    frequency: 3,
    lastDetected: '2023-11-28'
  },
  {
    id: 2,
    name: '记忆模式',
    description: '倾向于死记硬背，缺乏灵活应用',
    severity: 'low',
    affectedKnowledgePoints: ['经济法', '税法'],
    frequency: 2,
    lastDetected: '2023-11-25'
  }
]

const learningGoals = [
  { id: 1, title: '掌握会计基础概念', progress: 90, deadline: '2023-12-15', priority: 'high' },
  { id: 2, title: '完成资产章节学习', progress: 75, deadline: '2023-12-20', priority: 'medium' },
  { id: 3, title: '提高答题速度', progress: 60, deadline: '2023-12-31', priority: 'medium' }
]

export default function Dashboard() {
  const [selectedTab, setSelectedTab] = useState('overview')
  const [isLoading, setIsLoading] = useState(true)
  const [selectedTimeRange, setSelectedTimeRange] = useState('week')

  useEffect(() => {
    // 模拟数据加载
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 1000)
    
    return () => clearTimeout(timer)
  }, [])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'mastered':
        return <Badge variant="default" className="bg-green-100 text-green-800">已掌握</Badge>
      case 'in_progress':
        return <Badge variant="default" className="bg-blue-100 text-blue-800">学习中</Badge>
      case 'needs_attention':
        return <Badge variant="default" className="bg-amber-100 text-amber-800">需关注</Badge>
      case 'not_started':
        return <Badge variant="default" className="bg-gray-100 text-gray-800">未开始</Badge>
      default:
        return null
    }
  }

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high':
        return <Badge variant="destructive">高</Badge>
      case 'medium':
        return <Badge className="bg-amber-100 text-amber-800">中</Badge>
      case 'low':
        return <Badge className="bg-blue-100 text-blue-800">低</Badge>
      default:
        return null
    }
  }

  const getFeedbackIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'warning':
        return <AlertCircle className="h-5 w-5 text-amber-500" />
      case 'info':
        return <Activity className="h-5 w-5 text-blue-500" />
      default:
        return <Activity className="h-5 w-5 text-gray-500" />
    }
  }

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

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-4 text-lg font-medium text-muted-foreground">加载学习数据中...</p>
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
            <h1 className="text-3xl font-bold tracking-tight">学习分析仪表板</h1>
            <p className="text-muted-foreground">全面了解您的学习进度和认知状态</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Clock className="mr-2 h-4 w-4" />
              本周
            </Button>
            <Button variant="outline" size="sm">
              <BarChart3 className="mr-2 h-4 w-4" />
              导出报告
            </Button>
          </div>
        </div>

        {/* 关键指标卡片 */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">总体掌握度</CardTitle>
                <Brain className="h-4 w-4 text-blue-100" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">78.5%</div>
                <p className="text-xs text-blue-100">
                  <TrendingUp className="mr-1 inline h-3 w-3" />
                  较上周提升 3.2%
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
                <CardTitle className="text-sm font-medium">学习效率</CardTitle>
                <Zap className="h-4 w-4 text-green-100" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">82.3%</div>
                <p className="text-xs text-green-100">
                  <TrendingUp className="mr-1 inline h-3 w-3" />
                  较上周提升 5.1%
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
                <CardTitle className="text-sm font-medium">本周学习时长</CardTitle>
                <Clock className="h-4 w-4 text-purple-100" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12.5小时</div>
                <p className="text-xs text-purple-100">
                  <TrendingUp className="mr-1 inline h-3 w-3" />
                  较上周增加 2.3小时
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
                <CardTitle className="text-sm font-medium">完成目标</CardTitle>
                <Target className="h-4 w-4 text-amber-100" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">6/8</div>
                <p className="text-xs text-amber-100">
                  本月完成 75% 的学习目标
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* 详细内容标签页 */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">学习概览</TabsTrigger>
            <TabsTrigger value="knowledge">知识掌握</TabsTrigger>
            <TabsTrigger value="cognitive">认知分析</TabsTrigger>
            <TabsTrigger value="goals">学习目标</TabsTrigger>
            <TabsTrigger value="feedback">反馈建议</TabsTrigger>
          </TabsList>

          {/* 学习概览标签页 */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>学习趋势</CardTitle>
                  <CardDescription>过去30天的学习表现变化</CardDescription>
                </CardHeader>
                  <CardContent className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={learningProgressData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line 
                          type="monotone" 
                          dataKey="accuracy" 
                          stroke="#3b82f6" 
                          strokeWidth={2} 
                          name="正确率" 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="engagement" 
                          stroke="#8b5cf6" 
                          strokeWidth={2} 
                          name="参与度" 
                        />
                        <Line 
                          type="monotone" 
                          dataKey="efficiency" 
                          stroke="#10b981" 
                          strokeWidth={2} 
                          name="效率" 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>科目掌握度分布</CardTitle>
                  <CardDescription>各CPA科目的掌握程度</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={subjectMasteryData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}%`}
                      >
                        {subjectMasteryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </RePieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 知识掌握标签页 */}
          <TabsContent value="knowledge" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>知识点掌握进度</CardTitle>
                <CardDescription>您当前的学习进度和掌握状态</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {knowledgePointData.map((point, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{point.name}</span>
                      </div>
                      {getStatusBadge(point.status)}
                    </div>
                    <Progress value={point.progress} className="h-2" />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>进度: {point.progress}%</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 认知分析标签页 */}
          <TabsContent value="cognitive" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>认知模式分析</CardTitle>
                <CardDescription>基于您的学习行为识别的认知模式</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {cognitivePatterns.map((pattern, index) => (
                  <div key={index} className="rounded-lg border p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Brain className="h-5 w-5 text-blue-500" />
                        <h3 className="font-semibold">{pattern.name}</h3>
                        {getSeverityBadge(pattern.severity)}
                      </div>
                      <Badge variant="outline">检测到 {pattern.frequency} 次</Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{pattern.description}</p>
                    <div className="mt-3">
                      <p className="text-sm font-medium">影响知识点:</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {pattern.affectedKnowledgePoints.map((point, pointIndex) => (
                          <Badge key={pointIndex} variant="outline" className="text-xs">
                            {point}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="mt-3 text-xs text-muted-foreground">
                      最后检测时间: {pattern.lastDetected}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 学习目标标签页 */}
          <TabsContent value="goals" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>学习目标</CardTitle>
                <CardDescription>您当前的学习目标和完成进度</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {learningGoals.map((goal, index) => (
                  <div key={index} className="rounded-lg border p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Target className="h-5 w-5 text-green-500" />
                        <h3 className="font-semibold">{goal.title}</h3>
                        {getPriorityBadge(goal.priority)}
                      </div>
                      <span className="text-sm text-muted-foreground">截止: {goal.deadline}</span>
                    </div>
                    <div className="mt-3">
                      <Progress value={goal.progress} className="h-2" />
                      <div className="mt-1 flex justify-between text-sm">
                        <span>进度: {goal.progress}%</span>
                        <span>剩余: {Math.round((100 - goal.progress) * 0.5)}天</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* 反馈建议标签页 */}
          <TabsContent value="feedback" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>最新反馈与建议</CardTitle>
                <CardDescription>基于您的学习数据生成的个性化建议</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentFeedbackData.map((feedback, index) => (
                  <div key={feedback.id} className="flex gap-3">
                    <div className="flex-shrink-0">
                      {getFeedbackIcon(feedback.type)}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">{feedback.message}</p>
                        <span className="text-xs text-muted-foreground">{feedback.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {feedback.category === 'knowledge_gap' && '知识缺口'}
                          {feedback.category === 'achievement' && '学习成就'}
                          {feedback.category === 'engagement' && '参与度'}
                        </Badge>
                        {feedback.type === 'warning' && (
                          <Button size="sm" variant="outline" className="h-6 text-xs">
                            查看建议
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}