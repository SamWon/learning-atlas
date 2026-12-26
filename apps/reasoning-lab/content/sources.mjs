// Bilingual readings and source attributions for the first 13 published chapters (1:1 original courses + classic supplements).

const mit6041 = {
  title: 'MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability',
  by: 'John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)',
  license: 'by-nc-sa/4.0',
  pdfLabel: 'MIT OCW 课程讲义主页 ↗',
  note: '按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（CC BY-NC-SA 4.0），并在对应知识点融入 Harvard Stat 110 / MIT 18.05 精华补充。'
}

const mit1805 = {
  title: 'MIT 18.05 · Reading 3（他书原版双语补充）',
  work: 'Conditional Probability, Independence and Bayes’ Theorem（条件概率、独立性与贝叶斯定理）',
  by: 'Jeremy Orloff & Jonathan Bloom · MIT OpenCourseWare, Spring 2022',
  url: 'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/resources/mit18_05_s22_class03-prep_pdf/',
  license: 'by-nc-sa/4.0',
  note: '作为对应知识点的他书精华补充：保留完整中英双语对照译文（CC BY-NC-SA 4.0），并附原版完整 PDF 课件与逐页预览。'
}

const ims = {
  title: 'OpenIntro · Introduction to Modern Statistics (2e)',
  by: 'Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.',
  license: 'by-sa/3.0',
  pdfUrl: 'https://openintro-ims.netlify.app/',
  pdfLabel: '官方免费在线全书 / PDF ↗',
  note: '严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（CC BY-SA 3.0 译注），保留原书核心案例、统计表格与插图。'
}

const forallx = {
  title: 'forall x: Calgary · An Introduction to Formal Logic',
  by: 'P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project',
  license: 'by/4.0',
  pdfUrl: 'https://forallx.openlogicproject.org/forallxyyc.pdf',
  pdfLabel: '官方原版 PDF ↗',
  note: '严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。'
}

const peterson = {
  title: 'ReasoningLab 双语精读 · 1:1 对标 Martin Peterson《An Introduction to Decision Theory (2e)》',
  by: 'ReasoningLab 原创双语讲义（对照 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）',
  license: 'by-sa/4.0',
  url: 'https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40',
  note: '因 Peterson 原书为商业版权教材，本节按原书各小节 1:1 节奏提供原创中英双语对照讲义（CC BY-SA 4.0），并融入 UC Berkeley Data 102 与 Clemen & Reilly 精华补充。'
}

const FX_BASE = 'https://forallx.openlogicproject.org/forallxyyc.html#'
const MIT6041_BASE = 'https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/'

