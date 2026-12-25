// Each entry is a separately licensed excerpt or an original PDF, not a translation.
const mit = {
  title:'MIT 18.05 · Reading 3',
  work:'Conditional Probability, Independence and Bayes’ Theorem',
  by:'Jeremy Orloff & Jonathan Bloom · MIT OpenCourseWare, Spring 2022',
  url:'https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/resources/mit18_05_s22_class03-prep_pdf/',
  license:'by-nc-sa/4.0',
  note:'完整 PDF 保留原版及署名页。下方仅将对应页转为图片，可点击放大。'
}
const ims = {
  title:'OpenIntro · Introduction to Modern Statistics',
  by:'Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.',
  license:'by-sa/3.0',
  note:'按原书节选，保留图表、练习及相关脚注，重新排版。'
}
const logic = {
  title:'forall x: Calgary · An Introduction to Formal Logic',
  by:'P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Fall 2021+',
  license:'by/4.0',
  note:'按章节节选，保留例句、真值表与公式，重新排版。'
}
const textbook='https://forallx.openlogicproject.org/forallxyyc.html'
const design='https://openintro-ims.netlify.app/data-design'
export const papers={
  independence:[{...mit,part:'§6–6.1 · Independence',pages:[6,8]}],
  conditional:[
    {...mit,part:'§2–5 · Conditional Probability, Multiplication Rule, Total Probability & Trees',pages:[1,6]},
    {...ims,part:'§11.1 · Sex discrimination case study',file:'randomization',
     url:'https://openintro-ims.netlify.app/foundations-randomization#sec-caseStudySexDiscrimination'}
  ],
  bayes:[{...mit,part:'§7–7.2 · Bayes’ Theorem & The Base Rate Fallacy',pages:[8,11]}],
  sampling:[{...ims,part:'§2.1 · Sampling principles and strategies',file:'sampling',url:design+'#sec-sampling-principles-strategies'}],
  causal:[
    {...ims,part:'§2.2–2.3 · Experiments & Observational studies',file:'experiment',url:design+'#sec-experiments'},
    {title:'CMU OLI · Causal and Statistical Reasoning',part:'公开课程介绍、学习目标与大纲',
      by:'Carnegie Mellon University · Open Learning Initiative',license:'by-nc-sa/4.0',file:'causal',
      note:'仅收录公开介绍和大纲。第 5、10、15、16 模块的课堂内容请从课程页进入。',url:'https://oli.cmu.edu/courses/causal-and-statistical-reasoning-open-free/'}
  ],
  implication:[{...logic,part:'§5.4 · Ch. 9 · §12.2 · §12.4',file:'implication',url:textbook+'#Ch5.S4'}],
  quantifiers:[{...logic,part:'§22.4 · §23.5 · Ch. 24',file:'quantifiers',url:textbook+'#Ch22.S4'}],
  decision:[{
    title:'Berkeley Data 102 · Data, Inference, and Decisions',
    part:'Ch. 1 · Statistical Decision Theory',by:'UC Berkeley · Data 102',
    file:'decision',license:'by-sa/4.0',url:'https://data102.org/ds-102-book/content/chapters/01/decision-theory/',
    note:'本节全文重新排版，公式用 MathML 显示，保留原式编号。'
  }]
}
