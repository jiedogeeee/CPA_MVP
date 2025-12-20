import { 
  KnowledgeReference, 
  Subject, 
  KnowledgePoint,
  Chapter
} from '@/lib/types/cpa'
import { questionBankService } from './question-bank'

// 知识点速查手册服务
export class KnowledgeReferenceService {
  private references: Map<string, KnowledgeReference> = new Map()
  private questionBank = questionBankService

  constructor() {
    this.initializeReferences()
  }

  // 获取知识点速查内容
  getReferences(filters?: {
    subject?: Subject
    chapterId?: string
    knowledgePointId?: string
    type?: 'concept' | 'formula' | 'procedure' | 'example'
    importance?: 'high' | 'medium' | 'low'
    tags?: string[]
  }): KnowledgeReference[] {
    let references = Array.from(this.references.values())

    if (filters) {
      if (filters.subject) {
        references = references.filter(r => r.subject === filters.subject)
      }

      if (filters.chapterId) {
        references = references.filter(r => r.chapterId === filters.chapterId)
      }

      if (filters.knowledgePointId) {
        references = references.filter(r => r.knowledgePointId === filters.knowledgePointId)
      }

      if (filters.type) {
        references = references.filter(r => r.type === filters.type)
      }

      if (filters.importance) {
        references = references.filter(r => r.importance === filters.importance)
      }

      if (filters.tags && filters.tags.length > 0) {
        references = references.filter(r => 
          filters.tags!.some(tag => r.tags.includes(tag))
        )
      }
    }

    // 按重要性和创建时间排序
    references.sort((a, b) => {
      const importanceOrder = { high: 3, medium: 2, low: 1 }
      const importanceDiff = importanceOrder[b.importance] - importanceOrder[a.importance]
      if (importanceDiff !== 0) return importanceDiff
      
      return b.createdAt.getTime() - a.createdAt.getTime()
    })

    return references
  }

  // 搜索知识点
  searchReferences(keyword: string, subject?: Subject): KnowledgeReference[] {
    const lowerKeyword = keyword.toLowerCase()
    let references = Array.from(this.references.values())

    if (subject) {
      references = references.filter(r => r.subject === subject)
    }

    return references.filter(reference =>
      reference.title.toLowerCase().includes(lowerKeyword) ||
      reference.content.toLowerCase().includes(lowerKeyword) ||
      reference.tags.some(tag => tag.toLowerCase().includes(lowerKeyword))
    )
  }

  // 根据ID获取知识点
  getReference(id: string): KnowledgeReference | undefined {
    return this.references.get(id)
  }

  // 获取重要公式
  getImportantFormulas(subject?: Subject): KnowledgeReference[] {
    return this.getReferences({
      subject,
      type: 'formula',
      importance: 'high'
    })
  }

  // 获取核心概念
  getCoreConcepts(subject?: Subject): KnowledgeReference[] {
    return this.getReferences({
      subject,
      type: 'concept',
      importance: 'high'
    })
  }

  // 获取关键流程
  getKeyProcedures(subject?: Subject): KnowledgeReference[] {
    return this.getReferences({
      subject,
      type: 'procedure',
      importance: 'high'
    })
  }

  // 获取典型例题
  getTypicalExamples(subject?: Subject): KnowledgeReference[] {
    return this.getReferences({
      subject,
      type: 'example',
      importance: 'medium'
    })
  }

  // 获取推荐阅读内容
  getRecommendedReading(knowledgePointIds: string[]): KnowledgeReference[] {
    const recommendations: Array<{
      reference: KnowledgeReference
      relevanceScore: number
    }> = []

    this.references.forEach(reference => {
      if (knowledgePointIds.includes(reference.knowledgePointId)) {
        recommendations.push({
          reference,
          relevanceScore: this.calculateRelevanceScore(reference, knowledgePointIds)
        })
      }
    })

    return recommendations
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .map(item => item.reference)
      .slice(0, 10)
  }

