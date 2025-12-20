/**
 * CPA知识图谱系统
 * 
 * 构建和管理CPA专业知识图谱，支持认知诊断、个性化学习路径生成和干预任务匹配。
 * 基于知识点的依赖关系、相似性和认知层次构建复杂网络。
 */

import { 
  KnowledgeGraph, 
  KnowledgeNode, 
  KnowledgeEdge, 
  KnowledgeCluster,
  GraphMetrics
} from '../architecture/diagnosis-teaching-integration'
import { supabase } from '../supabase'

export class KnowledgeGraphService {
  private graph: KnowledgeGraph | null = null
  private initialized: boolean = false
  
  constructor() {
    this.initializeGraph()
  }

  /**
   * 初始化知识图谱
   */
  private async initializeGraph(): Promise<void> {
    if (this.initialized) return
    
    try {
      // 构建基础节点和边
      await this.buildBaseGraph()
      
      // 计算图谱指标
      this.calculateGraphMetrics()
      
      // 识别知识聚类
      this.identifyKnowledgeClusters()
      
      this.initialized = true
    } catch (error) {
      console.error('Error initializing knowledge graph:', error)
      throw error
    }
  }

  /**
   * 构建基础图结构
   */
  private async buildBaseGraph(): Promise<void> {
    const nodes = new Map<string, KnowledgeNode>()
    const edges = new Map<string, KnowledgeEdge[]>()

    // 1. 加载CPA科目和知识点
    const cpaSubjects = await this.loadCPASubjects()
    
    for (const subject of cpaSubjects) {
      const subjectNodes = await this.loadKnowledgeNodesForSubject(subject.id)
      
      // 添加到节点集合
      subjectNodes.forEach(node => {
        nodes.set(node.id, node)
      })
    }

    // 2. 构建知识边关系
    for (const [nodeId, node] of nodes) {
      const nodeEdges: KnowledgeEdge[] = []
      
      // 前置条件关系
      node.prerequisites.forEach(prereq => {
        if (nodes.has(prereq)) {
          nodeEdges.push({
            from: prereq,
            to: nodeId,
            type: 'prerequisite',
            weight: 1.0,
            bidirectional: false
          })
        }
      })

      // 相关概念关系
      node.relatedConcepts.forEach(related => {
        if (nodes.has(related)) {
          nodeEdges.push({
            from: nodeId,
            to: related,
            type: 'related',
            weight: 0.7,
            bidirectional: true
          })
        }
      })

      edges.set(nodeId, nodeEdges)
    }

    this.graph = {
      nodes,
      edges,
      clusters: [],
      metrics: {
        totalNodes: nodes.size,
        totalEdges: Array.from(edges.values()).reduce((sum, edgeArray) => sum + edgeArray.length, 0),
        averageDegree: 0,
        clusteringCoefficient: 0,
        averagePathLength: 0,
        modularity: 0
      }
    }
  }

  /**
   * 加载CPA科目
   */
  private async loadCPASubjects(): Promise<Array<{ id: string, name: string }>> {
    // CPA考试科目定义
    return [
      { id: 'accounting', name: '会计' },
      { id: 'audit', name: '审计' },
      { id: 'financial_management', name: '财务成本管理' },
      { id: 'tax_law', name: '税法' },
      { id: 'economic_law', name: '经济法' },
      { id: 'strategy', name: '公司战略与风险管理' }
    ]
  }

  /**
   * 加载科目知识节点
   */
  private async loadKnowledgeNodesForSubject(subjectId: string): Promise<KnowledgeNode[]> {
    const knowledgeNodes: KnowledgeNode[] = []
    
    // 根据不同科目加载相应的知识点
    switch (subjectId) {
      case 'accounting':
        knowledgeNodes.push(...this.generateAccountingKnowledgeNodes())
        break
      case 'audit':
        knowledgeNodes.push(...this.generateAuditKnowledgeNodes())
        break
      case 'financial_management':
        knowledgeNodes.push(...this.generateFinancialManagementKnowledgeNodes())
        break
      case 'tax_law':
        knowledgeNodes.push(...this.generateTaxLawKnowledgeNodes())
        break
      case 'economic_law':
        knowledgeNodes.push(...this.generateEconomicLawKnowledgeNodes())
        break
      case 'strategy':
        knowledgeNodes.push(...this.generateStrategyKnowledgeNodes())
        break
    }
    
    return knowledgeNodes
  }

