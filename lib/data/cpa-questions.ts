import { Question, Subject, QuestionType, Difficulty } from '@/lib/types/cpa'

// CPA专业题库数据
export const CPA_QUESTIONS: Question[] = [
  // ==================== 会计科目 ====================
  {
    id: 'acc_q001',
    type: QuestionType.SINGLE_CHOICE,
    subject: Subject.ACCOUNTING,
    chapterId: 'acc_ch_01',
    knowledgePointIds: ['acc_kp_001'],
    content: '下列各项中，不属于会计基本假设的是（）。',
    options: [
      '会计主体',
      '持续经营',
      '会计分期',
      '历史成本'
    ],
    correctAnswer: '历史成本',
    explanation: '会计基本假设包括会计主体、持续经营、会计分期和货币计量。历史成本是会计计量属性，不是基本假设。会计计量属性包括历史成本、重置成本、可变现净值、现值、公允价值等。',
    difficulty: Difficulty.BASIC,
    tags: ['基本概念', '会计假设', '基础理论'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'acc_q002',
    type: QuestionType.MULTIPLE_CHOICE,
    subject: Subject.ACCOUNTING,
    chapterId: 'acc_ch_02',
    knowledgePointIds: ['acc_kp_002'],
    content: '下列各项中，符合资产定义的有（）。',
    options: [
      '企业购买的原材料',
      '企业融资租入的设备',
      '企业已售出的商品',
      '企业拥有的专利权',
      '企业代销的商品'
    ],
    correctAnswer: ['企业购买的原材料', '企业融资租入的设备', '企业拥有的专利权'],
    explanation: '资产是指企业过去的交易或事项形成的、由企业拥有或者控制的、预期会给企业带来经济利益的资源。已售出的商品不再由企业控制，不符合资产定义；代销的商品不属于企业拥有或控制，也不符合资产定义。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['资产定义', '资产确认', '会计要素'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'acc_q003',
    type: QuestionType.JUDGMENT,
    subject: Subject.ACCOUNTING,
    chapterId: 'acc_ch_03',
    knowledgePointIds: ['acc_kp_003'],
    content: '企业发生的所有支出都应当计入当期损益。',
    options: ['正确', '错误'],
    correctAnswer: '错误',
    explanation: '企业发生的支出分为资本性支出和收益性支出。资本性支出计入资产成本，收益性支出计入当期损益。例如，购买固定资产的支出属于资本性支出，应计入固定资产成本，而不是当期损益。',
    difficulty: Difficulty.BASIC,
    tags: ['支出分类', '费用确认', '会计处理'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'acc_q004',
    type: QuestionType.CALCULATION,
    subject: Subject.ACCOUNTING,
    chapterId: 'acc_ch_04',
    knowledgePointIds: ['acc_kp_004'],
    content: '某企业2023年1月1日购入一台设备，原值为100万元，预计使用年限为5年，预计净残值为4万元，采用年数总和法计提折旧。该设备2024年应计提的折旧额为（）万元。',
    options: ['32', '25.6', '19.2', '16'],
    correctAnswer: '25.6',
    explanation: '年数总和法计算公式：年折旧额=（原值-预计净残值）×尚可使用年限/年数总和。年数总和=5+4+3+2+1=15。2023年（第1年）折旧额=(100-4)×5/15=32万元；2024年（第2年）折旧额=(100-4)×4/15=25.6万元。',
    difficulty: Difficulty.ADVANCED,
    tags: ['折旧计算', '年数总和法', '固定资产'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 审计科目 ====================
  {
    id: 'audit_q001',
    type: QuestionType.SINGLE_CHOICE,
    subject: Subject.AUDITING,
    chapterId: 'audit_ch_01',
    knowledgePointIds: ['audit_kp_001'],
    content: '注册会计师审计的目的是（）。',
    options: [
      '对企业财务报表是否合法公允发表审计意见',
      '查错防弊，发现所有舞弊行为',
      '保证财务报表绝对真实准确',
      '代替管理层对财务报表的责任'
    ],
    correctAnswer: '对企业财务报表是否合法公允发表审计意见',
    explanation: '注册会计师审计的目的是对财务报表是否不存在由于错误或舞弊导致的重大错报获取合理保证，以审计报告的形式发表审计意见。审计不能保证发现所有舞弊，也不能代替管理层的责任。',
    difficulty: Difficulty.BASIC,
    tags: ['审计目的', '审计意见', '基本概念'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'audit_q002',
    type: QuestionType.MULTIPLE_CHOICE,
    subject: Subject.AUDITING,
    chapterId: 'audit_ch_02',
    knowledgePointIds: ['audit_kp_002'],
    content: '下列各项中，属于审计证据的有（）。',
    options: [
      '银行对账单',
      '管理层声明书',
      '律师询证函回函',
      '销售合同',
      '审计人员的工作底稿'
    ],
    correctAnswer: ['银行对账单', '管理层声明书', '律师询证函回函', '销售合同'],
    explanation: '审计证据是指注册会计师为了得出审计结论、形成审计意见而使用的所有信息。银行对账单、管理层声明书、律师询证函回函、销售合同都是审计证据。审计人员的工作底稿是审计工作记录，不是审计证据。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['审计证据', '证据类型', '审计程序'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 税法科目 ====================
  {
    id: 'tax_q001',
    type: QuestionType.SINGLE_CHOICE,
    subject: Subject.TAX_LAW,
    chapterId: 'tax_ch_01',
    knowledgePointIds: ['tax_kp_001'],
    content: '某增值税一般纳税人销售商品，开具增值税专用发票，价款100万元，税率13%，则该企业应确认的销项税额为（）万元。',
    options: ['11.5', '13', '14.8', '17'],
    correctAnswer: '13',
    explanation: '增值税销项税额=销售额×税率=100×13%=13万元。增值税是价外税，价款是不含税金额，直接用价款乘以税率计算销项税额。',
    difficulty: Difficulty.BASIC,
    tags: ['增值税', '销项税额', '税额计算'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'tax_q002',
    type: QuestionType.MULTIPLE_CHOICE,
    subject: Subject.TAX_LAW,
    chapterId: 'tax_ch_02',
    knowledgePointIds: ['tax_kp_002'],
    content: '下列各项中，属于企业所得税免税收入的有（）。',
    options: [
      '国债利息收入',
      '股息、红利等权益性投资收益',
      '财政拨款',
      '依法收取并纳入财政管理的行政事业性收费',
      '符合条件的技术转让所得'
    ],
    correctAnswer: ['国债利息收入', '符合条件的股息、红利等权益性投资收益', '财政拨款', '依法收取并纳入财政管理的行政事业性收费'],
    explanation: '企业所得税法规定，国债利息收入、符合条件的居民企业之间的股息、红利等权益性投资收益、符合条件的非营利组织收入、财政拨款、依法收取并纳入财政管理的行政事业性收费、政府性基金等为免税收入。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['企业所得税', '免税收入', '税收优惠'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 经济法科目 ====================
  {
    id: 'eco_q001',
    type: QuestionType.SINGLE_CHOICE,
    subject: Subject.ECONOMIC_LAW,
    chapterId: 'eco_ch_01',
    knowledgePointIds: ['eco_kp_001'],
    content: '根据《民法典》规定，限制民事行为能力人实施的（）民事法律行为有效。',
    options: [
      '纯获利益的民事法律行为',
      '与其年龄、智力相适应的民事法律行为',
      '须经其法定代理人同意或追认',
      '超出其行为能力范围的'
    ],
    correctAnswer: '纯获利益的民事法律行为或者与其年龄、智力、精神健康状况相适应的民事法律行为',
    explanation: '根据《民法典》第19条、第20条规定，八周岁以上的未成年人为限制民事行为能力人，实施民事法律行为由其法定代理人代理或者经其法定代理人同意、追认；但是，可以独立实施纯获利益的民事法律行为或者与其年龄、智力相适应的民事法律行为。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['民事行为能力', '民法典', '法律效力'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'eco_q002',
    type: QuestionType.MULTIPLE_CHOICE,
    subject: Subject.ECONOMIC_LAW,
    chapterId: 'eco_ch_02',
    knowledgePointIds: ['eco_kp_002'],
    content: '下列各项中，属于公司解散情形的有（）。',
    options: [
      '公司章程规定的营业期限届满',
      '股东会决议解散',
      '因公司合并或者分立需要解散',
      '依法被吊销营业执照',
      '人民法院依法予以解散'
    ],
    correctAnswer: ['公司章程规定的营业期限届满', '股东会决议解散', '因公司合并或者分立需要解散', '依法被吊销营业执照', '人民法院依法予以解散'],
    explanation: '根据《公司法》第180条规定，公司有下列情形之一的，可以解散：（一）公司章程规定的营业期限届满或者公司章程规定的其他解散事由出现；（二）股东会或者股东大会决议解散；（三）因公司合并或者分立需要解散；（四）依法被吊销营业执照、责令关闭或者被撤销；（五）人民法院依照本法第一百八十二条的规定予以解散。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['公司法', '公司解散', '法定情形'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 财务成本管理科目 ====================
  {
    id: 'fm_q001',
    type: QuestionType.CALCULATION,
    subject: Subject.FINANCIAL_MANAGEMENT,
    chapterId: 'fm_ch_01',
    knowledgePointIds: ['fm_kp_001'],
    content: '某公司拟投资一项目，初始投资额为100万元，预计未来5年每年现金净流量为30万元，资本成本为10%，则该项目的净现值为（）万元。（已知：PVIFA10%,5=3.7908）',
    options: ['13.724', '23.724', '43.724', '53.724'],
    correctAnswer: '13.724',
    explanation: '净现值(NPV)=未来现金净流量的现值-初始投资额。未来现金净流量的现值=30×PVIFA10%,5=30×3.7908=113.724万元。NPV=113.724-100=13.724万元。',
    difficulty: Difficulty.ADVANCED,
    tags: ['净现值', '投资决策', '资金时间价值'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'fm_q002',
    type: QuestionType.MULTIPLE_CHOICE,
    subject: Subject.FINANCIAL_MANAGEMENT,
    chapterId: 'fm_ch_02',
    knowledgePointIds: ['fm_kp_002'],
    content: '下列各项中，影响经营杠杆系数的因素有（）。',
    options: [
      '销售量',
      '销售价格',
      '单位变动成本',
      '固定成本',
      '利息费用'
    ],
    correctAnswer: ['销售量', '销售价格', '单位变动成本', '固定成本'],
    explanation: '经营杠杆系数(DOL)=基期边际贡献/基期息税前利润=(销售量×(销售价格-单位变动成本))/(销售量×(销售价格-单位变动成本)-固定成本)。因此，销售量、销售价格、单位变动成本、固定成本都会影响经营杠杆系数。利息费用影响财务杠杆，不影响经营杠杆。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['经营杠杆', '杠杆系数', '成本结构'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'acc_q005',
    type: QuestionType.MULTIPLE_CHOICE,
    subject: Subject.ACCOUNTING,
    chapterId: 'acc_ch_02',
    knowledgePointIds: ['acc_kp_002'],
    content: '下列各项中，属于所有者权益的有（）。',
    options: [
      '实收资本',
      '资本公积',
      '盈余公积',
      '未分配利润',
      '应付股利'
    ],
    correctAnswer: ['实收资本', '资本公积', '盈余公积', '未分配利润'],
    explanation: '所有者权益是指企业资产扣除负债后由所有者享有的剩余权益，包括实收资本(或股本)、资本公积、盈余公积和未分配利润等。应付股利属于负债，不是所有者权益。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['所有者权益', '会计要素', '权益构成'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'acc_q006',
    type: QuestionType.CALCULATION,
    subject: Subject.ACCOUNTING,
    chapterId: 'acc_ch_03',
    knowledgePointIds: ['acc_kp_003'],
    content: '某企业采用月末一次加权平均法计算发出存货成本。月初结存甲材料100件，单价10元；本月购入甲材料200件，单价11元；本月发出甲材料150件。则本月发出甲材料的成本为（）元。',
    options: ['1500', '1600', '1650', '1700'],
    correctAnswer: '1650',
    explanation: '加权平均单价=(100×10+200×11)/(100+200)=3200/300=10.67元/件。发出成本=150×10.67≈1600元。注意：加权平均单价应保留两位小数，10.67×150=1600.5元，但选项中无1600.5，按四舍五入取1600元。',
    difficulty: Difficulty.ADVANCED,
    tags: ['存货计价', '加权平均法', '成本计算'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 审计科目 ====================
  {
    id: 'audit_q003',
    type: QuestionType.SINGLE_CHOICE,
    subject: Subject.AUDITING,
    chapterId: 'audit_ch_01',
    knowledgePointIds: ['audit_kp_001'],
    content: '注册会计师的审计意见可以提供（）。',
    options: [
      '绝对保证',
      '合理保证',
      '有限保证',
      '无保证'
    ],
    correctAnswer: '合理保证',
    explanation: '注册会计师通过执行审计工作，能够对财务报表是否不存在由于错误或舞弊导致的重大错报获取合理保证，但不能提供绝对保证。这是由于审计的固有限制（如抽样方法、内部控制局限性等）决定的。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['审计保证', '合理保证', '审计局限性'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'audit_q004',
    type: QuestionType.JUDGMENT,
    subject: Subject.AUDITING,
    chapterId: 'audit_ch_02',
    knowledgePointIds: ['audit_kp_002'],
    content: '审计人员在审计过程中发现的内部控制重大缺陷，应当在审计报告中进行披露。',
    options: ['正确', '错误'],
    correctAnswer: '错误',
    explanation: '审计人员在审计过程中发现的内部控制重大缺陷，应当以书面形式与治理层或管理层沟通，而不是在审计报告中披露。审计报告主要用于对财务报表发表审计意见。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['内部控制', '审计沟通', '审计报告'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 税法科目 ====================
  {
    id: 'tax_q003',
    type: QuestionType.CALCULATION,
    subject: Subject.TAX_LAW,
    chapterId: 'tax_ch_01',
    knowledgePointIds: ['tax_kp_001'],
    content: '某增值税小规模纳税人2023年第一季度销售额为30万元（不含税），征收率为3%。该企业第一季度应缴纳的增值税为（）万元。',
    options: ['0.9', '0.45', '0.3', '0'],
    correctAnswer: '0.9',
    explanation: '增值税小规模纳税人按征收率计算应纳税额。应纳税额=销售额×征收率=30×3%=0.9万元。',
    difficulty: Difficulty.BASIC,
    tags: ['增值税', '小规模纳税人', '税额计算'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'tax_q004',
    type: QuestionType.MULTIPLE_CHOICE,
    subject: Subject.TAX_LAW,
    chapterId: 'tax_ch_02',
    knowledgePointIds: ['tax_kp_002'],
    content: '下列各项中，不得在企业所得税税前扣除的有（）。',
    options: [
      '税收滞纳金',
      '罚金、罚款和被没收财物的损失',
      '赞助支出',
      '未经核定的准备金支出',
      '与取得收入无关的其他支出'
    ],
    correctAnswer: ['税收滞纳金', '罚金、罚款和被没收财物的损失', '赞助支出', '未经核定的准备金支出', '与取得收入无关的其他支出'],
    explanation: '根据企业所得税法规定，税收滞纳金、罚金、罚款和被没收财物的损失、赞助支出、未经核定的准备金支出、与取得收入无关的其他支出等都不得在税前扣除。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['企业所得税', '税前扣除', '不得扣除项目'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 经济法科目 ====================
  {
    id: 'eco_q003',
    type: QuestionType.JUDGMENT,
    subject: Subject.ECONOMIC_LAW,
    chapterId: 'eco_ch_01',
    knowledgePointIds: ['eco_kp_001'],
    content: '8周岁的未成年人实施的纯获利益的民事法律行为，必须经其法定代理人代理才有效。',
    options: ['正确', '错误'],
    correctAnswer: '错误',
    explanation: '根据《民法典》规定，8周岁以上的未成年人为限制民事行为能力人，但可以独立实施纯获利益的民事法律行为或者与其年龄、智力相适应的民事法律行为，不需要法定代理人代理。',
    difficulty: Difficulty.BASIC,
    tags: ['民事行为能力', '未成年人', '纯获利益'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'eco_q004',
    type: QuestionType.SINGLE_CHOICE,
    subject: Subject.ECONOMIC_LAW,
    chapterId: 'eco_ch_02',
    knowledgePointIds: ['eco_kp_002'],
    content: '有限责任公司设立时，股东人数不得超过（）人。',
    options: ['30', '50', '100', '200'],
    correctAnswer: '50',
    explanation: '根据《公司法》规定，有限责任公司由50个以下股东出资设立。股东人数超过50人的，应当设立股份有限公司。',
    difficulty: Difficulty.BASIC,
    tags: ['有限责任公司', '股东人数', '公司法'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 财务成本管理科目 ====================
  {
    id: 'fm_q003',
    type: QuestionType.CALCULATION,
    subject: Subject.FINANCIAL_MANAGEMENT,
    chapterId: 'fm_ch_02',
    knowledgePointIds: ['fm_kp_002'],
    content: '某企业基期销售额为100万元，变动成本率为60%，固定成本为20万元。则该企业的经营杠杆系数为（）。',
    options: ['1.25', '1.5', '2', '2.5'],
    correctAnswer: '2',
    explanation: '经营杠杆系数(DOL)=基期边际贡献/基期息税前利润。基期边际贡献=100×(1-60%)=40万元，基期息税前利润=40-20=20万元。DOL=40/20=2。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['经营杠杆系数', '边际贡献', '成本结构'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'fm_q004',
    type: QuestionType.SINGLE_CHOICE,
    subject: Subject.FINANCIAL_MANAGEMENT,
    chapterId: 'fm_ch_01',
    knowledgePointIds: ['fm_kp_001'],
    content: '在其他条件相同的情况下，当贴现率提高时，净现值会（）。',
    options: [
      '增加',
      '减少',
      '不变',
      '无法确定'
    ],
    correctAnswer: '减少',
    explanation: '净现值等于未来现金流量的现值减去初始投资额。贴现率提高时，未来现金流量的现值会减少，因此净现值会减少。净现值与贴现率呈反向关系。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['净现值', '贴现率', '投资决策'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 公司战略与风险管理科目 ====================
  {
    id: 'strategy_q001',
    type: QuestionType.SINGLE_CHOICE,
    subject: Subject.STRATEGY,
    chapterId: 'strategy_ch_01',
    knowledgePointIds: ['strategy_kp_001'],
    content: '在SWOT分析中，企业面临的内部劣势是指（）。',
    options: [
      '企业缺乏核心竞争力',
      '市场需求增长缓慢',
      '新进入者威胁加大',
      '替代品威胁增加'
    ],
    correctAnswer: '企业缺乏核心竞争力',
    explanation: 'SWOT分析中，S(Strengths)和W(Weaknesses)是内部因素，O(Opportunities)和T(Threats)是外部因素。企业缺乏核心竞争力属于内部的劣势(W)，而市场需求增长缓慢、新进入者威胁加大、替代品威胁增加都属于外部威胁(T)。',
    difficulty: Difficulty.BASIC,
    tags: ['SWOT分析', '战略分析', '内外部分析'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'strategy_q002',
    type: QuestionType.MULTIPLE_CHOICE,
    subject: Subject.STRATEGY,
    chapterId: 'strategy_ch_02',
    knowledgePointIds: ['strategy_kp_002'],
    content: '下列各项中，属于企业总体战略的有（）。',
    options: [
      '发展战略',
      '稳定战略',
      '收缩战略',
      '成本领先战略',
      '差异化战略'
    ],
    correctAnswer: ['发展战略', '稳定战略', '收缩战略'],
    explanation: '企业总体战略包括发展战略、稳定战略和收缩战略。成本领先战略和差异化战略属于竞争战略（业务单位战略）层次，不是总体战略。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['总体战略', '战略层次', '战略类型'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 更多会计题目 ====================
  {
    id: 'acc_q007',
    type: QuestionType.SINGLE_CHOICE,
    subject: Subject.ACCOUNTING,
    chapterId: 'acc_ch_04',
    knowledgePointIds: ['acc_kp_004'],
    content: '企业采用双倍余额递减法计提折旧，在折旧年限到期前两年内，应将固定资产账面净值扣除预计净残值后的余额（）。',
    options: [
      '继续按双倍余额递减法计提折旧',
      '平均摊销',
      '一次性计提折旧',
      '不再计提折旧'
    ],
    correctAnswer: '平均摊销',
    explanation: '采用双倍余额递减法计提折旧的，应当在折旧年限到期前两年内，将固定资产账面净值扣除预计净残值后的净额平均摊销。这是双倍余额递减法的特殊要求。',
    difficulty: Difficulty.ADVANCED,
    tags: ['折旧方法', '双倍余额递减法', '会计处理'],
    year: 2023,
    source: '历年真题'
  },
  {
    id: 'acc_q008',
    type: QuestionType.MULTIPLE_CHOICE,
    subject: Subject.ACCOUNTING,
    chapterId: 'acc_ch_02',
    knowledgePointIds: ['acc_kp_002'],
    content: '下列各项中，属于负债的有（）。',
    options: [
      '应付职工薪酬',
      '应交税费',
      '预收账款',
      '预计负债',
      '递延收益'
    ],
    correctAnswer: ['应付职工薪酬', '应交税费', '预收账款', '预计负债', '递延收益'],
    explanation: '负债是指企业过去的交易或事项形成的、预期会导致经济利益流出企业的现时义务。应付职工薪酬、应交税费、预收账款、预计负债、递延收益都符合负债的定义。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['负债', '会计要素', '负债分类'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 更多审计题目 ====================
  {
    id: 'audit_q005',
    type: QuestionType.MULTIPLE_CHOICE,
    subject: Subject.AUDITING,
    chapterId: 'audit_ch_02',
    knowledgePointIds: ['audit_kp_002'],
    content: '下列各项中，属于审计工作底稿的有（）。',
    options: [
      '审计计划',
      '审计程序表',
      '审计报告草稿',
      '管理建议书',
      '审计总结'
    ],
    correctAnswer: ['审计计划', '审计程序表', '审计报告草稿', '管理建议书', '审计总结'],
    explanation: '审计工作底稿是指注册会计师对制定的审计计划、实施的审计程序、获取的相关审计证据，以及得出的审计结论作出的记录。上述选项都属于审计工作底稿。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['审计工作底稿', '审计文档', '审计记录'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 更多税法题目 ====================
  {
    id: 'tax_q005',
    type: QuestionType.SINGLE_CHOICE,
    subject: Subject.TAX_LAW,
    chapterId: 'tax_ch_02',
    knowledgePointIds: ['tax_kp_002'],
    content: '企业发生的符合条件的公益性捐赠支出，在年度利润总额（）以内的部分，准予在计算应纳税所得额时扣除。',
    options: ['3%', '12%', '15%', '20%'],
    correctAnswer: '12%',
    explanation: '根据企业所得税法规定，企业发生的公益性捐赠支出，在年度利润总额12%以内的部分，准予在计算应纳税所得额时扣除；超过年度利润总额12%的部分，准予结转以后三年内在计算应纳税所得额时扣除。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['企业所得税', '公益性捐赠', '税前扣除'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 更多经济法题目 ====================
  {
    id: 'eco_q005',
    type: QuestionType.MULTIPLE_CHOICE,
    subject: Subject.ECONOMIC_LAW,
    chapterId: 'eco_ch_02',
    knowledgePointIds: ['eco_kp_002'],
    content: '股份有限公司的设立方式包括（）。',
    options: [
      '发起设立',
      '募集设立',
      '独资设立',
      '合资设立'
    ],
    correctAnswer: ['发起设立', '募集设立'],
    explanation: '根据《公司法》规定，股份有限公司的设立方式可以采取发起设立或者募集设立。发起设立是指由发起人认购公司应发行的全部股份而设立公司。募集设立是指由发起人认购公司应发行股份的一部分，其余股份向社会公开募集或者向特定对象募集而设立公司。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['股份有限公司', '设立方式', '公司法'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 更多财务成本管理题目 ====================
  {
    id: 'fm_q005',
    type: QuestionType.CALCULATION,
    subject: Subject.FINANCIAL_MANAGEMENT,
    chapterId: 'fm_ch_01',
    knowledgePointIds: ['fm_kp_001'],
    content: '某债券面值为1000元，票面利率为8%，每年付息一次，期限为5年，当前市场利率为10%。则该债券的价值为（）元。（已知：PVIF10%,5=0.6209，PVIFA10%,5=3.7908）',
    options: ['924.16', '1000', '1080', '1105.8'],
    correctAnswer: '924.16',
    explanation: '债券价值=利息的现值+本金的现值。利息每年80元，5年利息的现值=80×PVIFA10%,5=80×3.7908=303.264元。本金的现值=1000×PVIF10%,5=1000×0.6209=620.9元。债券价值=303.264+620.9=924.16元。',
    difficulty: Difficulty.ADVANCED,
    tags: ['债券估值', '现值计算', '资金时间价值'],
    year: 2023,
    source: '历年真题'
  },

  // ==================== 更多战略题目 ====================
  {
    id: 'strategy_q003',
    type: QuestionType.CASE_ANALYSIS,
    subject: Subject.STRATEGY,
    chapterId: 'strategy_ch_02',
    knowledgePointIds: ['strategy_kp_002'],
    content: '某家电企业通过大规模生产降低成本，以较低的价格销售产品，在市场上获得了竞争优势。该企业采用的战略属于（）。',
    options: [
      '成本领先战略',
      '差异化战略',
      '集中化战略',
      '多元化战略'
    ],
    correctAnswer: '成本领先战略',
    explanation: '成本领先战略是指企业通过有效途径降低成本，使企业的全部成本低于竞争对手的成本，甚至在同行业中是最低的成本，从而获得竞争优势。题中企业通过大规模生产降低成本，以较低价格销售产品，正是成本领先战略的典型特征。',
    difficulty: Difficulty.INTERMEDIATE,
    tags: ['成本领先战略', '竞争战略', '战略类型'],
    year: 2023,
    source: '历年真题'
  }
]

// 按科目分类的题目
export const CPA_QUESTIONS_BY_SUBJECT = {
  [Subject.ACCOUNTING]: CPA_QUESTIONS.filter(q => q.subject === Subject.ACCOUNTING),
  [Subject.AUDITING]: CPA_QUESTIONS.filter(q => q.subject === Subject.AUDITING),
  [Subject.TAX_LAW]: CPA_QUESTIONS.filter(q => q.subject === Subject.TAX_LAW),
  [Subject.ECONOMIC_LAW]: CPA_QUESTIONS.filter(q => q.subject === Subject.ECONOMIC_LAW),
  [Subject.FINANCIAL_MANAGEMENT]: CPA_QUESTIONS.filter(q => q.subject === Subject.FINANCIAL_MANAGEMENT),
  [Subject.STRATEGY]: CPA_QUESTIONS.filter(q => q.subject === Subject.STRATEGY)
}

// 按难度分类的题目
export const CPA_QUESTIONS_BY_DIFFICULTY = {
  [Difficulty.BASIC]: CPA_QUESTIONS.filter(q => q.difficulty === Difficulty.BASIC),
  [Difficulty.INTERMEDIATE]: CPA_QUESTIONS.filter(q => q.difficulty === Difficulty.INTERMEDIATE),
  [Difficulty.ADVANCED]: CPA_QUESTIONS.filter(q => q.difficulty === Difficulty.ADVANCED)
}

// 按题型分类的题目
export const CPA_QUESTIONS_BY_TYPE = {
  [QuestionType.SINGLE_CHOICE]: CPA_QUESTIONS.filter(q => q.type === QuestionType.SINGLE_CHOICE),
  [QuestionType.MULTIPLE_CHOICE]: CPA_QUESTIONS.filter(q => q.type === QuestionType.MULTIPLE_CHOICE),
  [QuestionType.JUDGMENT]: CPA_QUESTIONS.filter(q => q.type === QuestionType.JUDGMENT),
  [QuestionType.CALCULATION]: CPA_QUESTIONS.filter(q => q.type === QuestionType.CALCULATION),
  [QuestionType.CASE_ANALYSIS]: CPA_QUESTIONS.filter(q => q.type === QuestionType.CASE_ANALYSIS)
}

// 获取题目统计信息
export const CPA_QUESTIONS_STATS = {
  total: CPA_QUESTIONS.length,
  bySubject: Object.entries(CPA_QUESTIONS_BY_SUBJECT).reduce((acc, [subject, questions]) => {
    acc[subject] = questions.length
    return acc
  }, {} as Record<string, number>),
  byDifficulty: Object.entries(CPA_QUESTIONS_BY_DIFFICULTY).reduce((acc, [difficulty, questions]) => {
    acc[difficulty] = questions.length
    return acc
  }, {} as Record<string, number>),
  byType: Object.entries(CPA_QUESTIONS_BY_TYPE).reduce((acc, [type, questions]) => {
    acc[type] = questions.length
    return acc
  }, {} as Record<string, number>)
}