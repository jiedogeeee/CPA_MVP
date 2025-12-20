/**
 * 增强版认知诊断页面
 * 
 * 基于现代教育技术原则设计的认知诊断界面，
 * 提供直观的诊断流程和结果展示。
 */

'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { 
  Brain, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Target, 
  TrendingUp,
  BookOpen,
  Lightbulb,
  BarChart3,
  Zap,
  Eye,
  HelpCircle,
  ArrowRight,
  RotateCcw
} from 'lucide-react'
import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts'

// 诊断问题数据
const diagnosticQuestions = [
  {
    id: 1,
    category: '会计基础',
    question: '以下哪项不是会计的基本假设？',
    options: [
      '会计主体',
      '持续经营',
      '货币计量',
      '历史成本'
    ],
    correctAnswer: '历史成本',
    type: 'standard',
    difficulty: 2
  },
  {
    id: 2,
    category: '会计基础',
    question: '某企业2023年12月31日的银行存款日记账余额为5000元，银行对账单余额为6000元。经核对发现，企业已收银行未收款2000元，银行已收企业未收款1500元，企业已付银行未付款3000元，银行已付企业未付款500元。调节后的银行存款余额应为：',
    options: [
      '7500元',
      '8000元',
      '8500元',
      '9000元'
    ],
    correctAnswer: '8000元',
    type: 'variant',
    difficulty: 4
  },
  {
    id: 3,
    category: '资产',
    question: '下列项目中，属于流动资产的是：',
    options: [
      '长期股权投资',
      '固定资产',
      '应收账款',
      '无形资产'
    ],
    correctAnswer: '应收账款',
    type: 'standard',
    difficulty: 1
  },
  {
    id: 4,
    category: '资产',
    question: '某企业购入一台设备，原值为100000元，预计使用5年，预计净残值率为5%。采用双倍余额递减法计提折旧，第二年应计提的折旧额为：',
    options: [
      '20000元',
      '24000元',
      '30000元',
      '40000元'
    ],
    correctAnswer: '24000元',
    type: 'variant',
    difficulty: 4
  }
]

// 模拟诊断结果数据
const mockDiagnosisResult = {
  overallScore: 75.5,
  cognitivePatterns: [
    {
      id: 'D1',
      name: 'D1模式：标准题高正确率，变式题低正确率',
      description: '您在标准题型上表现良好，但在变式应用题上存在困难，可能存在机械记忆、缺乏灵活应用的问题。',
      severity: 'medium',
      confidence: 0.85,
      affectedKnowledgePoints: ['会计基础', '资产'],
      recommendations: [
        '加强知识点之间的联系理解',
        '增加变式练习，提高应用能力',
        '注重概念本质的理解而非公式记忆'
      ]
    }
  ],
  knowledgePointScores: [
    { point: '会计基础', score: 85, status: 'good' },
    { point: '资产', score: 66, status: 'needs_attention' },
    { point: '负债', score: 78, status: 'good' },
    { point: '所有者权益', score: 72, status: 'average' },
    { point: '收入', score: 68, status: 'needs_attention' },
    { point: '费用', score: 64, status: 'needs_attention' }
  ],
  learningGaps: [
    '资产计量',
    '折旧计算',
    '变式应用'
  ],
  strengths: [
    '基础概念理解',
    '标准题型解答'
  ],
  suggestedFocus: [
    '资产相关知识点',
    '变式题型练习',
    '实际应用案例'
  ]
}

// 认知能力雷达图数据
const cognitiveAbilityData = [
  { ability: '记忆能力', value: 75, fullMark: 100 },
  { ability: '理解能力', value: 85, fullMark: 100 },
  { ability: '应用能力', value: 60, fullMark: 100 },
  { ability: '分析能力', value: 70, fullMark: 100 },
  { ability: '综合能力', value: 65, fullMark: 100 },
  { ability: '评价能力', value: 55, fullMark: 100 }
]