export const papers = {
  // 概率论 · MIT 6.041SC Lectures 1-3 (3 / 25)
  'prob-01': [
    {
      ...mit6041,
      work: 'Lecture 1: Probability Models and Axioms（概率模型与公理）',
      part: 'Unit I · Lecture 1 · Sample Spaces, Probability Laws, Kolmogorov Axioms & Stat 110 Supplement',
      file: 'mit6041-lec01',
      url: MIT6041_BASE + 'unit-i/lecture-1/',
      pdfUrl: MIT6041_BASE + 'unit-i/lecture-1/'
    }
  ],
  'prob-02': [
    {
      ...mit6041,
      work: 'Lecture 2: Conditioning and Bayes’ Rule（条件概率与贝叶斯法则）',
      part: 'Unit I · Lecture 2 · Conditional Probability, Multiplication Rule, Total Probability & Bayes’ Rule',
      file: 'mit6041-lec02',
      url: MIT6041_BASE + 'unit-i/lecture-2/',
      pdfUrl: MIT6041_BASE + 'unit-i/lecture-2/'
    },
    {
      ...mit1805,
      part: '§1–5.1 · Conditional Probability, Multiplication Rule, Total Probability & Trees（条件概率与全概率）',
      file: 'mit-conditional',
      pages: [1, 6]
    },
    {
      ...mit1805,
      part: '§7–7.2 · Bayes’ Theorem & The Base Rate Fallacy（贝叶斯定理与基率谬误）',
      file: 'mit-bayes',
      pages: [8, 11]
    }
  ],
  independence: [
    {
      ...mit6041,
      work: 'Lecture 3: Independence（独立性）',
      part: 'Unit I · Lecture 3 · Independence of Events, Conditional Independence, Mutual Independence & Reliability',
      file: 'mit6041-lec03',
      url: MIT6041_BASE + 'unit-i/lecture-3/',
      pdfUrl: MIT6041_BASE + 'unit-i/lecture-3/'
    },
    {
      ...mit1805,
      part: '§6–6.1 · Independence（事件的独立性与经典悖论）',
      file: 'mit-independence',
      pages: [6, 8]
    }
  ],
  'prob-04': [
    {
      ...mit6041,
      work: 'Lecture 4: Counting（计数原理）',
      part: 'Unit I · Lecture 4 · Counting Principle, Permutations, Combinations, Partitions & Binomial Probabilities',
      file: 'mit6041-lec04',
      url: MIT6041_BASE + 'unit-i/lecture-4/',
      pdfUrl: MIT6041_BASE + 'unit-i/lecture-4/'
    }
  ],
  'prob-05': [
    {
      ...mit6041,
      work: 'Lecture 5: Discrete Random Variables; Probability Mass Functions; Expectations（离散随机变量、质量函数与期望）',
      part: 'Unit I · Lecture 5 · Random Variables, PMF, Expectation, LOTUS, Variance & Stat 110 Indicator RVs',
      file: 'mit6041-lec05',
      url: MIT6041_BASE + 'unit-i/lecture-5/',
      pdfUrl: MIT6041_BASE + 'unit-i/lecture-5/'
    }
  ],
  'prob-06': [
    {
      ...mit6041,
      work: 'Lecture 6: Discrete Random Variable Examples; Joint PMFs（离散随机变量实例与联合 PMF）',
      part: 'Unit I · Lecture 6 · Conditional PMF, Geometric Memorylessness, Total Expectation, Joint PMF & Poisson Limit',
      file: 'mit6041-lec06',
      url: MIT6041_BASE + 'unit-i/lecture-6/',
      pdfUrl: MIT6041_BASE + 'unit-i/lecture-6/'
    }
  ],

  // 统计学 · OpenIntro IMS 2e Part I: Ch. 1-3 (3 / 27)
  'stat-01': [
    {
      ...ims,
      part: 'Ch. 1 · Hello data（§1.1 支架预防中风案例 · §1.2 数据矩阵、变量类型与研究分类）',
      file: 'ims-ch01',
      url: 'https://openintro-ims.netlify.app/data-hello'
    }
  ],
  'stat-02': [
    {
      ...ims,
      part: 'Ch. 2 §2.1 · Sampling principles and strategies（抽样原则与四大概率抽样策略）',
      file: 'sampling',
      url: 'https://openintro-ims.netlify.app/data-design#sec-sampling-principles-strategies'
    },
    {
      ...ims,
      part: 'Ch. 2 §2.2–2.3 · Experiments & Observational studies（随机对照实验与观测研究）',
      file: 'experiment',
      url: 'https://openintro-ims.netlify.app/data-design#sec-experiments'
    }
  ],
  'stat-03': [
    {
      ...ims,
      part: 'Ch. 3 · Applications: Data（§3.1 奥运/残奥 1500 米案例 · §3.2 辛普森悖论与因果辨析）',
      file: 'ims-ch03',
      url: 'https://openintro-ims.netlify.app/data-applications'
    }
  ],
  'stat-04': [
    {
      ...ims,
      part: 'Ch. 4 · Exploring categorical data（§4.1–4.6 列联表、行/列比例、马赛克图、饼图/华夫格图与分组对比）',
      file: 'ims-ch04',
      url: 'https://openintro-ims.netlify.app/explore-categorical'
    }
  ],
  'stat-05': [
    {
      ...ims,
      part: 'Ch. 5 · Exploring numerical data（§5.1–5.8 散点图、直方图、均值/标准差、箱线图/IQR、稳健统计量与对数变换）',
      file: 'ims-ch05',
      url: 'https://openintro-ims.netlify.app/explore-numerical'
    }
  ],
  'stat-06': [
    {
      ...ims,
      part: 'Ch. 6 · Applications: Explore（§6.1.1–6.1.7 探索结果高效沟通七原则 + Cleveland–McGill 视觉编码层级）',
      file: 'ims-ch06',
      url: 'https://openintro-ims.netlify.app/explore-applications'
    }
  ],

  // 逻辑学 · forall x: Calgary Ch. 1-5 (5 / 46)
  'logic-01': [
    {
      ...forallx,
      part: 'Part I · Ch. 1 · Arguments & §1.1 Sentences（论证与陈述句）',
      file: 'forallx-ch01',
      url: FX_BASE + 'Ch1'
    }
  ],
  'logic-02': [
    {
      ...forallx,
      part: 'Part I · Ch. 2 · The scope of logic（§2.1–2.5 后承、有效性、形式有效、健全与归纳）',
      file: 'forallx-ch02',
      url: FX_BASE + 'Ch2'
    }
  ],
  'logic-03': [
    {
      ...forallx,
      part: 'Part I · Ch. 3 · Other logical notions（§3.1–3.3 联合可能性、必然真假/偶然与必然等价）',
      file: 'forallx-ch03',
      url: FX_BASE + 'Ch3'
    }
  ],
  'logic-04': [
    {
      ...forallx,
      part: 'Part II · Ch. 4 · First steps to symbolization（§4.1–4.3 凭形式有效与原子句）',
      file: 'forallx-ch04',
      url: FX_BASE + 'Ch4'
    }
  ],
  'logic-05': [
    {
      ...forallx,
      part: 'Part II · Ch. 5 · Connectives（§5.1–5.6 否定、合取、析取、条件、双条件与 unless）',
      file: 'forallx-ch05',
      url: FX_BASE + 'Ch5'
    }
  ],
  'logic-06': [
    {
      ...forallx,
      part: 'Part II · Ch. 6 · Sentences of TFL（§6.1–6.3 表达式、递归语法定义、主逻辑算子与括号约定）',
      file: 'forallx-ch06',
      url: FX_BASE + 'Ch6'
    }
  ],
  'logic-07': [
    {
      ...forallx,
      part: 'Part II · Ch. 7 · Ambiguity（词汇歧义、结构歧义、歧义 vs 模糊及 TFL 括号消歧）',
      file: 'forallx-ch07',
      url: FX_BASE + 'Ch7'
    }
  ],
  'logic-08': [
    {
      ...forallx,
      part: 'Part II · Ch. 8 · Use and mention（§8.1–8.3 引号规范、对象语言 vs 元语言与元变量）',
      file: 'forallx-ch08',
      url: FX_BASE + 'Ch8'
    }
  ],
  'logic-09': [
    {
      ...forallx,
      part: 'Part III · Ch. 9 · Characteristic truth tables（五大联结词特征真值表、对称性与条件句辩护）',
      file: 'forallx-ch09',
      url: FX_BASE + 'Ch9'
    }
  ],
  'logic-10': [
    {
      ...forallx,
      part: 'Part III · Ch. 10 · Truth-functional connectives（§10.1–10.3 真值函项性、非真值函项算子与“如果”边界）',
      file: 'forallx-ch10',
      url: FX_BASE + 'Ch10'
    }
  ],

  // 决策理论 · Martin Peterson (2e) Ch. 1-4 (4 / 14)
  'dec-01': [
    {
      ...peterson,
      work: 'Chapter 1: Introduction（导论）',
      part: 'Ch. 1 · §1.1–1.5 · 规范/描述、理性/正确、风险/无知/不确定性、博弈/社会选择与简史',
      file: 'peterson-ch01'
    }
  ],
  'dec-02': [
    {
      ...peterson,
      work: 'Chapter 2: The decision matrix（决策矩阵）',
      part: 'Ch. 2 · §2.1–2.4 · 自然状态、结果、行动函数、决策树与 Data 102 损失矩阵补充',
      file: 'peterson-ch02'
    }
  ],
  'dec-03': [
    {
      ...peterson,
      work: 'Chapter 3: Decisions under ignorance（无知下的决策）',
      part: 'Ch. 3 · §3.1–3.5 · 支配原则、Maximin/Leximin、Maximax/Hurwicz、极小极大遗憾、不充分理由原则与 Milnor 不可能性',
      file: 'peterson-ch03'
    }
  ],
  'dec-04': [
    {
      ...peterson,
      work: 'Chapter 4: Decisions under risk（风险下的决策）',
      part: 'Ch. 4 · §4.1–4.6 · 期望价值 vs 效用、大数定律辩护与局限、圣彼得堡悖论、阿莱悖论、埃尔斯伯格悖论与 Data 102 贝叶斯风险',
      file: 'peterson-ch04'
    }
  ]
}
