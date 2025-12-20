'use client'

import { useState, useEffect } from 'react'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileCard } from '@/components/ui/cpa/MobileCard'
import { MobileProgress } from '@/components/ui/cpa/MobileProgress'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import { Home, BookOpen, BarChart3, User, TrendingUp, Target, Clock, Award, Loader2 } from 'lucide-react'

interface PracticeStats {
  total_sessions: number
  total_questions: number
  total_correct: number
  total_time: number
  avg_accuracy: number
  current_streak: number
  best_streak: number
}

interface KnowledgePointStats {
  knowledge_point_id: string
  title: string
  subject: string
  total_questions: number
  correct_answers: number
  accuracy: number
  total_time: number
  last_practiced: string
}

interface SubjectStats {
  subject: string
  total_questions: number
  correct_answers: number
  accuracy: number
  total_time: number
}

export default function StatsPage() {
  const [practiceStats, setPracticeStats] = useState<PracticeStats>({
    total_sessions: 0,
    total_questions: 0,
    total_correct: 0,
    total_time: 0,
    avg_accuracy: 0,
    current_streak: 0,
    best_streak: 0
  })
  
  const [knowledgePointStats, setKnowledgePointStats] = useState<KnowledgePointStats[]>([])
  const [subjectStats, setSubjectStats] = useState<SubjectStats[]>([])
  const [isLoading, setIsLoading] = useState(true)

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
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      // 模拟统计数据
      const mockPracticeStats: PracticeStats = {
        total_sessions: 12,
        total_questions: 86,
        total_correct: 73,
        total_time: 245, // 分钟
        avg_accuracy: 85,
        current_streak: 3,
        best_streak: 7
      }

      const mockKnowledgePointStats: KnowledgePointStats[] = [
        {
          knowledge_point_id: '1',
          title: '固定资产折旧方法',
          subject: '会计',
          total_questions: 25,
          correct_answers: 22,
          accuracy: 88,
          total_time: 78,
          last_practiced: '2024-01-15T10:30:00Z'
        },
        {
          knowledge_point_id: '2',
          title: '增值税计算与申报',
          subject: '税法',
          total_questions: 18,
          correct_answers: 15,
          accuracy: 83,
          total_time: 65,
          last_practiced: '2024-01-14T15:20:00Z'
        },
        {
          knowledge_point_id: '3',
          title: '审计风险评估程序',
          subject: '审计',
          total_questions: 32,
          correct_answers: 26,
          accuracy: 81,
          total_time: 102,
          last_practiced: '2024-01-12T09:45:00Z'
        },
        {
          knowledge_point_id: '4',
          title: '企业合并会计处理',
          subject: '会计',
          total_questions: 28,
          correct_answers: 20,
          accuracy: 71,
          total_time: 89,
          last_practiced: '2024-01-16T14:15:00Z'
        },
        {
          knowledge_point_id: '5',
          title: '公司法治理结构',
          subject: '经济法',
          total_questions: 22,
          correct_answers: 19,
          accuracy: 86,
          total_time: 67,
          last_practiced: '2024-01-13T11:20:00Z'
        },
        {
          knowledge_point_id: '6',
          title: '财务杠杆与资本结构',
          subject: '财管',
          total_questions: 30,
          correct_answers: 24,
          accuracy: 80,
          total_time: 95,
          last_practiced: '2024-01-11T16:45:00Z'
        }
      ]

      const mockSubjectStats: SubjectStats[] = [
        {
          subject: '会计',
          total_questions: 45,
          correct_answers: 38,
          accuracy: 84,
          total_time: 156
        },
        {
          subject: '审计',
          total_questions: 32,
          correct_answers: 26,
          accuracy: 81,
          total_time: 102
        },
        {
          subject: '税法',
          total_questions: 28,
          correct_answers: 22,
          accuracy: 79,
          total_time: 89
        },
        {
          subject: '经济法',
          total_questions: 25,
          correct_answers: 21,
          accuracy: 84,
          total_time: 78
        },
        {
          subject: '财管',
          total_questions: 38,
          correct_answers: 30,
          accuracy: 79,
          total_time: 124
        },
        {
          subject: '战略',
          total_questions: 22,
          correct_answers: 18,
          accuracy: 82,
          total_time: 67
        }
      ]

      setPracticeStats(mockPracticeStats)
      setKnowledgePointStats(mockKnowledgePointStats)
      setSubjectStats(mockSubjectStats)
    } catch (error) {
      console.error('加载统计数据失败:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}小时${mins}分钟` : `${mins}分钟`
  }

  if (isLoading) {
    return (
      <MobileLayout title="学习统计">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
            <p className="text-gray-600">加载统计数据中...</p>
          </div>
        </div>
        <BottomNavigation items={navItems} />
      </MobileLayout>
    )
  }

  return (
    <MobileLayout title="学习统计">
      <div className="space-y-6">
        {/* 总体统计概览 */}
        <MobileCard>
          <h2 className="text-lg font-semibold mb-4">学习概览</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <BookOpen className="w-5 h-5 text-blue-600 mr-2" />
                <span className="text-sm font-medium text-gray-700">练习次数</span>
              </div>
              <div className="text-2xl font-bold text-blue-600">{practiceStats.total_sessions}</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Target className="w-5 h-5 text-green-600 mr-2" />
                <span className="text-sm font-medium text-gray-700">平均正确率</span>
              </div>
              <div className="text-2xl font-bold text-green-600">{practiceStats.avg_accuracy}%</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Clock className="w-5 h-5 text-yellow-600 mr-2" />
                <span className="text-sm font-medium text-gray-700">总学习时间</span>
              </div>
              <div className="text-2xl font-bold text-yellow-600">
                {formatTime(practiceStats.total_time)}
              </div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Award className="w-5 h-5 text-red-600 mr-2" />
                <span className="text-sm font-medium text-gray-700">连续天数</span>
              </div>
              <div className="text-2xl font-bold text-red-600">{practiceStats.current_streak}</div>
            </div>
          </div>
        </MobileCard>

        {/* 科目统计 */}
        <MobileCard>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">各科目掌握情况</h2>
            <span className="text-sm text-gray-500">
              共 {subjectStats.length} 个科目
            </span>
          </div>
          
          <div className="space-y-3">
            {subjectStats.map((subject) => (
              <div key={subject.subject} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900">{subject.subject}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    subject.accuracy >= 85 ? 'bg-green-100 text-green-800' :
                    subject.accuracy >= 75 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {subject.accuracy}%
                  </span>
                </div>
                
                <div className="space-y-2">
                  {/* 进度条 */}
                  <MobileProgress 
                    value={subject.accuracy} 
                    variant={subject.accuracy >= 85 ? 'success' : subject.accuracy >= 75 ? 'warning' : 'error'}
                    size="sm"
                  />
                  
                  <div className="grid grid-cols-3 gap-4 text-xs text-gray-500">
                    <div>
                      <div className="font-medium text-gray-900">{subject.total_questions}</div>
                      <div>总题数</div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{subject.correct_answers}</div>
                      <div>正确数</div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{formatTime(subject.total_time)}</div>
                      <div>学习时间</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </MobileCard>

        {/* 知识点统计 */}
        <MobileCard>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">知识点掌握情况</h2>
            <span className="text-sm text-gray-500">
              共 {knowledgePointStats.length} 个知识点
            </span>
          </div>
          
          <div className="space-y-3">
            {knowledgePointStats.map((kp) => (
              <div key={kp.knowledge_point_id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-gray-900">{kp.title}</h3>
                    <span className="text-xs text-gray-500">{kp.subject}</span>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    kp.accuracy >= 90 ? 'bg-green-100 text-green-800' :
                    kp.accuracy >= 70 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {kp.accuracy}%
                  </span>
                </div>
                
                <div className="space-y-2">
                  {/* 进度条 */}
                  <MobileProgress 
                    value={kp.accuracy} 
                    variant={kp.accuracy >= 90 ? 'success' : kp.accuracy >= 70 ? 'warning' : 'error'}
                    size="sm"
                  />
                  
                  <div className="grid grid-cols-3 gap-4 text-xs text-gray-500">
                    <div>
                      <div className="font-medium text-gray-900">{kp.total_questions}</div>
                      <div>总题数</div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{kp.correct_answers}</div>
                      <div>正确数</div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{formatTime(kp.total_time)}</div>
                      <div>学习时间</div>
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-500">
                    最后练习: {new Date(kp.last_practiced).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </MobileCard>

        {/* 学习趋势 */}
        <MobileCard>
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            学习趋势
          </h3>
          
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">本周练习次数</span>
              <span className="font-medium text-green-600">+15%</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-gray-600">平均正确率</span>
              <span className="font-medium text-green-600">+8%</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-gray-600">学习时间</span>
              <span className="font-medium text-yellow-600">+12%</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-gray-600">连续学习天数</span>
              <span className="font-medium text-red-600">3 天</span>
            </div>
          </div>
        </MobileCard>

        {/* 底部间距 */}
        <div className="h-20" />
      </div>
      
      <BottomNavigation items={navItems} />
    </MobileLayout>
  )
}