  /**
   * 生成会计科目知识节点
   */
  private generateAccountingKnowledgeNodes(): KnowledgeNode[] {
    const nodes: KnowledgeNode[] = []
    
    // 会计基础概念
    nodes.push({
      id: 'accounting_basics',
      name: '会计基础概念',
      description: '会计的基本概念、职能和目标',
      subject: 'accounting',
      chapter: '总论',
      difficulty: 1,
      prerequisites: [],
      relatedConcepts: ['accounting_elements', 'accounting_equation'],
      learningObjectives: ['理解会计的基本概念', '掌握会计的职能和目标'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.8
    })

    // 会计要素
    nodes.push({
      id: 'accounting_elements',
      name: '会计要素',
      description: '资产、负债、所有者权益、收入、费用、利润六大要素',
      subject: 'accounting',
      chapter: '总论',
      difficulty: 2,
      prerequisites: ['accounting_basics'],
      relatedConcepts: ['accounting_equation', 'financial_statements'],
      learningObjectives: ['掌握六大会计要素的定义和特征', '理解要素之间的关系'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.8
    })

    // 会计等式
    nodes.push({
      id: 'accounting_equation',
      name: '会计等式',
      description: '资产=负债+所有者权益基本等式及其扩展',
      subject: 'accounting',
      chapter: '总论',
      difficulty: 2,
      prerequisites: ['accounting_elements'],
      relatedConcepts: ['financial_statements', 'balance_sheet'],
      learningObjectives: ['掌握基本会计等式', '理解等式的经济意义'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.8
    })

    // 资产
    nodes.push({
      id: 'assets',
      name: '资产',
      description: '资产的定义、分类、确认和计量',
      subject: 'accounting',
      chapter: '资产',
      difficulty: 3,
      prerequisites: ['accounting_elements', 'accounting_equation'],
      relatedConcepts: ['current_assets', 'non_current_assets', 'asset_valuation'],
      learningObjectives: ['理解资产的定义和特征', '掌握资产的分类和计量'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 流动资产
    nodes.push({
      id: 'current_assets',
      name: '流动资产',
      description: '货币资金、交易性金融资产、应收账款、存货等流动资产的会计处理',
      subject: 'accounting',
      chapter: '资产',
      section: '流动资产',
      difficulty: 4,
      prerequisites: ['assets'],
      relatedConcepts: ['cash_management', 'inventory_valuation', 'accounts_receivable'],
      learningObjectives: ['掌握各项流动资产的确认和计量', '理解流动资产的管理要点'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 非流动资产
    nodes.push({
      id: 'non_current_assets',
      name: '非流动资产',
      description: '固定资产、无形资产、长期股权投资等非流动资产的会计处理',
      subject: 'accounting',
      chapter: '资产',
      section: '非流动资产',
      difficulty: 4,
      prerequisites: ['assets'],
      relatedConcepts: ['fixed_assets', 'intangible_assets', 'long_term_investments'],
      learningObjectives: ['掌握各项非流动资产的确认和计量', '理解折旧、摊销等概念'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 固定资产
    nodes.push({
      id: 'fixed_assets',
      name: '固定资产',
      description: '固定资产的确认、计量、折旧和处置',
      subject: 'accounting',
      chapter: '资产',
      section: '非流动资产',
      difficulty: 4,
      prerequisites: ['non_current_assets'],
      relatedConcepts: ['depreciation', 'asset_disposal', 'asset_impairment'],
      learningObjectives: ['掌握固定资产的确认条件', '理解折旧方法和会计处理'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 负债
    nodes.push({
      id: 'liabilities',
      name: '负债',
      description: '负债的定义、分类、确认和计量',
      subject: 'accounting',
      chapter: '负债',
      difficulty: 3,
      prerequisites: ['accounting_elements', 'accounting_equation'],
      relatedConcepts: ['current_liabilities', 'non_current_liabilities'],
      learningObjectives: ['理解负债的定义和特征', '掌握负债的分类和计量'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 所有者权益
    nodes.push({
      id: 'owners_equity',
      name: '所有者权益',
      description: '所有者权益的构成、确认和计量',
      subject: 'accounting',
      chapter: '所有者权益',
      difficulty: 3,
      prerequisites: ['accounting_elements', 'accounting_equation'],
      relatedConcepts: ['share_capital', 'retained_earnings', 'other_comprehensive_income'],
      learningObjectives: ['理解所有者权益的构成', '掌握权益变动的会计处理'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 收入
    nodes.push({
      id: 'revenue',
      name: '收入',
      description: '收入的确认、计量和报告',
      subject: 'accounting',
      chapter: '收入、费用和利润',
      section: '收入',
      difficulty: 4,
      prerequisites: ['accounting_elements'],
      relatedConcepts: ['revenue_recognition', 'sales_revenue', 'service_revenue'],
      learningObjectives: ['掌握收入确认的条件', '理解不同类型收入的会计处理'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 费用
    nodes.push({
      id: 'expenses',
      name: '费用',
      description: '费用的确认、计量和分类',
      subject: 'accounting',
      chapter: '收入、费用和利润',
      section: '费用',
      difficulty: 4,
      prerequisites: ['accounting_elements'],
      relatedConcepts: ['cost', 'operating_expenses', 'non_operating_expenses'],
      learningObjectives: ['掌握费用的确认条件', '理解费用分类和会计处理'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 财务报表
    nodes.push({
      id: 'financial_statements',
      name: '财务报表',
      description: '资产负债表、利润表、现金流量表和所有者权益变动表的编制',
      subject: 'accounting',
      chapter: '财务报表',
      difficulty: 5,
      prerequisites: ['accounting_equation', 'revenue', 'expenses', 'assets', 'liabilities', 'owners_equity'],
      relatedConcepts: ['balance_sheet', 'income_statement', 'cash_flow_statement'],
      learningObjectives: ['掌握各类财务报表的结构和内容', '理解报表之间的关系'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.7
    })

    return nodes
  }

  /**
   * 生成审计科目知识节点
   */
  private generateAuditKnowledgeNodes(): KnowledgeNode[] {
    const nodes: KnowledgeNode[] = []
    
    // 审计基础概念
    nodes.push({
      id: 'audit_basics',
      name: '审计基础概念',
      description: '审计的定义、目标和分类',
      subject: 'audit',
      chapter: '审计基本原理',
      difficulty: 1,
      prerequisites: [],
      relatedConcepts: ['audit_objectives', 'audit_types'],
      learningObjectives: ['理解审计的基本概念', '掌握审计的目标和分类'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.8
    })

    // 审计证据
    nodes.push({
      id: 'audit_evidence',
      name: '审计证据',
      description: '审计证据的特征、类型和获取方法',
      subject: 'audit',
      chapter: '审计证据',
      difficulty: 3,
      prerequisites: ['audit_basics'],
      relatedConcepts: ['audit_procedures', 'materiality', 'audit_risk'],
      learningObjectives: ['理解审计证据的特征', '掌握不同类型审计证据的获取方法'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 审计程序
    nodes.push({
      id: 'audit_procedures',
      name: '审计程序',
      description: '各类审计程序的适用性和执行方法',
      subject: 'audit',
      chapter: '审计程序',
      difficulty: 4,
      prerequisites: ['audit_evidence'],
      relatedConcepts: ['substantive_procedures', 'tests_of_controls', 'analytical_procedures'],
      learningObjectives: ['掌握各类审计程序的适用条件', '理解程序执行的方法和要点'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 审计风险
    nodes.push({
      id: 'audit_risk',
      name: '审计风险',
      description: '审计风险的构成要素和评估方法',
      subject: 'audit',
      chapter: '审计风险',
      difficulty: 4,
      prerequisites: ['audit_basics'],
      relatedConcepts: ['inherent_risk', 'control_risk', 'detection_risk'],
      learningObjectives: ['理解审计风险的构成', '掌握风险评估方法'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 审计报告
    nodes.push({
      id: 'audit_report',
      name: '审计报告',
      description: '审计报告的类型、要素和出具条件',
      subject: 'audit',
      chapter: '审计报告',
      difficulty: 5,
      prerequisites: ['audit_risk', 'audit_procedures'],
      relatedConcepts: ['unqualified_opinion', 'qualified_opinion', 'adverse_opinion'],
      learningObjectives: ['掌握各类审计报告的适用条件', '理解报告要素和表述要求'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.7
    })

    return nodes
  }

  /**
   * 生成财务成本管理科目知识节点
   */
  private generateFinancialManagementKnowledgeNodes(): KnowledgeNode[] {
    const nodes: KnowledgeNode[] = []
    
    // 财务管理基础
    nodes.push({
      id: 'financial_management_basics',
      name: '财务管理基础',
      description: '财务管理的目标、内容和环境',
      subject: 'financial_management',
      chapter: '财务管理基本原理',
      difficulty: 1,
      prerequisites: [],
      relatedConcepts: ['financial_objectives', 'financial_environment'],
      learningObjectives: ['理解财务管理的目标', '掌握财务管理的内容和环境'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.8
    })

    // 财务分析
    nodes.push({
      id: 'financial_analysis',
      name: '财务分析',
      description: '财务比率分析、趋势分析和综合分析',
      subject: 'financial_management',
      chapter: '财务分析',
      difficulty: 3,
      prerequisites: ['financial_management_basics'],
      relatedConcepts: ['ratio_analysis', 'dupont_analysis', 'financial_ratios'],
      learningObjectives: ['掌握各类财务比率的计算和意义', '理解财务分析的方法和应用'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 资本预算
    nodes.push({
      id: 'capital_budgeting',
      name: '资本预算',
      description: '投资项目评价方法和资本预算决策',
      subject: 'financial_management',
      chapter: '资本预算',
      difficulty: 4,
      prerequisites: ['financial_analysis'],
      relatedConcepts: ['npv', 'irr', 'payback_period', 'investment_decisions'],
      learningObjectives: ['掌握各种投资评价方法', '理解资本预算决策过程'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 资本成本
    nodes.push({
      id: 'cost_of_capital',
      name: '资本成本',
      description: '各类资本成本的计算和加权平均资本成本',
      subject: 'financial_management',
      chapter: '资本成本',
      difficulty: 4,
      prerequisites: ['financial_analysis'],
      relatedConcepts: ['wacc', 'cost_of_debt', 'cost_of_equity'],
      learningObjectives: ['理解资本成本的概念', '掌握各类资本成本的计算方法'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    return nodes
  }

  /**
   * 生成税法科目知识节点
   */
  private generateTaxLawKnowledgeNodes(): KnowledgeNode[] {
    const nodes: KnowledgeNode[] = []
    
    // 税法基础
    nodes.push({
      id: 'tax_law_basics',
      name: '税法基础',
      description: '税法的概念、原则和分类',
      subject: 'tax_law',
      chapter: '税法总论',
      difficulty: 1,
      prerequisites: [],
      relatedConcepts: ['tax_principles', 'tax_system'],
      learningObjectives: ['理解税法的基本概念', '掌握税法的基本原则'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.8
    })

    // 增值税
    nodes.push({
      id: 'vat',
      name: '增值税',
      description: '增值税的纳税人、征税范围、税率和计算方法',
      subject: 'tax_law',
      chapter: '增值税法',
      difficulty: 4,
      prerequisites: ['tax_law_basics'],
      relatedConcepts: ['vat_calculation', 'vat_input_tax', 'vat_output_tax'],
      learningObjectives: ['掌握增值税的基本制度', '理解增值税的计算方法'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 企业所得税
    nodes.push({
      id: 'corporate_income_tax',
      name: '企业所得税',
      description: '企业所得税的纳税人、征税对象、税率和计算',
      subject: 'tax_law',
      chapter: '企业所得税法',
      difficulty: 4,
      prerequisites: ['tax_law_basics'],
      relatedConcepts: ['taxable_income', 'tax_deduction', 'tax_preferences'],
      learningObjectives: ['掌握企业所得税的基本规定', '理解应纳税所得额的计算'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    return nodes
  }

  /**
   * 生成经济法科目知识节点
   */
  private generateEconomicLawKnowledgeNodes(): KnowledgeNode[] {
    const nodes: KnowledgeNode[] = []
    
    // 经济法基础
    nodes.push({
      id: 'economic_law_basics',
      name: '经济法基础',
      description: '经济法的概念、原则和体系',
      subject: 'economic_law',
      chapter: '法律基本原理',
      difficulty: 1,
      prerequisites: [],
      relatedConcepts: ['legal_system', 'economic_regulation'],
      learningObjectives: ['理解经济法的基本概念', '掌握经济法的调整对象'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.8
    })

    // 合同法
    nodes.push({
      id: 'contract_law',
      name: '合同法',
      description: '合同的订立、效力、履行和违约责任',
      subject: 'economic_law',
      chapter: '合同法律制度',
      difficulty: 3,
      prerequisites: ['economic_law_basics'],
      relatedConcepts: ['contract_formation', 'contract_performance', 'breach_of_contract'],
      learningObjectives: ['掌握合同订立的要件', '理解合同履行的规则和违约责任'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 公司法
    nodes.push({
      id: 'company_law',
      name: '公司法',
      description: '公司的设立、组织机构、股权转让和合并分立',
      subject: 'economic_law',
      chapter: '公司法律制度',
      difficulty: 4,
      prerequisites: ['economic_law_basics'],
      relatedConcepts: ['company_establishment', 'corporate_governance', 'share_transfer'],
      learningObjectives: ['掌握公司设立的条件和程序', '理解公司组织机构的规定'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    return nodes
  }

  /**
   * 生成公司战略科目知识节点
   */
  private generateStrategyKnowledgeNodes(): KnowledgeNode[] {
    const nodes: KnowledgeNode[] = []
    
    // 战略基础
    nodes.push({
      id: 'strategy_basics',
      name: '战略管理基础',
      description: '战略管理的概念、过程和方法',
      subject: 'strategy',
      chapter: '战略与战略管理',
      difficulty: 1,
      prerequisites: [],
      relatedConcepts: ['strategic_planning', 'strategic_analysis'],
      learningObjectives: ['理解战略管理的基本概念', '掌握战略管理的过程'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.8
    })

    // 战略分析
    nodes.push({
      id: 'strategic_analysis',
      name: '战略分析',
      description: '外部环境分析和内部资源能力分析',
      subject: 'strategy',
      chapter: '战略分析',
      difficulty: 3,
      prerequisites: ['strategy_basics'],
      relatedConcepts: ['pest_analysis', 'porter_five_forces', 'swot_analysis'],
      learningObjectives: ['掌握各种战略分析工具', '理解分析结果的战略意义'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 竞争战略
    nodes.push({
      id: 'competitive_strategy',
      name: '竞争战略',
      description: '成本领先、差异化和集中化战略',
      subject: 'strategy',
      chapter: '竞争战略',
      difficulty: 4,
      prerequisites: ['strategic_analysis'],
      relatedConcepts: ['cost_leadership', 'differentiation', 'focus_strategy'],
      learningObjectives: ['理解三大基本竞争战略', '掌握战略实施的要点'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    // 风险管理
    nodes.push({
      id: 'risk_management',
      name: '风险管理',
      description: '风险识别、评估和应对策略',
      subject: 'strategy',
      chapter: '风险管理',
      difficulty: 4,
      prerequisites: ['strategy_basics'],
      relatedConcepts: ['risk_identification', 'risk_assessment', 'risk_response'],
      learningObjectives: ['掌握风险管理的过程', '理解各种风险应对策略'],
      misconceptions: [],
      teachingStrategies: [],
      resources: [],
      assessmentItems: [],
      masteryThreshold: 0.75
    })

    return nodes
  }

  /**
   * 计算图谱指标
   */
  private calculateGraphMetrics(): void {
    if (!this.graph) return

    const nodeCount = this.graph.nodes.size
    const edges = Array.from(this.graph.edges.values()).flat()
    const edgeCount = edges.length

    // 计算平均度
    const totalDegree = edges.length * 2 // 每条边贡献两个度
    const averageDegree = totalDegree / nodeCount

    // 计算聚类系数（简化版）
    let totalClustering = 0
    this.graph.nodes.forEach((node, nodeId) => {
      const nodeEdges = this.graph!.edges.get(nodeId) || []
      const neighbors = nodeEdges.map(edge => edge.to === nodeId ? edge.from : edge.to)
      
      if (neighbors.length < 2) {
        totalClustering += 0
        return
      }

      // 计算邻居之间的实际连接数
      let neighborConnections = 0
      for (let i = 0; i < neighbors.length; i++) {
        for (let j = i + 1; j < neighbors.length; j++) {
          const neighborEdges = this.graph!.edges.get(neighbors[i]) || []
          if (neighborEdges.some(edge => 
            (edge.from === neighbors[i] && edge.to === neighbors[j]) ||
            (edge.from === neighbors[j] && edge.to === neighbors[i])
          )) {
            neighborConnections++
          }
        }
      }

      // 计算该节点的聚类系数
      const possibleConnections = (neighbors.length * (neighbors.length - 1)) / 2
      const clusteringCoeff = possibleConnections > 0 ? neighborConnections / possibleConnections : 0
      totalClustering += clusteringCoeff
    })

    const clusteringCoefficient = totalClustering / nodeCount

    // 更新图谱指标
    this.graph.metrics = {
      ...this.graph.metrics,
      averageDegree,
      clusteringCoefficient,
      averagePathLength: 0, // 简化版暂不计算
      modularity: 0 // 简化版暂不计算
    }
  }

  /**
   * 识别知识聚类
   */
  private identifyKnowledgeClusters(): void {
    if (!this.graph) return

    const clusters: KnowledgeCluster[] = []
    const visited = new Set<string>()

    // 基于科目进行简单聚类
    const subjectGroups = new Map<string, string[]>()
    
    this.graph.nodes.forEach((node, nodeId) => {
      if (!subjectGroups.has(node.subject)) {
        subjectGroups.set(node.subject, [])
      }
      subjectGroups.get(node.subject)!.push(nodeId)
    })

    // 为每个科目创建聚类
    let clusterId = 1
    subjectGroups.forEach((nodeIds, subject) => {
      if (nodeIds.length > 1) {
        // 找出中心节点（度最高的节点）
        let centralNode = nodeIds[0]
        let maxDegree = 0
        
        nodeIds.forEach(nodeId => {
          const degree = (this.graph!.edges.get(nodeId) || []).length
          if (degree > maxDegree) {
            maxDegree = degree
            centralNode = nodeId
          }
        })

        // 计算内聚度（简化版）
        let internalEdges = 0
        nodeIds.forEach(nodeId => {
          const edges = this.graph!.edges.get(nodeId) || []
          edges.forEach(edge => {
            if (nodeIds.includes(edge.to)) {
              internalEdges++
            }
          })
        })

        const possibleInternalEdges = (nodeIds.length * (nodeIds.length - 1)) / 2
        const cohesion = possibleInternalEdges > 0 ? internalEdges / possibleInternalEdges : 0

        clusters.push({
          id: `cluster_${clusterId++}`,
          name: `${subject}知识聚类`,
          nodes: nodeIds,
          centralNode,
          cohesion,
          level: this.calculateClusterLevel(nodeIds)
        })

        // 标记已访问的节点
        nodeIds.forEach(nodeId => visited.add(nodeId))
      }
    })

    // 处理剩余节点（如果有）
    this.graph.nodes.forEach((node, nodeId) => {
      if (!visited.has(nodeId)) {
        clusters.push({
          id: `cluster_${clusterId++}`,
          name: `独立节点${nodeId}`,
          nodes: [nodeId],
          centralNode: nodeId,
          cohesion: 0,
          level: 1
        })
      }
    })

    this.graph.clusters = clusters
  }

  /**
   * 计算聚类层次
   */
  private calculateClusterLevel(nodeIds: string[]): number {
    if (!this.graph) return 1

    // 基于平均难度计算层次
    let totalDifficulty = 0
    nodeIds.forEach(nodeId => {
      const node = this.graph!.nodes.get(nodeId)
      if (node) {
        totalDifficulty += node.difficulty
      }
    })

    const averageDifficulty = totalDifficulty / nodeIds.length
    
    // 将难度映射到层次（1-5）
    return Math.max(1, Math.min(5, Math.ceil(averageDifficulty)))
  }

  /**
   * 获取知识图谱
   */
  public async getKnowledgeGraph(): Promise<KnowledgeGraph> {
    if (!this.initialized) {
      await this.initializeGraph()
    }
    
    if (!this.graph) {
      throw new Error('Failed to initialize knowledge graph')
    }
    
    return this.graph
  }

  /**
   * 获取知识节点
   */
  public async getKnowledgeNode(nodeId: string): Promise<KnowledgeNode | null> {
    const graph = await this.getKnowledgeGraph()
    return graph.nodes.get(nodeId) || null
  }

  /**
   * 获取相关知识点
   */
  public async getRelatedKnowledgeNodes(nodeId: string, maxDistance: number = 2): Promise<KnowledgeNode[]> {
    const graph = await this.getKnowledgeGraph()
    const visited = new Set<string>()
    const queue: Array<{nodeId: string, distance: number}> = [{nodeId, distance: 0}]
    const relatedNodes: KnowledgeNode[] = []

    visited.add(nodeId)

    while (queue.length > 0) {
      const {nodeId: currentNodeId, distance} = queue.shift()!
      
      if (distance > 0 && distance <= maxDistance) {
        const node = graph.nodes.get(currentNodeId)
        if (node) {
          relatedNodes.push(node)
        }
      }

      if (distance < maxDistance) {
        const edges = graph.edges.get(currentNodeId) || []
        edges.forEach(edge => {
          const nextNodeId = edge.to === currentNodeId ? edge.from : edge.to
          if (!visited.has(nextNodeId)) {
            visited.add(nextNodeId)
            queue.push({nodeId: nextNodeId, distance: distance + 1})
          }
        })
      }
    }

    return relatedNodes
  }

  /**
   * 获取前置知识点
   */
  public async getPrerequisiteKnowledgeNodes(nodeId: string): Promise<KnowledgeNode[]> {
    const graph = await this.getKnowledgeGraph()
    const node = graph.nodes.get(nodeId)
    
    if (!node) {
      return []
    }

    const prerequisites: KnowledgeNode[] = []
    
    // 获取直接前置知识
    node.prerequisites.forEach(prereqId => {
      const prereqNode = graph.nodes.get(prereqId)
      if (prereqNode) {
        prerequisites.push(prereqNode)
      }
    })

    return prerequisites
  }

  /**
   * 获取后续知识点
   */
  public async getSubsequentKnowledgeNodes(nodeId: string): Promise<KnowledgeNode[]> {
    const graph = await this.getKnowledgeGraph()
    const subsequentNodes: KnowledgeNode[] = []

    // 查找以当前节点为前置的所有节点
    graph.nodes.forEach((node, candidateNodeId) => {
      if (node.prerequisites.includes(nodeId)) {
        subsequentNodes.push(node)
      }
    })

    return subsequentNodes
  }

  /**
   * 获取学习路径
   */
  public async getLearningPath(startNodeId: string, targetNodeId: string): Promise<string[]> {
    const graph = await this.getKnowledgeGraph()
    
    // 使用BFS找到最短路径
    const visited = new Set<string>()
    const queue: Array<{nodeId: string, path: string[]}> = [{nodeId: startNodeId, path: [startNodeId]}]
    visited.add(startNodeId)

    while (queue.length > 0) {
      const {nodeId: currentNodeId, path} = queue.shift()!
      
      if (currentNodeId === targetNodeId) {
        return path
      }

      const edges = graph.edges.get(currentNodeId) || []
      
      // 优先处理前置条件边
      const prerequisiteEdges = edges.filter(edge => 
        edge.type === 'prerequisite' && edge.from === currentNodeId
      )
      
      // 然后处理其他边
      const otherEdges = edges.filter(edge => 
        !(edge.type === 'prerequisite' && edge.from === currentNodeId)
      )

      [...prerequisiteEdges, ...otherEdges].forEach(edge => {
        const nextNodeId = edge.to === currentNodeId ? edge.from : edge.to
        if (!visited.has(nextNodeId)) {
          visited.add(nextNodeId)
          queue.push({nodeId: nextNodeId, path: [...path, nextNodeId]})
        }
      })
    }

    return [] // 未找到路径
  }
}

// 导出单例实例
export const knowledgeGraphService = new KnowledgeGraphService()