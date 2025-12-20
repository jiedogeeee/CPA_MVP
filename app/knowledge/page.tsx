'use client'

import { useState, useEffect } from 'react'
import { MobileLayout } from '@/components/layout/MobileLayout'
import { MobileCard } from '@/components/ui/cpa/MobileCard'
import { MobileButton } from '@/components/ui/cpa/MobileButton'
import { MobileTabs } from '@/components/ui/cpa/MobileTabs'
import { 
  Brain, 
  BookOpen, 
  Search, 
  Bookmark,
  Calculator,
  Scale,
  FileText,
  TrendingUp,
  Target,
  Star,
  Copy,
  Share2,
  Filter,
  Loader2,
  Hash,
  Lightbulb,
  CheckCircle,
  BarChart3,
  User,
  Home
} from 'lucide-react'
import { Subject, KnowledgePoint, KnowledgeReference } from '@/lib/types/cpa'
import { knowledgeReferenceService } from '@/lib/services/knowledge-reference'
import { BottomNavigation } from '@/components/layout/BottomNavigation'
import Link from 'next/link'

type ContentType = 'concepts' | 'formulas' | 'rules' | 'all'

export default function KnowledgePage() {
  const [loading, setLoading] = useState(true)
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'all'>('all')
  const [contentType, setContentType] = useState<ContentType>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [bookmarks, setBookmarks] = useState<string[]>([])
  const [showBookmarkOnly, setShowBookmarkOnly] = useState(false)

  const [concepts, setConcepts] = useState<KnowledgePoint[]>([])
  const [formulas, setFormulas] = useState<KnowledgeReference[]>([])
  const [legalRules, setLegalRules] = useState<KnowledgeReference[]>([])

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
    loadKnowledgeData()
    loadBookmarks()
  }, [])

  useEffect(() => {
    filterData()
  }, [selectedSubject, contentType, searchTerm, showBookmarkOnly])

  const loadKnowledgeData = async () => {
    try {
      const [allConcepts, allFormulas, allRules] = await Promise.all([
        knowledgeReferenceService.getAllConcepts(),
        knowledgeReferenceService.getAllFormulas(),
        knowledgeReferenceService.getAllLegalRules()
      ])
      
      setConcepts(allConcepts)
      setFormulas(allFormulas)
      setLegalRules(allRules)
      setLoading(false)
    } catch (error) {
      console.error('加载知识点失败:', error)
      setLoading(false)
    }
  }

  const loadBookmarks = () => {
    const saved = localStorage.getItem('knowledge-bookmarks')
    if (saved) {
      setBookmarks(JSON.parse(saved))
    }
  }

  const toggleBookmark = (itemId: string) => {
    const newBookmarks = bookmarks.includes(itemId)
      ? bookmarks.filter(id => id !== itemId)
      : [...bookmarks, itemId]
    
    setBookmarks(newBookmarks)
    localStorage.setItem('knowledge-bookmarks', JSON.stringify(newBookmarks))
  }

  const filterData = () => {
    // 这里实现过滤逻辑，实际在渲染时进行
  }

  const getFilteredData = () => {
    let filteredConcepts = concepts
    let filteredFormulas = formulas
    let filteredLegalRules = legalRules

    // 按科目过滤
    if (selectedSubject !== 'all') {
      filteredConcepts = filteredConcepts.filter(c => c.subject === selectedSubject)
      filteredFormulas = filteredFormulas.filter(f => f.subject === selectedSubject)
      filteredLegalRules = filteredLegalRules.filter(r => r.subject === selectedSubject)
    }

    // 按搜索词过滤
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase()
      filteredConcepts = filteredConcepts.filter(c =>
        c.title.toLowerCase().includes(lowerSearch) ||
        c.content.toLowerCase().includes(lowerSearch) ||
        c.keywords.some(k => k.toLowerCase().includes(lowerSearch))
      )
      filteredFormulas = filteredFormulas.filter(f =>
        f.name.toLowerCase().includes(lowerSearch) ||
        f.formula.toLowerCase().includes(lowerSearch) ||
        f.description.toLowerCase().includes(lowerSearch)
      )
      filteredLegalRules = filteredLegalRules.filter(r =>
        r.title.toLowerCase().includes(lowerSearch) ||
        r.content.toLowerCase().includes(lowerSearch) ||
        r.applicableScenarios.some(s => s.toLowerCase().includes(lowerSearch))
      )
    }

    // 只显示收藏
    if (showBookmarkOnly) {
      filteredConcepts = filteredConcepts.filter(c => bookmarks.includes(`concept-${c.id}`))
      filteredFormulas = filteredFormulas.filter(f => bookmarks.includes(`formula-${f.id}`))
      filteredLegalRules = filteredLegalRules.filter(r => bookmarks.includes(`rule-${r.id}`))
    }

    return { filteredConcepts, filteredFormulas, filteredLegalRules }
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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      // 可以添加一个toast提示
      console.log('已复制到剪贴板')
    })
  }

  const shareContent = (title: string, content: string) => {
    if (navigator.share) {
      navigator.share({
        title: title,
        text: content
      })
    } else {
      copyToClipboard(content)
    }
  }

  const tabs = [
    { id: 'all', label: '全部', count: concepts.length + formulas.length + legalRules.length },
    { id: 'concepts', label: '概念', count: concepts.length },
    { id: 'formulas', label: '公式', count: formulas.length },
    { id: 'rules', label: '法条', count: legalRules.length }
  ]

  const { filteredConcepts, filteredFormulas, filteredLegalRules } = getFilteredData()

  if (loading) {
    return (
      <MobileLayout title="知识点速查">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
            <p className="text-gray-600">加载知识点数据...</p>
          </div>
        </div>
      </MobileLayout>
    )
  }

  return (
    <MobileLayout title="知识点速查">
      <div className="space-y-6">
        {/* 快速搜索 */}
        <MobileCard>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索知识点、公式或法条..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </MobileCard>

        {/* 筛选工具 */}
        <MobileCard>
          <div className="space-y-4">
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

              <MobileButton
                variant={showBookmarkOnly ? "primary" : "outline"}
                onClick={() => setShowBookmarkOnly(!showBookmarkOnly)}
                className="flex items-center justify-center"
              >
                <Bookmark className="w-5 h-5 mr-2" />
                {showBookmarkOnly ? '全部' : '收藏'}
              </MobileButton>
            </div>
          </div>
        </MobileCard>

        {/* 内容类型标签 */}
        <MobileTabs
          tabs={tabs}
          activeTab={contentType}
          onTabChange={(tabId) => setContentType(tabId as ContentType)}
        />

        {/* 概念知识点 */}
        {(contentType === 'all' || contentType === 'concepts') && filteredConcepts.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center">
              <Brain className="w-5 h-5 mr-2 text-blue-600" />
              概念知识点
            </h3>
            {filteredConcepts.map((concept) => (
              <MobileCard key={concept.id} className="relative">
                <div className="space-y-3">
                  {/* 标题和操作 */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{getSubjectIcon(concept.subject)}</span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {getSubjectName(concept.subject)}
                      </span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        concept.difficulty === 'basic' ? 'bg-green-100 text-green-800' :
                        concept.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {concept.difficulty === 'basic' ? '基础' :
                         concept.difficulty === 'intermediate' ? '中等' : '高级'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MobileButton
                        size="sm"
                        variant="outline"
                        onClick={() => toggleBookmark(`concept-${concept.id}`)}
                        className={bookmarks.includes(`concept-${concept.id}`) ? 'text-yellow-600 border-yellow-300' : ''}
                      >
                        <Star className={`w-4 h-4 ${bookmarks.includes(`concept-${concept.id}`) ? 'fill-current' : ''}`} />
                      </MobileButton>
                      <MobileButton
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(concept.content)}
                      >
                        <Copy className="w-4 h-4" />
                      </MobileButton>
                    </div>
                  </div>

                  {/* 标题 */}
                  <h4 className="font-semibold text-gray-900">{concept.title}</h4>

                  {/* 内容 */}
                  <p className="text-gray-700 text-sm leading-relaxed">{concept.content}</p>

                  {/* 关键词 */}
                  {concept.keywords.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {concept.keywords.map((keyword, index) => (
                        <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                          #{keyword}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* 相关知识点 */}
                  {concept.relatedConcepts.length > 0 && (
                    <div className="pt-2 border-t border-gray-200">
                      <p className="text-xs text-gray-500 mb-2">相关知识点:</p>
                      <div className="flex flex-wrap gap-1">
                        {concept.relatedConcepts.map((related, index) => (
                          <span key={index} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded">
                            {related}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </MobileCard>
            ))}
          </div>
        )}

        {/* 公式 */}
        {(contentType === 'all' || contentType === 'formulas') && filteredFormulas.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center">
              <Calculator className="w-5 h-5 mr-2 text-green-600" />
              重要公式
            </h3>
            {filteredFormulas.map((formula) => (
              <MobileCard key={formula.id} className="relative">
                <div className="space-y-3">
                  {/* 标题和操作 */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{getSubjectIcon(formula.subject)}</span>
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                        {getSubjectName(formula.subject)}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MobileButton
                        size="sm"
                        variant="outline"
                        onClick={() => toggleBookmark(`formula-${formula.id}`)}
                        className={bookmarks.includes(`formula-${formula.id}`) ? 'text-yellow-600 border-yellow-300' : ''}
                      >
                        <Star className={`w-4 h-4 ${bookmarks.includes(`formula-${formula.id}`) ? 'fill-current' : ''}`} />
                      </MobileButton>
                      <MobileButton
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(formula.formula)}
                      >
                        <Copy className="w-4 h-4" />
                      </MobileButton>
                    </div>
                  </div>

                  {/* 公式名称 */}
                  <h4 className="font-semibold text-gray-900">{formula.name}</h4>

                  {/* 公式 */}
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg font-mono text-sm">
                    {formula.formula}
                  </div>

                  {/* 描述 */}
                  <p className="text-gray-700 text-sm">{formula.description}</p>

                  {/* 变量说明 */}
                  {formula.variables && formula.variables.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-900">变量说明:</p>
                      <div className="space-y-1">
                        {formula.variables.map((variable, index) => (
                          <div key={index} className="flex items-start space-x-2 text-sm">
                            <span className="font-mono text-blue-600">{variable.symbol}:</span>
                            <span className="text-gray-700">{variable.meaning}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 示例 */}
                  {formula.example && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-xs font-medium text-blue-900 mb-1">示例:</p>
                      <p className="text-xs text-blue-800">{formula.example}</p>
                    </div>
                  )}
                </div>
              </MobileCard>
            ))}
          </div>
        )}

        {/* 法律规则 */}
        {(contentType === 'all' || contentType === 'rules') && filteredLegalRules.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center">
              <Scale className="w-5 h-5 mr-2 text-purple-600" />
              法律规则
            </h3>
            {filteredLegalRules.map((rule) => (
              <MobileCard key={rule.id} className="relative">
                <div className="space-y-3">
                  {/* 标题和操作 */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{getSubjectIcon(rule.subject)}</span>
                      <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
                        {getSubjectName(rule.subject)}
                      </span>
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
                        {rule.articleNumber}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MobileButton
                        size="sm"
                        variant="outline"
                        onClick={() => toggleBookmark(`rule-${rule.id}`)}
                        className={bookmarks.includes(`rule-${rule.id}`) ? 'text-yellow-600 border-yellow-300' : ''}
                      >
                        <Star className={`w-4 h-4 ${bookmarks.includes(`rule-${rule.id}`) ? 'fill-current' : ''}`} />
                      </MobileButton>
                      <MobileButton
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(rule.content)}
                      >
                        <Copy className="w-4 h-4" />
                      </MobileButton>
                    </div>
                  </div>

                  {/* 标题 */}
                  <h4 className="font-semibold text-gray-900">{rule.title}</h4>

                  {/* 内容 */}
                  <p className="text-gray-700 text-sm leading-relaxed">{rule.content}</p>

                  {/* 适用场景 */}
                  {rule.applicableScenarios.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-900">适用场景:</p>
                      <div className="space-y-1">
                        {rule.applicableScenarios.map((scenario, index) => (
                          <div key={index} className="flex items-start space-x-2">
                            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-sm text-gray-700">{scenario}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 关键点 */}
                  {rule.keyPoints.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-900">关键点:</p>
                      <div className="space-y-1">
                        {rule.keyPoints.map((point, index) => (
                          <div key={index} className="flex items-start space-x-2">
                            <Lightbulb className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                            <span className="text-sm text-gray-700">{point}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 相关法条 */}
                  {rule.relatedArticles.length > 0 && (
                    <div className="pt-2 border-t border-gray-200">
                      <p className="text-xs text-gray-500 mb-2">相关法条:</p>
                      <div className="flex flex-wrap gap-1">
                        {rule.relatedArticles.map((article, index) => (
                          <span key={index} className="px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded">
                            {article}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </MobileCard>
            ))}
          </div>
        )}

        {/* 空状态 */}
        {filteredConcepts.length === 0 && filteredFormulas.length === 0 && filteredLegalRules.length === 0 && (
          <MobileCard>
            <div className="text-center py-8">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">未找到相关内容</h3>
              <p className="text-gray-600 text-sm mb-4">
                {showBookmarkOnly ? '还没有收藏任何知识点' : '尝试调整搜索条件或筛选器'}
              </p>
              {!showBookmarkOnly && (
                <MobileButton onClick={() => {
                  setSearchTerm('')
                  setSelectedSubject('all')
                  setContentType('all')
                }}>
                  重置筛选
                </MobileButton>
              )}
            </div>
          </MobileCard>
        )}

        {/* 快速操作悬浮按钮 */}
        <div className="fixed bottom-24 right-4 space-y-2">
          <Link href="/practice">
            <MobileButton
              size="sm"
              className="rounded-full shadow-lg bg-blue-600 text-white"
            >
              <Target className="w-5 h-5" />
            </MobileButton>
          </Link>
        </div>

        {/* 底部间距 */}
        <div className="h-20" />
      </div>
      
      <BottomNavigation items={navItems} />
    </MobileLayout>
  )
}