// 学习建议数据
const learningRecommendations = [
  {
    title: '概念重建训练',
    description: '针对D1模式设计的干预任务，帮助重建知识结构',
    type: 'intervention',
    priority: 'high',
    estimatedTime: '20分钟',
    icon: Lightbulb,
    color: 'blue'
  },
  {
    title: '变式练习',
    description: '增加变式题型练习，提高知识应用能力',
    type: 'practice',
    priority: 'high',
    estimatedTime: '30分钟',
    icon: BookOpen,
    color: 'green'
  },
  {
    title: '案例分析',
    description: '通过实际案例加深理解，提高应用能力',
    type: 'case_study',
    priority: 'medium',
    estimatedTime: '45分钟',
    icon: BarChart3,
    color: 'purple'
  }
]

export default function DiagnosisEnhanced() {
  const [currentStep, setCurrentStep] = useState('intro')
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [diagnosisResult, setDiagnosisResult] = useState<any>(null)
  const [startTime, setStartTime] = useState<Date | null>(null)
  const [questionTimes, setQuestionTimes] = useState<Record<number, number>>({})

  useEffect(() => {
    if (currentStep === 'questions' && !startTime) {
      setStartTime(new Date())
    }
  }, [currentStep, startTime])

  const handleStartDiagnosis = () => {
    setCurrentStep('questions')
    setCurrentQuestion(0)
    setStartTime(new Date())
  }

  const handleAnswerSelect = (questionId: number, answer: string) => {
    // 记录答题时间
    const now = new Date()
    const questionStartTime = questionTimes[questionId] || now
    const timeSpent = (now.getTime() - questionStartTime.getTime()) / 1000
    
    setAnswers({ ...answers, [questionId]: answer })
    setQuestionTimes({ ...questionTimes, [questionId]: timeSpent })
    
    // 自动进入下一题
    setTimeout(() => {
      if (currentQuestion < diagnosticQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1)
      }
    }, 300)
  }

  const handleSubmitDiagnosis = async () => {
    setIsSubmitting(true)
    
    // 模拟诊断过程
    setTimeout(() => {
      setDiagnosisResult(mockDiagnosisResult)
      setCurrentStep('results')
      setIsSubmitting(false)
    }, 2000)
  }

  const handleRetest = () => {
    setCurrentStep('intro')
    setCurrentQuestion(0)
    setAnswers({})
    setDiagnosisResult(null)
    setStartTime(null)
    setQuestionTimes({})
  }

  const getStatusBadge = (score: number) => {
    if (score >= 80) return <Badge className="bg-green-100 text-green-800">优秀</Badge>
    if (score >= 70) return <Badge className="bg-blue-100 text-blue-800">良好</Badge>
    if (score >= 60) return <Badge className="bg-amber-100 text-amber-800">及格</Badge>
    return <Badge variant="destructive">需加强</Badge>
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge variant="destructive">高优先级</Badge>
      case 'medium':
        return <Badge className="bg-amber-100 text-amber-800">中优先级</Badge>
      case 'low':
        return <Badge className="bg-blue-100 text-blue-800">低优先级</Badge>
      default:
        return null
    }
  }

  if (currentStep === 'intro') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 pt-6 md:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white">
                <div className="flex items-center gap-3">
                  <Brain className="h-8 w-8" />
                  <div>
                    <h1 className="text-2xl font-bold">认知诊断评估</h1>
                    <p className="text-blue-100">科学评估您的认知状态和学习特点</p>
                  </div>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold mb-3">什么是认知诊断评估？</h2>
                    <p className="text-muted-foreground">
                      认知诊断评估是通过分析您的答题行为模式，识别认知特点和潜在误区，
                      为个性化学习提供科学依据。与传统测试不同，我们不仅关注答案是否正确，
                      更注重您的思维过程和认知特点。
                    </p>
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold mb-3">评估内容</h2>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="flex items-start gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                          1
                        </div>
                        <div>
                          <h3 className="font-medium">知识掌握度评估</h3>
                          <p className="text-sm text-muted-foreground">
                            评估各知识点的掌握程度和记忆效果
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                          2
                        </div>
                        <div>
                          <h3 className="font-medium">认知模式分析</h3>
                          <p className="text-sm text-muted-foreground">
                            识别您的认知特点和学习风格偏好
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                          3
                        </div>
                        <div>
                          <h3 className="font-medium">学习误区诊断</h3>
                          <p className="text-sm text-muted-foreground">
                            发现常见的认知误区和知识盲点
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                          4
                        </div>
                        <div>
                          <h3 className="font-medium">个性化建议</h3>
                          <p className="text-sm text-muted-foreground">
                            基于诊断结果提供个性化学习建议
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-amber-50 p-4">
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-amber-600" />
                      <div>
                        <h3 className="font-medium">预计时间</h3>
                        <p className="text-sm text-muted-foreground">约15-20分钟</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <HelpCircle className="h-5 w-5 text-amber-600" />
                      <div>
                        <h3 className="font-medium">题目数量</h3>
                        <p className="text-sm text-muted-foreground">{diagnosticQuestions.length}道题</p>
                      </div>
                    </div>
                  </div>

                  <Button 
                    onClick={handleStartDiagnosis}
                    className="w-full py-3 text-base"
                    size="lg"
                  >
                    开始评估
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    )
  }

  if (currentStep === 'questions') {
    const question = diagnosticQuestions[currentQuestion]
    const progress = ((currentQuestion + 1) / diagnosticQuestions.length) * 100
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 pt-6 md:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-4 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Brain className="h-6 w-6" />
                    <div>
                      <h1 className="text-xl font-bold">认知诊断评估</h1>
                      <p className="text-blue-100 text-sm">题目 {currentQuestion + 1} / {diagnosticQuestions.length}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{Math.round(progress)}%</div>
                  </div>
                </div>
                <Progress value={progress} className="mt-3 h-2 bg-blue-400" />
              </div>
              
              <CardContent className="p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentQuestion}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <Badge variant="outline">{question.category}</Badge>
                        <Badge 
                          variant={question.difficulty <= 2 ? "default" : question.difficulty <= 3 ? "secondary" : "destructive"}
                          className={question.difficulty <= 2 ? "bg-green-100 text-green-800" : question.difficulty <= 3 ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"}
                        >
                          {question.difficulty <= 2 ? "简单" : question.difficulty <= 3 ? "中等" : "困难"}
                        </Badge>
                      </div>
                      <h2 className="text-xl font-semibold mb-6">{question.question}</h2>
                    </div>
                    
                    <RadioGroup 
                      value={answers[question.id] || ''}
                      onValueChange={(value) => handleAnswerSelect(question.id, value)}
                      className="space-y-3"
                    >
                      {question.options.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2 rounded-lg border p-3 hover:bg-slate-50 cursor-pointer transition-colors">
                          <RadioGroupItem value={option} id={`option-${index}`} />
                          <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer font-normal">
                            {option}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </motion.div>
                </AnimatePresence>

                <div className="mt-8 flex justify-between">
                  <Button 
                    variant="outline" 
                    onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                    disabled={currentQuestion === 0}
                  >
                    上一题
                  </Button>
                  
                  {currentQuestion === diagnosticQuestions.length - 1 ? (
                    <Button 
                      onClick={handleSubmitDiagnosis}
                      disabled={Object.keys(answers).length < diagnosticQuestions.length || isSubmitting}
                    >
                      {isSubmitting ? '分析中...' : '提交诊断'}
                    </Button>
                  ) : (
                    <Button 
                      onClick={() => setCurrentQuestion(currentQuestion + 1)}
                      disabled={!answers[question.id]}
                    >
                      下一题
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    )
  }

  if (currentStep === 'results' && diagnosisResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 pt-6 md:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Brain className="h-8 w-8" />
                    <div>
                      <h1 className="text-2xl font-bold">认知诊断报告</h1>
                      <p className="text-blue-100">基于您的答题行为分析生成的个性化报告</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-white/20 text-white">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      诊断完成
                    </Badge>
                    <Button 
                      variant="secondary" 
                      size="sm"
                      onClick={handleRetest}
                      className="bg-white/20 text-white hover:bg-white/30"
                    >
                      <RotateCcw className="mr-2 h-4 w-4" />
                      重新诊断
                    </Button>
                  </div>
                </div>
              </div>
              
              <CardContent className="p-6">
                <div className="grid gap-6 lg:grid-cols-3">
                  <div className="lg:col-span-2 space-y-6">
                    {/* 总体评分 */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Target className="h-5 w-5 text-blue-500" />
                          总体评分
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-4">
                          <div className="text-4xl font-bold text-blue-600">
                            {diagnosisResult.overallScore}
                          </div>
                          <div>
                            {getStatusBadge(diagnosisResult.overallScore)}
                            <p className="text-sm text-muted-foreground mt-1">
                              您的综合表现{diagnosisResult.overallScore >= 70 ? '良好' : '需要提升'}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* 认知模式分析 */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Brain className="h-5 w-5 text-purple-500" />
                          认知模式分析
                        </CardTitle>
                        <CardDescription>
                          基于您的答题行为识别的认知特点
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {diagnosisResult.cognitivePatterns.map((pattern: any, index: number) => (
                          <div key={index} className="mb-4 rounded-lg border p-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-semibold flex items-center gap-2">
                                  {pattern.name}
                                  {getPriorityBadge(pattern.severity)}
                                </h3>
                                <p className="mt-2 text-sm text-muted-foreground">
                                  {pattern.description}
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="text-sm text-muted-foreground">置信度</div>
                                <div className="text-lg font-semibold">
                                  {Math.round(pattern.confidence * 100)}%
                                </div>
                              </div>
                            </div>
                            
                            <div className="mt-4">
                              <div className="text-sm font-medium mb-2">学习建议:</div>
                              <ul className="text-sm text-muted-foreground space-y-1">
                                {pattern.recommendations.map((rec: string, recIndex: number) => (
                                  <li key={recIndex} className="flex items-start gap-2">
                                    <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                                    {rec}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        ))}
                      </CardContent>
                    </Card>

                    {/* 学习建议 */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Lightbulb className="h-5 w-5 text-amber-500" />
                          个性化学习建议
                        </CardTitle>
                        <CardDescription>
                          基于诊断结果为您定制的学习计划
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid gap-4 md:grid-cols-2">
                          {learningRecommendations.map((rec, index) => {
                            const Icon = rec.icon
                            return (
                              <div key={index} className="flex gap-3 rounded-lg border p-4">
                                <div className={`h-10 w-10 rounded-full bg-${rec.color}-100 flex items-center justify-center`}>
                                  <Icon className={`h-5 w-5 text-${rec.color}-600`} />
                                </div>
                                <div className="flex-1">
                                  <h4 className="font-semibold">{rec.title}</h4>
                                  <p className="text-sm text-muted-foreground mt-1">
                                    {rec.description}
                                  </p>
                                  <div className="mt-2 flex items-center justify-between">
                                    {getPriorityBadge(rec.priority)}
                                    <span className="text-xs text-muted-foreground">
                                      <Clock className="inline h-3 w-3 mr-1" />
                                      {rec.estimatedTime}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="space-y-6">
                    {/* 认知能力雷达图 */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BarChart3 className="h-5 w-5 text-green-500" />
                          认知能力分析
                        </CardTitle>
                        <CardDescription>
                          各项认知能力的评估结果
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={cognitiveAbilityData}>
                              <PolarGrid />
                              <PolarAngleAxis dataKey="ability" />
                              <PolarRadiusAxis angle={90} domain={[0, 100]} />
                              <Radar 
                                name="能力值" 
                                dataKey="value" 
                                stroke="#3b82f6" 
                                fill="#3b82f6" 
                                fillOpacity={0.6} 
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>

                    {/* 知识点掌握度 */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5 text-blue-500" />
                          知识点掌握度
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {diagnosisResult.knowledgePointScores.map((item: any, index: number) => (
                            <div key={index} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">{item.point}</span>
                                <span className="text-sm">{item.score}%</span>
                              </div>
                              <Progress value={item.score} className="h-2" />
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* 快速操作 */}
                    <Card>
                      <CardHeader>
                        <CardTitle>快速操作</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Button className="w-full justify-start" variant="outline">
                          <Eye className="mr-2 h-4 w-4" />
                          查看详细报告
                        </Button>
                        <Button className="w-full justify-start" variant="outline">
                          <Zap className="mr-2 h-4 w-4" />
                          开始干预训练
                        </Button>
                        <Button className="w-full justify-start" variant="outline">
                          <BookOpen className="mr-2 h-4 w-4" />
                          个性化学习计划
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    )
  }

  return null
}