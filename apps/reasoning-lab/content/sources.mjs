// Each entry pairs a separately licensed original excerpt with its Chinese translation,
// preserving full attribution, original source links, and original PDF courseware where hosted.
const mit = {
  title:'MIT 18.05 · Reading 3',
  work:'Conditional Probability, Independence and Bayes’ Theorem（条件概率、独立性与贝叶斯定理）',
  by:'Jeremy Orloff & Jonathan Bloom · MIT OpenCourseWare, Spring 2022',
  url:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/resources/mit18_05_s22_class03-prep_pdf/',
  license:'by-nc-sa/4.0',
  note:'下方为完整中英双语对照译文（按 CC BY-NC-SA 4.0 译注），同时保留原版完整 PDF 课件与对应原页扫描图。'
}
const mitOpen = {
  by:'Jeremy Orloff & Jonathan Bloom · MIT OpenCourseWare, Spring 2022',
  license:'by-nc-sa/4.0',
  pdfLabel:'MIT OCW 官方原版 PDF ↗',
  note:'按 MIT 18.05 官方讲义精编并提供完整中英双语对照（按 CC BY-NC-SA 4.0 译注），使用 MathML 排版全部公式并附官方 PDF 链接。'
}
const mit6042 = {
  title:'MIT 6.042J · Mathematics for Computer Science',
  by:'Eric Lehman, F. Thomson Leighton & Albert R. Meyer · MIT OpenCourseWare, Spring 2015',
  license:'by-nc-sa/4.0',
  pdfUrl:'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/mit6_042js15_textbook2.pdf',
  pdfLabel:'MIT OCW 官方全书 PDF ↗',
  note:'节选自 MIT 6.042J 官方开放教材并提供完整中英双语对照（按 CC BY-NC-SA 4.0 译注），涵盖核心证明模板与归纳法反例。'
}
const ims = {
  title:'OpenIntro · Introduction to Modern Statistics (2e)',
  by:'Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.',
  license:'by-sa/3.0',
  pdfUrl:'https://openintro-ims.netlify.app/',
  pdfLabel:'官方免费在线书 / PDF ↗',
  note:'按原书完整节选并提供中英双语对照（按 CC BY-SA 3.0 译注），保留原书核心定义、例题与统计概念。'
}
const logic = {
  title:'forall x: Calgary · An Introduction to Formal Logic',
  by:'P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project',
  license:'by/4.0',
  pdfUrl:'https://forallx.openlogicproject.org/forallxyyc.pdf',
  pdfLabel:'官方原版 PDF ↗',
  note:'按原书章节提供完整中英双语对照（按 CC BY 4.0 译注），保留全部例句、规则、公式与论证分析。'
}
const textbook='https://forallx.openlogicproject.org/forallxyyc.html'
const design='https://openintro-ims.netlify.app/data-design'