  // 计算相关性分数
  private calculateRelevanceScore(reference: KnowledgeReference, knowledgePointIds: string[]): number {
    let score = 0

    // 基础分数
    if (knowledgePointIds.includes(reference.knowledgePointId)) {
      score += 10
    }

    // 重要性加分
    if (reference.importance === 'high') score += 5
    else if (reference.importance === 'medium') score += 3

    // 类型加分
    if (reference.type === 'concept') score += 3
    else if (reference.type === 'formula') score += 2

    // 最近更新加分
    const daysSinceCreated = Math.floor((Date.now() - reference.createdAt.getTime()) / (1000 * 60 * 60 * 24))
    if (daysSinceCreated <= 7) score += 2

    return score
  }

  // 收藏知识点
  async bookmarkReference(referenceId: string): Promise<boolean> {
    try {
      const bookmarks = this.getBookmarks()
      if (!bookmarks.includes(referenceId)) {
        bookmarks.push(referenceId)
        localStorage.setItem('cpa_bookmarks', JSON.stringify(bookmarks))
      }
      return true
    } catch (error) {
      console.error('收藏失败:', error)
      return false
    }
  }

  // 取消收藏
  async unbookmarkReference(referenceId: string): Promise<boolean> {
    try {
      const bookmarks = this.getBookmarks()
      const index = bookmarks.indexOf(referenceId)
      if (index > -1) {
        bookmarks.splice(index, 1)
        localStorage.setItem('cpa_bookmarks', JSON.stringify(bookmarks))
      }
      return true
    } catch (error) {
      console.error('取消收藏失败:', error)
      return false
    }
  }

  // 获取收藏列表
  getBookmarks(): string[] {
    try {
      const data = localStorage.getItem('cpa_bookmarks')
      return data ? JSON.parse(data) : []
    } catch (error) {
      console.error('读取收藏失败:', error)
      return []
    }
  }

  // 获取收藏的知识点
  getBookmarkedReferences(): KnowledgeReference[] {
    const bookmarkIds = this.getBookmarks()
    return bookmarkIds
      .map(id => this.references.get(id))
      .filter(ref => ref !== undefined) as KnowledgeReference[]
  }

  // 添加笔记到知识点
  async addNoteToReference(referenceId: string, note: string): Promise<boolean> {
    try {
      const notes = this.getNotes()
      notes[referenceId] = {
        note,
        createdAt: new Date(),
        updatedAt: new Date()
      }
      localStorage.setItem('cpa_reference_notes', JSON.stringify(notes))
      return true
    } catch (error) {
      console.error('添加笔记失败:', error)
      return false
    }
  }

  // 获取笔记
  getNotes(): Record<string, {
    note: string
    createdAt: Date
    updatedAt: Date
  }> {
    try {
      const data = localStorage.getItem('cpa_reference_notes')
      if (data) {
        const notes = JSON.parse(data)
        // 转换日期对象
        Object.keys(notes).forEach(key => {
          notes[key].createdAt = new Date(notes[key].createdAt)
          notes[key].updatedAt = new Date(notes[key].updatedAt)
        })
        return notes
      }
    } catch (error) {
      console.error('读取笔记失败:', error)
    }
    return {}
  }

  // 获取知识点的笔记
  getReferenceNote(referenceId: string): string | null {
    const notes = this.getNotes()
    return notes[referenceId]?.note || null
  }

  // 删除笔记
  async deleteNote(referenceId: string): Promise<boolean> {
    try {
      const notes = this.getNotes()
      delete notes[referenceId]
      localStorage.setItem('cpa_reference_notes', JSON.stringify(notes))
      return true
    } catch (error) {
      console.error('删除笔记失败:', error)
      return false
    }
  }

