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
const ims = {
  title:'OpenIntro · Introduction to Modern Statistics (2e)',
  by:'Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.',
  license:'by-sa/3.0',
  pdfUrl:'https://openintro-ims.netlify.app/',
  pdfLabel:'官方免费在线书 / PDF ↗',
  note:'按原书完整节选并提供中英双语对照（按 CC BY-SA 3.0 译注），保留原书图表、随堂练习与脚注。'
}
const logic = {
  title:'forall x: Calgary · An Introduction to Formal Logic',
  by:'P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project',
  license:'by/4.0',
  pdfUrl:'https://forallx.openlogicproject.org/forallxyyc.pdf',
  pdfLabel:'官方原版 PDF ↗',
  note:'按原书章节提供完整中英双语对照（按 CC BY 4.0 译注），保留全部例句、真值表、公式与课后练习。'
}
const textbook='https://forallx.openlogicproject.org/forallxyyc.html'
const design='https://openintro-ims.netlify.app/data-design'

export const papers={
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
  implication:[
    {...logic,part:'§5.4 · Ch. 9 · §12.2 · §12.4（条件句、特征真值表、逻辑等价与语义蕴涵）',file:'implication',url:textbook+'#Ch5.S4'}
  ],
  quantifiers:[
    {...logic,part:'§22.4 · §23.5 · Ch. 24（量词、作用域、歧义谓词与多重一般性）',file:'quantifiers',url:textbook+'#Ch22.S4'}
  ],
  decision:[{
    title:'Berkeley Data 102 · Data, Inference, and Decisions',
    part:'Ch. 1.5 · Statistical Decision Theory（统计决策理论）',by:'UC Berkeley · Data 102',
    file:'decision',license:'by-sa/4.0',url:'https://data102.org/ds-102-book/content/chapters/01/decision-theory/',
    note:'提供本节全文中英双语对照（按 CC BY-SA 4.0 译注），使用 MathML 排版全部公式并保留原式编号 (1)–(9)。'
  }]
}