export const papers={
  axioms:[
    {...mitOpen,
      title:'MIT 18.05 · Readings 1b & 2',
      work:'Counting, Sets & Probability: Terminology and Examples（计数、集合与概率公理）',
      part:'Class 1b & Class 2 · Sets, Counting, Sample Spaces & Probability Rules',
      file:'mit-axioms',
      url:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/resources/mit18_05_s22_class02-prep_pdf/',
      pdfUrl:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class02-prep.pdf'}
  ],
  independence:[
    {...mit,part:'§6–6.1 · Independence（事件的独立性与悖论）',file:'mit-independence',pages:[6,8]}
  ],
  conditional:[
    {...mit,part:'§1–5.1 · Conditional Probability, Multiplication Rule, Total Probability & Trees（条件概率、乘法法则、全概率与概率树）',file:'mit-conditional',pages:[1,6]},
    {...ims,part:'§11.1 · Sex discrimination case study（性别歧视随机化案例研究）',file:'randomization',
     url:'https://openintro-ims.netlify.app/foundations-randomization#sec-caseStudySexDiscrimination'}
  ],
  bayes:[
    {...mit,part:'§7–7.2 · Bayes’ Theorem & The Base Rate Fallacy（贝叶斯定理与基率谬误）',file:'mit-bayes',pages:[8,11]}
  ],
  discrete:[
    {...mitOpen,
      title:'MIT 18.05 · Readings 4a, 4b & 5a',
      work:'Discrete Random Variables, Expected Value & Variance（离散随机变量、期望与方差）',
      part:'Class 4a–5a · PMF/CDF, Bernoulli/Binomial/Geometric/Poisson, Linearity & Variance',
      file:'mit-discrete',
      url:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/resources/mit18_05_s22_class04-prep-a_pdf/',
      pdfUrl:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class04-prep-a.pdf'}
  ],
  continuous:[
    {...mitOpen,
      title:'MIT 18.05 · Readings 5b, 5c, 5d & 6a',
      work:'Continuous Random Variables, Gallery of Distributions & Transformations（连续随机变量、分布族与变换）',
      part:'Class 5b–6a · PDF/CDF, Uniform/Exponential/Normal/Beta, Quantiles & Change of Variables',
      file:'mit-continuous',
      url:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/',
      pdfUrl:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_read5b.pdf'}
  ],
  joint:[
    {...mitOpen,
      title:'MIT 18.05 · Reading 7',
      work:'Joint Distributions, Independence, Covariance, Correlation & Conditional Expectation（联合分布、协方差与条件期望）',
      part:'Class 7 · Joint/Marginal/Conditional Distributions, Covariance/Correlation, Adam’s & Eve’s Laws',
      file:'mit-joint',
      url:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/',
      pdfUrl:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_read7.pdf'}
  ],
  limits:[
    {...mitOpen,
      title:'MIT 18.05 · Reading 6b & Stat 110 Ch. 10–11',
      work:'Inequalities, Law of Large Numbers, Central Limit Theorem & Markov Chains（概率不等式、极限定理与马尔可夫链）',
      part:'Class 6b · Markov/Chebyshev/Jensen/Hoeffding Bounds, WLLN, CLT & Stationary Distributions',
      file:'mit-limits',
      url:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/',
      pdfUrl:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_read6b.pdf'}
  ],
  eda:[
    {...ims,part:'§1.2 & §5.5–5.6 · Types of variables, Box plots, Quartiles & Robust statistics（变量类型、箱线图与稳健统计量）',
     file:'eda',url:'https://openintro-ims.netlify.app/explore-numerical#sec-boxplots'}
  ],
  sampling:[
    {...ims,part:'§2.1 · Sampling principles and strategies（抽样原则与抽样策略）',file:'sampling',url:design+'#sec-sampling-principles-strategies'}
  ],
  causal:[
    {...ims,part:'§2.2–2.3 · Experiments & Observational studies（随机实验设计与观测研究）',file:'experiment',url:design+'#sec-experiments'},
    {title:'CMU OLI · Causal and Statistical Reasoning',part:'公开课程介绍、学习目标与大纲（中英对照）',
      by:'Carnegie Mellon University · Open Learning Initiative',license:'by-nc-sa/4.0',file:'causal',
      note:'收录公开课程介绍与 20 模块大纲的中英对照（按 CC BY-NC-SA 4.0 译注）；更深入的因果推断理论与 DAG 方法见本节「精讲与例题」（参考 Hernán & Robins《Causal Inference: What If》）。',
      url:'https://oli.cmu.edu/courses/causal-and-statistical-reasoning-open-free/'}
  ],
  resampling:[
    {...ims,part:'§11.3 & §12.3 · Hypothesis testing, p-values & Bootstrap confidence intervals（假设检验、p 值与 Bootstrap 置信区间）',
     file:'resampling',url:'https://openintro-ims.netlify.app/foundations-bootstrapping#sec-ConfidenceIntervals'}
  ],
  estimation:[
    {...mitOpen,
      title:'MIT 18.05 · Readings 10–15',
      work:'Maximum Likelihood Estimation, Fisher Information & Conjugate Bayesian Updating（极大似然估计与贝叶斯推断）',
      part:'Class 10–15 · Likelihood, MLE, Cramér–Rao Bound, Beta–Binomial Conjugacy & Credible vs. Confidence Intervals',
      file:'mit-estimation',
      url:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/',
      pdfUrl:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_read10b.pdf'}
  ],
  hypothesis:[
    {...mitOpen,
      title:'MIT 18.05 · Readings 17–20',
      work:'Frequentist Hypothesis Testing, Power, Confidence Duality & Multiple Testing（参数假设检验、功效与多重检验）',
      part:'Class 17–20 · Neyman–Pearson Lemma, z/t/Wald/LRT Tests, Power & Bonferroni / BH-FDR Control',
      file:'mit-hypothesis',
      url:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/',
      pdfUrl:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_read17b.pdf'}
  ],
  regression:[
    {...ims,
      part:'Ch. 7–9 & Hernán-Robins Ch. 11–16 · Linear/Logistic Regression, Diagnostics, IPW & Instrumental Variables（线性/逻辑回归与因果识别进阶）',
      file:'regression',
      url:'https://openintro-ims.netlify.app/model-slr'}
  ],
  arguments:[
    {...logic,part:'Ch. 1 · §2.1, §2.3–2.4 · §4.1, §4.3（论证、演绎有效性、健全性与形式符号化）',file:'arguments',url:textbook+'#Ch1'}
  ],
  implication:[
    {...logic,part:'§5.4 · Ch. 9 · §12.2 · §12.4（条件句、特征真值表、逻辑等价与语义蕴涵）',file:'implication',url:textbook+'#Ch5.S4'}
  ],
  deduction:[
    {...logic,part:'Ch. 15 · §16.1, §16.3–16.5, §16.8（自然演绎基本思想、引入/消去规则与子证明）',file:'deduction',url:textbook+'#Ch15'}
  ],
  quantifiers:[
    {...logic,part:'§22.4 · §23.5 · Ch. 24（量词、作用域、歧义谓词与多重一般性）',file:'quantifiers',url:textbook+'#Ch22.S4'}
  ],
  proofs:[
    {...mit6042,
      work:'What is a Proof? & Induction（证明方法与数学归纳法）',
      part:'Ch. 1 §1.5–1.8 & Ch. 5 §5.1–5.3 · Direct, Contrapositive, Contradiction, Ordinary/Strong Induction & WOP',
      file:'mit-proofs',
      url:'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/resources/mit6_042js15_textbook_pdf/'}
  ],
  models:[
    {...logic,
      part:'Part VI Ch. 30–35 & Velleman Ch. 4（一阶语义解释、有限反例模型、等价/偏序关系与科学归纳边界）',
      file:'models',
      url:textbook+'#Ch30'}
  ],
  decision:[{
    title:'Berkeley Data 102 · Data, Inference, and Decisions',
    part:'Ch. 1.5 · Statistical Decision Theory（统计决策理论）',by:'UC Berkeley · Data 102',
    file:'decision',license:'by-sa/4.0',url:'https://data102.org/ds-102-book/content/chapters/01/decision-theory/',
    note:'提供本节全文中英双语对照（按 CC BY-SA 4.0 译注），使用 MathML 排版全部公式并保留原式编号 (1)–(9)。'
  }],
  utility:[{
    title:'ReasoningLab 双语原典导读 · 对标 Martin Peterson《An Introduction to Decision Theory》',
    work:'Decisions under Ignorance, Expected Utility & Risk Aversion（无知下决策、期望效用与风险厌恶）',
    part:'Ch. 3, 5 & 10 架构导读 · 支配/Maximin/遗憾准则、圣彼得堡悖论、vNM 公理与 Jensen 凹效用',
    by:'ReasoningLab 原创双语讲义（对照 Cambridge 经典教材架构编写，不含原书版权节录）',
    file:'utility-guide',
    license:'by-sa/4.0',
    url:'https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40',
    note:'因 Peterson 原书为商业版权教材，本节提供原创中英双语对照导读（CC BY-SA 4.0），系统梳理原书第 3、5、10 章核心定理与推导，并附官方出版社页面链接。'
  }],
  trees:[{
    title:'ReasoningLab 双语原典导读 · 对标 Clemen & Reilly《Making Hard Decisions》',
    work:'Decision Trees, Sensitivity Analysis & Expected Value of Sample Information（决策树、敏感性分析与不完全信息价值）',
    part:'Ch. 3–5 & 12 架构导读 · 序贯决策树逆向归纳、龙卷风敏感性图、贝叶斯树翻转与 EVSI 预算上限',
    by:'ReasoningLab 原创双语讲义（对照经典商业决策分析教材架构编写，不含原书版权节录）',
    file:'trees-guide',
    license:'by-sa/4.0',
    url:'https://www.cengage.com/c/making-hard-decisions-with-decisiontools-3e-clemen-reilly/9780538797573/',
    note:'因 Clemen & Reilly 原书为商业版权教材，本节提供原创中英双语对照导读（CC BY-SA 4.0），完整推演序贯决策树回推、龙卷风图与 EVSI 定理，并附原书官方页面链接。'
  }],
  bandits:[{
    title:'Berkeley Data 102 & ReasoningLab 双语导读 · Bandits & Game Theory',
    work:'Multi-Armed Bandits, Online Decisions & Strategic Game Theory（多臂老虎机、在线决策与博弈论入门）',
    part:'Data 102 Bandits & Peterson Ch. 11–12 · 探索-利用权衡、UCB1/汤普森采样、占优策略与纯/混合纳什均衡',
    by:'UC Berkeley Data 102（CC BY-SA 4.0 架构译注）& ReasoningLab 博弈论双语导读',
    file:'bandits',
    license:'by-sa/4.0',
    url:'https://data102.org/ds-102-book/',
    note:'整合 UC Berkeley Data 102 多臂老虎机开放教材主干（按 CC BY-SA 4.0 译注）与博弈论纳什均衡原创双语导读，完整呈现 MathML 推导与例题。'
  }]
}