  // 获取相关知识点推荐
  getRelatedReferences(referenceId: string, limit: number = 5): KnowledgeReference[] {
    const reference = this.references.get(referenceId)
    if (!reference) return []

    const related: Array<{
      ref: KnowledgeReference
      score: number
    }> = []

    this.references.forEach((ref, id) => {
      if (id === referenceId) return

      let score = 0

      // 同一科目加分
      if (ref.subject === reference.subject) {
        score += 3
      }

      // 同一章节加分
      if (ref.chapterId === reference.chapterId) {
        score += 5
      }

      // 同一知识点加分
      if (ref.knowledgePointId === reference.knowledgePointId) {
        score += 8
      }

      // 相同类型加分
      if (ref.type === reference.type) {
        score += 2
      }

      // 标签匹配加分
      const commonTags = ref.tags.filter(tag => reference.tags.includes(tag))
      score += commonTags.length

      if (score > 0) {
        related.push({ ref, score })
      }
    })

    return related
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.ref)
  }

  // 生成知识点摘要
  generateSummary(subject?: Subject): {
    totalReferences: number
    byType: Record<string, number>
    byImportance: Record<string, number>
    recentAdditions: KnowledgeReference[]
    popularTags: Array<{ tag: string; count: number }>
  } {
    let references = Array.from(this.references.values())

    if (subject) {
      references = references.filter(r => r.subject === subject)
    }

    const byType: Record<string, number> = {}
    const byImportance: Record<string, number> = {}
    const tagCounts: Record<string, number> = {}

    references.forEach(ref => {
      // 按类型统计
      byType[ref.type] = (byType[ref.type] || 0) + 1

      // 按重要性统计
      byImportance[ref.importance] = (byImportance[ref.importance] || 0) + 1

      // 统计标签
      ref.tags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1
      })
    })

    // 最近添加的内容
    const recentAdditions = references
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5)

    // 热门标签
    const popularTags = Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }))

    return {
      totalReferences: references.length,
      byType,
      byImportance,
      recentAdditions,
      popularTags
    }
  }

  // 初始化知识点数据
  private initializeReferences() {
    // 会计科目核心知识点
    this.createAccountingReferences()
    // 审计科目核心知识点
    this.createAuditingReferences()
    // 税法科目核心知识点
    this.createTaxLawReferences()
    // 经济法科目核心知识点
    this.createEconomicLawReferences()
  }

  // 会计知识点
  private createAccountingReferences() {
    const accountingRefs: KnowledgeReference[] = [
      {
        id: 'acc-concept-001',
        subject: Subject.ACCOUNTING,
        chapterId: 'acc-ch-1',
        knowledgePointId: 'acc-kp-1',
        title: '会计基本假设',
        content: `会计基本假设包括：
1. **会计主体假设**：明确会计工作的空间范围，区分企业自身的经济活动与其他主体经济活动。
2. **持续经营假设**：假定企业在可预见的未来会按当前规模和状态持续经营下去。
3. **会计分期假设**：将企业持续经营的生产经营活动划分为连续的、长短相同的期间。
4. **货币计量假设**：企业会计核算采用货币作为计量单位，记录和反映企业的生产经营活动。`,
        type: 'concept',
        importance: 'high',
        tags: ['基础概念', '会计假设', '会计要素'],
        createdAt: new Date()
      },
      {
        id: 'acc-formula-001',
        subject: Subject.ACCOUNTING,
        chapterId: 'acc-ch-2',
        knowledgePointId: 'acc-kp-2',
        title: '会计等式',
        content: `**基本会计等式：**
资产 = 负债 + 所有者权益

**扩展会计等式：**
资产 = 负债 + 所有者权益 + (收入 - 费用)
资产 + 费用 = 负债 + 所有者权益 + 收入

**会计等式的意义：**
- 反映企业在特定时点的财务状况
- 体现了复式记账的理论基础
- 是编制资产负债表的依据`,
        type: 'formula',
        importance: 'high',
        tags: ['会计等式', '复式记账', '资产负债表'],
        createdAt: new Date()
      },
      {
        id: 'acc-procedure-001',
        subject: Subject.ACCOUNTING,
        chapterId: 'acc-ch-3',
        knowledgePointId: 'acc-kp-3',
        title: '会计循环基本步骤',
        content: `**会计循环的8个基本步骤：**

1. **分析经济业务**：识别交易或事项，确定其会计要素
2. **编制会计分录**：确定借贷方向和金额
3. **过账到分类账**：将日记账分录转入相应账户
4. **编制试算平衡表**：检验借贷平衡
5. **期末调整**：按权责发生制调整账项
6. **编制调整后试算表**：再次检验平衡
7. **编制财务报表**：基于调整后数据编制报表
8. **结账**：结清临时性账户，开启新会计期间`,
        type: 'procedure',
        importance: 'high',
        tags: ['会计循环', '账务处理', '期末处理'],
        createdAt: new Date()
      }
    ]

    accountingRefs.forEach(ref => this.references.set(ref.id, ref))
  }

  // 审计知识点
  private createAuditingReferences() {
    const auditingRefs: KnowledgeReference[] = [
      {
        id: 'audit-concept-001',
        subject: Subject.AUDITING,
        chapterId: 'audit-ch-1',
        knowledgePointId: 'audit-kp-1',
        title: '审计的定义和目标',
        content: `**审计定义：**
审计是指注册会计师对财务报表是否不存在由于错误或舞弊导致的重大错报获取合理保证，以审计报告的形式发表审计意见。

**审计目标：**
1. **总体目标**：对财务报表是否在所有重大方面按照适用的财务报告编制基础编制发表审计意见
2. **具体目标**：
   - 财务报表是否按照适用的会计准则和相关会计制度的规定编制
   - 财务报表是否在所有重大方面公允反映了被审计单位的财务状况、经营成果和现金流量`,
        type: 'concept',
        importance: 'high',
        tags: ['审计定义', '审计目标', '审计意见'],
        createdAt: new Date()
      }
    ]

    auditingRefs.forEach(ref => this.references.set(ref.id, ref))
  }

  // 税法知识点
  private createTaxLawReferences() {
    const taxLawRefs: KnowledgeReference[] = [
      {
        id: 'tax-formula-001',
        subject: Subject.TAX_LAW,
        chapterId: 'tax-ch-1',
        knowledgePointId: 'tax-kp-1',
        title: '增值税计算公式',
        content: `**一般纳税人增值税计算：**

应纳税额 = 当期销项税额 - 当期进项税额

**销项税额计算：**
销项税额 = 销售额 × 税率

**进项税额：**
- 凭票抵扣：取得增值税专用发票等扣税凭证
- 计算抵扣：农产品收购发票等
- 实务操作：认证通过后方可抵扣

**小规模纳税人计算：**
应纳税额 = 含税销售额 ÷ (1 + 征收率) × 征收率`,
        type: 'formula',
        importance: 'high',
        tags: ['增值税', '销项税', '进项税', '税额计算'],
        createdAt: new Date()
      }
    ]

    taxLawRefs.forEach(ref => this.references.set(ref.id, ref))
  }

  // 经济法知识点
  private createEconomicLawReferences() {
    const economicLawRefs: KnowledgeReference[] = [
      {
        id: 'eco-concept-001',
        subject: Subject.ECONOMIC_LAW,
        chapterId: 'eco-ch-1',
        knowledgePointId: 'eco-kp-1',
        title: '合同订立的基本原则',
        content: `**合同订立原则：**

1. **平等原则**：当事人法律地位平等，一方不得将自己的意志强加给另一方
2. **自愿原则**：当事人依法享有自愿订立合同的权利，任何单位和个人不得非法干预
3. **公平原则**：当事人应当遵循公平原则确定各方的权利和义务
4. **诚实信用原则**：当事人行使权利、履行义务应当遵循诚实信用原则
5. **遵守法律、行政法规原则**：当事人订立、履行合同，应当遵守法律、行政法规
6. **尊重社会公德原则**：不得扰乱社会经济秩序，损害社会公共利益`,
        type: 'concept',
        importance: 'high',
        tags: ['合同法', '合同订立', '基本原则'],
        createdAt: new Date()
      }
    ]

    economicLawRefs.forEach(ref => this.references.set(ref.id, ref))
  }

  // 导出数据
  exportData(): KnowledgeReference[] {
    return Array.from(this.references.values())
  }

  // 导入数据
  importData(references: KnowledgeReference[]): void {
    references.forEach(ref => this.references.set(ref.id, ref))
  }

  // 获取所有概念知识点
  getAllConcepts(): KnowledgePoint[] {
    const conceptReferences = this.getReferences({ type: 'concept' })
    // 将 KnowledgeReference 转换为 KnowledgePoint
    return conceptReferences.map(ref => ({
      id: ref.knowledgePointId,
      name: ref.title,
      title: ref.title,
      content: ref.content,
      subject: ref.subject,
      chapterId: ref.chapterId,
      difficulty: ref.importance === 'high' ? 'basic' : 
                 ref.importance === 'medium' ? 'intermediate' : 'advanced',
      importance: ref.importance,
      keywords: ref.tags,
      relatedConcepts: this.getRelatedReferences(ref.id, 3).map(r => r.title),
      prerequisites: [],
      learningObjectives: [],
      examples: [],
      relatedTopics: ref.tags,
      keyPoints: ref.tags.slice(0, 3),
      description: ref.content
    }))
  }

  // 获取所有公式
  getAllFormulas(): Array<{
    id: string
    name: string
    formula: string
    description: string
    subject: Subject
    chapterId?: string
    variables?: Array<{ symbol: string; meaning: string }>
    example?: string
  }> {
    const formulaReferences = this.getReferences({ type: 'formula' })
    return formulaReferences.map(ref => ({
      id: ref.id,
      name: ref.title,
      formula: this.extractFormulaFromContent(ref.content),
      description: ref.content,
      subject: ref.subject,
      chapterId: ref.chapterId,
      example: this.extractExampleFromContent(ref.content)
    }))
  }

  // 获取所有法律规则
  getAllLegalRules(): Array<{
    id: string
    title: string
    content: string
    subject: Subject
    chapterId?: string
    articleNumber?: string
    applicableScenarios: string[]
    keyPoints: string[]
    relatedArticles: string[]
  }> {
    const ruleReferences = this.getReferences({ type: 'procedure' })
    return ruleReferences.map(ref => ({
      id: ref.id,
      title: ref.title,
      content: ref.content,
      subject: ref.subject,
      chapterId: ref.chapterId,
      articleNumber: this.extractArticleNumber(ref.content),
      applicableScenarios: this.extractScenariosFromContent(ref.content),
      keyPoints: ref.tags,
      relatedArticles: []
    }))
  }

  // 从内容中提取公式
  private extractFormulaFromContent(content: string): string {
    const lines = content.split('\n')
    for (const line of lines) {
      if (line.includes('=') && !line.includes('**')) {
        return line.trim()
      }
    }
    return content.split('\n')[0] || ''
  }

  // 从内容中提取示例
  private extractExampleFromContent(content: string): string | undefined {
    const lines = content.split('\n')
    let exampleFound = false
    for (const line of lines) {
      if (line.includes('示例') || line.includes('例题')) {
        exampleFound = true
        continue
      }
      if (exampleFound && line.trim()) {
        return line.trim()
      }
    }
    return undefined
  }

  // 从内容中提取条目编号
  private extractArticleNumber(content: string): string {
    const match = content.match(/第[一二三四五六七八九十百千万\d]+条/)
    return match ? match[0] : ''
  }

  // 从内容中提取适用场景
  private extractScenariosFromContent(content: string): string[] {
    const scenarios: string[] = []
    const lines = content.split('\n')
    for (const line of lines) {
      if (line.match(/^\d+\./) || line.includes('：') && !line.includes('**')) {
        scenarios.push(line.replace(/^\d+\.\s*/, '').trim())
      }
    }
    return scenarios.slice(0, 5)
  }
}

// 单例实例
export const knowledgeReferenceService = new KnowledgeReferenceService()