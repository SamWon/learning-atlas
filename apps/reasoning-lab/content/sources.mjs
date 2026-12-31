// Chapters migrated to unified 1:1 original bilingual textbook flow (merged reading + derivations + examples + open-textbook 1:1 supplements; no condensed lesson summary section).
export const unifiedChapters = new Set(['prob-01', 'prob-02', 'independence', 'prob-04', 'prob-05', 'prob-06', 'prob-07'])

// Original open-textbook bilingual reading registry (112 published units = 100%).
export const papers = {
  "prob-01": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW Lecture 1 讲义与习题课主页 ↗",
      "note": "严格依据 MIT 6.041SC Fall 2013 官方开放材料（Lecture 1 Slides、Lecture 1 完整讲课实录、Recitation 1 全部例题与解答，CC BY-NC-SA 4.0）1:1 双语全文还原，仅剔除课堂行政通知与口语垫词；并在文末 1:1 嵌入 MIT 18.05 Reading 2（CC BY-NC-SA 4.0）中本讲未提及的补充知识点与完整推导。",
      "work": "Lecture 1: Probability Models and Axioms + Recitation 1（概率模型、公理与习题课 1 完整双语）",
      "part": "Unit I · Lecture 1 & Recitation 1（完整原版讲解、公理逐行推导、全部例题 + MIT 18.05 Reading 2 1:1 补充）",
      "file": "mit6041-lec01",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-1/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-1/"
    }
  ],
  "prob-02": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW Lecture 2 讲义与习题课主页 ↗",
      "note": "严格依据 MIT 6.041SC Fall 2013 官方开放材料（Lecture 2 Slides、Lecture 2 完整讲课实录、Recitation 2 全部例题与解答，CC BY-NC-SA 4.0）1:1 双语全文还原，完整展开可数与不可数辨析、条件概率、雷达预警两阶段概率树与全部 4 条路径算术、乘法法则/全概率/贝叶斯逐行推导及 Recitation 2 全四题，并附带 MIT 18.05 Reading 3 原版双语补充与赔率形式完整推导。",
      "work": "Lecture 2: Conditioning and Bayes’ Rule + Recitation 2（条件概率、贝叶斯法则与习题课 2 完整双语）",
      "part": "Unit I · Lecture 2 & Recitation 2（完整原版讲解、雷达预警与三门问题全步演算 + 赔率形式 1:1 补充）",
      "file": "mit6041-lec02",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-2/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-2/"
    },
    {
      "role": "supplement",
      "title": "MIT 18.05 · Reading 3（他书原版 1:1 双语补充）",
      "work": "Conditional Probability, Independence and Bayes’ Theorem（条件概率、全概率划分与概率树）",
      "by": "Jeremy Orloff & Jonathan Bloom · MIT OpenCourseWare, Spring 2022",
      "url": "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/resources/mit18_05_s22_class03-prep_pdf/",
      "license": "by-nc-sa/4.0",
      "note": "开源教材 MIT 18.05 Reading 3 原版全文 1:1 双语补充（CC BY-NC-SA 4.0），补齐本讲未展开的三次抛硬币缩减样本空间图、球盒简写/严谨双概率树对比与完整 PDF 逐页课件。",
      "part": "§1–5.1 · Conditional Probability, Multiplication Rule, Total Probability & Trees（含原版 PDF 第 1–6 页）",
      "file": "mit-conditional",
      "pages": [
        1,
        6
      ]
    },
    {
      "role": "supplement",
      "defaultOpen": true,
      "title": "MIT 18.05 · Reading 3（他书原版 1:1 双语补充）",
      "work": "Conditional Probability, Independence and Bayes’ Theorem（贝叶斯定理、面积图与基率谬误）",
      "by": "Jeremy Orloff & Jonathan Bloom · MIT OpenCourseWare, Spring 2022",
      "url": "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/resources/mit18_05_s22_class03-prep_pdf/",
      "license": "by-nc-sa/4.0",
      "note": "开源教材 MIT 18.05 Reading 3 原版全文 1:1 双语补充（CC BY-NC-SA 4.0），补齐本讲未展开的医疗筛查完整案例、贝叶斯面积图直观与基率谬误详解，附原版 PDF 逐页课件。",
      "part": "§7–7.2 · Bayes’ Theorem & The Base Rate Fallacy（含原版 PDF 第 8–11 页）",
      "file": "mit-bayes",
      "pages": [
        8,
        11
      ]
    }
  ],
  "independence": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW Lecture 3 讲义与习题课主页 ↗",
      "note": "严格依据 MIT 6.041SC Fall 2013 官方开放材料（Lecture 3 Slides、Lecture 3 完整讲课实录、Recitation 3 全部 4 道例题与解答，CC BY-NC-SA 4.0）1:1 双语全文还原，完整展开两事件独立与互斥辨析、条件独立双向反例（含双偏置硬币贝叶斯计算）、两两独立 vs 相互独立、国王兄妹谜题及 Recitation 3 全解，并附带串并联系统可靠度 1:1 补充及 MIT 18.05 Reading 3 §6 原版双语补充。",
      "work": "Lecture 3: Independence + Recitation 3（独立性、条件独立与习题课 3 完整双语）",
      "part": "Unit I · Lecture 3 & Recitation 3（完整原版讲解、全部 4 题零跳步解答 + 串并联可靠度 1:1 补充）",
      "file": "mit6041-lec03",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-3/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-3/"
    },
    {
      "role": "supplement",
      "defaultOpen": true,
      "title": "MIT 18.05 · Reading 3（他书原版 1:1 双语补充）",
      "work": "Conditional Probability, Independence and Bayes’ Theorem（独立性、互斥对比与经典反例）",
      "by": "Jeremy Orloff & Jonathan Bloom · MIT OpenCourseWare, Spring 2022",
      "url": "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/resources/mit18_05_s22_class03-prep_pdf/",
      "license": "by-nc-sa/4.0",
      "note": "开源教材 MIT 18.05 Reading 3 §6–6.1 原版全文 1:1 双语补充（CC BY-NC-SA 4.0），并附原版 PDF 逐页课件（第 6–8 页）。",
      "part": "§6–6.1 · Independence（含原版 PDF 第 6–8 页）",
      "file": "mit-independence",
      "pages": [
        6,
        8
      ]
    }
  ],
  "prob-04": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW Lecture 4 讲义与习题课主页 ↗",
      "note": "严格依据 MIT 6.041SC Fall 2013 官方开放材料（Lecture 4 Slides、Lecture 4 完整讲课实录、Recitation 4 全部 5 道例题与解答，CC BY-NC-SA 4.0）1:1 双语全文还原，完整展开乘法计数原理、双计数证明组合数、二项概率与条件计数、桥牌四张 A 完整约分与顺序捷径、生日问题/八车/超几何/多项式划分全部原题，并附带隔板法与帕斯卡/范德蒙故事证明 1:1 补充。",
      "work": "Lecture 4: Counting + Recitation 4（计数原理、组合划分与习题课 4 完整双语）",
      "part": "Unit I · Lecture 4 & Recitation 4（完整原版讲解、全部 5 题零跳步解答 + 隔板法与故事证明 1:1 补充）",
      "file": "mit6041-lec04",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-4/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-4/"
    }
  ],
  "prob-05": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW Lecture 5 讲义与习题课主页 ↗",
      "note": "严格依据 MIT 6.041SC Fall 2013 官方开放材料（Lecture 5 Slides、Lecture 5 完整讲课实录、Recitation 5 全部 4 道例题与解答及仿真补充讲义，CC BY-NC-SA 4.0）1:1 双语全文还原，完整呈现随机变量函数定义、几何/四面骰子/二项/伯努利 PMF、LOTUS 与方差性质逐行证明、射手打靶 6 问/校车视察悖论/圣彼得堡悖论全步演算，并附带二项期望方差单变量代数证明与离散均匀方差 1:1 补充。",
      "work": "Lecture 5: Discrete Random Variables; PMFs; Expectations + Recitation 5（离散随机变量、PMF、期望方差与习题课 5 完整双语）",
      "part": "Unit I · Lecture 5 & Recitation 5（完整原版讲解、LOTUS/方差全证、全 4 题零跳步 + 二项与均匀方差 1:1 补充）",
      "file": "mit6041-lec05",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-5/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-5/"
    }
  ],
  "prob-06": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW Lecture 6 讲义与习题课主页 ↗",
      "note": "严格依据 MIT 6.041SC Fall 2013 官方开放材料（Lecture 6 Slides、Lecture 6 完整讲课实录、Recitation 6 全部 3 道大题与解答，CC BY-NC-SA 4.0）1:1 双语全文还原，完整展开随机速度 vs 时间反例、条件 PMF、几何无记忆性图解与证明、全期望定理与 E[X]=1/p、4×4 联合/边缘/切片 PMF、四面骰子抛币与几何方差完整推导，并附带泊松分布及其二项稀有事件极限 1:1 完整证明。",
      "work": "Lecture 6: Discrete Random Variable Examples; Joint PMFs + Recitation 6（离散分布实例、联合 PMF 与习题课 6 完整双语）",
      "part": "Unit I · Lecture 6 & Recitation 6（完整原版讲解、无记忆与全期望推导、全 3 题零跳步 + 泊松极限 1:1 补充）",
      "file": "mit6041-lec06",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-6/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-6/"
    }
  ],
  "prob-07": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW Lecture 7 讲义与习题课主页 ↗",
      "note": "严格依据 MIT 6.041SC Fall 2013 官方开放材料（Lecture 7 Slides、Lecture 7 完整讲课实录、Recitation 7 全部 3 道大题与解答，CC BY-NC-SA 4.0）1:1 双语全文还原，完整展开多变量独立与条件独立、二维 LOTUS 与线性性证明、独立和方差证明与反例、示性变量重算二项均值方差、拿帽子问题 E[X]=Var(X)=1 逐行展开及连续同面抛币期望全解，并附带样本均值 √n 收敛律与通用协方差和方差公式 1:1 补充。",
      "work": "Lecture 7: Multiple Discrete Random Variables + Recitation 7（多离散随机变量、拿帽子问题与习题课 7 完整双语）",
      "part": "Unit I · Lecture 7 & Recitation 7（完整原版讲解、二维 LOTUS/独立和方差/帽子方差全证 + 样本均值 √n 律 1:1 补充）",
      "file": "mit6041-lec07",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-7/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-7/"
    }
  ],
  "prob-08": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入 Harvard Stat 110 / MIT 18.05 精华补充。",
      "work": "Lecture 8: Continuous Random Variables（连续随机变量）",
      "part": "Unit II · Lecture 8 · PDF, CDF, Uniform/Exponential/Normal, Standardization & Stat 110 UoU",
      "file": "mit6041-lec08",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-8/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-8/"
    }
  ],
  "prob-09": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入 Harvard Stat 110 / MIT 18.05 精华补充。",
      "work": "Lecture 9: Multiple Continuous Random Variables（多个连续随机变量）",
      "part": "Unit II · Lecture 9 · Joint/Marginal/Conditional PDF, Continuous Independence & Buffon’s Needle",
      "file": "mit6041-lec09",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-9/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-9/"
    }
  ],
  "prob-10": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入 Harvard Stat 110 / MIT 18.05 精华补充。",
      "work": "Lecture 10: Continuous Bayes’ Rule; Derived Distributions（连续贝叶斯法则与导出分布）",
      "part": "Unit II · Lecture 10 · All 4 Bayes Forms, Two-Step CDF Method, Jacobians & Beta–Gamma Link",
      "file": "mit6041-lec10",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-10/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-10/"
    }
  ],
  "prob-11": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入 Harvard Stat 110 / MIT 18.05 精华补充。",
      "work": "Lecture 11: Derived Distributions; Convolution; Covariance and Correlation（导出分布、卷积、协方差与相关系数）",
      "part": "Unit II · Lecture 11 · Convolution Integral, Covariance Properties, Pearson ρ & Bivariate Normal",
      "file": "mit6041-lec11",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-11/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-11/"
    }
  ],
  "prob-12": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入 Harvard Stat 110 / MIT 18.05 精华补充。",
      "work": "Lecture 12: Iterated Expectations; Sum of a Random Number of Random Variables（迭代期望与随机个随机变量之和）",
      "part": "Unit II · Lecture 12 · E[X|Y] as RV, LIE (Adam), LTV (Eve), Compound Sums & MMSE Projection",
      "file": "mit6041-lec12",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-12/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-12/"
    }
  ],
  "prob-13": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入 Harvard Stat 110 / MIT 18.05 精华补充。",
      "work": "Lecture 13: Bernoulli Process（伯努利过程）",
      "part": "Unit III · Lecture 13 · Memoryless Discrete Arrivals, Geometric/Pascal Times, Splitting & Merging",
      "file": "mit6041-lec13",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-13/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-13/"
    }
  ],
  "prob-14": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入 Harvard Stat 110 / MIT 18.05 精华补充。",
      "work": "Lecture 14: Poisson Process - I（泊松过程 I）",
      "part": "Unit III · Lecture 14 · Axioms, Bernoulli Limit, Poisson Counts, Exp/Erlang & Count–Time Duality",
      "file": "mit6041-lec14",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-14/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-14/"
    }
  ],
  "prob-15": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入 Harvard Stat 110 / MIT 18.05 精华补充。",
      "work": "Lecture 15: Poisson Process - II（泊松过程 II）",
      "part": "Unit III · Lecture 15 · Merging, Independent Splitting, Competing Clocks, Random Incidence & Chicken–Egg",
      "file": "mit6041-lec15",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-15/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-15/"
    }
  ],
  "prob-16": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入 Harvard Stat 110 / MIT 18.05 精华补充。",
      "work": "Lecture 16: Markov Chains - I（马尔可夫链 I）",
      "part": "Unit III · Lecture 16 · Markov Property, Matrix P, Chapman–Kolmogorov, Recurrence & Periodicity",
      "file": "mit6041-lec16",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-16/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-16/"
    }
  ],
  "prob-17": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入 Harvard Stat 110 / MIT 18.05 精华补充。",
      "work": "Lecture 17: Markov Chains - II（马尔可夫链 II）",
      "part": "Unit III · Lecture 17 · Steady-State Convergence, Balance πP = π, Birth–Death, Detailed Balance & MCMC",
      "file": "mit6041-lec17",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-17/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-17/"
    }
  ],
  "prob-18": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入经典概率统计教材精华补充。",
      "work": "Lecture 18: Markov Chains - III（马尔可夫链 III）",
      "part": "Unit III · Lecture 18 · Absorption Probabilities, Expected Time to Absorption, First-Passage Times & Gambler’s Ruin",
      "file": "mit6041-lec18",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-18/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-18/"
    }
  ],
  "prob-19": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入经典概率统计教材精华补充。",
      "work": "Lecture 19: Weak Law of Large Numbers（弱大数定律）",
      "part": "Unit IV · Lecture 19 · Markov & Chebyshev Inequalities, Convergence in Probability, WLLN, Jensen & Hoeffding Bounds",
      "file": "mit6041-lec19",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-19/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-19/"
    }
  ],
  "prob-20": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入经典概率统计教材精华补充。",
      "work": "Lecture 20: Central Limit Theorem（中心极限定理）",
      "part": "Unit IV · Lecture 20 · Central Limit Theorem, Standardized Sums, De Moivre–Laplace Half-Integer Correction & Cauchy Failure",
      "file": "mit6041-lec20",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-20/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-20/"
    }
  ],
  "prob-21": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入经典概率统计教材精华补充。",
      "work": "Lecture 21: Bayesian Statistical Inference - I（贝叶斯统计推断 I）",
      "part": "Unit IV · Lecture 21 · Bayesian Inference Framework, MAP Estimation, Conditional Expectation LMS & Beta–Binomial Conjugacy",
      "file": "mit6041-lec21",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-21/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-21/"
    }
  ],
  "prob-22": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入经典概率统计教材精华补充。",
      "work": "Lecture 22: Bayesian Statistical Inference - II（贝叶斯统计推断 II）",
      "part": "Unit IV · Lecture 22 · Normal–Normal Posterior, Linear LMS (LLMS), Orthogonality Principle, Bayesian Hypothesis Testing & Hierarchical Bayes",
      "file": "mit6041-lec22",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-22/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-22/"
    }
  ],
  "prob-23": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入经典概率统计教材精华补充。",
      "work": "Lecture 23: Classical Statistical Inference - I（古典统计推断 I）",
      "part": "Unit IV · Lecture 23 · Frequentist Estimation, MLE, Bias–Variance–MSE, Consistency, Sample Variance (n−1) & Cramér–Rao Bound",
      "file": "mit6041-lec23",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-23/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-23/"
    }
  ],
  "prob-24": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入经典概率统计教材精华补充。",
      "work": "Lecture 24: Classical Inference - II（古典推断 II）",
      "part": "Unit IV · Lecture 24 · Confidence Intervals, OLS as Gaussian MLE, Simple Binary Hypothesis Testing & CI vs. Credible Interval",
      "file": "mit6041-lec24",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-24/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-24/"
    }
  ],
  "prob-25": [
    {
      "title": "MIT 6.041SC · Probabilistic Systems Analysis and Applied Probability",
      "by": "John N. Tsitsiklis · MIT OpenCourseWare (Fall 2013)",
      "license": "by-nc-sa/4.0",
      "pdfLabel": "MIT OCW 课程讲义主页 ↗",
      "note": "按 MIT 6.041SC 对应讲次 1:1 精编双语核心讲义（MIT OCW · CC BY-NC-SA 4.0），并在对应知识点融入经典概率统计教材精华补充。",
      "work": "Lecture 25: Classical Inference - III（古典推断 III 与课程总览）",
      "part": "Unit IV · Lecture 25 · Neyman–Pearson Lemma, Likelihood Ratio Test, Composite Testing, Chi-Square Goodness-of-Fit & Full Course Capstone",
      "file": "mit6041-lec25",
      "url": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-25/",
      "pdfUrl": "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iv/lecture-25/"
    }
  ],
  "stat-01": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（CC BY-SA 3.0 译注），保留原书核心案例、统计表格与插图。",
      "part": "Ch. 1 · Hello data（§1.1 支架预防中风案例 · §1.2 数据矩阵、变量类型与研究分类）",
      "file": "ims-ch01",
      "url": "https://openintro-ims.netlify.app/data-hello"
    }
  ],
  "stat-02": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（CC BY-SA 3.0 译注），保留原书核心案例、统计表格与插图。",
      "part": "Ch. 2 §2.1 · Sampling principles and strategies（抽样原则与四大概率抽样策略）",
      "file": "sampling",
      "url": "https://openintro-ims.netlify.app/data-design#sec-sampling-principles-strategies"
    },
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（CC BY-SA 3.0 译注），保留原书核心案例、统计表格与插图。",
      "part": "Ch. 2 §2.2–2.3 · Experiments & Observational studies（随机对照实验与观测研究）",
      "file": "experiment",
      "url": "https://openintro-ims.netlify.app/data-design#sec-experiments"
    }
  ],
  "stat-03": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（CC BY-SA 3.0 译注），保留原书核心案例、统计表格与插图。",
      "part": "Ch. 3 · Applications: Data（§3.1 奥运/残奥 1500 米案例 · §3.2 辛普森悖论与因果辨析）",
      "file": "ims-ch03",
      "url": "https://openintro-ims.netlify.app/data-applications"
    }
  ],
  "stat-04": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（CC BY-SA 3.0 译注），保留原书核心案例、统计表格与插图。",
      "part": "Ch. 4 · Exploring categorical data（§4.1–4.6 列联表、行/列比例、马赛克图、饼图/华夫格图与分组对比）",
      "file": "ims-ch04",
      "url": "https://openintro-ims.netlify.app/explore-categorical"
    }
  ],
  "stat-05": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（CC BY-SA 3.0 译注），保留原书核心案例、统计表格与插图。",
      "part": "Ch. 5 · Exploring numerical data（§5.1–5.8 散点图、直方图、均值/标准差、箱线图/IQR、稳健统计量与对数变换）",
      "file": "ims-ch05",
      "url": "https://openintro-ims.netlify.app/explore-numerical"
    }
  ],
  "stat-06": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（CC BY-SA 3.0 译注），保留原书核心案例、统计表格与插图。",
      "part": "Ch. 6 · Applications: Explore（§6.1.1–6.1.7 探索结果高效沟通七原则 + Cleveland–McGill 视觉编码层级）",
      "file": "ims-ch06",
      "url": "https://openintro-ims.netlify.app/explore-applications"
    }
  ],
  "stat-07": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（OpenIntro IMS 2e · CC BY-SA 3.0 译注），保留原书核心案例、统计表格并融入经典教材数理精华补充。",
      "part": "Ch. 7 · Linear regression with a single predictor（§7.1–7.3 残差、相关系数、OLS、R²、二元指示变量与强影响点 + ISLR 正交投影与 Cook 距离）",
      "file": "ims-ch07",
      "url": "https://openintro-ims.netlify.app/model-slr"
    }
  ],
  "stat-08": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（OpenIntro IMS 2e · CC BY-SA 3.0 译注），保留原书核心案例、统计表格并融入经典教材数理精华补充。",
      "part": "Ch. 8 · Linear regression with multiple predictors（§8.1–8.4 指示变量、平行斜率/交互项、调整后 R²、共线性与模型选择 + FWL 定理与 VIF）",
      "file": "ims-ch08",
      "url": "https://openintro-ims.netlify.app/model-mlr"
    }
  ],
  "stat-09": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（OpenIntro IMS 2e · CC BY-SA 3.0 译注），保留原书核心案例、统计表格并融入经典教材数理精华补充。",
      "part": "Ch. 9 · Logistic regression（§9.1–9.3 email/resume 二元建模、Logit/Sigmoid、优势比 OR、混淆矩阵与校准 + OR vs RR 误读辨析）",
      "file": "ims-ch09",
      "url": "https://openintro-ims.netlify.app/model-logistic"
    }
  ],
  "stat-10": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（OpenIntro IMS 2e · CC BY-SA 3.0 译注），保留原书核心案例、统计表格并融入经典教材数理精华补充。",
      "part": "Ch. 10 · Applications: Model（§10.1–10.3 Duke Forest 综合建模、k-折交叉验证 RMSE_CV、简约与防过拟合 + ISLR 偏差-方差权衡）",
      "file": "ims-ch10",
      "url": "https://openintro-ims.netlify.app/model-applications"
    }
  ],
  "stat-11": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（OpenIntro IMS 2e · CC BY-SA 3.0 译注），保留原书核心案例、统计表格并融入经典教材数理精华补充。",
      "part": "Ch. 11 · Hypothesis testing with randomization（§11.1–11.4 性别歧视与机会成本置换检验、零分布与 p 值严格定义 + MIT 18.05 频率派逻辑）",
      "file": "ims-ch11",
      "url": "https://openintro-ims.netlify.app/foundations-randomization"
    }
  ],
  "stat-12": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（OpenIntro IMS 2e · CC BY-SA 3.0 译注），保留原书核心案例、统计表格并融入经典教材数理精华补充。",
      "part": "Ch. 12 · Confidence intervals with bootstrapping（§12.1–12.4 曼哈顿房租/医疗顾问有放回重抽样、百分位与 SE 区间 + Efron–Hastie 失效边界）",
      "file": "ims-ch12",
      "url": "https://openintro-ims.netlify.app/foundations-bootstrapping"
    }
  ],
  "stat-13": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（OpenIntro IMS 2e · CC BY-SA 3.0 译注），保留原书核心案例、统计表格并融入经典教材数理精华补充。",
      "part": "Ch. 13 · Inference with mathematical models（§13.1–13.4 CLT、标准误、Z 检验与正态置信区间、成功-失败条件 + MIT 6.041SC Lec 20 衔接）",
      "file": "ims-ch13",
      "url": "https://openintro-ims.netlify.app/foundations-mathematical"
    }
  ],
  "stat-14": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（OpenIntro IMS 2e · CC BY-SA 3.0 译注），保留原书核心案例、统计表格并融入经典教材数理精华补充。",
      "part": "Ch. 14 · Decision Errors（§14.1–14.4 两类错误 α/β、统计功效 1−β、样本量与多重比较 p-hacking + Neyman–Pearson 与 Benjamini–Hochberg FDR）",
      "file": "ims-ch14",
      "url": "https://openintro-ims.netlify.app/foundations-errors"
    }
  ],
  "stat-15": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "严格按 OpenIntro IMS (2e) 原书章节提供完整中英双语对照（OpenIntro IMS 2e · CC BY-SA 3.0 译注），保留原书核心案例、统计表格并融入经典教材数理精华补充。",
      "part": "Ch. 15 · Applications: Foundations（§15.1–15.4 医疗顾问/疟疾疫苗三引擎大比拼、统计 vs 实际显著性 + ASA 2016 年 p 值官方声明）",
      "file": "ims-ch15",
      "url": "https://openintro-ims.netlify.app/foundations-applications"
    }
  ],
  "stat-16": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "按 OpenIntro IMS (2e) 本章编写的双语精读，含译注、改写及扩展练习。原章与改编遵循 CC BY-SA 3.0 许可。",
      "part": "Ch. 16 · Inference for a single proportion（§16.1–16.4 单比例随机化/Bootstrap/正态 z 推断、成功-失败条件与保守样本量 + Wilson 区间与 Beta–Binomial 贝叶斯共轭）",
      "file": "ims-ch16",
      "url": "https://openintro-ims.netlify.app/inference-one-prop"
    }
  ],
  "stat-17": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "按 OpenIntro IMS (2e) 本章编写的双语精读，含译注、改写及扩展练习。原章与改编遵循 CC BY-SA 3.0 许可。",
      "part": "Ch. 17 · Inference for comparing two proportions（§17.1–17.4 CPR/钼靶案例、置换检验、Bootstrap、合并 vs 非合并 SE 与 A/B 样本量 + 互联网 A/B Peeking 谬误）",
      "file": "ims-ch17",
      "url": "https://openintro-ims.netlify.app/inference-two-props"
    }
  ],
  "stat-18": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "按 OpenIntro IMS (2e) 本章编写的双语精读，含译注、改写及扩展练习。原章与改编遵循 CC BY-SA 3.0 许可。",
      "part": "Ch. 18 · Inference for two-way tables（iPod 提问实验、随机化检验与卡方近似，补充搜索算法、拟合优度和 Fisher 精确检验）",
      "file": "ims-ch18",
      "url": "https://openintro-ims.netlify.app/inference-tables"
    }
  ],
  "stat-19": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "按 OpenIntro IMS (2e) 本章编写的双语精读，含译注、改写及扩展练习。原章与改编遵循 CC BY-SA 3.0 许可。",
      "part": "Ch. 19 · Inference for a single mean（§19.1–19.3 车价/跑步案例、单均值 Bootstrap 与 Student t 分布检验/区间 + Wasserman 重尾推导）",
      "file": "ims-ch19",
      "url": "https://openintro-ims.netlify.app/inference-one-mean"
    }
  ],
  "stat-20": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "按 OpenIntro IMS (2e) 本章编写的双语精读，含译注、改写及扩展练习。原章与改编遵循 CC BY-SA 3.0 许可。",
      "part": "Ch. 20 · Inference for comparing two independent means（§20.1–20.4 胚胎干细胞/吸烟出生体重案例、置换/Bootstrap 与 Welch t 推断 + Wilcoxon 秩和对照）",
      "file": "ims-ch20",
      "url": "https://openintro-ims.netlify.app/inference-two-means"
    }
  ],
  "stat-21": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "按 OpenIntro IMS (2e) 本章编写的双语精读，含译注、改写及扩展练习。原章与改编遵循 CC BY-SA 3.0 许可。",
      "part": "Ch. 21 · Inference for comparing paired means（§21.1–21.3 UCLA 教材比价案例、配对差值单样本化、置换与 t 推断 + 实验区组化 Blocking 机理）",
      "file": "ims-ch21",
      "url": "https://openintro-ims.netlify.app/inference-paired-means"
    }
  ],
  "stat-22": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "按 OpenIntro IMS (2e) 本章编写的双语精读，含译注、改写及扩展练习。原章与改编遵循 CC BY-SA 3.0 许可。",
      "part": "Ch. 22 · Inference for comparing many means（§22.1–22.3 棒球击球率案例、ANOVA 方差分解 MSG/MSE、F 分布与 Bonferroni 校正 + 线性回归等价性）",
      "file": "ims-ch22",
      "url": "https://openintro-ims.netlify.app/inference-many-means"
    }
  ],
  "stat-23": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "按 OpenIntro IMS (2e) 本章编写的双语精读，含译注、改写及扩展练习。原章与改编遵循 CC BY-SA 3.0 许可。",
      "part": "Ch. 23 · Applications: Infer（§23.1–23.3 Part V 推断全景决策地图、随机化/Bootstrap/数学模型交叉校验 + 效应量 Effect Size 与实际显著性）",
      "file": "ims-ch23",
      "url": "https://openintro-ims.netlify.app/inference-applications"
    }
  ],
  "stat-24": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "按 OpenIntro IMS (2e) 本章编写的双语精读，含译注、改写及扩展练习。原章与改编遵循 CC BY-SA 3.0 许可。",
      "part": "Ch. 24 · Inference for linear regression with a single predictor（§24.1–24.5 榆树/选举/贷款案例、斜率推断、LINE 残差诊断、置信带 vs 预测区间 + Huber–White 稳健标准误）",
      "file": "ims-ch24",
      "url": "https://openintro-ims.netlify.app/inf-model-slr"
    }
  ],
  "stat-25": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "按 OpenIntro IMS (2e) 本章编写的双语精读，含译注、改写及扩展练习。原章与改编遵循 CC BY-SA 3.0 许可。",
      "part": "Ch. 25 · Inference for linear regression with multiple predictors（§25.1–25.4 Lending Club 利率多元推断、偏斜率检验、共线性 SE 膨胀与 CV + Gauss–Markov 定理与 IPW 因果延伸）",
      "file": "ims-ch25",
      "url": "https://openintro-ims.netlify.app/inf-model-mlr"
    }
  ],
  "stat-26": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "按 OpenIntro IMS (2e) 本章编写的双语精读，含译注、改写及扩展练习。原章与改编遵循 CC BY-SA 3.0 许可。",
      "part": "Ch. 26 · Inference for logistic regression（§26.1–26.4 垃圾邮件分类、逻辑回归系数显著性、模型校准与交叉验证 AUC/ROC + 极大似然 IRLS 与完全分离问题）",
      "file": "ims-ch26",
      "url": "https://openintro-ims.netlify.app/inf-model-logistic"
    }
  ],
  "stat-27": [
    {
      "title": "OpenIntro · Introduction to Modern Statistics (2e)",
      "by": "Mine Çetinkaya-Rundel & Johanna Hardin · 2nd ed., © 2024, OpenIntro. Based on works by Diez, Barr & Çetinkaya-Rundel.",
      "license": "by-sa/3.0",
      "pdfUrl": "https://openintro-ims.netlify.app/",
      "pdfLabel": "官方免费在线全书 / PDF ↗",
      "note": "按 OpenIntro IMS (2e) 本章编写的双语精读，含译注、改写及扩展练习。原章与改编遵循 CC BY-SA 3.0 许可。",
      "part": "Ch. 27 · Applications: Model and infer（§27.1–27.3 端到端真实建模、残差诊断与模型比较 + Hernán & Robins 工具变量 IV 与观测因果边界）",
      "file": "ims-ch27",
      "url": "https://openintro-ims.netlify.app/inf-model-applications"
    }
  ],
  "logic-01": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part I · Ch. 1 · Arguments & §1.1 Sentences（论证与陈述句）",
      "file": "forallx-ch01",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch1"
    }
  ],
  "logic-02": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part I · Ch. 2 · The scope of logic（§2.1–2.5 后承、有效性、形式有效、健全与归纳）",
      "file": "forallx-ch02",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch2"
    }
  ],
  "logic-03": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part I · Ch. 3 · Other logical notions（§3.1–3.3 联合可能性、必然真假/偶然与必然等价）",
      "file": "forallx-ch03",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch3"
    }
  ],
  "logic-04": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part II · Ch. 4 · First steps to symbolization（§4.1–4.3 凭形式有效与原子句）",
      "file": "forallx-ch04",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch4"
    }
  ],
  "logic-05": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part II · Ch. 5 · Connectives（§5.1–5.6 否定、合取、析取、条件、双条件与 unless）",
      "file": "forallx-ch05",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch5"
    }
  ],
  "logic-06": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part II · Ch. 6 · Sentences of TFL（§6.1–6.3 表达式、递归语法定义、主逻辑算子与括号约定）",
      "file": "forallx-ch06",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch6"
    }
  ],
  "logic-07": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part II · Ch. 7 · Ambiguity（词汇歧义、结构歧义、歧义 vs 模糊及 TFL 括号消歧）",
      "file": "forallx-ch07",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch7"
    }
  ],
  "logic-08": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part II · Ch. 8 · Use and mention（§8.1–8.3 引号规范、对象语言 vs 元语言与元变量）",
      "file": "forallx-ch08",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch8"
    }
  ],
  "logic-09": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part III · Ch. 9 · Characteristic truth tables（五大联结词特征真值表、对称性与条件句辩护）",
      "file": "forallx-ch09",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch9"
    }
  ],
  "logic-10": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part III · Ch. 10 · Truth-functional connectives（§10.1–10.3 真值函项性、非真值函项算子与“如果”边界）",
      "file": "forallx-ch10",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch10"
    }
  ],
  "logic-11": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part III · Ch. 11 · Complete truth tables（2ⁿ 行完整真值表、指派定义、主算子求值与数字逻辑门补充）",
      "file": "forallx-ch11",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch11"
    }
  ],
  "logic-12": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part III · Ch. 12 · Semantic concepts（重言/矛盾/偶然、等价 ⇔、联合可满足性、语义蕴涵 ⊨ 与德摩根/爆炸补充）",
      "file": "forallx-ch12",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch12"
    }
  ],
  "logic-13": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part III · Ch. 13 · Truth table shortcuts（短路跳列、逆向反推强制赋值、完备分支与 SAT/DPLL 单元传播补充）",
      "file": "forallx-ch13",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch13"
    }
  ],
  "logic-14": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part III · Ch. 14 · Partial truth tables（单/双行局部真值表证伪、短横 – 记号、全称 vs 存在不对称性与反例习惯）",
      "file": "forallx-ch14",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch14"
    }
  ],
  "logic-15": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part IV · Ch. 15 · The very idea of natural deduction（2ⁿ 指数瓶颈、⊢ vs ⊨、Fitch 子证明作用域与 Gentzen 1934 源流）",
      "file": "forallx-ch15",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch15"
    }
  ],
  "logic-16": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part IV · Ch. 16 · Basic rules for TFL（全部 13 条基本 Fitch 规则、主算子与作用域铁律及 Velleman Ch. 3 对应）",
      "file": "forallx-ch16",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch16"
    }
  ],
  "logic-17": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（CC BY 4.0 译注），保留全部原书例句、定义与形式化对照。",
      "part": "Part IV · Ch. 17 · Constructing proofs（逆向搭架 + 正向拆解双引擎、∨E/¬I/IP 破局战术与 MIT 6.042J 证明规划）",
      "file": "forallx-ch17",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch17"
    }
  ],
  "logic-18": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（Open Logic Project · CC BY 4.0 译注），保留全部原书规则、例证与形式化对照。",
      "part": "Part IV · Ch. 18 · Additional rules for TFL（DS、MT、DNE、DeM、LEM + 直觉主义 vs 古典逻辑补充）",
      "file": "forallx-ch18",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch18"
    }
  ],
  "logic-19": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（Open Logic Project · CC BY 4.0 译注），保留全部原书规则、例证与形式化对照。",
      "part": "Part IV · Ch. 19 · Proof-theoretic concepts（可推导性 ⊢、定理、可证明等价 ⊣⊢、不一致与语义罗塞塔石碑）",
      "file": "forallx-ch19",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch19"
    }
  ],
  "logic-20": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（Open Logic Project · CC BY 4.0 译注），保留全部原书规则、例证与形式化对照。",
      "part": "Part IV · Ch. 20 · Derived rules（用 Ch. 16 基本规则严格导出 DS/MT/DNE/DeM/LEM、保守扩张与数学引理封装）",
      "file": "forallx-ch20",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch20"
    }
  ],
  "logic-21": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（Open Logic Project · CC BY 4.0 译注），保留全部原书规则、例证与形式化对照。",
      "part": "Part IV · Ch. 21 · Soundness and completeness（可靠性 ⊢⇒⊨ vs 完备性 ⊨⇒⊢、独立反例系统与形式系统黄金标准）",
      "file": "forallx-ch21",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch21"
    }
  ],
  "logic-22": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（Open Logic Project · CC BY 4.0 译注），保留全部原书规则、例证与形式化对照。",
      "part": "Part V · Ch. 22 · Building blocks of FOL（TFL 局限、常元、n 元谓词、非空论域 UD、量词 ∀/∃ + Velleman §2.1 自由/约束变元）",
      "file": "forallx-ch22",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch22"
    }
  ],
  "logic-23": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "严格按 forall x: Calgary 原书章节 1:1 提供完整中英双语对照（Open Logic Project · CC BY 4.0 译注），保留全部原书规则、例证与形式化对照。",
      "part": "Part V · Ch. 23 · Sentences with one quantifier（∀配→ / ∃配∧ 铁律、A/E/I/O 四型、量词否定、空谓词空真 + Velleman §2.2 空集子集）",
      "file": "forallx-ch23",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch23"
    }
  ],
  "logic-24": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part V · Ch. 24 · Multiple generality（嵌套量词顺序（∀x∃y vs ∃y∀x）、多目关系符号化、逐步去英文化技巧）",
      "file": "forallx-ch24",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch24"
    }
  ],
  "logic-25": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part V · Ch. 25 · Identity（同一性谓词 =、“至少 n 个”“至多 n 个”“恰好 n 个”的数量表达与唯一存在 ∃!）",
      "file": "forallx-ch25",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch25"
    }
  ],
  "logic-26": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part V · Ch. 26 · Sentences of FOL（项、原子公式、公式与闭语句的递归定义、作用域、约束与自由出现）",
      "file": "forallx-ch26",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch26"
    }
  ],
  "logic-27": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part V · Ch. 27 · Definite descriptions（罗素确定摹状词理论（“当今法国国王是秃头”）、宽作用域 vs 窄作用域否定）",
      "file": "forallx-ch27",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch27"
    }
  ],
  "logic-28": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part V · Ch. 28 · Ambiguity（量词作用域歧义与自然语言多解消歧训练）",
      "file": "forallx-ch28",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch28"
    }
  ],
  "logic-29": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VI · Ch. 29 · Extensionality（外延解释 ℐ、非空论域 𝒟、常元指称与谓词/关系集合外延 + Velleman Ch. 4 关系集合论）",
      "file": "forallx-ch29",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch29"
    }
  ],
  "logic-30": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VI · Ch. 30 · Truth in FOL（塔斯基递归真值定义、变元指派与满足关系、量化公式递归求值 + 模型论核心基础）",
      "file": "forallx-ch30",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch30"
    }
  ],
  "logic-31": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VI · Ch. 31 · Semantic concepts（FOL 逻辑有效、矛盾、等价、可满足与蕴涵 ⊨ + 一阶不可判定性 Church 定理预告）",
      "file": "forallx-ch31",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch31"
    }
  ],
  "logic-32": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VI · Ch. 32 · Using interpretations（构造有限反模型证伪 FOL 有效性/等价/蕴涵、极简论域策略 + Velleman Ch. 4 有限关系反例）",
      "file": "forallx-ch32",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch32"
    }
  ],
  "logic-33": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VI · Ch. 33 · Reasoning about interpretations（针对任意解释 ℐ 的严格元语言语义证明、量化与同一性语义推理 + 数学一般结构证明模板）",
      "file": "forallx-ch33",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch33"
    }
  ],
  "logic-34": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VII · Ch. 34 · Basic rules for FOL（∀E/∀I/∃I/∃E 四大基本量词规则与任意常元限制 + 非法泛化反例剖析）",
      "file": "forallx-ch34",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch34"
    }
  ],
  "logic-35": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VII · Ch. 35 · Proofs with quantifiers（一阶自然演绎战略顺序、嵌套量词实战与防常元泄露 + MIT 6.042J Ch. 5 数学归纳与良序原理）",
      "file": "forallx-ch35",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch35"
    }
  ],
  "logic-36": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VII · Ch. 36 · Conversion of quantifiers（四条 CQ 量词转换规则的推导与应用、前束范式雏形 + 复杂数学命题机械否定法）",
      "file": "forallx-ch36",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch36"
    }
  ],
  "logic-37": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VII · Ch. 37 · Rules for identity（=I 自反性与 =E 莱布尼茨替换律、对称与传递性推导 + 代数等式推演与唯一性证明）",
      "file": "forallx-ch37",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch37"
    }
  ],
  "logic-38": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VII · Ch. 38 · Derived rules（FOL 导出规则的保守扩张、CQ/对称/传递封装 + 现代定理证明器策略 Tactics 封装）",
      "file": "forallx-ch38",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch38"
    }
  ],
  "logic-39": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VII · Ch. 39 · Proofs and semantics（FOL 可靠性与哥德尔完备性定理、证明 vs 反模型搜索 + 紧致性与 Löwenheim–Skolem 定理导览）",
      "file": "forallx-ch39",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch39"
    }
  ],
  "logic-40": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VIII · Ch. 40 · Introducing modal logic（□ 与 ◇ 算子、真势/认知/道义/时态解释、K/T/4/B/5 公理谱系 + 认知逻辑与概率信念连接）",
      "file": "forallx-ch40",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch40"
    }
  ],
  "logic-41": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VIII · Ch. 41 · Natural deduction for ML（严格子证明与重述门禁、□I/□E 与 ◇ 转换、系统 K/T/S4/S5 推导差异 + S5 与博弈论共同知识）",
      "file": "forallx-ch41",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch41"
    }
  ],
  "logic-42": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part VIII · Ch. 42 · Semantics for ML（Kripke 可能世界模型、可达关系 R、框架性质与公理 T/B/4/5 对应定理 + Kripke 反模型证伪实战）",
      "file": "forallx-ch42",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch42"
    }
  ],
  "logic-43": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part IX · Ch. 43 · Normal forms（文字、析取范式 DNF 与合取范式 CNF 的构造性存在证明 + SAT 求解器与 Tseitin 3-CNF 规约）",
      "file": "forallx-ch43",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch43"
    }
  ],
  "logic-44": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part IX · Ch. 44 · Functional completeness（函项完备性、{¬, ∧}/{¬, →}、Sheffer 竖线 NAND 单完备集、保真归纳证伪不完备性 + 数字电路最小完备逻辑门集）",
      "file": "forallx-ch44",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch44"
    }
  ],
  "logic-45": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part IX · Ch. 45 · Proving equivalences（公式复杂度结构归纳法、等价替换定理 Replacement Theorem 的完整元证明 + MIT 6.042J Ch. 6 结构归纳严格模板）",
      "file": "forallx-ch45",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch45"
    }
  ],
  "logic-46": [
    {
      "title": "forall x: Calgary · An Introduction to Formal Logic",
      "by": "P. D. Magnus, Tim Button, J. Robert Loftis, Robert Trueman, Aaron Thomas-Bolduc & Richard Zach · Open Logic Project",
      "license": "by/4.0",
      "pdfUrl": "https://forallx.openlogicproject.org/forallxyyc.pdf",
      "pdfLabel": "官方原版 PDF ↗",
      "note": "依据原书本章编写的中英对照精读，含改写、译注与补充例题。原作与改编采用 CC BY 4.0 许可，完整原章见来源链接。",
      "part": "Part IX · Ch. 46 · Soundness（对推导长度强归纳严格证明 TFL 自然演绎可靠性定理 Γ ⊢ 𝒜 ⇒ Γ ⊨ 𝒜 + Henkin 完备性构造导览）",
      "file": "forallx-ch46",
      "url": "https://forallx.openlogicproject.org/forallxyyc.html#Ch46"
    }
  ],
  "dec-01": [
    {
      "title": "ReasoningLab 双语精读 · 1:1 对标 Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语讲义（对照 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为商业版权教材，本节按原书各小节 1:1 节奏提供原创中英双语对照讲义（CC BY-SA 4.0），并融入 UC Berkeley Data 102 与 Clemen & Reilly 精华补充。",
      "work": "Chapter 1: Introduction（导论）",
      "part": "Ch. 1 · §1.1–1.5 · 规范/描述、理性/正确、风险/无知/不确定性、博弈/社会选择与简史",
      "file": "peterson-ch01"
    }
  ],
  "dec-02": [
    {
      "title": "ReasoningLab 双语精读 · 1:1 对标 Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语讲义（对照 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为商业版权教材，本节按原书各小节 1:1 节奏提供原创中英双语对照讲义（CC BY-SA 4.0），并融入 UC Berkeley Data 102 与 Clemen & Reilly 精华补充。",
      "work": "Chapter 2: The decision matrix（决策矩阵）",
      "part": "Ch. 2 · §2.1–2.4 · 自然状态、结果、行动函数、决策树与 Data 102 损失矩阵补充",
      "file": "peterson-ch02"
    }
  ],
  "dec-03": [
    {
      "title": "ReasoningLab 双语精读 · 1:1 对标 Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语讲义（对照 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为商业版权教材，本节按原书各小节 1:1 节奏提供原创中英双语对照讲义（CC BY-SA 4.0），并融入 UC Berkeley Data 102 与 Clemen & Reilly 精华补充。",
      "work": "Chapter 3: Decisions under ignorance（无知下的决策）",
      "part": "Ch. 3 · §3.1–3.5 · 支配原则、Maximin/Leximin、Maximax/Hurwicz、极小极大遗憾、不充分理由原则与 Milnor 不可能性",
      "file": "peterson-ch03"
    }
  ],
  "dec-04": [
    {
      "title": "ReasoningLab 双语精读 · 1:1 对标 Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语讲义（对照 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为商业版权教材，本节按原书各小节 1:1 节奏提供原创中英双语对照讲义（CC BY-SA 4.0），并融入 UC Berkeley Data 102 与 Clemen & Reilly 精华补充。",
      "work": "Chapter 4: Decisions under risk（风险下的决策）",
      "part": "Ch. 4 · §4.1–4.6 · 期望价值 vs 效用、大数定律辩护与局限、圣彼得堡悖论、阿莱悖论、埃尔斯伯格悖论与 Data 102 贝叶斯风险",
      "file": "peterson-ch04"
    }
  ],
  "dec-05": [
    {
      "title": "ReasoningLab 原创双语导读（对照商业原著）· Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语导读（对照商业原著 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为剑桥商业版权教材，本节为原创双语导读（对照商业原著），严格按原书各小节 1:1 节奏独立撰写（CC BY-SA 4.0），附官方剑桥出版社链接并融入经典跨书补充。",
      "work": "Chapter 5: Utility（效用理论）",
      "part": "Ch. 5 · §5.1–5.5 · 序数/区间/比率标度、vNM 四大公理、期望效用表示定理、正仿射唯一性与抽水泵论证",
      "file": "peterson-ch05"
    }
  ],
  "dec-06": [
    {
      "title": "ReasoningLab 原创双语导读（对照商业原著）· Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语导读（对照商业原著 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为剑桥商业版权教材，本节为原创双语导读（对照商业原著），严格按原书各小节 1:1 节奏独立撰写（CC BY-SA 4.0），附官方剑桥出版社链接并融入经典跨书补充。",
      "work": "Chapter 6: The mathematics of probability（概率的数学基础）",
      "part": "Ch. 6 · §6.1–6.4 · Kolmogorov 概率公理、一致信念代数、条件概率与贝叶斯更新、有限可加 vs 可数可加（自然数彩票）",
      "file": "peterson-ch06"
    }
  ],
  "dec-07": [
    {
      "title": "ReasoningLab 原创双语导读（对照商业原著）· Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语导读（对照商业原著 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为剑桥商业版权教材，本节为原创双语导读（对照商业原著），严格按原书各小节 1:1 节奏独立撰写（CC BY-SA 4.0），附官方剑桥出版社链接并融入经典跨书补充。",
      "work": "Chapter 7: The philosophy of probability（概率的哲学解释）",
      "part": "Ch. 7 · §7.1–7.5 · 古典/频率/倾向/逻辑/主观贝叶斯五大解释、贝特朗与汉弗莱斯悖论，及医学/司法参考类问题补充",
      "file": "peterson-ch07"
    }
  ],
  "dec-08": [
    {
      "title": "ReasoningLab 原创双语导读（对照商业原著）· Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语导读（对照商业原著 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为剑桥商业版权教材，本节为原创双语导读（对照商业原著），严格按原书各小节 1:1 节奏独立撰写（CC BY-SA 4.0），附官方剑桥出版社链接并融入经典跨书补充。",
      "work": "Chapter 8: Bayesianism and pragmatic arguments（贝叶斯主义与实用论证）",
      "part": "Ch. 8 · §8.1–8.5 · 同步/逆/历时荷兰赌定理、贝叶斯条件化、Savage SEU、EVPI/EVSI 与 Clemen–Reilly 实验预算补充",
      "file": "peterson-ch08"
    }
  ],
  "dec-09": [
    {
      "title": "ReasoningLab 原创双语导读（对照商业原著）· Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语导读（对照商业原著 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为剑桥商业版权教材，本节为原创双语导读（对照商业原著），严格按原书各小节 1:1 节奏独立撰写（CC BY-SA 4.0），附官方剑桥出版社链接并融入经典跨书补充。",
      "work": "Chapter 9: Causal vs. evidential decision theory（因果决策论 vs 证据决策论）",
      "part": "Ch. 9 · §9.1–9.5 · 纽科姆问题、证据决策论 EDT、因果决策论 CDT、吸烟基因病变、挠痒痒辩护与 Pearl do(a) 干预演算补充",
      "file": "peterson-ch09"
    }
  ],
  "dec-10": [
    {
      "title": "ReasoningLab 原创双语导读（对照商业原著）· Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语导读（对照商业原著 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为剑桥商业版权教材，本节为原创双语导读（对照商业原著），严格按原书各小节 1:1 节奏独立撰写（CC BY-SA 4.0），附官方剑桥出版社链接并融入经典跨书补充。",
      "work": "Chapter 10: Risk aversion（风险厌恶）",
      "part": "Ch. 10 · Risk aversion（原创双语导读：凹效用与 Jensen 不等式、确定性等价 CE 与风险溢价、Arrow–Pratt 绝对/相对风险厌恶、Rabin 校准定理 + 凯利公式投资仓位）",
      "file": "peterson-ch10"
    }
  ],
  "dec-11": [
    {
      "title": "ReasoningLab 原创双语导读（对照商业原著）· Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语导读（对照商业原著 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为剑桥商业版权教材，本节为原创双语导读（对照商业原著），严格按原书各小节 1:1 节奏独立撰写（CC BY-SA 4.0），附官方剑桥出版社链接并融入经典跨书补充。",
      "work": "Chapter 11: Game theory I: basic concepts and zero-sum games（博弈论 I：基本概念与零和博弈）",
      "part": "Ch. 11 · Game theory I: basic concepts and zero-sum games（原创双语导读：策略/展开式博弈、严格占优消去、零和鞍点与冯·诺依曼极小极大定理 + Data 102 多臂老虎机拓展）",
      "file": "peterson-ch11"
    }
  ],
  "dec-12": [
    {
      "title": "ReasoningLab 原创双语导读（对照商业原著）· Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语导读（对照商业原著 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为剑桥商业版权教材，本节为原创双语导读（对照商业原著），严格按原书各小节 1:1 节奏独立撰写（CC BY-SA 4.0），附官方剑桥出版社链接并融入经典跨书补充。",
      "work": "Chapter 12: Game theory II: nonzero-sum and cooperative games（博弈论 II：非零和博弈与合作博弈）",
      "part": "Ch. 12 · Game theory II: nonzero-sum and cooperative games（原创双语导读：囚徒困境/猎鹿/胆小鬼、纳什均衡存在定理、重复博弈与子博弈精炼、纳什讨价还价解 + 机制设计与 VCG 激励相容）",
      "file": "peterson-ch12"
    }
  ],
  "dec-13": [
    {
      "title": "ReasoningLab 原创双语导读（对照商业原著）· Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语导读（对照商业原著 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为剑桥商业版权教材，本节为原创双语导读（对照商业原著），严格按原书各小节 1:1 节奏独立撰写（CC BY-SA 4.0），附官方剑桥出版社链接并融入经典跨书补充。",
      "work": "Chapter 13: Social choice theory（社会选择理论）",
      "part": "Ch. 13 · Social choice theory（原创双语导读：孔多塞投票悖论、多数决与波达计数、阿罗不可能定理 Arrow’s Impossibility Theorem 与 Sen 自由悖论 + 群决策公理化权衡）",
      "file": "peterson-ch13"
    }
  ],
  "dec-14": [
    {
      "title": "ReasoningLab 原创双语导读（对照商业原著）· Martin Peterson《An Introduction to Decision Theory (2e)》",
      "by": "ReasoningLab 原创双语导读（对照商业原著 Cambridge 2nd ed. 章节架构编写，不含原书版权节录）",
      "license": "by-sa/4.0",
      "url": "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40",
      "note": "因 Peterson 原书为剑桥商业版权教材，本节为原创双语导读（对照商业原著），严格按原书各小节 1:1 节奏独立撰写（CC BY-SA 4.0），附官方剑桥出版社链接并融入经典跨书补充。",
      "work": "Chapter 14: Overview of descriptive decision theory（描述性决策理论概览）",
      "part": "Ch. 14 · Overview of descriptive decision theory（原创双语导读：前景理论价值函数与权重函数、损失厌恶、框架效应与启发式偏差 + 规范性基准校准与全站 112 节终极收官）",
      "file": "peterson-ch14"
    }
  ]
}
