// Published curriculum chapters (72 / 112 units = 64.3%, strict 1:1 original course order).
export const chapters = [
  {
    "id": "prob-01",
    "group": "概率论",
    "code": "L01",
    "partId": "prob-u1",
    "title": "概率模型与公理",
    "enTitle": "Probability Models and Axioms",
    "lab": "counting",
    "lead": "连掷两枚四面体骰子有 16 种有序对，而飞镖落在单位正方形内有无穷多个点。怎样用同一套极简规则同时管住离散与连续世界？",
    "goal": "严格掌握 MIT 6.041SC 第 1 讲的概率模型两要素（样本空间 Ω 与概率律 P）、Kolmogorov 三条概率公理及其五大推论，并融入 Harvard Stat 110“石子世界”直觉。",
    "prerequisite": "集合记号：∪ 表示并集，∩ 表示交集，Aᶜ = Ω \\ A 表示补集，∅ 表示空集。互斥（Disjoint）指 A ∩ B = ∅。",
    "theorem": "概率空间 (Ω, P) 满足三条公理：① 非负性 P(A) ≥ 0；② 规范性 P(Ω) = 1；③ 可数可加性（两两互斥事件并的概率等于概率之和）。由此可推出补事件律、单调性、容斥原理与并集界：",
    "formula": "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)　｜　P(⋃ Aᵢ) ≤ ∑ P(Aᵢ)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          "∪"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "+"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          "∩"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "munderover",
          [
            "mo",
            "⋃"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mo",
              "="
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "msub",
          [
            "mi",
            "A"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "≤"
        ],
        [
          "munderover",
          [
            "mo",
            "∑"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mo",
              "="
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "A"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "在 MIT 6.041SC 连续飞镖盘 Ω = [0,1]×[0,1] 中，事件 {x + y ≤ 1/2} 是直角边长为 1/2 的三角形，其面积（即概率）为 (1/2)×(1/2)×(1/2) = 1/8；而在两枚四面体骰子的 16 个等可能有序对中，两数之和小于等于 4 的概率为 6/16 = 3/8。",
    "task": "仅利用 Kolmogorov 三条概率公理与基本集合拆解，严格证明：① P(∅) = 0；② 单调性（若 A ⊆ B 则 P(A) ≤ P(B)）；③ 容斥原理 P(A ∪ B) = P(A) + P(B) − P(A ∩ B)；④ 两事件并集界 P(A ∪ B) ≤ P(A) + P(B)。",
    "proof": [
      "空集概率：取 A = Ω、B = ∅，满足 Ω ∪ ∅ = Ω 且 Ω ∩ ∅ = ∅。由可加性与规范性得 1 = P(Ω) = P(Ω) + P(∅) = 1 + P(∅)，移项即得 P(∅) = 0。",
      "单调性：若 A ⊆ B，将 B 拆成互斥并 B = A ∪ (B \\ A)。由可加性得 P(B) = P(A) + P(B \\ A)；再由非负性公理 P(B \\ A) ≥ 0，立得 P(A) ≤ P(B)。",
      "容斥原理：先写互斥并 A ∪ B = A ∪ (B \\ A) 得 P(A ∪ B) = P(A) + P(B \\ A)；再写互斥并 B = (A ∩ B) ∪ (B \\ A) 得 P(B \\ A) = P(B) − P(A ∩ B)，代入即证 P(A ∪ B) = P(A) + P(B) − P(A ∩ B)。",
      "并集界：由非负性公理 P(A ∩ B) ≥ 0，在容斥等式右侧省去 −P(A ∩ B) 立得 P(A ∪ B) ≤ P(A) + P(B)。证毕 ∎"
    ],
    "limit": "失效边界：① 离散均匀公式 P(A) = |A|/|Ω| 仅在基本结果严格等可能时有效；② 可加性公理只适用于“可数”个互斥事件——在 [0,1] 上每个单点概率为 0，却不能对其不可数并集求和得出 0 = 1。",
    "quiz": [
      "已知 P(A) = 0.6、P(B) = 0.7，在不知道 A 与 B 是否独立的情况下，P(A ∩ B) 的最小可能值是多少？",
      [
        "0",
        "0.3",
        "0.42"
      ],
      1,
      "0.42 是假设独立时的值；若交集为 0，则并集将高达 1.3，违背规范性公理！",
      "利用 P(A ∪ B) = P(A) + P(B) − P(A ∩ B) ≤ 1 解出下界。",
      "P(A ∩ B) ≥ P(A) + P(B) − 1 = 0.6 + 0.7 − 1 = 0.3（Fréchet 下界）。"
    ],
    "source": [
      "MIT 6.041SC · Lecture 1（Probability Models and Axioms）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-1/"
    ]
  },
  {
    "id": "prob-02",
    "group": "概率论",
    "code": "L02",
    "partId": "prob-u1",
    "title": "条件概率与贝叶斯法则",
    "enTitle": "Conditioning and Bayes’ Rule",
    "lab": "bayes",
    "lead": "雷达发现真目标的检出率高达 99%，误报率仅 10%。可空域平时 95% 的时间都没有飞机，雷达响了之后，天上真有飞机的概率为何只有约 34%？",
    "goal": "完整掌握 MIT 6.041SC 第 2 讲的三大工具——条件概率与乘法法则、全概率定理、贝叶斯法则，并融入 MIT 18.05 Reading 3 概率树/面积图与 Stat 110 赔率形式及检察官谬误。",
    "prerequisite": "样本空间的划分 {A₁, …, Aₙ} 要求两两互斥（Aᵢ ∩ Aⱼ = ∅）且并集覆盖全空间（⋃ Aᵢ = Ω）。赔率定义 Odds(A) = P(A) / P(Aᶜ)。",
    "theorem": "当 P(B) > 0 时，条件概率 P(A | B) = P(A ∩ B)/P(B) 构成缩减样本空间 B 上的新概率律；结合划分 {Aᵢ} 得到全概率定理与贝叶斯法则：",
    "formula": "P(B) = ∑ P(Aᵢ)P(B | Aᵢ)　｜　P(Aᵢ | B) = P(Aᵢ)P(B | Aᵢ) / ∑ P(Aⱼ)P(B | Aⱼ)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "munderover",
          [
            "mo",
            "∑"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mo",
              "="
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "A"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          "∣"
        ],
        [
          "msub",
          [
            "mi",
            "A"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "A"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          "∣"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mi",
              "P"
            ],
            [
              "mo",
              "("
            ],
            [
              "msub",
              [
                "mi",
                "A"
              ],
              [
                "mi",
                "i"
              ]
            ],
            [
              "mo",
              ")"
            ],
            [
              "mi",
              "P"
            ],
            [
              "mo",
              "("
            ],
            [
              "mi",
              "B"
            ],
            [
              "mo",
              "∣"
            ],
            [
              "msub",
              [
                "mi",
                "A"
              ],
              [
                "mi",
                "i"
              ]
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "mrow",
            [
              "munderover",
              [
                "mo",
                "∑"
              ],
              [
                "mrow",
                [
                  "mi",
                  "j"
                ],
                [
                  "mo",
                  "="
                ],
                [
                  "mn",
                  "1"
                ]
              ],
              [
                "mi",
                "n"
              ]
            ],
            [
              "mi",
              "P"
            ],
            [
              "mo",
              "("
            ],
            [
              "msub",
              [
                "mi",
                "A"
              ],
              [
                "mi",
                "j"
              ]
            ],
            [
              "mo",
              ")"
            ],
            [
              "mi",
              "P"
            ],
            [
              "mo",
              "("
            ],
            [
              "mi",
              "B"
            ],
            [
              "mo",
              "∣"
            ],
            [
              "msub",
              [
                "mi",
                "A"
              ],
              [
                "mi",
                "j"
              ]
            ],
            [
              "mo",
              ")"
            ]
          ]
        ]
      ]
    ],
    "example": "MIT 6.041SC 雷达预警例题中：先验 P(A) = 0.05，检出率 P(B|A) = 0.99，误报率 P(B|Aᶜ) = 0.10。全概率给出总报警率 P(B) = 0.05×0.99 + 0.95×0.10 = 0.1445，故后验 P(A|B) = 0.0495 / 0.1445 ≈ 34.26%。",
    "task": "从样本空间划分与条件概率定义出发，严格证明：① 全概率定理；② 贝叶斯法则及其赔率形式 Odds(A | B) = [P(B|A)/P(B|Aᶜ)] · Odds(A)；③ 固定 B 后 P(· | B) 满足补集律 P(Aᶜ | B) = 1 − P(A | B)。",
    "proof": [
      "全概率定理：由划分覆盖性 B = B ∩ Ω = ⋃ᵢ (B ∩ Aᵢ)；由划分两两互斥性及可加性得 P(B) = ∑ᵢ P(B ∩ Aᵢ)；再用乘法法则替换每一项得 P(B) = ∑ᵢ P(Aᵢ)P(B | Aᵢ)。",
      "贝叶斯法则：由交集对称性 P(Aᵢ ∩ B) = P(Aᵢ)P(B | Aᵢ) = P(B)P(Aᵢ | B)，两边同除 P(B) > 0 并将分母按全概率展开即得贝叶斯法则。",
      "赔率形式：对二元划分 {A, Aᶜ} 分别写出 P(A|B) 与 P(Aᶜ|B)，两式相除约去公共分母 P(B)，立得 P(A|B)/P(Aᶜ|B) = [P(B|A)/P(B|Aᶜ)] · [P(A)/P(Aᶜ)]。",
      "条件补集律：因 (A ∩ B) 与 (Aᶜ ∩ B) 互斥且并集为 B，故 P(Aᶜ|B) = P(Aᶜ ∩ B)/P(B) = [P(B) − P(A ∩ B)]/P(B) = 1 − P(A|B)。证毕 ∎"
    ],
    "limit": "失效边界：① 切忌混淆 P(A|B) 与 P(B|A)（逆向条件谬误/检察官谬误）；② 条件概率要求分母 P(B) > 0；③ 全概率定理要求 {Aᵢ} 严格互斥且完备，缺漏或重叠都会算错总概率。",
    "quiz": [
      "接上文 MIT 6.041SC 雷达例题（P(A)=0.05，检出率 0.99，误报率 0.10），如果雷达没有报警（Bᶜ），空域漏掉真飞机的概率 P(A | Bᶜ) 约是多少？",
      [
        "0.06%",
        "1.0%",
        "5.0%"
      ],
      0,
      "1.0% 是给定有飞机时的漏报率 P(Bᶜ|A)，而非给定未报警时的后验概率！",
      "计算 P(A ∩ Bᶜ) = 0.05×0.01 = 0.0005，再除以 P(Bᶜ) = 1 − 0.1445 = 0.8555。",
      "P(A | Bᶜ) = 0.0005 / 0.8555 ≈ 0.000584 ≈ 0.06%！"
    ],
    "source": [
      "MIT 6.041SC · Lecture 2（Conditioning and Bayes’ Rule）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-2/"
    ]
  },
  {
    "id": "independence",
    "group": "概率论",
    "code": "L03",
    "partId": "prob-u1",
    "title": "独立性",
    "enTitle": "Independence",
    "lab": "extreme",
    "lead": "一台设备单日故障率只有 1%。同时监测 100 台独立设备，见到故障还算罕见吗？互斥事件、两两独立与条件独立又各自藏着什么陷阱？",
    "goal": "全面掌握 MIT 6.041SC 第 3 讲的两事件独立、条件独立、事件族相互独立以及串并联系统可靠度公式，并融合 MIT 18.05 Reading 3 §6 与 Stat 110 条件独立双反例。",
    "prerequisite": "德摩根律：(⋃ Aᵢ)ᶜ = ⋂ Aᵢᶜ。串联系统全通才工作（交集），并联系统至少一通即工作（并集）。",
    "theorem": "两事件 A、B 独立当且仅当 P(A ∩ B) = P(A)P(B)；事件族 A₁, …, Aₙ 相互独立要求任意子族交集概率均等于乘积。此时“至少发生一个事件”的精确概率为：",
    "formula": "P(A ∩ B) = P(A)P(B)　｜　P(⋃ Aᵢ) = 1 − ∏ (1 − pᵢ)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          "∩"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "munderover",
          [
            "mo",
            "⋃"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mo",
              "="
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "msub",
          [
            "mi",
            "A"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          "−"
        ],
        [
          "munderover",
          [
            "mo",
            "∏"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mo",
              "="
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          "−"
        ],
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "100 台独立设备每台单日故障率 1%，至少一台故障的概率为 1 − 0.99¹⁰⁰ ≈ 63.40%（远非 1%！）；同样，3 个可靠度为 90% 的部件并联，系统可靠度跃升至 1 − 0.1³ = 99.9%，而串联则降至 0.9³ = 72.9%。",
    "task": "① 证明若 A 与 B 独立，则 A 与 Bᶜ 也独立；② 由相互独立性严格证明“至少一次”公式 P(⋃ᵢ₌₁ⁿ Aᵢ) = 1 − ∏ᵢ₌₁ⁿ (1 − pᵢ)；③ 构造反例说明“两两独立”不能推出“相互独立”。",
    "proof": [
      "补事件独立性：将 A 拆为互斥并 A = (A ∩ B) ∪ (A ∩ Bᶜ)，得 P(A ∩ Bᶜ) = P(A) − P(A ∩ B) = P(A) − P(A)P(B) = P(A)(1 − P(B)) = P(A)P(Bᶜ)。",
      "归纳推广：对相互独立族 A₁, …, Aₙ，按上步逐个将 Aᵢ 替换为补事件 Aᵢᶜ，得 A₁ᶜ, …, Aₙᶜ 依然相互独立，故 P(⋂ Aᵢᶜ) = ∏ P(Aᵢᶜ) = ∏ (1 − pᵢ)。",
      "套用德摩根律与补集律：P(⋃ Aᵢ) = 1 − P((⋃ Aᵢ)ᶜ) = 1 − P(⋂ Aᵢᶜ) = 1 − ∏ (1 − pᵢ)。",
      "两两独立反例：连抛两次公平硬币，令 A={首次正}、B={次次正}、C={两次面相同}。三者两两交集概率均为 1/4 = (1/2)(1/2)，但 P(A ∩ B ∩ C) = P(HH) = 1/4 ≠ (1/2)³ = 1/8。证毕 ∎"
    ],
    "limit": "失效边界：① 互斥且正概率的事件绝不独立（反而是极度负相依）；② 无条件独立与条件独立互不蕴含；③ 金融市场中个股受共同宏观因子驱动，切忌把相关资产套进独立乘积公式！",
    "quiz": [
      "某服务器由 3 个相互独立的电源并联供电，单个电源故障率为 10%（只要至少 1 个电源正常即不断电）。整个供电系统断电的概率是多少？",
      [
        "0.1%",
        "27.1%",
        "30%"
      ],
      0,
      "27.1% 是“至少 1 个电源故障”的概率；并联系统只有在 3 个电源全部故障时才断电！",
      "计算 3 个独立电源同时故障的概率 0.1³。",
      "全部故障概率 = 0.1³ = 0.001 = 0.1%，供电可靠度高达 99.9%！"
    ],
    "source": [
      "MIT 6.041SC · Lecture 3（Independence）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-3/"
    ]
  },
  {
    "id": "prob-04",
    "group": "概率论",
    "code": "L04",
    "partId": "prob-u1",
    "title": "计数原理",
    "enTitle": "Counting",
    "lab": "combinatorics",
    "lead": "把 12 名工程师分成 3 人后端、4 人前端、5 人算法三个项目组，一共有多少种分法？为什么算完排列后往往还要除以阶乘？",
    "goal": "1:1 掌握 MIT 6.041SC 第 4 讲（Bertsekas §1.6）：计数基本乘法原理、k-排列、组合数、多组划分（多项式系数）与二项概率，并融入 Harvard Stat 110 故事证明法。",
    "prerequisite": "阶乘记号 n! = n(n−1)⋯1，约定 0! = 1。离散均匀概型下 P(A) = |A| / |Ω|。",
    "theorem": "由计数乘法原理导出 k-排列、组合数、多组划分多项式系数，并在 n 次独立伯努利试验中得到二项概率公式：",
    "formula": "C(n, k) = n! / [k!(n−k)!]　｜　n! / (n₁!n₂!⋯nᵣ!)　｜　P(k 次成功) = C(n, k) pᵏ(1−p)ⁿ⁻ᵏ",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "C"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "n"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "k"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mi",
              "n"
            ],
            [
              "mo",
              "!"
            ]
          ],
          [
            "mrow",
            [
              "mi",
              "k"
            ],
            [
              "mo",
              "!"
            ],
            [
              "mo",
              "("
            ],
            [
              "mi",
              "n"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "k"
            ],
            [
              "mo",
              ")"
            ],
            [
              "mo",
              "!"
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mi",
              "n"
            ],
            [
              "mo",
              "!"
            ]
          ],
          [
            "mrow",
            [
              "msub",
              [
                "mi",
                "n"
              ],
              [
                "mn",
                "1"
              ]
            ],
            [
              "mo",
              "!"
            ],
            [
              "msub",
              [
                "mi",
                "n"
              ],
              [
                "mn",
                "2"
              ]
            ],
            [
              "mo",
              "!"
            ],
            [
              "mo",
              "⋯"
            ],
            [
              "msub",
              [
                "mi",
                "n"
              ],
              [
                "mi",
                "r"
              ]
            ],
            [
              "mo",
              "!"
            ]
          ]
        ]
      ]
    ],
    "example": "把 12 人分成 3、4、5 人三组：总分法 = 12! / (3!4!5!) = 27,720 种；从 52 张牌抽 5 张，总组合数 C(52, 5) = 2,598,960；抛 10 次均匀硬币恰好 4 次正面的概率为 C(10, 4) (1/2)¹⁰ = 210/1024 ≈ 20.51%。",
    "task": "① 用“先选组合再排序”的双向计数法证明 C(n, k) = n! / [k!(n−k)!] 并推广至多项式划分系数；② 用 Harvard Stat 110 的故事证明法（不用阶乘展开）严格证明帕斯卡恒等式 C(n, k) = C(n−1, k−1) + C(n−1, k)。",
    "proof": [
      "组合数导出：构造全部 n!/(n−k)! 种有序 k-排列可分两步——先选出无序 k 元子集（C(n, k) 种），再对这 k 个元素全排列（k! 种）。由乘法原理 C(n, k) · k! = n!/(n−k)!，两边同除 k! 即得 C(n, k) = n! / [k!(n−k)!]。",
      "多项式划分：把 n 人依次分入 r 个带标签组（规模 n₁, …, nᵣ），总选法为 C(n, n₁) · C(n−n₁, n₂) ⋯ C(nᵣ, nᵣ)，分子分母相邻阶乘逐一约去，恰好化简为 n! / (n₁!n₂!⋯nᵣ!)。",
      "帕斯卡恒等式故事证明：从 n 人（含固定一人甲）中选 k 人委员会，共有 C(n, k) 种。按甲是否入选分互斥两类：① 甲入选，需从其余 n−1 人中再选 k−1 人，有 C(n−1, k−1) 种；② 甲不入选，需从其余 n−1 人中选 k 人，有 C(n−1, k) 种。两类求和立得 C(n, k) = C(n−1, k−1) + C(n−1, k)。证毕 ∎"
    ],
    "limit": "失效边界：① 多项式划分要求各组“带有明确标签”（甲组/乙组/丙组）；若把 4 人平分成两个“无标签”小组，还必须再除以 2!（否则 {AB}|{CD} 与 {CD}|{AB} 会被重复计两次！）；② 用乘法原理前须核查后续阶段的选择数是否与前序具体选法无关。",
    "quiz": [
      "将 6 名不同选手分成两支各 3 人的“无区分标签”队伍进行内部对抗赛，共有多少种分队方案？",
      [
        "C(6, 3) = 20 种",
        "C(6, 3) / 2 = 10 种",
        "6! = 720 种"
      ],
      1,
      "直接算 C(6, 3) = 20 把“甲队 {1,2,3} vs 乙队 {4,5,6}”和“甲队 {4,5,6} vs 乙队 {1,2,3}”重复算了两次！",
      "无标签等规模分组需要除以相同规模组数的阶乘 2!。",
      "20 / 2! = 10 种。"
    ],
    "source": [
      "MIT 6.041SC · Lecture 4（Counting）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-4/"
    ]
  },
  {
    "id": "prob-05",
    "group": "概率论",
    "code": "L05",
    "partId": "prob-u1",
    "title": "离散随机变量、质量函数与期望",
    "enTitle": "Discrete Random Variables; Probability Mass Functions; Expectations",
    "lab": "discrete",
    "lead": "把 100 位宾客的帽子完全随机发还，平均有几个人能恰好拿回自己的帽子？为什么算 E[X²] 时绝对不能直接把 (E[X])² 拿来当答案？",
    "goal": "1:1 掌握 MIT 6.041SC 第 5 讲（Bertsekas §2.1–2.4）：随机变量函数定义、PMF、期望、期望值法则（LOTUS）、线性变换与方差，并融入 Stat 110 指示变量法。",
    "prerequisite": "离散概率律与有限/可数求和 ∑。随机变量 X: Ω → ℝ 是从样本空间到实数的函数。",
    "theorem": "离散随机变量的期望满足 LOTUS 法则 E[g(X)] = ∑ g(x)p_X(x) 与一般线性性（无需独立），方差满足快捷计算公式与平方缩放律：",
    "formula": "E[g(X)] = ∑ g(x)p_X(x)　｜　Var(X) = E[X²] − (E[X])²　｜　Var(aX + b) = a²Var(X)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mi",
          "g"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "X"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          "="
        ],
        [
          "munder",
          [
            "mo",
            "∑"
          ],
          [
            "mi",
            "x"
          ]
        ],
        [
          "mi",
          "g"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mi",
            "X"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Var"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "X"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "msup",
          [
            "mi",
            "X"
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          "−"
        ],
        [
          "msup",
          [
            "mrow",
            [
              "mo",
              "("
            ],
            [
              "mi",
              "E"
            ],
            [
              "mo",
              "["
            ],
            [
              "mi",
              "X"
            ],
            [
              "mo",
              "]"
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "mn",
            "2"
          ]
        ]
      ]
    ],
    "example": "伯努利变量 X ~ Bern(p) 有 E[X] = p，E[X²] = p（因 0²=0, 1²=1），故 Var(X) = p − p² = p(1−p)。而随机发还 n 顶帽子时，设指示变量 Iᵢ 表示第 i 人匹配，虽高度相依，由期望线性性立得 E[∑ Iᵢ] = n·(1/n) = 1！",
    "task": "① 从定义 Var(X) = E[(X − μ)²] 严格证明快捷公式 Var(X) = E[X²] − μ² 与线性变换律 Var(aX + b) = a²Var(X)；② 用 Jensen/方差非负性证明 E[X²] ≥ (E[X])² 并指出取等条件。",
    "proof": [
      "记 μ = E[X]。由期望值法则与线性性展开：Var(X) = E[X² − 2μX + μ²] = E[X²] − 2μE[X] + μ² = E[X²] − 2μ² + μ² = E[X²] − μ²。",
      "对 Y = aX + b，其均值 E[Y] = aμ + b，故 Y − E[Y] = a(X − μ)。平方取期望得 Var(aX + b) = E[a²(X − μ)²] = a²Var(X)（平移常数 b 完全抵消）。",
      "由于 (X − μ)² ≥ 0 恒成立，其期望 Var(X) ≥ 0，移项立得 E[X²] ≥ (E[X])²。",
      "取等条件：Var(X) = 0 当且仅当 ∑ (x − μ)² p_X(x) = 0，即对一切满足 p_X(x) > 0 的点皆有 x = μ（X 以概率 1 取常数 μ）。证毕 ∎"
    ],
    "limit": "失效边界：① 切勿对非线性函数套用 E[g(X)] = g(E[X])（例如 E[1/X] ≠ 1/E[X]，E[X²] ≠ (E[X])²）；② 期望线性性不要求独立，但方差可加性 Var(X+Y) = Var(X)+Var(Y) 对相依变量一般失效；③ 存在期望发散的离散变量（如圣彼得堡赌局）。",
    "quiz": [
      "已知随机变量 X 满足 E[X] = 2、Var(X) = 5，令 Y = 3X − 4。则 E[Y] 与 E[X²] 分别是多少？",
      [
        "2 与 9",
        "2 与 4",
        "6 与 9"
      ],
      0,
      "E[X²] = Var(X) + (E[X])² = 5 + 4 = 9，绝不等于 (E[X])² = 4！",
      "分别使用 E[aX+b] = aE[X]+b 与 E[X²] = Var(X) + (E[X])²。",
      "E[Y] = 3×2 − 4 = 2；E[X²] = 5 + 2² = 9。"
    ],
    "source": [
      "MIT 6.041SC · Lecture 5（Discrete Random Variables; PMFs; Expectations）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-5/"
    ]
  },
  {
    "id": "prob-06",
    "group": "概率论",
    "code": "L06",
    "partId": "prob-u1",
    "title": "离散随机变量实例与联合 PMF",
    "enTitle": "Discrete Random Variable Examples; Joint PMFs",
    "lab": "joint",
    "lead": "抛一枚正面概率为 p 的硬币，平均要抛多少次才能见到第一个正面？不求导、不算无穷级数，怎样用“无记忆性 + 全期望定理”两行直接秒杀？",
    "goal": "1:1 掌握 MIT 6.041SC 第 6 讲（Bertsekas §2.4–2.5）：条件 PMF、几何分布无记忆性、全期望定理、二维联合与边缘 PMF，并补充 MIT 18.05 泊松分布与二项极限近似。",
    "prerequisite": "第 2 讲的全概率划分与第 5 讲的 PMF 与期望。",
    "theorem": "按样本空间划分 {Aᵢ} 可得全期望定理 E[X] = ∑ P(Aᵢ)E[X | Aᵢ]；联合离散随机变量 (X, Y) 由联合 PMF 刻画，沿另一维求和即得边缘 PMF：",
    "formula": "E[X] = ∑ P(Aᵢ)E[X | Aᵢ]　｜　p_X(x) = ∑_y p_{X,Y}(x, y)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mi",
          "X"
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          "="
        ],
        [
          "munderover",
          [
            "mo",
            "∑"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mo",
              "="
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "A"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mi",
          "X"
        ],
        [
          "mo",
          "∣"
        ],
        [
          "msub",
          [
            "mi",
            "A"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          "]"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mi",
            "X"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "munder",
          [
            "mo",
            "∑"
          ],
          [
            "mi",
            "y"
          ]
        ],
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mrow",
            [
              "mi",
              "X"
            ],
            [
              "mo",
              ","
            ],
            [
              "mi",
              "Y"
            ]
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "对 Geometric(p)（首次成功所需总次数）：按首次结果划分为“成功（p）”与“失败（1−p）”，由全期望与无记忆性得 E[X] = p·1 + (1−p)(1 + E[X]) ⇒ p·E[X] = 1 ⇒ E[X] = 1/p！例如掷骰子等到首次出 6 平均需 6 次。",
    "task": "① 证明几何分布 Geometric(p) 满足离散无记忆性 P(X > m + k | X > m) = P(X > k)；② 结合无记忆性与全期望定理严格推导 E[X] = 1/p；③ 证明由联合 PMF 沿 y 求和必然还原边缘 PMF p_X(x)。",
    "proof": [
      "几何尾概率：事件 {X > k} 等价于前 k 次全部失败，故 P(X > k) = (1 − p)ᵏ。",
      "离散无记忆性：因 {X > m + k} ⊆ {X > m}，故 P(X > m + k | X > m) = P(X > m + k) / P(X > m) = (1 − p)ᵐ⁺ᵏ / (1 − p)ᵐ = (1 − p)ᵏ = P(X > k)。",
      "全期望秒解 E[X]：按首次成功与否划分，E[X | 首成功] = 1；由无记忆性，首次失败后剩余次数仍服从 Geometric(p)，故 E[X | 首失败] = 1 + E[X]。代入全期望 E[X] = p·1 + (1−p)(1 + E[X]) = 1 + (1−p)E[X]，移项得 p·E[X] = 1 ⇒ E[X] = 1/p。",
      "边缘求和：固定 x，事件 {X = x} 可拆成两两互斥事件 ⋃_y {X = x, Y = y}，由可数可加性直接得 p_X(x) = P(X = x) = ∑_y P(X = x, Y = y) = ∑_y p_{X,Y}(x, y)。证毕 ∎"
    ],
    "limit": "失效边界：① 仅知道两个边缘 PMF p_X 与 p_Y 绝无法唯一还原联合 PMF p_{X,Y}（除非额外已知 X 与 Y 独立）；② 用泊松分布 Poisson(np) 近似二项分布 Bin(n, p) 仅在 n 较大且 p 很小时精确（如 n ≥ 20, p ≤ 0.05），若 p = 0.5 则二项方差 np(1−p) 仅为泊松方差 np 的一半！",
    "quiz": [
      "连续抛一枚正面概率 p = 0.2 的偏心硬币，已经连出 10 次反面了。按几何分布的无记忆性，从第 11 次起“还需要再抛几次”才能见到首个正面的条件期望是？",
      [
        "5 次",
        "15 次",
        "1 次"
      ],
      0,
      "已经抛过的 10 次反面不会“攒运气”，硬币没有任何记忆！",
      "运用离散无记忆性：剩余等待次数 X − 10 | (X > 10) 仍服从 Geometric(0.2)。",
      "E[剩余次数] = 1 / 0.2 = 5 次（总次数期望 10 + 5 = 15 次，但题目问的是“还需要再抛几次”！）。"
    ],
    "source": [
      "MIT 6.041SC · Lecture 6（Discrete Random Variable Examples; Joint PMFs）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-6/"
    ]
  },
  {
    "id": "prob-07",
    "group": "概率论",
    "code": "L07",
    "partId": "prob-u1",
    "title": "多个离散随机变量",
    "enTitle": "Multiple Discrete Random Variables",
    "lab": "joint",
    "lead": "把 100 位宾客的帽子随机发还，期望有 1 人拿对；那匹配人数的方差到底随人数暴涨，还是永远卡在一个常数？为什么把民调抽样误差砍半，样本量必须翻 4 倍？",
    "goal": "1:1 掌握 MIT 6.041SC 第 7 讲（Bertsekas §2.5–2.7）：多变量函数期望（二维 LOTUS）、离散随机变量独立性、独立和与差的方差、抽样均值误差律与帽子匹配方差，并融入 Stat 110 Ch. 7 多项分布直觉。",
    "prerequisite": "第 6 讲的联合 PMF、边缘 PMF 与条件 PMF，以及第 5 讲的期望线性性与方差定义。",
    "theorem": "两离散随机变量独立当且仅当联合 PMF 处处分解为边缘乘积；独立时乘积期望可拆且和/差的方差相加，由此立得独立同分布样本均值 Mₙ 的方差衰减律：",
    "formula": "p_{X,Y}(x, y) = p_X(x)p_Y(y)　｜　Var(∑ Xᵢ) = ∑ Var(Xᵢ)　｜　Var(Mₙ) = σ² / n",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mrow",
            [
              "mi",
              "X"
            ],
            [
              "mo",
              ","
            ],
            [
              "mi",
              "Y"
            ]
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mi",
            "X"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mi",
            "Y"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Var"
        ],
        [
          "mo",
          "("
        ],
        [
          "munderover",
          [
            "mo",
            "∑"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mo",
              "="
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "msub",
          [
            "mi",
            "X"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "munderover",
          [
            "mo",
            "∑"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mo",
              "="
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mtext",
          "Var"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "X"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Var"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "M"
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "msup",
            [
              "mi",
              "σ"
            ],
            [
              "mn",
              "2"
            ]
          ],
          [
            "mi",
            "n"
          ]
        ]
      ]
    ],
    "example": "若 X, Y 独立且 Var(X)=4、Var(Y)=9，则 Var(2X − Y + 5) = 2²×4 + (−1)²×9 = 25（相减照样加大方差！）。而在 n ≥ 2 人的帽子匹配问题中，各指示变量相依，直接展开 E[X²] = n·(1/n) + n(n−1)·[1/(n(n−1))] = 2，得 Var(X) = 2 − 1² = 1！",
    "task": "① 由独立性定义 p_{X,Y}(x,y) = p_X(x)p_Y(y) 严格证明 E[XY] = E[X]E[Y] 与 Var(X + Y) = Var(X) + Var(Y)；② 证明 i.i.d. 样本均值 Mₙ = (X₁+⋯+Xₙ)/n 满足 E[Mₙ] = μ 且 SD(Mₙ) = σ/√n；③ 严格推导 n ≥ 2 顶帽子匹配数 X 的精确方差 Var(X) = 1。",
    "proof": [
      "乘积期望拆分：由二维 LOTUS 与独立性，E[XY] = ∑_x ∑_y xy p_X(x)p_Y(y) = (∑_x x p_X(x))(∑_y y p_Y(y)) = E[X]E[Y]。",
      "独立和方差：设 X̃ = X − E[X]、Ỹ = Y − E[Y]（均值皆 0 且仍独立）。展开 Var(X+Y) = E[(X̃ + Ỹ)²] = E[X̃²] + 2E[X̃Ỹ] + E[Ỹ²] = Var(X) + 2E[X̃]E[Ỹ] + Var(Y) = Var(X) + Var(Y)。",
      "样本均值误差律：由期望线性性 E[Mₙ] = (1/n)∑ μ = μ；由独立方差可加性与平方缩放律，Var(Mₙ) = (1/n²)∑ σ² = σ²/n，开方得 SD(Mₙ) = σ/√n。",
      "帽子问题方差：写 X = ∑ᵢ₌₁ⁿ Iᵢ，因 Iᵢ² = Iᵢ 得 ∑ E[Iᵢ²] = n(1/n) = 1；对 n(n−1) 个有序对 i ≠ j，P(Iᵢ=1, Iⱼ=1) = (1/n)·[1/(n−1)]，故交叉和 ∑_{i≠j} E[IᵢIⱼ] = n(n−1)/[n(n−1)] = 1。综上 E[X²] = 2，Var(X) = 2 − 1² = 1。证毕 ∎"
    ],
    "limit": "失效边界：① 期望线性性永远不要求独立，但 Var(X+Y)=Var(X)+Var(Y) 离开独立（或零协方差）即失效；② E[XY] = E[X]E[Y] 是独立的必要条件而非充分条件；③ 多项分布中各类计数受总和固定约束，必然彼此负相关而非独立！",
    "quiz": [
      "已知独立随机变量 X、Y 满足 Var(X) = 4、Var(Y) = 9。那么差值 Z = X − Y 的方差 Var(X − Y) 是多少？",
      [
        "5",
        "13",
        "−5"
      ],
      1,
      "方差永远非负，且负号在平方缩放时变成 (−1)² = +1，两个独立噪声相减只会让不确定性叠加！",
      "把 X − Y 写成 1·X + (−1)·Y，再套用 Var(aX + bY) = a²Var(X) + b²Var(Y)。",
      "Var(X − Y) = 1²·4 + (−1)²·9 = 4 + 9 = 13！"
    ],
    "source": [
      "MIT 6.041SC · Lecture 7（Multiple Discrete Random Variables）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-i/lecture-7/"
    ]
  },
  {
    "id": "prob-08",
    "group": "概率论",
    "code": "L08",
    "partId": "prob-u2",
    "title": "连续随机变量",
    "enTitle": "Continuous Random Variables",
    "lab": "continuous",
    "lead": "电子元件寿命服从指数分布，已经无故障运行了 500 小时，它接下来再撑 100 小时的概率会变小吗？概率密度函数 f_X(x) 能不能取值等于 5？",
    "goal": "1:1 掌握 MIT 6.041SC 第 8 讲（Bertsekas §3.1–3.3）：概率密度函数 PDF、累积分布函数 CDF、连续期望与方差、均匀/指数/正态三大核心分布及标准化，并融入 Stat 110 Ch. 5 均匀分布普适性定理。",
    "prerequisite": "一元微积分（定积分、分部积分、变上限求导）与第 5–6 讲离散分布基础。",
    "theorem": "连续随机变量由非负且总积分为 1 的 PDF f_X(x) 刻画，CDF F_X(x) = ∫₋∞ˣ f_X(t)dt；正态分布 N(μ, σ²) 通过标准化 Z = (X−μ)/σ 统一归约至标准正态 Φ(z)：",
    "formula": "P(a ≤ X ≤ b) = ∫_a^b f_X(x) dx = F_X(b) − F_X(a)　｜　Z = (X − μ) / σ ~ N(0, 1)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          "≤"
        ],
        [
          "mi",
          "X"
        ],
        [
          "mo",
          "≤"
        ],
        [
          "mi",
          "b"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "munderover",
          [
            "mo",
            "∫"
          ],
          [
            "mi",
            "a"
          ],
          [
            "mi",
            "b"
          ]
        ],
        [
          "msub",
          [
            "mi",
            "f"
          ],
          [
            "mi",
            "X"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mi",
          "d"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "="
        ],
        [
          "msub",
          [
            "mi",
            "F"
          ],
          [
            "mi",
            "X"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "b"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "−"
        ],
        [
          "msub",
          [
            "mi",
            "F"
          ],
          [
            "mi",
            "X"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "Z"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mi",
              "X"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "μ"
            ]
          ],
          [
            "mi",
            "σ"
          ]
        ],
        [
          "mo",
          "~"
        ],
        [
          "mi",
          "N"
        ],
        [
          "mo",
          "("
        ],
        [
          "mn",
          "0"
        ],
        [
          "mo",
          ","
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "Uniform(0, 0.2) 的密度恒为 f(x) = 5 > 1（合法！面积 5×0.2 = 1）。对 Exp(λ=0.5)，生存函数 P(T > t) = e⁻⁰·⁵ᵗ，已工作 3 小时后再工作超 2 小时的概率仍是 e⁻¹ ≈ 36.8%；对 N(70, 25)，σ = 5，故 P(X ≤ 80) = Φ((80−70)/5) = Φ(2) ≈ 97.72%。",
    "task": "① 证明指数分布 Exp(λ) 满足连续无记忆性 P(T > s + t | T > s) = P(T > t)，并用分部积分推导 E[T] = 1/λ；② 证明若 U ~ Unif(0, 1) 且 F 连续严格递增，则 X = F⁻¹(U) 精确具有 CDF F（Stat 110 均匀分布普适性）。",
    "proof": [
      "指数生存函数：对任意 t ≥ 0，P(T > t) = ∫_t^∞ λe⁻λˣ dx = [−e⁻λˣ]_t^∞ = e⁻λᵗ。",
      "连续无记忆性：因 {T > s + t} ⊆ {T > s}，故 P(T > s + t | T > s) = P(T > s + t)/P(T > s) = e⁻λ⁽ˢ⁺ᵗ⁾ / e⁻λˢ = e⁻λᵗ = P(T > t)。",
      "指数期望推导：由分部积分 E[T] = ∫₀^∞ x·λe⁻λˣ dx = [−x e⁻λˣ]₀^∞ + ∫₀^∞ e⁻λˣ dx = 0 + [−(1/λ)e⁻λˣ]₀^∞ = 1/λ。",
      "均匀分布普适性：因 F 严格递增，事件 {F⁻¹(U) ≤ x} 严格等价于 {U ≤ F(x)}；而 F(x) ∈ [0, 1] 且 U ~ Unif(0, 1)，故 P(X ≤ x) = P(U ≤ F(x)) = F(x)。证毕 ∎"
    ],
    "limit": "失效边界：① 切忌把 PDF 值 f_X(x) 当成单点概率 P(X = x)——连续变量任意单点概率恒为 0，而 f_X(x) 甚至可以无界（如 x⁻¹/²/2 在 (0,1]）；② N(μ, σ²) 的第二参数是方差 σ² 而非标准差 σ；③ 并非所有连续分布都存在有限均值（如柯西分布）。",
    "quiz": [
      "设连续随机变量 X ~ Uniform(0, 0.25)。那么在 x = 0.1 处，密度值 f_X(0.1) 与单点概率 P(X = 0.1) 分别是？",
      [
        "f_X(0.1) = 4，P(X = 0.1) = 0",
        "f_X(0.1) = 0.25，P(X = 0.1) = 0.25",
        "密度不能大于 1，所以该分布不合法"
      ],
      0,
      "PDF 是“单位长度上的概率密度”，只要非负且总面积为 1，密度完全可以大于 1！",
      "计算 1 / (b − a) 得到密度，连续变量任意单点积分宽度为 0。",
      "f_X(0.1) = 1 / 0.25 = 4，而单点概率 P(X = 0.1) = 0。"
    ],
    "source": [
      "MIT 6.041SC · Lecture 8（Continuous Random Variables）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-8/"
    ]
  },
  {
    "id": "prob-09",
    "group": "概率论",
    "code": "L09",
    "partId": "prob-u2",
    "title": "多个连续随机变量",
    "enTitle": "Multiple Continuous Random Variables",
    "lab": "buffon-joint",
    "lead": "把一根长度 l 的细针随意抛在间距 d 的平行地板缝上，为什么统计针压到缝的频率竟能算出圆周率 π？为什么三角形上的“常数均匀密度”绝不独立？",
    "goal": "1:1 掌握 MIT 6.041SC 第 9 讲（Bertsekas §3.4–3.5）：联合 PDF、边缘 PDF、条件 PDF、连续独立性、罗密欧与朱丽叶问题与布丰投针，并融入 MIT 18.05 Reading 7 三维截面可视化。",
    "prerequisite": "多元微积分（二重积分、积分上下限确定）与第 8 讲单变量 PDF/CDF。",
    "theorem": "联合连续变量 (X, Y) 的概率为联合 PDF 曲面下体积；沿一维积出边缘 PDF，做竖直切片归一化得条件 PDF；独立性要求联合 PDF 处处等于边缘之积（含矩形支集）：",
    "formula": "f_X(x) = ∫ f_{X,Y}(x, y) dy　｜　f_{X|Y}(x|y) = f_{X,Y}(x, y) / f_Y(y)　｜　P_Buffon = 2l / (πd)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "f"
          ],
          [
            "mi",
            "X"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "munderover",
          [
            "mo",
            "∫"
          ],
          [
            "mrow",
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "∞"
            ]
          ],
          [
            "mi",
            "∞"
          ]
        ],
        [
          "msub",
          [
            "mi",
            "f"
          ],
          [
            "mrow",
            [
              "mi",
              "X"
            ],
            [
              "mo",
              ","
            ],
            [
              "mi",
              "Y"
            ]
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mi",
          "d"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mi",
            "f"
          ],
          [
            "mrow",
            [
              "mi",
              "X"
            ],
            [
              "mo",
              "|"
            ],
            [
              "mi",
              "Y"
            ]
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "∣"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "msub",
              [
                "mi",
                "f"
              ],
              [
                "mrow",
                [
                  "mi",
                  "X"
                ],
                [
                  "mo",
                  ","
                ],
                [
                  "mi",
                  "Y"
                ]
              ]
            ],
            [
              "mo",
              "("
            ],
            [
              "mi",
              "x"
            ],
            [
              "mo",
              ","
            ],
            [
              "mi",
              "y"
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "mrow",
            [
              "msub",
              [
                "mi",
                "f"
              ],
              [
                "mi",
                "Y"
              ]
            ],
            [
              "mo",
              "("
            ],
            [
              "mi",
              "y"
            ],
            [
              "mo",
              ")"
            ]
          ]
        ]
      ]
    ],
    "example": "在三角形 0 ≤ x ≤ y ≤ 1 上均匀分布（f_{X,Y}=2）：固定 x 后 y ∈ [x, 1]，积得边缘 f_X(x) = 2(1−x)，条件分布 Y|(X=x) ~ Unif(x, 1)，明显依赖 x 故不独立！在布丰投针（l ≤ d）中，X ~ Unif(0, d/2) 与 Θ ~ Unif(0, π/2) 独立，在矩形支集上积分得 P(相交) = 2l / (πd)。",
    "task": "① 对布丰投针问题（l ≤ d），建立中点距离 X 与锐角 Θ 的联合 PDF 并用二重积分严格推导相交概率 2l / (πd)；② 对三角形 0 ≤ x ≤ y ≤ 1 上的均匀分布，求边缘 f_X(x)、条件 f_{Y|X}(y|x) 与 E[Y|X=x] 并证明 X 与 Y 不独立。",
    "proof": [
      "布丰建模：针中点到最近缝距 X ~ Unif(0, d/2) 与夹角 Θ ~ Unif(0, π/2) 独立，矩形支集 [0, d/2]×[0, π/2] 面积 πd/4，故联合密度 f_{X,Θ}(x, θ) = 4/(πd)。",
      "相交积分：针压缝当且仅当 X ≤ (l/2)sin Θ（因 l ≤ d 恒有 (l/2)sin θ ≤ d/2）。积分得 P = ∫₀^(π/2) ∫₀^((l/2)sin θ) [4/(πd)] dx dθ = [2l/(πd)] ∫₀^(π/2) sin θ dθ = [2l/(πd)] [−cos θ]₀^(π/2) = 2l/(πd)。",
      "三角形边缘与条件：面积 1/2 ⇒ f_{X,Y}(x, y) = 2（0 ≤ x ≤ y ≤ 1）。对固定 x ∈ [0, 1]，f_X(x) = ∫_x^1 2 dy = 2(1−x)，f_{Y|X}(y|x) = 2 / [2(1−x)] = 1/(1−x)，即 Y|(X=x) ~ Unif(x, 1)，故 E[Y|X=x] = (x+1)/2。",
      "不独立证明：对称地 f_Y(y) = 2y，取点 (0.8, 0.2) 得 f_{X,Y}(0.8, 0.2) = 0 ≠ f_X(0.8)f_Y(0.2) = 0.4×0.4 = 0.16，证毕 ∎"
    ],
    "limit": "失效边界：① 切勿看到 f_{X,Y}(x, y) = c（常数）就误判独立——非矩形支集（三角形、圆盘）必然破坏独立性！② 求边缘积分时，上下限必须按支集几何边界随另一变量动态变化；③ 布丰公式 2l/(πd) 要求短针条件 l ≤ d，若 l > d 积分上限会在 d/2 处截断。",
    "quiz": [
      "点 (X, Y) 在单位圆盘 {x² + y² ≤ 1} 内服从二维均匀分布（常数密度 f_{X,Y} = 1/π）。X 与 Y 是否相互独立？",
      [
        "独立，因为联合密度是常数，不含 x·y 交叉项",
        "不独立，因为支集是圆盘而非矩形——知道 X = 0.99 立刻压缩了 Y 的可能区间",
        "仅当 X = 0 时独立"
      ],
      1,
      "独立性必须在整个 ℝ² 平面上验证 f_{X,Y}(x,y) = f_X(x)f_Y(y)，圆盘支集自带指示函数 1_{x²+y²≤1} 无法拆开！",
      "看看如果已知 X = 0.99，Y 的取值范围还是 [−1, 1] 吗？",
      "圆盘支集不是笛卡尔矩形：已知 X = 0.99 时 |Y| ≤ √(1 − 0.99²) ≈ 0.141，条件分布剧烈收缩，绝不独立！"
    ],
    "source": [
      "MIT 6.041SC · Lecture 9（Multiple Continuous Random Variables）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-9/"
    ]
  },
  {
    "id": "prob-10",
    "group": "概率论",
    "code": "L10",
    "partId": "prob-u2",
    "title": "连续贝叶斯法则与导出分布",
    "enTitle": "Continuous Bayes’ Rule; Derived Distributions",
    "lab": "derived-dist",
    "lead": "汽车以 [30, 60] km/h 内的均匀随机速度驶过 120 公里，到达时间为什么不再均匀分布？为什么求 Y = X² 的密度时，直接套单调雅可比公式会漏掉一半概率？",
    "goal": "1:1 掌握 MIT 6.041SC 第 10 讲（Bertsekas §3.5 & §4.1）：离散/连续全四种贝叶斯法则、导出分布 Y = g(X) 通用两步 CDF 法、单调雅可比换元与非单调变换，并融入 Stat 110 Ch. 8 Beta–Gamma 联系。",
    "prerequisite": "第 2 讲贝叶斯法则、第 8–9 讲 PDF/CDF 及微积分链式求导法则。",
    "theorem": "贝叶斯更新通用于全部四种离散/连续组合（后验 ∝ 先验 × 似然）；对变换 Y = g(X)，两步法先求 CDF F_Y(y) = P(g(X) ≤ y) 再求导；单调可微时归结为雅可比公式：",
    "formula": "f_{X|Y}(x|y) ∝ f_X(x) f_{Y|X}(y|x)　｜　f_Y(y) = f_X(h(y)) · |dh/dy|",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "f"
          ],
          [
            "mrow",
            [
              "mi",
              "X"
            ],
            [
              "mo",
              "|"
            ],
            [
              "mi",
              "Y"
            ]
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "∣"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "msub",
              [
                "mi",
                "f"
              ],
              [
                "mi",
                "X"
              ]
            ],
            [
              "mo",
              "("
            ],
            [
              "mi",
              "x"
            ],
            [
              "mo",
              ")"
            ],
            [
              "msub",
              [
                "mi",
                "f"
              ],
              [
                "mrow",
                [
                  "mi",
                  "Y"
                ],
                [
                  "mo",
                  "|"
                ],
                [
                  "mi",
                  "X"
                ]
              ]
            ],
            [
              "mo",
              "("
            ],
            [
              "mi",
              "y"
            ],
            [
              "mo",
              "∣"
            ],
            [
              "mi",
              "x"
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "mrow",
            [
              "msub",
              [
                "mi",
                "f"
              ],
              [
                "mi",
                "Y"
              ]
            ],
            [
              "mo",
              "("
            ],
            [
              "mi",
              "y"
            ],
            [
              "mo",
              ")"
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mi",
            "f"
          ],
          [
            "mi",
            "Y"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "msub",
          [
            "mi",
            "f"
          ],
          [
            "mi",
            "X"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "h"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "⋅"
        ],
        [
          "mo",
          "|"
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mi",
              "d"
            ],
            [
              "mi",
              "h"
            ]
          ],
          [
            "mrow",
            [
              "mi",
              "d"
            ],
            [
              "mi",
              "y"
            ]
          ]
        ],
        [
          "mo",
          "|"
        ]
      ]
    ],
    "example": "若速度 V ~ Unif(30, 60) km/h，行程时间 T = 120/V ∈ [2, 4] h 的逆函数 v = 120/t，雅可比 |dv/dt| = 120/t²，故 f_T(t) = (1/30)(120/t²) = 4/t²（左高右低！）。若 X ~ Unif(−2, 2)，Y = X² 有正负双分支，f_Y(y) = [f_X(√y) + f_X(−√y)] / (2√y) = 1/(4√y)（0 < y < 4）。",
    "task": "① 用两步 CDF 法严格推导单调递增/递减变换的统一雅可比公式 f_Y(y) = f_X(h(y))|dh/dy|；② 用两步 CDF 法推导非单调变换 Y = X² 的密度公式；③ 用混合贝叶斯推导 P ~ Unif(0,1) 连抛 3 次全正后的后验密度与后验均值。",
    "proof": [
      "单调递增情形（h′(y) > 0）：F_Y(y) = P(g(X) ≤ y) = P(X ≤ h(y)) = F_X(h(y))，链式求导得 f_Y(y) = f_X(h(y)) h′(y) = f_X(h(y))|dh/dy|。",
      "单调递减情形（h′(y) < 0）：不等号反转得 F_Y(y) = P(X ≥ h(y)) = 1 − F_X(h(y))，求导得 f_Y(y) = −f_X(h(y)) h′(y) = f_X(h(y))|dh/dy|（绝对值优雅统一两类单调情形）。",
      "非单调平方 Y = X²：对 y > 0，F_Y(y) = P(−√y ≤ X ≤ √y) = F_X(√y) − F_X(−√y)；求导并注意对 −√y 求导负负得正，得 f_Y(y) = [f_X(√y) + f_X(−√y)] / (2√y)。",
      "混合贝叶斯：先验 f_P(p) = 1（0 ≤ p ≤ 1），似然 p_{K|P}(3|p) = p³。分母 ∫₀¹ p³ dp = 1/4，故后验 f_{P|K}(p|3) = 4p³，后验均值 E[P|K=3] = ∫₀¹ 4p⁴ dp = 4/5 = 0.8。证毕 ∎"
    ],
    "limit": "失效边界：① 千万不可漏掉雅可比因子 |dh/dy| 直接写 f_Y(y) = f_X(h(y))（总积分不再为 1！）；② 对非单调函数（如 X²、|X|、sin X）绝不可盲目套单分支公式，务必回归通用两步 CDF 法；③ 写出新 PDF 时必须明确标注 y 的有效支集区间。",
    "quiz": [
      "设 X ~ Exponential(λ = 2)（f_X(x) = 2e⁻²ˣ, x ≥ 0），作缩放变换 Y = 4X。则 Y 在 y = 0 处的密度值 f_Y(0) 是多少？",
      [
        "8",
        "2",
        "0.5"
      ],
      2,
      "把随机变量拉宽 4 倍后，同样的总概率质量被摊薄到了 4 倍宽的区间上，密度必须缩小 4 倍！",
      "套用线性变换公式 f_Y(y) = (1/|a|) f_X(y/a)。",
      "f_Y(y) = (1/4)·2e⁻²⁽ʸ/⁴⁾ = 0.5 e⁻⁰·⁵ʸ，故 f_Y(0) = 0.5（即 Y ~ Exp(0.5)）。"
    ],
    "source": [
      "MIT 6.041SC · Lecture 10（Continuous Bayes’ Rule; Derived Distributions）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-10/"
    ]
  },
  {
    "id": "prob-11",
    "group": "概率论",
    "code": "L11",
    "partId": "prob-u2",
    "title": "导出分布、卷积、协方差与相关系数",
    "enTitle": "Derived Distributions; Convolution; Covariance and Correlation",
    "lab": "convolution",
    "lead": "两个独立的 [0, 1] 均匀变量相加，为什么密度从方波变成了三角形？若 Y = X² 由 X 完全决定，为何皮尔逊相关系数竟然严格等于 0？",
    "goal": "1:1 掌握 MIT 6.041SC 第 11 讲（Bertsekas §4.1–4.2）：独立和的卷积积分、正态/均匀卷积、协方差性质、皮尔逊相关系数 ρ ∈ [−1, 1] 与零相关≠独立反例，并融入 Stat 110 §7.3–7.4 双线性性与二元正态特例。",
    "prerequisite": "第 7 讲独立和方差、第 9–10 讲联合 PDF 与导出分布。",
    "theorem": "两独立变量之和 Z = X + Y 的分布由卷积积分给出；一般变量之和的方差由协方差补齐交叉项；标准化后皮尔逊相关系数严格落在 [−1, 1]：",
    "formula": "f_Z(z) = ∫ f_X(x) f_Y(z − x) dx　｜　Cov(X, Y) = E[XY] − E[X]E[Y]　｜　ρ = Cov(X,Y)/(σ_X σ_Y) ∈ [−1, 1]",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "f"
          ],
          [
            "mi",
            "Z"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "z"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "munderover",
          [
            "mo",
            "∫"
          ],
          [
            "mrow",
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "∞"
            ]
          ],
          [
            "mi",
            "∞"
          ]
        ],
        [
          "msub",
          [
            "mi",
            "f"
          ],
          [
            "mi",
            "X"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "msub",
          [
            "mi",
            "f"
          ],
          [
            "mi",
            "Y"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "z"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mi",
          "d"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "ρ"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "X"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "Y"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mtext",
              "Cov"
            ],
            [
              "mo",
              "("
            ],
            [
              "mi",
              "X"
            ],
            [
              "mo",
              ","
            ],
            [
              "mi",
              "Y"
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "mrow",
            [
              "msub",
              [
                "mi",
                "σ"
              ],
              [
                "mi",
                "X"
              ]
            ],
            [
              "msub",
              [
                "mi",
                "σ"
              ],
              [
                "mi",
                "Y"
              ]
            ]
          ]
        ]
      ]
    ],
    "example": "两独立 Uniform(0, 1) 卷积得 [0, 2] 上三角形密度（P(Z ≤ 0.5) = 1/8）；两独立正态之和仍正态且均值、方差皆相加。取 X ~ Unif(−1, 1) 与 Y = X²：Y 完全由 X 决定，却有 E[X] = 0 与 E[XY] = E[X³] = 0 ⇒ ρ(X, Y) = 0！",
    "task": "① 用两步 CDF 法严格推导独立和 Z = X + Y 的卷积密度公式；② 证明一般和方差公式 Var(X + Y) = Var(X) + Var(Y) + 2Cov(X, Y)；③ 用二次判别式 / 柯西–施瓦茨严格证明 |ρ(X, Y)| ≤ 1 并说明取等条件。",
    "proof": [
      "卷积公式：由独立性，F_Z(z) = P(X + Y ≤ z) = ∫₋∞^∞ [∫₋∞^(z−x) f_Y(y) dy] f_X(x) dx = ∫₋∞^∞ F_Y(z − x) f_X(x) dx。对 z 求导移入积分号立得 f_Z(z) = ∫₋∞^∞ f_X(x) f_Y(z − x) dx。",
      "一般和方差：令 X̃ = X − E[X]、Ỹ = Y − E[Y]，展开 Var(X + Y) = E[(X̃ + Ỹ)²] = E[X̃²] + 2E[X̃Ỹ] + E[Ỹ²] = Var(X) + Var(Y) + 2Cov(X, Y)。",
      "相关系数界：令标准化变量 U = X̃/σ_X、V = Ỹ/σ_Y（均值 0、方差 1，且 E[UV] = ρ）。由方差非负性，对任意实数 t 恒有 0 ≤ Var(U − tV) = 1 − 2ρt + t²。",
      "取 t = ρ 得 0 ≤ 1 − ρ² ⇒ |ρ| ≤ 1！且 ρ = ±1 当且仅当 Var(U ∓ V) = 0，即 U = ±V 几乎必然成立（Y 是 X 的精确线性函数）。证毕 ∎"
    ],
    "limit": "失效边界：① 卷积公式要求 X 与 Y 严格独立，相依变量之和必须回到二维联合密度积分；② 零相关（ρ = 0）只排除“线性关联”，绝不推出独立（如 Y = X²）；③ 即使 X 与 Y 各自边缘正态且 ρ = 0，也必须满足“联合二元正态”才能反推出独立！",
    "quiz": [
      "设随机变量 X 等概率取值 {−1, 0, 1}，令 Y = X²。下列关于 X 与 Y 的判断哪项正确？",
      [
        "Cov(X, Y) = 0 且 X 与 Y 相互独立",
        "Cov(X, Y) = 0，但 X 与 Y 高度相依（完全不独立）",
        "Cov(X, Y) = 1，因为 Y 完全由 X 决定"
      ],
      1,
      "相关系数只衡量线性趋势！对称抛物线左半边负斜率与右半边正斜率精确抵消，使 Cov = 0！",
      "分别算 E[X] 与 E[XY] = E[X³]，再核对 P(X=0, Y=1) 与 P(X=0)P(Y=1)。",
      "E[X]=0、E[X³]=0 ⇒ Cov=0；但 P(X=0, Y=1)=0 ≠ (1/3)(2/3)，彻底不独立！"
    ],
    "source": [
      "MIT 6.041SC · Lecture 11（Derived Distributions; Convolution; Covariance and Correlation）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-11/"
    ]
  },
  {
    "id": "prob-12",
    "group": "概率论",
    "code": "L12",
    "partId": "prob-u2",
    "title": "迭代期望与随机个随机变量之和",
    "enTitle": "Iterated Expectations; Sum of a Random Number of Random Variables",
    "lab": "iterated-exp",
    "lead": "一根长为 12 的木棍随机折一次，再把剩下那段随机折第二次，不用微积分能瞬间算出最终长度的均值和方差吗？保险公司赔付笔数和单笔金额都在随机波动，总赔付方差为何远不止 E[N]·Var(X)？",
    "goal": "1:1 掌握 MIT 6.041SC 第 12 讲（Bertsekas §4.3–4.5）：条件期望随机变量 E[X|Y]、迭代期望定律（亚当定律）、全方差定律（夏娃定律）与复合随机和均值方差，并融入 Stat 110 Ch. 9 正交投影与最优 MMSE 预测。",
    "prerequisite": "第 6–7 讲全期望定理、第 11 讲方差与协方差性质。",
    "theorem": "将条件期望 E[X|Y] 与条件方差 Var(X|Y) 视为 Y 的随机函数，立得迭代期望定律（LIE）与全方差定律（LTV），并导出独立随机和 S = ∑ᵢ₌₁ᴺ Xᵢ 的精确矩公式：",
    "formula": "E[E[X | Y]] = E[X]　｜　Var(X) = E[Var(X | Y)] + Var(E[X | Y])　｜　Var(S) = E[N]Var(X) + (E[X])²Var(N)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mi",
          "X"
        ],
        [
          "mo",
          "∣"
        ],
        [
          "mi",
          "Y"
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mi",
          "X"
        ],
        [
          "mo",
          "]"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Var"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "X"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mtext",
          "Var"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "X"
        ],
        [
          "mo",
          "∣"
        ],
        [
          "mi",
          "Y"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          "+"
        ],
        [
          "mtext",
          "Var"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mi",
          "X"
        ],
        [
          "mo",
          "∣"
        ],
        [
          "mi",
          "Y"
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "两步折木棍（l=12）：E[X|Y] = Y/2 ⇒ E[X] = 3；Var(X|Y) = Y²/12 ⇒ E[Var(X|Y)] = 144/36 = 4，Var(E[X|Y]) = 144/48 = 3，故 Var(X) = 4 + 3 = 7！又如商店日客流 E[N]=20、Var(N)=25，客单 E[X]=50、Var(X)=100，日营收方差 Var(S) = 20×100 + 50²×25 = 64,500！",
    "task": "① 严格证明全方差定律 Var(X) = E[Var(X|Y)] + Var(E[X|Y])；② 套用 LIE 与 LTV 推导复合随机和 S = ∑ᵢ₌₁ᴺ Xᵢ 的均值 E[S] 与方差 Var(S)；③ 证明 E[X|Y] 在所有函数 h(Y) 中唯一最小化均方预测误差 E[(X − h(Y))²]。",
    "proof": [
      "全方差定律：由条件方差快捷式 Var(X|Y) = E[X²|Y] − (E[X|Y])²，两边取期望并套用 LIE 得 E[Var(X|Y)] = E[X²] − E[(E[X|Y])²]。",
      "再写 Var(E[X|Y]) = E[(E[X|Y])²] − (E[E[X|Y]])² = E[(E[X|Y])²] − (E[X])²。两式相加，中间项 E[(E[X|Y])²] 精确抵消，余下 E[X²] − (E[X])² = Var(X)！",
      "复合随机和：给定 N = n，因 N 与 Xᵢ 独立，E[S|N=n] = nE[X]、Var(S|N=n) = nVar(X)，即 E[S|N] = NE[X]、Var(S|N) = NVar(X)。由 LIE 得 E[S] = E[N]E[X]；由 LTV 得 Var(S) = E[NVar(X)] + Var(NE[X]) = E[N]Var(X) + (E[X])²Var(N)。",
      "MMSE 最优性：记 g(Y)=E[X|Y]，拆方 E[(X−h(Y))²] = E[(X−g(Y))²] + E[(g(Y)−h(Y))²] + 2E[(X−g(Y))(g(Y)−h(Y))]。由 LIE 与已知项提取，交叉项 = 2E[(g(Y)−h(Y))·E[X−g(Y)|Y]] = 0！故当且仅当 h(Y) = g(Y) 时均方误差最小。证毕 ∎"
    ],
    "limit": "失效边界：① 复合随机和公式要求计数 N 与各单笔变量 Xᵢ 严格相互独立——若客流 N 越高时单笔消费越高（或 N 是依赖 Xᵢ 的停时），必须回到条件定义重算；② 切忌漏掉全方差中的第二项 Var(E[X|Y])，在精算与金融中它常常比第一项大一个数量级！",
    "quiz": [
      "某商店每日顾客数 N 满足 E[N] = 10、Var(N) = 4，每位顾客花费确定常数 20 元（Var(X) = 0）。每日总营业额 S = 20N 的方差 Var(S) 是多少？",
      [
        "0（因为每位顾客花的钱没有方差）",
        "80",
        "1,600"
      ],
      2,
      "即使单笔金额 Var(X) = 0，顾客数 N 自身的随机性也会通过 (E[X])² Var(N) 放大成巨大方差！",
      "代入 Var(S) = E[N]Var(X) + (E[X])²Var(N)（或直接算 Var(20N) = 20²Var(N)）。",
      "Var(S) = 10×0 + 20²×4 = 1,600！"
    ],
    "source": [
      "MIT 6.041SC · Lecture 12（Iterated Expectations; Sum of a Random Number of Random Variables）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-ii/lecture-12/"
    ]
  },
  {
    "id": "prob-13",
    "group": "概率论",
    "code": "L13",
    "partId": "prob-u3",
    "title": "伯努利过程",
    "enTitle": "Bernoulli Process",
    "lab": "bernoulli-proc",
    "lead": "数据包按离散时隙独立随机抵达路由器：第 k 个包何时到达？若把每个到达随机分流给 A、B 两台服务器，A 和 B 收到的到达流竟然彼此“不独立”？",
    "goal": "1:1 掌握 MIT 6.041SC 第 13 讲（Bertsekas §6.1）：伯努利过程、二项计数、几何到达间隔、帕斯卡（负二项）第 k 次到达、全新重启无记忆性以及分裂与合并，并融入 Stat 110 §4.3 负二项故事。",
    "prerequisite": "第 5–7 讲的伯努利、二项与几何分布及其独立和方差。",
    "theorem": "伯努利过程由独立同分布 Bern(p) 时隙序列构成，具备全新重启无记忆性：到达间隔 Tᵢ i.i.d. ~ Geom(p)，第 k 次到达时刻 Y_k = ∑ᵢ₌₁ᵏ Tᵢ 服从帕斯卡分布：",
    "formula": "P(Y_k = t) = C(t−1, k−1) pᵏ(1−p)ᵗ⁻ᵏ　｜　E[Y_k] = k / p　｜　Var(Y_k) = k(1−p) / p²",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "Y"
          ],
          [
            "mi",
            "k"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "t"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "C"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "t"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "k"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          ")"
        ],
        [
          "msup",
          [
            "mi",
            "p"
          ],
          [
            "mi",
            "k"
          ]
        ],
        [
          "msup",
          [
            "mrow",
            [
              "mo",
              "("
            ],
            [
              "mn",
              "1"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "p"
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "mrow",
            [
              "mi",
              "t"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "k"
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "msub",
          [
            "mi",
            "Y"
          ],
          [
            "mi",
            "k"
          ]
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mi",
            "k"
          ],
          [
            "mi",
            "p"
          ]
        ],
        [
          "mo",
          ","
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Var"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "Y"
          ],
          [
            "mi",
            "k"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mi",
              "k"
            ],
            [
              "mo",
              "("
            ],
            [
              "mn",
              "1"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "p"
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "msup",
            [
              "mi",
              "p"
            ],
            [
              "mn",
              "2"
            ]
          ]
        ]
      ]
    ],
    "example": "在 Bern(p = 0.2) 过程中，第 3 次到达时刻 Y₃ 的期望为 3/0.2 = 15、方差为 3×0.8/0.04 = 60。合并两个独立过程 Bern(0.2) 与 Bern(0.3)，合流到达概率为 0.2 + 0.3 − 0.2×0.3 = 0.44；而以概率 q 独立分裂 Bern(p) 得到的两路 Bern(pq) 与 Bern(p(1−q)) 在同一时隙互斥！",
    "task": "① 证明伯努利过程的第 k 次到达时刻 PMF 为 C(t−1, k−1)pᵏ(1−p)ᵗ⁻ᵏ，并由独立几何之和导出 E[Y_k] 与 Var(Y_k)；② 证明独立合并 Bern(p) 与 Bern(q) 得到 Bern(p + q − pq)；③ 证明独立分裂出的两路子流 A、B 绝不独立。",
    "proof": [
      "帕斯卡 PMF：事件 {Y_k = t}（t ≥ k）等价于“前 t−1 个时隙中恰有 k−1 次到达”与“第 t 个时隙到达”同时发生。由独立性，两事件概率相乘得 C(t−1, k−1)pᵏ⁻¹(1−p)ᵗ⁻ᵏ · p = C(t−1, k−1)pᵏ(1−p)ᵗ⁻ᵏ。",
      "矩推导：由全新重启性，相邻到达间隔 T₁, …, T_k 相互独立且均服从 Geom(p)（均值 1/p，方差 (1−p)/p²）。因 Y_k = ∑ᵢ₌₁ᵏ Tᵢ，立得 E[Y_k] = k/p 与 Var(Y_k) = k(1−p)/p²。",
      "独立合并：在任意时隙 t，合流无到达当且仅当两独立源均无到达，概率 (1−p)(1−q)，故合流到达概率为 1 − (1−p)(1−q) = p + q − pq，且各时隙仍独立同分布。",
      "分裂相依性：在任意固定时隙 t，原过程至多 1 次到达，不可能同时路由给 A 与 B，故 P(A_t = 1, B_t = 1) = 0 ≠ P(A_t = 1)P(B_t = 1) = p²q(1−q) > 0，故 A 与 B 不独立！证毕 ∎"
    ],
    "limit": "失效边界：① 离散时间伯努利分裂得到的两路子流是相依的（同一时隙互斥），切勿与下单元连续时间泊松过程分裂的独立性混为一谈！② 注意教材口径：MIT 6.041SC 的帕斯卡 Y_k 数“总时隙数（≥ k）”，而 Stat 110 的 NBin(k, p) 数“失败次数（≥ 0）”。",
    "quiz": [
      "将到达概率 p = 0.5 的伯努利过程按 50%∶50% 随机独立分流给服务器 A 与 B。在同一时隙 t，若观测到服务器 A 收到了一个数据包，此时服务器 B 在同一时隙也收到数据包的概率是？",
      [
        "0.25",
        "0.50",
        "0"
      ],
      2,
      "每个离散时隙原过程至多只有 1 个数据包，分给了 A 就绝不可能同时分给 B！",
      "检验事件 {A_t = 1} 与 {B_t = 1} 是否互斥。",
      "两路子流在同一时隙严格互斥，P(B_t = 1 | A_t = 1) = 0，因此离散伯努利分裂的两路子流并不独立！"
    ],
    "source": [
      "MIT 6.041SC · Lecture 13（Bernoulli Process）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-13/"
    ]
  },
  {
    "id": "prob-14",
    "group": "概率论",
    "code": "L14",
    "partId": "prob-u3",
    "title": "泊松过程 I",
    "enTitle": "Poisson Process - I",
    "lab": "poisson-proc",
    "lead": "把伯努利过程的时隙无限切细（δ → 0），离散抛硬币如何自然生长成连续时间的泊松过程？为什么第 k 次到达的 Gamma/爱尔朗分布总能瞬间翻译成泊松计数和？",
    "goal": "1:1 掌握 MIT 6.041SC 第 14 讲（Bertsekas §6.2）：泊松过程三条连续时间公理、伯努利极限推导、Poisson(λτ) 计数、Exponential(λ) 无记忆间隔与 Erlang-k 到达时刻，并融入 Stat 110 Ch. 13 计数–时间对偶性。",
    "prerequisite": "第 8 讲指数分布、第 13 讲伯努利过程与极限 lim_{n→∞}(1 + x/n)ⁿ = eˣ。",
    "theorem": "满足时间齐次、独立增量与极小区间普通性的速率 λ 泊松过程中，窗口计数 N_τ ~ Pois(λτ)，到达间隔 Tᵢ i.i.d. ~ Exp(λ)，第 k 次到达 Y_k 服从 Erlang(k, λ)：",
    "formula": "P(N_τ = k) = e⁻λτ (λτ)ᵏ / k!　｜　f_{Y_k}(y) = λᵏ yᵏ⁻¹ e⁻λʸ / (k−1)!　｜　{Y_k ≤ t} ⇔ {N_t ≥ k}",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "N"
          ],
          [
            "mi",
            "τ"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "k"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "msup",
              [
                "mi",
                "e"
              ],
              [
                "mrow",
                [
                  "mo",
                  "−"
                ],
                [
                  "mi",
                  "λ"
                ],
                [
                  "mi",
                  "τ"
                ]
              ]
            ],
            [
              "msup",
              [
                "mrow",
                [
                  "mo",
                  "("
                ],
                [
                  "mi",
                  "λ"
                ],
                [
                  "mi",
                  "τ"
                ],
                [
                  "mo",
                  ")"
                ]
              ],
              [
                "mi",
                "k"
              ]
            ]
          ],
          [
            "mrow",
            [
              "mi",
              "k"
            ],
            [
              "mo",
              "!"
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mi",
            "f"
          ],
          [
            "msub",
            [
              "mi",
              "Y"
            ],
            [
              "mi",
              "k"
            ]
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "msup",
              [
                "mi",
                "λ"
              ],
              [
                "mi",
                "k"
              ]
            ],
            [
              "msup",
              [
                "mi",
                "y"
              ],
              [
                "mrow",
                [
                  "mi",
                  "k"
                ],
                [
                  "mo",
                  "−"
                ],
                [
                  "mn",
                  "1"
                ]
              ]
            ],
            [
              "msup",
              [
                "mi",
                "e"
              ],
              [
                "mrow",
                [
                  "mo",
                  "−"
                ],
                [
                  "mi",
                  "λ"
                ],
                [
                  "mi",
                  "y"
                ]
              ]
            ]
          ],
          [
            "mrow",
            [
              "mo",
              "("
            ],
            [
              "mi",
              "k"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mn",
              "1"
            ],
            [
              "mo",
              ")"
            ],
            [
              "mo",
              "!"
            ]
          ]
        ]
      ]
    ],
    "example": "客服热线按速率 λ = 4 通/小时到达：每 15 分钟（τ = 1/4 h）平均 λτ = 1 通，无来电概率 e⁻¹ ≈ 36.8%；相邻两通间隔 T ~ Exp(4)（均 15 分）；第 6 通来电时刻 Y₆ ~ Erlang(6, 4)，期望 6/4 = 1.5 小时，方差 6/16 = 0.375 小时²。",
    "task": "① 将 [0, τ] 切分为 n 个 δ = τ/n 微小时隙，严格取极限 n → ∞ 证明 Bin(n, λτ/n) → Pois(λτ)；② 由泊松计数导出首次到达 T₁ ~ Exp(λ)；③ 用小区间概率推导第 k 次到达 Y_k 的 Erlang(k, λ) 密度，并用计数–时间对偶写出其 CDF。",
    "proof": [
      "二项极限：记 μ = λτ，p = μ/n。展开 C(n, k) pᵏ(1−p)ⁿ⁻ᵏ = [n(n−1)⋯(n−k+1)/nᵏ] · (μᵏ/k!) · (1 − μ/n)ⁿ · (1 − μ/n)⁻ᵏ。令 n → ∞，首因子趋于 1，末因子趋于 1，(1 − μ/n)ⁿ → e⁻μ，即证 P(N_τ = k) = e⁻λτ(λτ)ᵏ/k!。",
      "指数间隔：事件 {T₁ > t} 等价于 [0, t] 内零到达 {N_t = 0}，故 P(T₁ > t) = e⁻λᵗ，求导得 f_{T₁}(t) = λe⁻λᵗ，即 T₁ ~ Exp(λ)。由平稳独立增量性，全部 Tᵢ 皆 i.i.d. ~ Exp(λ)。",
      "爱尔朗密度：事件 {y ≤ Y_k ≤ y + δ}（忽略 o(δ) 双到达）等价于 “[0, y] 内恰 k−1 次到达” ∩ “(y, y+δ] 内恰 1 次到达”。由独立增量性，概率为 [e⁻λʸ(λy)ᵏ⁻¹/(k−1)!]·(λδ) + o(δ)，除以 δ 令 δ → 0 即得 f_{Y_k}(y) = λᵏ yᵏ⁻¹ e⁻λʸ / (k−1)!。",
      "计数–时间对偶：{Y_k ≤ t} ⇔ {N_t ≥ k}，取补立得 F_{Y_k}(t) = 1 − P(N_t ≤ k−1) = 1 − ∑_{j=0}^{k−1} e⁻λᵗ(λt)ʲ/j!。证毕 ∎"
    ],
    "limit": "失效边界：① 泊松过程要求恒定速率 λ（时间齐次），若早高峰/深夜到达率剧烈波动则需推广为非齐次泊松过程 λ(t)；② 若事件成批同时抵达（如一车旅客集体进店），违背 P(≥ 2 in δ) = o(δ) 普通性公理；③ 若存在周期/拥堵排斥效应，独立增量假设失效。",
    "quiz": [
      "某数据中心按速率 λ = 2 次/分钟的泊松过程收到告警。刚过去的第 1 分钟意外爆出了 10 次告警，那么接下来第 2 分钟（不重叠窗口）内告警次数的期望是多少？",
      [
        "仍严格等于 2 次",
        "高于 2 次，因为系统处于高发期",
        "低于 2 次，因为刚才透支了平均次数"
      ],
      0,
      "独立增量性 + 时间齐次性意味着不交时间窗口之间彼此完全独立，过去爆单绝不影响未来！",
      "回想泊松过程公理②（独立增量性）与公理①（时间齐次性）。",
      "区间 (1, 2] 与 [0, 1] 互不相交，其计数 N_{(1,2]} 独立于历史且服从 Pois(2×1)，期望仍严格为 2 次！"
    ],
    "source": [
      "MIT 6.041SC · Lecture 14（Poisson Process - I）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-14/"
    ]
  },
  {
    "id": "prob-15",
    "group": "概率论",
    "code": "L15",
    "partId": "prob-u3",
    "title": "泊松过程 II",
    "enTitle": "Poisson Process - II",
    "lab": "poisson-split",
    "lead": "公交车平均每 15 分钟一班（泊松到达），为什么你随机走到车站时，撞上的那一班发车间隔平均竟高达 30 分钟？为什么把泊松流按硬币随机一分为二，两路子流竟然彻底相互独立？",
    "goal": "1:1 掌握 MIT 6.041SC 第 15 讲（Bertsekas §6.2）：泊松过程的独立合并（λ₁ + λ₂）、独立随机稀疏分裂（pλ 与 (1−p)λ 的奇迹独立性）、竞争指数时钟与随机切入悖论，并融入 Harvard Stat 110 §13.3 鸡鸡蛋故事。",
    "prerequisite": "第 14 讲泊松过程公理、指数分布无记忆性、爱尔朗分布，以及第 13 讲伯努利分裂/合并对照。",
    "theorem": "独立泊松过程合并后速率直接相加（λ₁ + λ₂），竞争时钟胜率等于速率占比；以概率 p 独立稀疏泊松流产生两路相互独立的泊松过程；在双向平稳泊松过程中，独立随机切入点跨越的总间隔服从 Erlang(2, λ)，均值翻倍为 2/λ：",
    "formula": "P(T₁ < T₂) = λ₁ / (λ₁ + λ₂)　｜　Pois(λ) → Pois(pλ) ⊥ Pois((1−p)λ)　｜　E[L] = 2 / λ",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "T"
          ],
          [
            "mn",
            "1"
          ]
        ],
        [
          "mo",
          "<"
        ],
        [
          "msub",
          [
            "mi",
            "T"
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "msub",
            [
              "mi",
              "λ"
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mrow",
            [
              "msub",
              [
                "mi",
                "λ"
              ],
              [
                "mn",
                "1"
              ]
            ],
            [
              "mo",
              "+"
            ],
            [
              "msub",
              [
                "mi",
                "λ"
              ],
              [
                "mn",
                "2"
              ]
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mi",
          "L"
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mi",
          "U"
        ],
        [
          "mo",
          "+"
        ],
        [
          "mi",
          "V"
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mn",
            "2"
          ],
          [
            "mi",
            "λ"
          ]
        ]
      ]
    ],
    "example": "两路独立客流以 λ₁ = 3 人/时、λ₂ = 5 人/时到达，合流为 Pois(8)，下一位顾客来自第一路的概率为 3/8 = 37.5%，首次等待均值 1/8 小时。若公交车按 λ = 4 辆/时（均间隔 15 分）泊松到达，随机时刻 t* 到站跨越的间隔 L = U + V ~ Erlang(2, 4)，期望高达 2/4 = 0.5 小时（30 分钟！）。",
    "task": "① 证明两台独立指数时钟 T₁ ~ Exp(λ₁) 与 T₂ ~ Exp(λ₂) 满足 min(T₁, T₂) ~ Exp(λ₁ + λ₂) 及 P(T₁ < T₂) = λ₁/(λ₁ + λ₂)；② 用 Stat 110 鸡鸡蛋故事三行代数证明泊松独立稀疏的两路计数相互独立；③ 用前向无记忆性与时间反演对称性推导随机切入间隔 L = U + V 的分布与期望 2/λ。",
    "proof": [
      "竞争时钟最小值：对 t ≥ 0，P(min(T₁, T₂) > t) = P(T₁ > t, T₂ > t) = e⁻λ₁ᵗ · e⁻λ₂ᵗ = e⁻⁽λ₁⁺λ₂⁾ᵗ，立证 min(T₁, T₂) ~ Exp(λ₁ + λ₂)。",
      "胜率积分：P(T₁ < T₂) = ∫₀^∞ ∫_x^∞ λ₁e⁻λ₁ˣ λ₂e⁻λ₂ʸ dy dx = ∫₀^∞ λ₁e⁻⁽λ₁⁺λ₂⁾ˣ dx = λ₁ / (λ₁ + λ₂)（也可直接看微槽 δ 内 1 路先到条件概率 (λ₁δ)/(λ₁δ + λ₂δ)）。",
      "鸡鸡蛋独立稀疏：设总到达数 N ~ Pois(μ)，以概率 p 路由至 X、1−p 至 Y。联合 PMF P(X=x, Y=y) = [e⁻μ μˣ⁺ʸ / (x+y)!] · [(x+y)! / (x!y!)] pˣ(1−p)ʸ = [e⁻ᵖμ(pμ)ˣ/x!] · [e⁻⁽¹⁻ᵖ⁾μ((1−p)μ)ʸ/y!]，阶乘 (x+y)! 彻底约去，严密分解为两个独立泊松 PMF 之积！",
      "随机切入悖论：将跨过固定大时刻 t* 的区间拆为后向已过时间 U 与前向剩余等待 V。由前向无记忆性 V ~ Exp(λ)；由泊松公理时间反演对称性，倒看历史也是独立于未来的 Pois(λ) 过程，故 U ~ Exp(λ) 且与 V 独立。于是 L = U + V ~ Erlang(2, λ)，E[L] = 1/λ + 1/λ = 2/λ。证毕 ∎"
    ],
    "limit": "若总数固定且为正，非退化的随机分流会使两个计数负相关。在平稳更新过程中，若间隔均值为 μ、方差为 σ²，随机时点所在间隔的均值为 μ + σ²/μ，只有变异系数为 1 时才恰好翻倍。定时发车时 σ²=0，平均前向等待为 μ/2。",
    "quiz": [
      "客服热线按速率 λ = 10 通/小时的泊松过程来电，其中每通电话独立以 40% 概率转技术组、60% 转账单组。某 1 小时内技术组意外接了 15 通电话，那么同一小时内账单组来电数的条件期望是多少？",
      [
        "6 通（不受技术组来电数影响）",
        "低于 6 通，因为总来电量被技术组占走了",
        "高于 6 通，因为说明本小时总体很忙"
      ],
      0,
      "连续时间泊松过程独立稀疏出的两路子流完全相互独立（鸡鸡蛋定理）！知道技术组来了多少通，对账单组的分布毫无信息增益！",
      "应用泊松独立稀疏定理：技术组 ~ Pois(4) 与账单组 ~ Pois(6) 相互独立。",
      "因两路子流相互独立，E[N_账单 | N_技术 = 15] = E[N_账单] = 0.6 × 10 = 6 通！"
    ],
    "source": [
      "MIT 6.041SC · Lecture 15（Poisson Process - II）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-15/"
    ]
  },
  {
    "id": "prob-16",
    "group": "概率论",
    "code": "L16",
    "partId": "prob-u3",
    "title": "马尔可夫链 I",
    "enTitle": "Markov Chains - I",
    "lab": "markov-graph",
    "lead": "当明天的天气只取决于今天、与昨天以前无关，如何用一张有向图和一块转移矩阵 P 算出 n 天后的天气分布？为什么一个状态就算有“自环”，也照样可能是永远一去不回的非常返态？",
    "goal": "1:1 掌握 MIT 6.041SC 第 16 讲（Bertsekas §7.1–7.2）：马尔可夫性、状态转移图与行随机矩阵 P、n 步转移概率与 Chapman–Kolmogorov 方程、可达性/常返类/非常返态与周期性分类，并融入 Harvard Stat 110 Ch. 11 图结构直觉。",
    "prerequisite": "线性代数（矩阵乘法、矩阵幂 Pⁿ）、第 2 讲全概率定理与第 13 讲离散时间随机过程概念。",
    "theorem": "马尔可夫链的演化仅依赖当前状态（行随机矩阵 P 每行和为 1），n 步转移概率由 Chapman–Kolmogorov 递归方程即矩阵幂 Pⁿ 精确给出；长期定性行为由图的常返类划分与周期 d = gcd{n ≥ 1 : r_ii(n) > 0} 决定：",
    "formula": "r_ij(n) = ∑_k r_ik(n−1) p_kj　⇔　R(n) = Pⁿ　｜　q⁽ⁿ⁾ = q⁽⁰⁾ Pⁿ",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "r"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mi",
              "j"
            ]
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "n"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "munderover",
          [
            "mo",
            "∑"
          ],
          [
            "mrow",
            [
              "mi",
              "k"
            ],
            [
              "mo",
              "="
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mi",
            "m"
          ]
        ],
        [
          "msub",
          [
            "mi",
            "r"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mi",
              "k"
            ]
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "n"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          ")"
        ],
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mrow",
            [
              "mi",
              "k"
            ],
            [
              "mi",
              "j"
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "R"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "n"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "msup",
          [
            "mi",
            "P"
          ],
          [
            "mi",
            "n"
          ]
        ]
      ]
    ],
    "example": "两状态天气矩阵 P = [[0.8, 0.2], [0.4, 0.6]] 满足各行和为 1，且所有元素为正，构成单个非周期常返类。两步晴到晴概率 r₁₁(2) = 0.8×0.8 + 0.2×0.4 = 0.72；若初始晴雨各 50%，次日晴天概率 q₁⁽¹⁾ = 0.5×0.8 + 0.5×0.4 = 0.60。",
    "task": "① 用全概率定理与马尔可夫性严格推导 Chapman–Kolmogorov 方程 r_ij(n) = ∑_k r_ik(n−1) p_kj 并证明 R(n) = Pⁿ；② 证明状态空间扩增如何将二阶记忆链化归为标准一阶马尔可夫链；③ 证明若常返类中存在任一自环 p_ii > 0，则整个常返类必为非周期（d = 1）。",
    "proof": [
      "Chapman–Kolmogorov 推导：将事件 {X_n = j} 按前一步状态 X_{n−1} = k 划分，由全概率定理 r_ij(n) = P(X_n = j | X_0 = i) = ∑_k P(X_{n−1} = k | X_0 = i) · P(X_n = j | X_{n−1} = k, X_0 = i)。由马尔可夫性消去历史 X_0 = i，立得 ∑_k r_ik(n−1) p_kj。",
      "矩阵幂归纳：r_ij(1) = p_ij 即 R(1) = P¹；假设 R(n−1) = Pⁿ⁻¹，上式恰好为矩阵乘法 [R(n−1) P]_ij，故 R(n) = Pⁿ⁻¹ P = Pⁿ，且无条件分布 q⁽ⁿ⁾ = q⁽⁰⁾ Pⁿ。",
      "二阶状态扩增：若 X_{n+1} 依赖 (X_{n−1}, X_n)，定义新状态 Y_n = (X_{n−1}, X_n) ∈ S×S，则 Y_{n+1} = (X_n, X_{n+1}) 的条件分布完全由 Y_n 确定，严格满足一阶马尔可夫性！",
      "自环锁定非周期：若常返态 i 有 p_ii > 0，则 1 ∈ {n ≥ 1 : r_ii(n) > 0}，从而 d(i) = gcd{1, …} = 1；因周期性是同一互通类的共享类性质（反证：若该类可分为 d > 1 个循环子集 S₁→…→S_d→S₁，则任何状态绝不可能一步回到自己所在子集！），故整个常返类必非周期。证毕 ∎"
    ],
    "limit": "失效边界：① 切勿混淆行和与列和——标准转移矩阵 P 是“行随机矩阵”（每行和为 1），列和一般不等于 1；② 自环 p_ii > 0 只能保证“若在常返类内则全类非周期”，绝不能保证状态 i 本身是常返态（若有通向外部闭类的逃逸边，它依然是非常返态！）；③ 周期性划分要求“每条出边都必须严格跳向下一子集”，哪怕仅有一条跨组捷径也可能立刻把周期砸成 1。",
    "quiz": [
      "在一个 3 状态马尔可夫链中，状态 1 有 0.5 概率停留自环（1 → 1）、0.5 概率跳至状态 2；状态 2 与状态 3 以概率 1 互相来回跳（2 → 3、3 → 2，再无边回 1）。关于状态 1 的分类，哪项正确？",
      [
        "常返态，因为状态 1 有自环且能多次返回自己",
        "非常返态，因为一旦跳去 {2, 3} 就永远无法回到状态 1",
        "周期为 2 的常返态"
      ],
      1,
      "有自环只说明离开前可能连续停留几次，只要存在正概率单向逃逸口通往“回不来”的闭类，该状态就必然是非常返态！",
      "检验从状态 1 可达的状态集合 A(1) = {1, 2, 3} 中，是否每个状态都能返回 1。",
      "状态 2 ∈ A(1) 却无法返回状态 1，故状态 1 是非常返态；{2, 3} 是周期为 2 的唯一常返类。"
    ],
    "source": [
      "MIT 6.041SC · Lecture 16（Markov Chains - I）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-16/"
    ]
  },
  {
    "id": "prob-17",
    "group": "概率论",
    "code": "L17",
    "partId": "prob-u3",
    "title": "马尔可夫链 II",
    "enTitle": "Markov Chains - II",
    "lab": "markov-steady",
    "lead": "走过一万步之后，系统还记得自己从哪里出发吗？为什么生灭链只靠“相邻两态互相对账”就能秒解稳态分布，而现代贝叶斯 MCMC 竟然反过来利用细致平衡凭空设计转移矩阵？",
    "goal": "1:1 掌握 MIT 6.041SC 第 17 讲（Bertsekas §7.3）：稳态收敛定理（唯一非周期常返类）、全局平衡方程 πP = π 与流量守恒、生灭链与细致平衡、长期时间频率解释，并融入 Harvard Stat 110 Ch. 12 MCMC 与 Metropolis–Hastings 预告。",
    "prerequisite": "第 16 讲转移矩阵 P、Chapman–Kolmogorov 方程、常返类与非周期性判定，以及线性方程组求解。",
    "theorem": "若有限马尔可夫链有且仅有单个非周期常返类，则 n 步转移概率遗忘初态并收敛于唯一平稳分布 π（非常返态 π_j = 0），满足全局平衡 πP = π；生灭链与可逆链更满足局部细致平衡：",
    "formula": "lim_{n→∞} r_ij(n) = π_j　｜　π_j = ∑_k π_k p_kj, ∑ π_j = 1　｜　π_i p_ij = π_j p_ji",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "munder",
          [
            "mtext",
            "lim"
          ],
          [
            "mrow",
            [
              "mi",
              "n"
            ],
            [
              "mo",
              "→"
            ],
            [
              "mi",
              "∞"
            ]
          ]
        ],
        [
          "msub",
          [
            "mi",
            "r"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mi",
              "j"
            ]
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "n"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "msub",
          [
            "mi",
            "π"
          ],
          [
            "mi",
            "j"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "π"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "π"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mi",
            "π"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mi",
              "j"
            ]
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "msub",
          [
            "mi",
            "π"
          ],
          [
            "mi",
            "j"
          ]
        ],
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mrow",
            [
              "mi",
              "j"
            ],
            [
              "mi",
              "i"
            ]
          ]
        ]
      ]
    ],
    "example": "两状态天气链 P = [[0.8, 0.2], [0.4, 0.6]] 唯一非周期常返，局部平衡 0.2π₁ = 0.4π₂ 配 π₁ + π₂ = 1 立得 π = (2/3, 1/3)，长期晴转雨日频次为 π₁p₁₂ = 2/15 ≈ 13.3%，平均每隔 1/π₂ = 3 天回访一次雨天。3 态生灭队列（生 0.2、灭 0.4，ρ = 0.5）立得 π = (4/7, 2/7, 1/7)。",
    "task": "① 由 Chapman–Kolmogorov 取极限推导全局平衡方程 πP = π 及节点流量守恒形式；② 证明细致平衡 π_i p_ij = π_j p_ji 蕴含全局平衡，并推导生灭链连乘公式；③ 验证 Metropolis–Hastings 接受概率 α_ij = min(1, f(j)q_ji / [f(i)q_ij]) 无需归一化常数即可严格满足细致平衡。",
    "proof": [
      "全局平衡与流量守恒：若 r_ij(n) → π_j，在 r_ij(n) = ∑_k r_ik(n−1) p_kj 两边取 n → ∞ 即得 π_j = ∑_k π_k p_kj（即 πP = π）。将 k = j 移至左侧并用 1 − p_jj = ∑_{k≠j} p_jk，即得节点出流 ∑_{k≠j} π_j p_jk = 节点入流 ∑_{k≠j} π_k p_kj。",
      "细致平衡 ⇒ 全局平衡：若对一切 (i, j) 有 π_i p_ij = π_j p_ji，两边对 i = 1, …, m 求和：∑_i π_i p_ij = ∑_i π_j p_ji = π_j (∑_i p_ji) = π_j · 1 = π_j，立证 πP = π！",
      "生灭链通解：在状态 i 与 i+1 间作割集，仅有双向两弧穿越，由割集流量守恒立得 π_i b_i = π_{i+1} d_{i+1}，递推连乘得 π_k = π_0 ∏_{i=0}^{k−1}(b_i / d_{i+1})，再由 ∑ π_k = 1 定出 π_0。",
      "Metropolis–Hastings 细致平衡：对任意 i ≠ j，有效转移概率 p_ij = q_ij α_ij。乘上 π_i = f(i)/Z 得 π_i p_ij = π_i q_ij min(1, π_j q_ji / [π_i q_ij]) = min(π_i q_ij, π_j q_ji)——关于 (i, j) 完全对称，故 π_i p_ij = π_j p_ji，且 Z 在 f(j)/f(i) 中彻底消去！证毕 ∎"
    ],
    "limit": "失效边界：① 解出 πP = π 绝不自动保证 lim r_ij(n) = π_j！周期常返类（如对跳链）仍有唯一 π（代表长期时间占比），但 n 步分布永不收敛；② 多常返类链的 πP = π 有无穷多解，稳态强依赖初始状态；③ 细致平衡是全局平衡的充分非必要条件——带单向环流的 3 态链满足全局平衡却违背细致平衡！",
    "quiz": [
      "考虑 3 状态单向环流马尔可夫链：1 → 2（概率 0.8）、2 → 3（0.8）、3 → 1（0.8），每个状态另有 0.2 自环（无反向边）。关于其稳态分布 π = (1/3, 1/3, 1/3)，哪项严格正确？",
      [
        "满足全局平衡 πP = π 且满足细致平衡 π_i p_ij = π_j p_ji",
        "满足全局平衡 πP = π 且 n 步严格收敛，但违背细致平衡（不可逆）",
        "既不满足全局平衡，也不收敛"
      ],
      1,
      "检查状态 1 与 2 之间的单向净流：π₁p₁₂ = (1/3)(0.8) > 0，而反向 π₂p₂₁ = (1/3)(0) = 0，细致平衡被彻底打破！",
      "核对条件：① 是否唯一非周期常返类？② 是否满足 πP = π？③ 是否满足 π₁p₁₂ = π₂p₂₁？",
      "该链是唯一非周期常返类（有自环），由对称性满足 πP = π 且严格收敛到 (1/3, 1/3, 1/3)；但由于存在净环流（p₁₂ > 0 而 p₂₁ = 0），绝不满足细致平衡！"
    ],
    "source": [
      "MIT 6.041SC · Lecture 17（Markov Chains - II）",
      "https://ocw.mit.edu/courses/6-041sc-probabilistic-systems-analysis-and-applied-probability-fall-2013/pages/unit-iii/lecture-17/"
    ]
  },
  {
    "id": "stat-01",
    "group": "统计学",
    "code": "Ch.01",
    "partId": "stat-p1",
    "title": "初识数据",
    "enTitle": "Hello data",
    "lab": "stent",
    "lead": "451 名中风高危患者被随机分进“支架手术组”和“常规药物对照组”。为什么医生寄予厚望的支架，一年后反而让中风率高出了近 8 个百分点？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 1 章：从支架预防中风临床案例切入，建立数据矩阵（观测单元×变量）、四大变量细分类型、关联与独立、解释/响应变量及观测 vs 实验的完整数据语言。",
    "prerequisite": "比例计算：某组中事件发生比例 p̂ = 发生例数 / 该组总例数。两组风险差 Δp̂ = p̂_处理 − p̂_对照。",
    "theorem": "标准统计数据以 n × p 数据矩阵呈现（行=观测单元，列=变量），变量按数学运算与排序意义严格分为四类；研究结论能否归因于因果，首要取决于是否由研究者随机分派处理：",
    "formula": "p̂_T = 45/224 ≈ 20.1%　vs.　p̂_C = 28/227 ≈ 12.3%　⇒　Δp̂ = +7.8 pp",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mover",
            [
              "mi",
              "p"
            ],
            [
              "mo",
              "^"
            ]
          ],
          [
            "mi",
            "T"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mn",
            "45"
          ],
          [
            "mn",
            "224"
          ]
        ],
        [
          "mo",
          "≈"
        ],
        [
          "mn",
          "20.1"
        ],
        [
          "mo",
          "%"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "vs."
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mover",
            [
              "mi",
              "p"
            ],
            [
              "mo",
              "^"
            ]
          ],
          [
            "mi",
            "C"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mn",
            "28"
          ],
          [
            "mn",
            "227"
          ]
        ],
        [
          "mo",
          "≈"
        ],
        [
          "mn",
          "12.3"
        ],
        [
          "mo",
          "%"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇒"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "Δ"
        ],
        [
          "mover",
          [
            "mi",
            "p"
          ],
          [
            "mo",
            "^"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mo",
          "+"
        ],
        [
          "mn",
          "7.8"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "pp"
        ]
      ]
    ],
    "example": "在 Chimowitz et al. (2011) 支架试验中，30 天时支架组中风率已达 33/224 = 14.7%（对照组 13/227 = 5.7%）；365 天达 20.1% vs 12.3%。而在 county（3,142 县）数据集中，每行是一个县，包含连续数值（poverty）、离散数值（pop2017）、名义分类（state）与有序分类（median_edu）。",
    "task": "① 从数据矩阵结构出发，用“算术运算意义”与“自然序关系”两条准则证明为何邮政编码属于名义分类变量、教育等级属于有序分类变量；② 说明在支架试验中为何不能仅凭 Δp̂ = +7.8% 就跳过随机波动检验，也不能直接推广到心脏支架。",
    "proof": [
      "变量分类判定：对邮政编码 x₁, x₂，既不存在有实际意义的算术差 x₁ − x₂ 或均值 (x₁+x₂)/2（排除数值型），编号大小也不代表固有优劣或高低序（排除有序分类），故严格归为名义分类变量。",
      "对学历变量（高中以下 < 高中 < 专科 < 本科），相邻两级间并无等距数值单位（不能算“两倍学历”），却具备严格全序关系，故严格归为有序分类变量。",
      "内部随机波动边界：即使真实处理效应为零，有限样本（n=451）下随机分派本身也会产生样本比例差；需要借助后续第 11 章的随机化检验评估该 +7.8 pp 差距在零假设下有多罕见。",
      "外部推广边界：本试验受试者为特定颅内动脉重度狭窄志愿患者且使用特定颅内支架，随机分配仅保证“样本内部无系统混杂（内部效度）”，不能无条件外推到冠脉心脏支架或低危人群（外部效度）。证毕 ∎"
    ],
    "limit": "失效边界：① 切勿把数字编码（邮编、病房号、类别 ID）误当成数值变量求均值或做回归；② 观测数据中两变量高度相关（如县多户住宅占比与自有住房率负相关）绝不能直接解读为前者导致后者。",
    "quiz": [
      "某银行贷款数据集包含如下 4 个变量：借款金额（美元）、信用账户个数、风险等级（A/B/C/D）、借款人所在邮政编码。其中“有序分类变量”和“名义分类变量”分别是？",
      [
        "风险等级 与 邮政编码",
        "信用账户个数 与 风险等级",
        "借款金额 与 邮政编码"
      ],
      0,
      "信用账户个数是离散数值变量；邮政编码虽是数字，但无大小序与算术意义，是名义分类变量！",
      "检查每个变量能否求均值（数值 vs 分类）以及类别间有无自然先后顺序（有序 vs 名义）。",
      "风险等级 A>B>C>D 有自然顺序（有序分类），邮政编码仅作地区标签（名义分类）。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 1（Hello data）",
      "https://openintro-ims.netlify.app/data-hello"
    ]
  },
  {
    "id": "stat-02",
    "group": "统计学",
    "code": "Ch.02",
    "partId": "stat-p1",
    "title": "研究设计",
    "enTitle": "Study design",
    "lab": "weight",
    "lead": "收集了上百万条网络问卷回答，结论就一定比 1,000 人的随机抽样更准吗？为什么“防晒霜用得多的人皮肤癌更多”？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 2 章全部内容（§2.1 抽样原则与四大抽样法、§2.2 随机对照实验四原则与盲法、§2.3 观测研究与混杂），并补充 Wasserman MSE 偏差-方差分解、孟晓犁大数据悖论与 Hernán–Robins 因果图。",
    "prerequisite": "总体（Population）是研究全体，样本（Sample）是观测子集；总体参数 μ 为固定未知量，样本统计量随抽样波动。期望满足线性性 E[aX + bY] = aE[X] + bE[Y]。",
    "theorem": "简单随机/分层/整群/多阶段抽样保证可推断性；事后分层加权校正已知比例失衡；任何估计量 T 的均方误差精确分解为方差与偏差平方之和：",
    "formula": "μ̂ = w X̄₁ + (1 − w) X̄₂　｜　MSE(T) = Var(T) + [E(T) − μ]²",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mover",
          [
            "mi",
            "μ"
          ],
          [
            "mo",
            "^"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "w"
        ],
        [
          "msub",
          [
            "mover",
            [
              "mi",
              "X"
            ],
            [
              "mo",
              "ˉ"
            ]
          ],
          [
            "mn",
            "1"
          ]
        ],
        [
          "mo",
          "+"
        ],
        [
          "mo",
          "("
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mi",
          "w"
        ],
        [
          "mo",
          ")"
        ],
        [
          "msub",
          [
            "mover",
            [
              "mi",
              "X"
            ],
            [
              "mo",
              "ˉ"
            ]
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "MSE"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "T"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "Var"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "T"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "+"
        ],
        [
          "msup",
          [
            "mrow",
            [
              "mo",
              "["
            ],
            [
              "mi",
              "E"
            ],
            [
              "mo",
              "("
            ],
            [
              "mi",
              "T"
            ],
            [
              "mo",
              ")"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "μ"
            ],
            [
              "mo",
              "]"
            ]
          ],
          [
            "mn",
            "2"
          ]
        ]
      ]
    ],
    "example": "活跃用户占总体 20%（满意率 90%），普通用户占 80%（满意率 40%），真实满意率 50%。若便利样本两层各半（v = 50%），未加权估计高达 65%（固定偏差 +15 pp），哪怕样本量扩到 100 万，MSE 也永远卡在 0.15² = 0.0225 以上！",
    "task": "① 用期望线性性证明错权估计 vX̄₁ + (1−v)X̄₂ 的系统偏差为 (v−w)(μ₁−μ₂) 且不随样本量 n 衰减；② 完整证明均方误差的偏差-方差分解 MSE(T) = Var(T) + [E(T) − μ]²。",
    "proof": [
      "由各层组内无偏性 E[X̄₁] = μ₁、E[X̄₂] = μ₂ 与期望线性性（不要求独立），得 E[vX̄₁ + (1−v)X̄₂] − [wμ₁ + (1−w)μ₂] = (v − w)μ₁ + (w − v)μ₂ = (v − w)(μ₁ − μ₂)，与样本量 n 无关。",
      "记 m = E[T]，在 MSE(T) = E[(T − μ)²] 内部插入 −m + m，得 E[((T − m) + (m − μ))²]。",
      "展开平方并应用期望线性性：E[(T − m)²] + 2(m − μ)E[T − m] + (m − μ)²。",
      "因 E[T − m] = E[T] − m = 0，中间交叉项恒消去，第一项即 Var(T)，末项即 [Bias(T)]²。证毕 ∎"
    ],
    "limit": "失效边界：① 便利抽样与严重无应答使大样本反而放大“自信的错误”（大数据悖论）；② 观测研究中哪怕控制了已知混杂，也无法排除未观测混杂（如防晒霜与皮肤癌背后未记录的日晒时长）；③ 伪重复（对 50 人每人测 10 次报称 n=500）会严重夸大有效样本量。",
    "quiz": [
      "某农村疟疾调查覆盖 30 个彼此相似但相距遥远的村庄，预算只够检测 150 人。以下哪种概率抽样方法最经济合理？",
      [
        "简单随机抽样（走遍全部 30 个村）",
        "多阶段抽样（先随机抽部分村，再在选中村内随机抽人）",
        "便利抽样（只检测离公路最近的 1 个村）"
      ],
      1,
      "便利抽样失去代表性；简单随机走遍 30 村交通成本过高。",
      "回想 OpenIntro §2.1.5 印尼热带雨林疟疾调查原题！",
      "村庄间相似、村内多样且路途遥远，正是整群/多阶段抽样的最佳场景。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 2（Study design）",
      "https://openintro-ims.netlify.app/data-design"
    ]
  },
  {
    "id": "stat-03",
    "group": "统计学",
    "code": "Ch.03",
    "partId": "stat-p1",
    "title": "数据应用专题",
    "enTitle": "Applications: Data",
    "lab": "causal",
    "lead": "把男子奥运会与残奥会 T11 的 1500 米历届金牌用时画在同一张图上，趋势线竟然显示“人类越跑越慢”！这怎么可能？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 3 章（§3.1 奥运 1500m 案例整合 + §3.2 连续与分类数据中的辛普森悖论），并补充 Judea Pearl 与 Hernán–Robins 因果图判定法则（何时该分层 vs 何时该汇总）。",
    "prerequisite": "总体汇总率是各亚组率的加权平均：R_总 = w · R_1 + (1 − w) · R_2。权重 w 不同时，局部优势可被整体反转。",
    "theorem": "辛普森悖论发生在引入第三变量 Z 后，X 与 Y 的关联方向完全反转。在分类情形中，存在权重 w_A ≠ w_B 使得甲组在每一层都胜出、总体却败北；究竟应信分层还是汇总，由因果图 DAG 决定：",
    "formula": "R_A(1) > R_B(1) 且 R_A(2) > R_B(2)，但 w_A R_A(1) + (1−w_A)R_A(2) < w_B R_B(1) + (1−w_B)R_B(2)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "R"
          ],
          [
            "mi",
            "A"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          ">"
        ],
        [
          "msub",
          [
            "mi",
            "R"
          ],
          [
            "mi",
            "B"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mi",
            "R"
          ],
          [
            "mi",
            "A"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mn",
          "2"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          ">"
        ],
        [
          "msub",
          [
            "mi",
            "R"
          ],
          [
            "mi",
            "B"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mn",
          "2"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "但"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mover",
            [
              "mi",
              "R"
            ],
            [
              "mo",
              "ˉ"
            ]
          ],
          [
            "mi",
            "A"
          ]
        ],
        [
          "mo",
          "<"
        ],
        [
          "msub",
          [
            "mover",
            [
              "mi",
              "R"
            ],
            [
              "mo",
              "ˉ"
            ]
          ],
          [
            "mi",
            "B"
          ]
        ]
      ]
    ],
    "example": "在 OpenIntro §3.1–3.2 男子 1500 米数据中，奥运记录跨越百年（均时 3.76 分），残奥 T11 仅近几十年参赛（均时 4.14 分）。混在一起拟合回归直线斜率为正（假象：越跑越慢）；按赛事分层后，奥运与 T11 两条直线斜率均为负（真相：都在持续变快）！",
    "task": "① 构造一组具体的 2×2 分层成功率与样本权重，严格证明辛普森悖论在数学上必然可以发生；② 用 Judea Pearl 的“混杂叉 X ← Z → Y”与“中介链 X → Z → Y”解释为何仅凭同一张列联表无法决定该看分层还是汇总。",
    "proof": [
      "数值构造：设层 1（轻症/易）成功率 R_A(1) = 95% > R_B(1) = 90%，层 2（重症/难）成功率 R_A(2) = 55% > R_B(2) = 50%。甲组在两层各高出 5 个百分点。",
      "令甲组 80% 为层 2（w_A = 0.2），乙组仅 20% 为层 2（w_B = 0.8）。计算汇总率：R̄_A = 0.2×95% + 0.8×55% = 63%；R̄_B = 0.8×90% + 0.2×50% = 82%。",
      "于是 R̄_A = 63% < R̄_B = 82%，汇总结果反过来落后 19 个百分点，严格证出分层优势与汇总反转完全相容！",
      "因果识别边界：若 Z 是处理前混杂变量（X ← Z → Y，如病情轻重决定选哪种疗法），分层阻断后门混杂路径，应信分层结果（甲更优）；若 Z 是处理后中介变量（X → Z → Y，如药物通过降压改善生存），分层会切断因果传导，此时应信汇总结果！证毕 ∎"
    ],
    "limit": "失效边界：切忌形成“看到辛普森悖论就一律分层”的机械反射！分层控制混杂（叉）是对的，但分层控制中介（链）或碰撞点（Collider，X → Z ← Y）反而会人为制造虚假偏差！",
    "quiz": [
      "在 OpenIntro 男子 1500 米案例中，把奥运与残奥 T11 合并后得到“年份越大、用时越长”的正斜率，最根本的驱动原因是什么？",
      [
        "当代运动员训练水平退步了",
        "较慢的 T11 组只在较近年份出现，导致赛事类别与年份严重不平衡",
        "数据里存在记录单位错误"
      ],
      1,
      "奥运会和 T11 组各自都在变快，正斜率纯粹是两组出现年代不平衡造成的权重漂移！",
      "回想 §3.2 散点图右侧多出来的那批点属于哪一组。",
      "T11 组集中出现在右侧近年份且用时较长，把整体拟合直线右端向上拉起，形成辛普森悖论。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 3（Applications: Data）",
      "https://openintro-ims.netlify.app/data-applications"
    ]
  },
  {
    "id": "stat-04",
    "group": "统计学",
    "code": "Ch.04",
    "partId": "stat-p2",
    "title": "探索分类型数据",
    "enTitle": "Exploring categorical data",
    "lab": "categorical",
    "lead": "10,000 笔贷款中，个人申请里有 3,839 笔按揭房，联合申请里只有 950 笔按揭房。能据此说“个人申请者更爱买按揭房”吗？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 4 章（§4.1–4.6）：列联表、行比例 vs 列比例、堆叠/并列/标准化条形图、马赛克图、饼图/华夫格图及跨组数值对比，并融入 Tufte 数据墨水比原则。",
    "prerequisite": "第 1 章的分类变量（名义/有序）与条件比例概念。",
    "theorem": "比较规模悬殊的两组分类数据时必须从原始频数转向条件比例（行比例或列比例）；马赛克图同时用宽度编码边缘规模、用高度编码条件比例：",
    "formula": "行比例 = nᵢⱼ / nᵢ· = P̂(列 j | 行 i)　｜　列比例 = nᵢⱼ / n·ⱼ = P̂(行 i | 列 j)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "行比例"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "msub",
            [
              "mi",
              "n"
            ],
            [
              "mrow",
              [
                "mi",
                "i"
              ],
              [
                "mi",
                "j"
              ]
            ]
          ],
          [
            "msub",
            [
              "mi",
              "n"
            ],
            [
              "mrow",
              [
                "mi",
                "i"
              ],
              [
                "mo",
                "·"
              ]
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "列比例"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "msub",
            [
              "mi",
              "n"
            ],
            [
              "mrow",
              [
                "mi",
                "i"
              ],
              [
                "mi",
                "j"
              ]
            ]
          ],
          [
            "msub",
            [
              "mi",
              "n"
            ],
            [
              "mrow",
              [
                "mo",
                "·"
              ],
              [
                "mi",
                "j"
              ]
            ]
          ]
        ]
      ]
    ],
    "example": "在 OpenIntro 10,000 笔 Lending Club 贷款中，个人按揭频数（3,839）虽是联合（950）的 4 倍，但行比例恰恰相反：联合申请者按揭占比高达 950/1,495 = 63.5%，远高于个人申请者的 3,839/8,505 = 45.1%！",
    "task": "① 用 OpenIntro Lending Club 10,000 笔贷款列联表分别计算“联合申请者中的按揭率（行比例）”与“按揭房主中的联合申请率（列比例）”，并用条件概率符号解释二者为何截然不同；② 论证为何标准化 100% 堆叠条形图比普通并列频数条形图更适合判断两分类变量是否相关。",
    "proof": [
      "行比例：固定“联合申请”行合计 n₁· = 1,495，按揭频数 n₁₂ = 950，得 P̂(按揭 | 联合) = 950 / 1,495 ≈ 63.55%。",
      "列比例：固定“按揭”列合计 n·₂ = 4,789，联合频数 n₁₂ = 950，得 P̂(联合 | 按揭) = 950 / 4,789 ≈ 19.84%。两者分子同为 950，分母对应完全相反的条件方向。",
      "关联可视化判据：两分类变量独立等价于各行的条件分布 P̂(列 | 行 i) 完全一致。标准化 100% 堆叠条形图把每组总高度统一归一化为 100%，独立时各组色块分界线严格齐平，一旦错位便一眼暴露关联！而普通频数图被组规模悬殊（8,505 vs 1,495）主导，极易淹没比例差异。证毕 ∎"
    ],
    "limit": "失效边界：① 标准化 100% 堆叠条形图虽然最易比较比例，但会隐藏各组原始样本量（例如 n = 5 组与 n = 5,000 组画得一样宽！），需要同时体现样本量与比例时应改用马赛克图或在条顶标注 n；② 饼图在类别超过 3–4 个或比例接近时极难准确读出大小差异。",
    "quiz": [
      "在 10,000 笔贷款中，联合申请 1,495 笔（其中租房 362 笔），个人申请 8,505 笔（其中租房 3,496 笔）。如果要回答“租房者里有多大比例是联合申请”，应计算哪项？",
      [
        "362 / 1,495 ≈ 24.2%（行比例）",
        "362 / 3,858 ≈ 9.4%（列比例）",
        "362 / 10,000 = 3.62%（联合比例）"
      ],
      1,
      "362/1,495 是“联合申请者里的租房比例”；题目给定的是“租房者”！",
      "分母必须是全部租房者总数 362 + 3,496 = 3,858。",
      "P̂(联合 | 租房) = 362 / 3,858 ≈ 9.38%（列比例）。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 4（Exploring categorical data）",
      "https://openintro-ims.netlify.app/explore-categorical"
    ]
  },
  {
    "id": "stat-05",
    "group": "统计学",
    "code": "Ch.05",
    "partId": "stat-p2",
    "title": "探索数值型数据",
    "enTitle": "Exploring numerical data",
    "lab": "eda",
    "lead": "十位普通市民的年薪本来都在 5 万左右，一位亿万富翁走进房间后，“人均年薪”立刻飙升到一亿。均值/标准差与中位数/IQR 各自说了什么真话？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 5 章（§5.1–5.8）：散点图、点图与均值、直方图与偏态、样本方差/标准差、箱线图与四分位数、稳健统计量、对数变换与地图，并补充 Anscombe 四重奏与最优化证明。",
    "prerequisite": "有序样本 x₍₁₎ ≤ x₍₂₎ ≤ … ≤ x₍ₙ₎ 的第一、二、三四分位数分别记为 Q₁、中位数 m、Q₃。",
    "theorem": "样本均值与样本中位数分别最优化平方误差与绝对误差；箱线图用 IQR = Q₃ − Q₁ 及 1.5×IQR 围栏提供抗离群值干扰的稳健刻画：",
    "formula": "x̄ = argmin ∑(xᵢ−c)²　｜　m = argmin ∑|xᵢ−c|　｜　IQR = Q₃ − Q₁",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mover",
          [
            "mi",
            "x"
          ],
          [
            "mo",
            "ˉ"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "munder",
          [
            "mtext",
            "argmin"
          ],
          [
            "mi",
            "c"
          ]
        ],
        [
          "mo",
          "∑"
        ],
        [
          "msup",
          [
            "mrow",
            [
              "mo",
              "("
            ],
            [
              "msub",
              [
                "mi",
                "x"
              ],
              [
                "mi",
                "i"
              ]
            ],
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "c"
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "m"
        ],
        [
          "mo",
          "="
        ],
        [
          "munder",
          [
            "mtext",
            "argmin"
          ],
          [
            "mi",
            "c"
          ]
        ],
        [
          "mo",
          "∑"
        ],
        [
          "mo",
          "|"
        ],
        [
          "msub",
          [
            "mi",
            "x"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          "−"
        ],
        [
          "mi",
          "c"
        ],
        [
          "mo",
          "|"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "IQR"
        ],
        [
          "mo",
          "="
        ],
        [
          "msub",
          [
            "mi",
            "Q"
          ],
          [
            "mn",
            "3"
          ]
        ],
        [
          "mo",
          "−"
        ],
        [
          "msub",
          [
            "mi",
            "Q"
          ],
          [
            "mn",
            "1"
          ]
        ]
      ]
    ],
    "example": "样本 {40, 45, 50, 52, 55, 60, 62, 68, 70} 的均值为 55.8、中位数 55、标准差 10.1、IQR 为 12；仅将最大值 70 改为离群值 1000 后，均值暴涨至 159.1、标准差暴涨 30 倍至 315.4，而中位数仍为 55、IQR 仍为 12！",
    "task": "① 求导证明样本均值 x̄ 唯一最小化平方残差和 f(c) = ∑(xᵢ − c)²；② 证明单点增大 Δ 会使均值平移 Δ/n（任意无界），而当 n ≥ 3 时增大单个最大值不改变样本中位数。",
    "proof": [
      "对 f(c) = ∑ᵢ₌₁ⁿ (xᵢ − c)² 求一阶导：f′(c) = −2∑(xᵢ − c) = 2(nc − ∑xᵢ)。令 f′(c) = 0 得唯一驻点 c* = (1/n)∑xᵢ = x̄。",
      "二阶导 f″(c) = 2n > 0 恒正，故 x̄ 是严格全局唯一极小值点。",
      "若将 xₙ 增大 Δ 变为 xₙ + Δ，新均值 x̄′ = x̄ + Δ/n。令 Δ → +∞ 则 x̄′ → +∞，说明均值崩溃点为 1/n → 0（极易被单点劫持）。",
      "对排序样本 x₍₁₎ ≤ … ≤ x₍ₙ₎（n ≥ 3），将最大值增大 Δ > 0 不改变任何元素的排序位次，故处于正中的中位数（第 (n+1)/2 项或中间两项均值）严格保持不变。证毕 ∎"
    ],
    "limit": "失效边界：① 均值并非一无是处——涉及保险总赔付、总预算等总量计算（总量 = n × 均值）时绝不能用中位数替代均值；② Anscombe 四重奏表明四组均值、方差、相关系数全等的数据散点图截然不同，绝不可只看汇总数不画图；③ 遇到重度右偏（如县人口）常需先取对数变换再绘图分析。",
    "quiz": [
      "在严重右偏分布（如居民年收入，右尾拖向少数极高值）中，均值与中位数通常呈现怎样的大小关系？",
      [
        "均值显著大于中位数",
        "中位数显著大于均值",
        "两者必然严格相等"
      ],
      0,
      "右尾少数极高值会把“平方重心”均值向右大幅拉扯，而中位数只看中间排名！",
      "想象点图的物理平衡支点在右侧添了重砝码后往哪边移动。",
      "右偏分布的长右尾把均值向右拉高，通常满足 均值 > 中位数。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 5（Exploring numerical data）",
      "https://openintro-ims.netlify.app/explore-numerical"
    ]
  },
  {
    "id": "stat-06",
    "group": "统计学",
    "code": "Ch.06",
    "partId": "stat-p2",
    "title": "探索分析应用专题",
    "enTitle": "Applications: Explore",
    "lab": "explore-viz",
    "lead": "同一份完全无误的数据，换掉杂乱彩虹色、按数值重排并改成横向条形图与结论式标题后，为什么读者 3 秒就能抓住原本看 3 分钟都找不到的重点？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 6 章（§6.1.1–6.1.7 高效沟通探索结果的七大原则），并融入 Cleveland & McGill 视觉编码精度层级与 Tufte 谎言因子（Lie Factor）。",
    "prerequisite": "第 4–5 章的分类与数值数据可视化基础。",
    "theorem": "数据可视化应同时遵循视觉解码精度阶梯（位置 > 长度 > 角度 > 面积 > 色彩）与诚实比例底线（条形图零基线，谎言因子 LF = 1）：",
    "formula": "位置 > 长度 > 角度/斜率 > 面积 > 色彩　｜　Lie Factor = 图形视觉倍率 / 实际数据倍率",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "位置"
        ],
        [
          "mo",
          ">"
        ],
        [
          "mtext",
          "长度"
        ],
        [
          "mo",
          ">"
        ],
        [
          "mtext",
          "角度"
        ],
        [
          "mo",
          ">"
        ],
        [
          "mtext",
          "面积"
        ],
        [
          "mo",
          ">"
        ],
        [
          "mtext",
          "色彩"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "LF"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mtext",
            "图形变化倍率"
          ],
          [
            "mtext",
            "数据变化倍率"
          ]
        ]
      ]
    ],
    "example": "某产品转化率从 48% 涨到 52%（实际仅增 +8.3%）。若把条形图纵轴从 46% 截断起画，52% 的柱高是 48% 柱高的 3 倍（视觉增 +200%），谎言因子高达 200% / 8.3% = 24 倍——构成严重视觉误导！",
    "task": "① 用 Tufte 谎言因子（Lie Factor）定量证明为何截断纵轴零基线的条形图会扭曲数值比例，并说明为何折线图（编码位置而非长度）在明确标轴时可以不从 0 起画；② 按 Cleveland–McGill 视觉编码层级解释为何“按数值排序的横向条形图”普遍优于“字母排序的饼图”。",
    "proof": [
      "截断零基线扭曲：设两数值为 v₁, v₂（v₂ > v₁ > 0），实际倍率为 v₂/v₁。若条形图基线截断在 b ∈ (0, v₁)，读者按柱长比感知到的视觉倍率为 (v₂−b)/(v₁−b) = (v₂/v₁ − b/v₁)/(1 − b/v₁) > v₂/v₁（严格夸大，且 b 越接近 v₁ 夸大趋向无穷！）。",
      "条形图 vs 折线图：条形图依靠“从基线到顶端的长度”编码数值，截断基线直接破坏长度比例；而折线图依靠“点在坐标轴上的位置与斜率”展示变化趋势（如体温 36.5°C→38.5°C），在显著标明纵轴起点时允许聚焦变化区间。",
      "层级比较：饼图依赖“角度/面积”解码且难以比较非相邻扇区；按数值排序的横向条形图将核心对比升级为精度最高的“对齐公共基线上的位置与长度”，且水平标签零扭头阅读（OpenIntro §6.1.4–6.1.5）。证毕 ∎"
    ],
    "limit": "失效边界：① “极简”不等于删掉单位、样本量 n、数据来源或误差界——省略必要上下文反而降低可信度；② 顺序排序原则仅适用于“名义无序类别”，遇到有序变量（学历、月份、评分 1–5）绝不可按频数打乱其固有顺序！",
    "quiz": [
      "某图表展示 12 个国家的平均寿命（名义分类，无固有顺序），国家名较长，你想重点突出“日本排名第一”。按 OpenIntro 第 6 章七大原则，以下哪项改版组合最优？",
      [
        "按字母 A–Z 排竖向柱状图，给 12 个国家配 12 种鲜艳彩虹色",
        "按寿命从高到低排序改画横向条形图，11 个国家用中性灰、仅将日本用高亮蓝并写结论式标题",
        "画 3D 饼图并省略图例"
      ],
      1,
      "字母序+彩虹色制造视觉噪音，3D 饼图严重扭曲面积与角度感知！",
      "同时对照 §6.1.2（颜色聚焦）、§6.1.4（按值排序）与 §6.1.5（横向标签）。",
      "横向排序 + 灰底单色高亮 + 结论式标题完美践行第 6 章全部核心原则！"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 6（Applications: Explore）",
      "https://openintro-ims.netlify.app/explore-applications"
    ]
  },
  {
    "id": "stat-07",
    "group": "统计学",
    "code": "Ch.07",
    "partId": "stat-p3",
    "title": "一元线性回归",
    "enTitle": "Linear regression with a single predictor",
    "lab": "slr",
    "lead": "50 名大一新生的家庭年收入与助学金散落在平面上，为什么那条“残差平方和最小”的直线，斜率恰好等于相关系数乘以两标准差之比？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 7 章：残差与相关系数 r、普通最小二乘（OLS）直线、决定系数 R²、二元分类指示变量、外推陷阱与高杠杆/强影响点，并融入 ISLR Ch. 3 正交投影几何与 Cook 距离。",
    "prerequisite": "第 5 章的样本均值 x̄、ȳ 与样本标准差 s_x、s_y，以及基本一元二次函数求极值方法。",
    "theorem": "普通最小二乘法（OLS）唯一最小化残差平方和 SSE = ∑(yᵢ − b₀ − b₁xᵢ)²；拟合直线必过样本质心 (x̄, ȳ)，且在一元线性回归中决定系数精确等于相关系数的平方：",
    "formula": "b₁ = r (s_y / s_x)　｜　b₀ = ȳ − b₁ x̄　｜　R² = 1 − SSE/SST = r²",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "b"
          ],
          [
            "mn",
            "1"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "r"
        ],
        [
          "mfrac",
          [
            "msub",
            [
              "mi",
              "s"
            ],
            [
              "mi",
              "y"
            ]
          ],
          [
            "msub",
            [
              "mi",
              "s"
            ],
            [
              "mi",
              "x"
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mi",
            "b"
          ],
          [
            "mn",
            "0"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mover",
          [
            "mi",
            "y"
          ],
          [
            "mo",
            "¯"
          ]
        ],
        [
          "mo",
          "−"
        ],
        [
          "msub",
          [
            "mi",
            "b"
          ],
          [
            "mn",
            "1"
          ]
        ],
        [
          "mover",
          [
            "mi",
            "x"
          ],
          [
            "mo",
            "¯"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msup",
          [
            "mi",
            "R"
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mfrac",
          [
            "mtext",
            "SSE"
          ],
          [
            "mtext",
            "SST"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "msup",
          [
            "mi",
            "r"
          ],
          [
            "mn",
            "2"
          ]
        ]
      ]
    ],
    "example": "在 OpenIntro elmhurst（n=50）助学金案例中，x̄ = 101.8（千美元）、s_x = 63.2、ȳ = 19.94、s_y = 5.46、r = −0.499。代入得 b₁ = −0.499 × (5.46/63.2) ≈ −0.0431，b₀ = 19.94 − (−0.0431)(101.8) ≈ 24.32，R² = (−0.499)² ≈ 24.9%。",
    "task": "从目标函数 Q(b₀, b₁) = ∑(yᵢ − b₀ − b₁xᵢ)² 出发，严格推导：① 一阶正规方程与 ∑eᵢ = 0、∑xᵢeᵢ = 0；② 拟合直线必过 (x̄, ȳ) 与斜率公式 b₁ = r(s_y/s_x)；③ 几何正交分解 SST = SSR + SSE 及 R² = r²。",
    "proof": [
      "对 b₀ 求偏导令为零：∂Q/∂b₀ = −2∑(yᵢ − b₀ − b₁xᵢ) = −2∑eᵢ = 0 ⇒ ∑eᵢ = 0。两边同除 n 得 ȳ − b₀ − b₁x̄ = 0，故 b₀ = ȳ − b₁x̄（直线必过质心 (x̄, ȳ)）。",
      "将 b₀ 代入残差得 eᵢ = (yᵢ − ȳ) − b₁(xᵢ − x̄)。对 b₁ 求偏导令为零：∂Q/∂b₁ = −2∑(xᵢ − x̄)[(yᵢ − ȳ) − b₁(xᵢ − x̄)] = 0（几何上即残差向量 e ⊥ x）。",
      "解出 b₁ = ∑(xᵢ − x̄)(yᵢ − ȳ) / ∑(xᵢ − x̄)²。分子分母同除 (n−1)s_x s_y 并按皮尔逊 r 定义化简，立得 b₁ = r · (s_y / s_x)。",
      "方差分解：写 yᵢ − ȳ = (ŷᵢ − ȳ) + eᵢ，平方求和交叉项 2∑(ŷᵢ − ȳ)eᵢ = 2b₁∑(xᵢ − x̄)eᵢ = 0，故 SST = SSR + SSE。于是 R² = SSR/SST = b₁²∑(xᵢ − x̄)² / ∑(yᵢ − ȳ)² = [r(s_y/s_x)]²(s_x²/s_y²) = r²。证毕 ∎"
    ],
    "limit": "失效边界：① 相关系数 r = 0 仅表示无线性趋势，不代表独立（如对称抛物线 y = x²）；② 超出观测 x 区间做外推（如用 elmhurst 预测百万年薪家庭助学金得负值）极易荒谬；③ 远离 x̄ 且偏离主趋势的强影响点会凭杠杆值 hᵢᵢ 猛拽斜率，须结合残差图与 Cook 距离排查。",
    "quiz": [
      "在 OpenIntro mariokart 二手/全新卡带回归中，fitted line 为 pricê = 42.87 + 10.90 × cond_new（全新=1，二手=0）。全新卡带的平均成交价预测值是多少？",
      [
        "$42.87",
        "$53.77",
        "$10.90"
      ],
      1,
      "$42.87 是 cond_new = 0（二手基准组）的均值；$10.90 是两组均值之差！",
      "将 cond_new = 1 代入回归直线方程。",
      "42.87 + 10.90 × 1 = $53.77。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 7（Linear regression with a single predictor）",
      "https://openintro-ims.netlify.app/model-slr"
    ]
  },
  {
    "id": "stat-08",
    "group": "统计学",
    "code": "Ch.08",
    "partId": "stat-p3",
    "title": "多元线性回归",
    "enTitle": "Linear regression with multiple predictors",
    "lab": "mlr",
    "lead": "往回归方程里硬塞 10 个纯随机噪声列，原始 R² 竟然还是越来越高！怎样用调整后 R²、偏斜率与 VIF 拆穿虚胖模型与共线性陷阱？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 8 章：多水平指示变量编码、平行斜率 vs 交互项、调整后 R²、共线性与逐步模型选择，并深入补充 Frisch–Waugh–Lovell 偏斜率定理与方差膨胀因子（VIF）。",
    "prerequisite": "第 7 章的一元 OLS 回归、SSE/SST 与 0/1 指示变量概念。",
    "theorem": "多元回归的偏斜率 bⱼ 度量控制其余变量不变时的边际效应（FWL 残差回归恒等式）；调整后 R² 通过自由度惩罚抑制无效变量，VIF 定量刻画共线性引起的方差膨胀：",
    "formula": "R²_adj = 1 − (1 − R²)(n − 1)/(n − k − 1)　｜　VIFⱼ = 1 / (1 − Rⱼ²)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "msup",
            [
              "mi",
              "R"
            ],
            [
              "mn",
              "2"
            ]
          ],
          [
            "mtext",
            "adj"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mo",
          "("
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          "−"
        ],
        [
          "msup",
          [
            "mi",
            "R"
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mi",
              "n"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mrow",
            [
              "mi",
              "n"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "k"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mn",
              "1"
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mtext",
            "VIF"
          ],
          [
            "mi",
            "j"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mn",
            "1"
          ],
          [
            "mrow",
            [
              "mn",
              "1"
            ],
            [
              "mo",
              "−"
            ],
            [
              "msub",
              [
                "msup",
                [
                  "mi",
                  "R"
                ],
                [
                  "mn",
                  "2"
                ]
              ],
              [
                "mi",
                "j"
              ]
            ]
          ]
        ]
      ]
    ],
    "example": "在 OpenIntro loans_full_schema（n=10,000）贷款模型中，3 水平分类变量 verified_income 需设为 2 个指示变量（以“未核验”为基准）：ratê = 11.10 + 1.42·SourceVer + 3.25·Verified。若某模型 n = 21、k = 4、R² = 0.80，则 R²_adj = 1 − 0.20 × (20/16) = 0.75。",
    "task": "① 证明向含截距模型中引入全部 k 个分类水平指示变量必然导致完全共线性（虚拟变量陷阱）；② 证明原始 R² 在增添任意新预测变量后永不下降，而 R²_adj 当且仅当新增变量使均方残差 SSE/(n−k−1) 真正下降时才会上升；③ 简述 Frisch–Waugh–Lovell 定理如何用两步正交投影还原偏斜率 bⱼ。",
    "proof": [
      "虚拟变量陷阱：设分类变量 k 个水平的指示向量为 d₁, …, dₖ。因每个观测恰好落入唯一水平，处处有 d₁ + d₂ + ⋯ + dₖ = 1（常数截距列），列向量线性相关导致 XᵀX 奇异、系数有无穷多解，故必须省略 1 个基准水平。",
      "原始 R² 单调性：新增预测变量 x_{k+1} 后，旧模型对应新参数空间中令 b_{k+1} = 0 的特例；在更大子空间上最小化 SSE 必有 SSE_新 ≤ SSE_旧，而 SST 不变，故 R²_新 = 1 − SSE_新/SST ≥ R²_旧 恒成立。",
      "调整后 R² 判据：记均方误差估计 s²_e = SSE/(n−k−1)，则 R²_adj = 1 − s²_e / [SST/(n−1)]。由于分母常数，R²_adj 上升当且仅当 s²_e 严格下降（即 SSE 降幅足以抵消分母自由度减 1 的损失）。",
      "FWL 偏斜率定理：令 M_{−j} 为将向量投影到其余变量 X_{−j} 正交补空间的投影阵。多元正规方程 Xᵀ(y − Xb) = 0 在分块消元后化为 (M_{−j}xⱼ)ᵀ(M_{−j}y − bⱼ M_{−j}xⱼ) = 0，即 bⱼ 恰好等于残差化 ỹ 对残差化 x̃ⱼ 的过原点一元回归斜率！证毕 ∎"
    ],
    "limit": "失效边界：① 严重共线性（VIF > 5–10）虽未必毁掉整体预测 ŷ，却会让单个偏斜率方差暴涨、符号反转，难以解读各自独立贡献；② 贪心逐步回归（向前/向后选择）会过拟合样本噪音并令事后 p 值严重失真；③ 观测数据多元回归的“控制变量”仍无法消除未测混杂或碰撞点偏差。",
    "quiz": [
      "某回归模型含两个强相关预测变量 x₁ 与 x₂。将 x₁ 对 x₂ 回归得到 R₁² = 0.90。共线性使 β̂₁ 的方差相比正交情形放大了多少倍（VIF₁）？",
      [
        "1.11 倍",
        "9 倍",
        "10 倍"
      ],
      2,
      "VIF = 1 / (1 − R₁²)，不是 1 / R₁² 或 R₁² / (1 − R₁²)！",
      "代入 VIF₁ = 1 / (1 − 0.90)。",
      "VIF₁ = 1 / 0.10 = 10 倍，标准误被放大 √10 ≈ 3.16 倍！"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 8（Linear regression with multiple predictors）",
      "https://openintro-ims.netlify.app/model-mlr"
    ]
  },
  {
    "id": "stat-09",
    "group": "统计学",
    "code": "Ch.09",
    "partId": "stat-p3",
    "title": "逻辑回归",
    "enTitle": "Logistic regression",
    "lab": "logistic",
    "lead": "垃圾邮件只有 0 和 1 两种标签。如果硬套普通直线回归，预测概率竟会飙出 120% 或 −15%！Logit 联结函数怎样把无限实数轴优雅地压进 (0, 1)？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 9 章：二元响应与 email/resume 案例、Logit 联结与 Sigmoid S 型曲线、对数优势与优势比（OR）、非对称阈值与混淆矩阵/校准图，并剖析优势比 OR vs 相对风险 RR 误读陷阱。",
    "prerequisite": "第 8 章的线性预测子 η = b₀ + ∑bⱼxⱼ、自然对数 ln 与指数函数 eˣ、赔率 Odds = p/(1−p)。",
    "theorem": "逻辑回归通过 Logit 联结将线性预测子 η 映射为事件概率 p̂ ∈ (0, 1)，每增 1 单位 xⱼ 使事件优势乘以优势比 OR = e^{bⱼ}；优势比与相对风险满足精确换算恒等式：",
    "formula": "ln[p̂ / (1 − p̂)] = η ⇔ p̂ = 1 / (1 + e⁻η)　｜　OR = RR · (1 − p₀)/(1 − p₁)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "ln"
        ],
        [
          "mo",
          "("
        ],
        [
          "mfrac",
          [
            "mover",
            [
              "mi",
              "p"
            ],
            [
              "mo",
              "^"
            ]
          ],
          [
            "mrow",
            [
              "mn",
              "1"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mover",
              [
                "mi",
                "p"
              ],
              [
                "mo",
                "^"
              ]
            ]
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "η"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mspace"
        ],
        [
          "mover",
          [
            "mi",
            "p"
          ],
          [
            "mo",
            "^"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mn",
            "1"
          ],
          [
            "mrow",
            [
              "mn",
              "1"
            ],
            [
              "mo",
              "+"
            ],
            [
              "msup",
              [
                "mi",
                "e"
              ],
              [
                "mrow",
                [
                  "mo",
                  "−"
                ],
                [
                  "mi",
                  "η"
                ]
              ]
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "OR"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "RR"
        ],
        [
          "mo",
          "·"
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mn",
              "1"
            ],
            [
              "mo",
              "−"
            ],
            [
              "msub",
              [
                "mi",
                "p"
              ],
              [
                "mn",
                "0"
              ]
            ]
          ],
          [
            "mrow",
            [
              "mn",
              "1"
            ],
            [
              "mo",
              "−"
            ],
            [
              "msub",
              [
                "mi",
                "p"
              ],
              [
                "mn",
                "1"
              ]
            ]
          ]
        ]
      ]
    ],
    "example": "在 OpenIntro email（n=3,921）垃圾邮件模型中，正文含“winner”系数 b ≈ +1.70，表示其他特征不变时垃圾邮件优势乘以 e^{1.70} ≈ 5.47 倍；而主题含“Re:”系数 b ≈ −3.05，优势降至原来的 e^{−3.05} ≈ 0.047 倍！",
    "task": "① 从 Logit 定义 ln[p/(1−p)] = η 严格反解 Sigmoid 概率公式并证明其严格递增且值域为 (0, 1)；② 证明 xⱼ 增加 1 单位对应优势比 OR = e^{bⱼ}；③ 严格证明 OR = RR · (1−p₀)/(1−p₁)，并说明为何对常见结局（如 p₀ = 0.4, p₁ = 0.6）将 OR 误读为 RR 会严重夸大效应。",
    "proof": [
      "反解 Sigmoid：对 ln[p/(1−p)] = η 两边取指数得 p/(1−p) = e^η ⇒ p = e^η − p·e^η ⇒ p(1 + e^η) = e^η ⇒ p = e^η/(1 + e^η) = 1/(1 + e^{−η})。因 e^{−η} > 0，分母恒大于 1，故 p ∈ (0, 1)；求导 dp/dη = p(1−p) > 0 恒正，严格单调递增。",
      "优势比导出：固定其余变量，xⱼ 增加 1 使线性预测子由 η 变为 η + bⱼ。新旧优势之比 = e^{η + bⱼ} / e^η = e^{bⱼ}，与其余变量取值无关！",
      "OR 与 RR 关系：按定义 OR = [p₁/(1−p₁)] / [p₀/(1−p₀)] = (p₁/p₀) · [(1−p₀)/(1−p₁)] = RR · (1−p₀)/(1−p₁)。",
      "夸大效应证伪：当 p₁ > p₀ 时 (1−p₀)/(1−p₁) > 1，故 OR 恒严格大于 RR；仅当 p₀, p₁ ≪ 1 时 (1−p₀)/(1−p₁) ≈ 1 才有 OR ≈ RR。代 p₀ = 0.4、p₁ = 0.6 得 RR = 1.5，而 OR = 1.5 × (0.6/0.4) = 2.25，夸大了 50%！证毕 ∎"
    ],
    "limit": "失效边界：① 切勿将逻辑回归系数 e^{bⱼ} 直接说成“概率变为几倍”（仅在极罕见事件下才近似等于相对风险 RR）；② 分类准确率（Accuracy）在极度不平衡数据（如 1% 欺诈）上毫无意义（全猜 0 也有 99% 准确率！），须改看混淆矩阵灵敏度/特异度与成本敏感阈值；③ 样本完全线性可分时极大似然估计会发散至无穷。",
    "quiz": [
      "某临床研究中，对照组发病率 p₀ = 20%，暴露组发病率 p₁ = 50%。真实相对风险 RR = 2.5 倍，那么对应的优势比 OR 是多少？",
      [
        "2.5",
        "4.0",
        "1.5"
      ],
      1,
      "2.5 是相对风险 RR；常见事件下 OR 必然大于 RR！",
      "分别算两组优势：暴露组 0.5/0.5 = 1，对照组 0.2/0.8 = 0.25，再相除。",
      "OR = 1 / 0.25 = 4.0（把 OR = 4.0 误报为“风险增至 4 倍”会比真实 2.5 倍夸大 60%！）。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 9（Logistic regression）",
      "https://openintro-ims.netlify.app/model-logistic"
    ]
  },
  {
    "id": "stat-10",
    "group": "统计学",
    "code": "Ch.10",
    "partId": "stat-p3",
    "title": "回归建模应用专题",
    "enTitle": "Applications: Model",
    "lab": "cv-overfit",
    "lead": "用 98 套 Duke Forest 住宅数据训练一个塞满高阶项的复杂模型，训练集误差几乎归零，为什么一拿到新挂牌房子上预测就惨不忍睹？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 10 章：Duke Forest 房价综合建模、留出切分与 k-折交叉验证（SSE_CV / RMSE_CV）、简约原则与过拟合防范，并深入补充 ISLR Ch. 5 测试误差的偏差-方差分解与折数 k 选择权衡。",
    "prerequisite": "第 7–9 章的线性/逻辑回归拟合、残差 SSE 以及第 2 章的均方误差期望分解。",
    "theorem": "k-折交叉验证用折外残差评估真实样本外预测误差；任意新测试点 x₀ 上的期望测试均方误差精确分解为估计方差、偏差平方与不可约噪声三项之和：",
    "formula": "RMSE_CV = √[ (1/n) ∑(yᵢ − ŷᵢ^{(−k)})² ]　｜　E[(Y₀ − f̂(x₀))²] = Var(f̂) + [Bias(f̂)]² + σ²",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mtext",
            "RMSE"
          ],
          [
            "mtext",
            "CV"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mo",
          "√"
        ],
        [
          "mo",
          "("
        ],
        [
          "mfrac",
          [
            "mn",
            "1"
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "munderover",
          [
            "mo",
            "∑"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mo",
              "="
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "msup",
          [
            "mrow",
            [
              "mo",
              "("
            ],
            [
              "msub",
              [
                "mi",
                "y"
              ],
              [
                "mi",
                "i"
              ]
            ],
            [
              "mo",
              "−"
            ],
            [
              "msub",
              [
                "mover",
                [
                  "mi",
                  "y"
                ],
                [
                  "mo",
                  "^"
                ]
              ],
              [
                "mrow",
                [
                  "mi",
                  "i"
                ],
                [
                  "mo",
                  ","
                ],
                [
                  "mtext",
                  "CV"
                ]
              ]
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "MSE"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "Var"
        ],
        [
          "mo",
          "("
        ],
        [
          "mover",
          [
            "mi",
            "f"
          ],
          [
            "mo",
            "^"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "+"
        ],
        [
          "msup",
          [
            "mtext",
            "Bias"
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mo",
          "+"
        ],
        [
          "msup",
          [
            "mi",
            "σ"
          ],
          [
            "mn",
            "2"
          ]
        ]
      ]
    ],
    "example": "在 OpenIntro duke_forest（n=98）4-折交叉验证中，仅保留建筑面积 area 等核心结构变量的简约模型反而获得比冗长全模型更低的折外 RMSE_CV；而盲目追逐 125 万美元个别豪宅的过拟合模型在折外验证集上预测误差剧烈反弹！",
    "task": "① 设真实生成过程 Y₀ = f(x₀) + ε（E[ε] = 0，Var(ε) = σ²，新噪声 ε 独立于训练所得预测器 f̂(x₀)），严格证明期望测试均方误差分解 E[(Y₀ − f̂(x₀))²] = Var(f̂(x₀)) + [Bias(f̂(x₀))]² + σ²；② 解释为何 k = 5 或 10 的 k-折 CV 在偏差-方差权衡上往往优于留一法（LOOCV）。",
    "proof": [
      "记 f = f(x₀)（确定真值），f̂ = f̂(x₀)（由随机训练集估计出的随机量），m = E[f̂]。展开 Y₀ − f̂ = (f − f̂) + ε。",
      "平方取期望：E[(Y₀ − f̂)²] = E[(f − f̂)²] + 2E[(f − f̂)ε] + E[ε²]。因新测试噪声 ε 独立于训练集估计 f̂ 且 E[ε] = 0，交叉项 2E[f − f̂]E[ε] = 0，且 E[ε²] = Var(ε) = σ²。",
      "对第一项插入 −m + m：E[(f − m + m − f̂)²] = (f − m)² + E[(f̂ − m)²] + 2(f − m)E[m − f̂]。因 E[m − f̂] = 0，剩余项恰好是 [Bias(f̂)]² + Var(f̂)。",
      "合并得 E[(Y₀ − f̂)²] = Var(f̂) + [Bias(f̂)]² + σ²。对于 LOOCV（k = n），每折训练集共享 n−2 个相同样本，各折拟合高度正相关，导致平均误差估计方差偏高；而 k = 5 或 10 使各折重叠度降低，实现偏差与方差的最优折中。证毕 ∎"
    ],
    "limit": "失效边界：① 严禁数据泄漏（Data leakage）——若在切分 CV 折前先用全量数据做特征筛选、插补或标准化，测试信息已渗入训练，CV 误差会虚假偏低；② 时间序列或空间聚集数据不可随机乱序切折，必须按时间滚动或按群组切分（Blocked CV）；③ 不可约误差 σ² 锁死了任何模型的理论最优下界。",
    "quiz": [
      "某模型在测试点 x₀ 处的估计偏差 Bias(f̂) = 2、估计方差 Var(f̂) = 5，数据本身不可约噪声方差 σ² = 4。该点的理论期望测试均方误差是多少？",
      [
        "11",
        "13",
        "21"
      ],
      1,
      "注意公式里是“偏差的平方” Bias² = 2² = 4，不是直接加 Bias = 2！",
      "套用三项分解：Var(f̂) + [Bias(f̂)]² + σ²。",
      "5 + 2² + 4 = 5 + 4 + 4 = 13。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 10（Applications: Model）",
      "https://openintro-ims.netlify.app/model-applications"
    ]
  },
  {
    "id": "stat-11",
    "group": "统计学",
    "code": "Ch.11",
    "partId": "stat-p4",
    "title": "随机化假设检验",
    "enTitle": "Hypothesis testing with randomization",
    "lab": "randomization",
    "lead": "48 份完全相同的银行晋升档案只改了男女姓名，男性获晋升 21/24，女性仅 14/24。差出近 30 个百分点，怎么用一副扑克牌算出“这纯属运气”的概率？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 11 章：性别歧视（21/24 vs 14/24）与机会成本（56/75 vs 41/75）随机实验、原假设与备择假设、洗牌置换零分布、p 值严格定义与决策措辞，并融入 MIT 18.05 Class 17 频率派逻辑。",
    "prerequisite": "第 1–2 章的随机对照实验分派机制、样本比例差 Δp̂ 及第 2 讲条件概率 P(A | B) 与 P(B | A) 之区别。",
    "theorem": "在原假设 H₀（标签与结果独立）下，固定总成功数与总失败数反复随机重排分组标签即得精确置换零分布；p 值定义为条件在 H₀ 为真下的极端尾概率：",
    "formula": "p-value = P(统计量达到观测值或更极端 | H₀ 为真)　≠　P(H₀ 为真 | 数据)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "p-value"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mo",
          "|"
        ],
        [
          "mi",
          "T"
        ],
        [
          "mo",
          "|"
        ],
        [
          "mo",
          "≥"
        ],
        [
          "mo",
          "|"
        ],
        [
          "msub",
          [
            "mi",
            "t"
          ],
          [
            "mtext",
            "obs"
          ]
        ],
        [
          "mo",
          "|"
        ],
        [
          "mo",
          "∣"
        ],
        [
          "msub",
          [
            "mi",
            "H"
          ],
          [
            "mn",
            "0"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "≠"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "H"
          ],
          [
            "mn",
            "0"
          ]
        ],
        [
          "mo",
          "∣"
        ],
        [
          "mtext",
          "Data"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "在 OpenIntro sex_discrimination（n=48）案例中，p̂_M − p̂_F = 21/24 − 14/24 = +29.2 pp。将 35 张“晋升”与 13 张“未晋升”卡片洗牌 1,000 次发成两组 24 张，仅约 24 次出现 ≥ 29.2 pp（单侧 p ≈ 0.024 < 0.05），强力反驳原假设！",
    "task": "① 用古典超几何组合计数精确验证 sex_discrimination 案例中“在 35 晋升 / 13 未晋升中随机抽 24 份男性档案，恰好 ≥ 21 份获晋升”的单侧精确 p 值；② 用贝叶斯法则严格辨析为何 p 值 P(Data | H₀) 绝不等同于原假设为真的概率 P(H₀ | Data)。",
    "proof": [
      "样本空间总数：把 48 份结果固定、随机选 24 份贴男性标签，在 H₀ 下共有 C(48, 24) 种等可能分配方案。",
      "极端事件计数：男性组晋升数 k ≥ 21 等价于 k ∈ {21, 22, 23, 24}，对应方案数为 ∑_{k=21}^{24} C(35, k)·C(13, 24−k)。",
      "精确求和比值：k=21 占比约 0.02096、k=22 约 0.00334、k=23 约 0.00024、k=24 约 0.000005，合计精确单侧 p = 0.02454（与 1,000 次洗牌模拟 p ≈ 0.024 高度吻合！）。",
      "逆条件辨析：由贝叶斯法则 P(H₀|D) = P(D|H₀)P(H₀) / [P(D|H₀)P(H₀) + P(D|H_A)P(H_A)]。即便 p = P(D|H₀) 很小，若先验 P(H₀) 极高且检验功效偏低，P(H₀|D) 仍可能远大于 p——直接把 p 值念作“原假设为真概率”是经典的检察官谬误！证毕 ∎"
    ],
    "limit": "失效边界：① p ≥ α 时只能说“无法拒绝 H₀”，绝不可说“接受 H₀”或“证明无差异”；② 置换检验要求在 H₀ 下各观测具有可交换性（由随机分派或无关联独立抽样保证）；③ 单侧检验必须在看数据之前由领域理论预先锁定，事后偷看方向改单侧会将第一类错误翻倍！",
    "quiz": [
      "在 OpenIntro 机会成本实验（150 人随机分两组）中，洗牌模拟得到 p = 0.006。以下哪句解读严格符合频率派定义？",
      [
        "原假设“提醒机会成本毫无作用”为真的概率只有 0.6%",
        "假定提醒机会成本毫无作用，仅凭随机分组观察到如此大或更大购买率降幅的概率约为 0.6%",
        "证明机会成本提醒让 99.4% 的学生放弃购买 DVD"
      ],
      1,
      "选项 A 犯了将 P(Data|H₀) 与 P(H₀|Data) 混淆的逆条件谬误；选项 C 混淆了 p 值与效应比例！",
      "紧扣条件概率的竖线右边：给定 H₀ 为真！",
      "p 值是在 H₀ 为真的条件下，数据达到观测极端度或更极端的概率。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 11（Hypothesis testing with randomization）",
      "https://openintro-ims.netlify.app/foundations-randomization"
    ]
  },
  {
    "id": "stat-12",
    "group": "统计学",
    "code": "Ch.12",
    "partId": "stat-p4",
    "title": "Bootstrap 置信区间",
    "enTitle": "Confidence intervals with bootstrapping",
    "lab": "bootstrap",
    "lead": "手头只有 20 套曼哈顿一居室的租金样本，没钱再去市场重抽 1,000 遍。为什么把这 20 张卡片“有放回”地反复重抽，就能凭空量出总体均值的误差范围？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 12 章：有放回重抽样机理、Bootstrap 标准误与百分位置信区间、置信水平与样本量权衡、频率派置信区间严格解读，并补充 Efron & Hastie Bootstrap 失效边界。",
    "prerequisite": "第 2 章的总体参数 vs 样本统计量、第 5 章的百分位数与标准差，以及第 11 章的计算模拟思想。",
    "theorem": "通过从容量 n 的原始样本中有放回重抽容量 n 的 B 份 Bootstrap 样本，其统计量分布近似真实抽样波动；由此构造百分位区间与 SE 区间：",
    "formula": "CI_pct = [q_{α/2}, q_{1−α/2}]　｜　CI_SE = θ̂ ± z* · SE_boot",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mtext",
            "CI"
          ],
          [
            "mtext",
            "pct"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mo",
          "["
        ],
        [
          "msub",
          [
            "mi",
            "q"
          ],
          [
            "mrow",
            [
              "mi",
              "α"
            ],
            [
              "mo",
              "/"
            ],
            [
              "mn",
              "2"
            ]
          ]
        ],
        [
          "mo",
          ","
        ],
        [
          "msub",
          [
            "mi",
            "q"
          ],
          [
            "mrow",
            [
              "mn",
              "1"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "α"
            ],
            [
              "mo",
              "/"
            ],
            [
              "mn",
              "2"
            ]
          ]
        ],
        [
          "mo",
          "]"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mtext",
            "CI"
          ],
          [
            "mtext",
            "SE"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mover",
          [
            "mi",
            "θ"
          ],
          [
            "mo",
            "^"
          ]
        ],
        [
          "mo",
          "±"
        ],
        [
          "msup",
          [
            "mi",
            "z"
          ],
          [
            "mo",
            "*"
          ]
        ],
        [
          "mo",
          "·"
        ],
        [
          "msub",
          [
            "mtext",
            "SE"
          ],
          [
            "mtext",
            "boot"
          ]
        ]
      ]
    ],
    "example": "在曼哈顿 20 套一居室租金案例中，经 10,000 次有放回重抽得样本均值分布，取第 2.5 与第 97.5 百分位数得 95% 置信区间 [$2,280, $2,980]；在医疗顾问 3/62（4.84%）案例中，百分位区间天然守住非负下界 [0.0%, 11.3%]。",
    "task": "① 解释为何 Bootstrap 重抽样必须“有放回”且每次重抽容量严格等于原始样本量 n；② 严格证明 Efron & Hastie 经典失效反例：对 Uniform(0, θ) 样本最大值 X_{(n)}，单次 Bootstrap 重抽恰好等于原最大值的概率极限为 1 − e⁻¹ ≈ 63.2%，从而揭示标准非参数 Bootstrap 在极值边界上的数学崩溃。",
    "proof": [
      "为何有放回与等容量：若不放回从 n 个中抽 n 个，每次都原样复制原样本，SE_boot = 0；若重抽容量 m ≠ n，则模拟出的标准误按 1/√m 而非 1/√n 缩放，错误估计原样本精度。",
      "均匀分布最大值反例：设 X₁, …, Xₙ ~ Uniform(0, θ)，原样本最大值为 M = X_{(n)}。在有放回重抽 n 个元素时，重抽最大值 M* = M 当且仅当原最大值 M 至少被抽中 1 次。",
      "精确计算概率：每次独立未抽中 M 的概率为 1 − 1/n，连续 n 次都未抽中 M 的概率为 (1 − 1/n)ⁿ，故 P(M* = M | 样本) = 1 − (1 − 1/n)ⁿ。",
      "取大样本极限：利用重要极限 lim_{n→∞}(1 − 1/n)ⁿ = e⁻¹ ≈ 0.3679，立得 P(M* = M) → 1 − e⁻¹ ≈ 63.21%！真实最大值的抽样分布是连续光滑的，Bootstrap 却在右端点堆出 63.2% 的退化点质量，宣告标准 Bootstrap 失效。证毕 ∎"
    ],
    "limit": "失效边界：① Bootstrap 永远无法修正有偏抽样（便利样本重抽一万次仍围绕错误中心打转）；② 对极值统计量（max/min）、极小样本或强相依/时间序列数据（需改用块状 Bootstrap）会系统失效；③ 95% 置信水平属于区间构造流程，绝不代表“95% 的单个观测落在该区间内”。",
    "quiz": [
      "某研究算得全市居民日均通勤时间的 95% Bootstrap 置信区间为 [32 分钟, 38 分钟]。以下哪项解读严格正确？",
      [
        "全市 95% 的居民每天通勤时间都在 32 到 38 分钟之间",
        "我们有 95% 的置信度认为全市居民的平均通勤时间落在 32 到 38 分钟之间（该构造方法长期覆盖率 95%）",
        "如果把样本量缩小一半，置信区间会变得更窄"
      ],
      1,
      "选项 A 混淆了“总体均值区间”与“个体数据分布范围”；缩小样本量会增大 SE、拉宽区间！",
      "置信区间框住的是总体参数 μ，且置信度刻画方法论的长期覆盖频率。",
      "B 准确表达了频率派置信区间对总体均值的涵义。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 12（Confidence intervals with bootstrapping）",
      "https://openintro-ims.netlify.app/foundations-bootstrapping"
    ]
  },
  {
    "id": "stat-13",
    "group": "统计学",
    "code": "Ch.13",
    "partId": "stat-p4",
    "title": "基于数学模型的推断",
    "enTitle": "Inference with mathematical models",
    "lab": "math-inf",
    "lead": "每次做检验或画区间都要跑 10,000 次模拟吗？中心极限定理怎样把千变万化的独立抽样统一收敛成一条简洁的正态钟形曲线——又在何时悄然崩盘？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 13 章：中心极限定理（CLT）与抽样分布、标准误公式与 √n 缩放律、Z 分数与临界值、正态假设检验与置信区间（SE 代入 p₀ vs p̂）及独立性/成功-失败条件，并衔接 MIT 6.041SC Lec 20。",
    "prerequisite": "第 5 讲离散随机变量方差、第 11–12 章的 p 值与置信区间概念。",
    "theorem": "当观测独立且满足成功-失败条件（np ≥ 10 且 n(1−p) ≥ 10）时，样本比例 p̂ 近似服从正态分布，标准化 Z 分数服从标准正态 N(0, 1)：",
    "formula": "SE(p̂) = √[ p(1−p) / n ]　｜　Z = (p̂ − p₀) / SE₀　｜　CI = p̂ ± z* · SE",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "SE"
        ],
        [
          "mo",
          "("
        ],
        [
          "mover",
          [
            "mi",
            "p"
          ],
          [
            "mo",
            "^"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mo",
          "√"
        ],
        [
          "mo",
          "("
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mi",
              "p"
            ],
            [
              "mo",
              "("
            ],
            [
              "mn",
              "1"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "p"
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "Z"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mover",
              [
                "mi",
                "p"
              ],
              [
                "mo",
                "^"
              ]
            ],
            [
              "mo",
              "−"
            ],
            [
              "msub",
              [
                "mi",
                "p"
              ],
              [
                "mn",
                "0"
              ]
            ]
          ],
          [
            "msub",
            [
              "mtext",
              "SE"
            ],
            [
              "mn",
              "0"
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "CI"
        ],
        [
          "mo",
          "="
        ],
        [
          "mover",
          [
            "mi",
            "p"
          ],
          [
            "mo",
            "^"
          ]
        ],
        [
          "mo",
          "±"
        ],
        [
          "msup",
          [
            "mi",
            "z"
          ],
          [
            "mo",
            "*"
          ]
        ],
        [
          "mo",
          "·"
        ],
        [
          "mtext",
          "SE"
        ]
      ]
    ],
    "example": "随机抽查 n = 1,000 名选民测得支持率 p̂ = 0.52（满足 520 ≥ 10 与 480 ≥ 10）。置信区间用 SE = √(0.52×0.48/1000) ≈ 0.0158，95% CI = [0.489, 0.551]；检验 H₀: p = 0.50 则用 SE₀ = √(0.5×0.5/1000) ≈ 0.01581，Z = 0.02/0.01581 ≈ 1.265（双侧 p ≈ 0.206）。",
    "task": "① 将样本比例写作 n 个独立同分布伯努利随机变量的均值 p̂ = (1/n)∑Xᵢ，从概率论方差公式严格推导 E[p̂] = p 与 SE(p̂) = √[p(1−p)/n]；② 证明把标准误压低为原来的 1/c 倍必须将样本量扩大为 c² 倍；③ 阐明假设检验用 SE(p₀) 而置信区间用 SE(p̂) 的逻辑根源。",
    "proof": [
      "期望无偏性：设 X₁, …, Xₙ ~ i.i.d. Bernoulli(p)，每个 E[Xᵢ] = p。由期望线性性 E[p̂] = (1/n)∑E[Xᵢ] = (1/n)(np) = p。",
      "标准误推导：单次伯努利方差 Var(Xᵢ) = p(1−p)。由独立性方差可加与常数平方提出律：Var(p̂) = (1/n²)∑Var(Xᵢ) = np(1−p)/n² = p(1−p)/n，开平方即得 SE(p̂) = √[p(1−p)/n]。",
      "平方缩放律：若要求 SE(n′) = SE(n) / c，即 1/√n′ = 1/(c√n)，两边平方倒数立得 n′ = c² n（例如精度翻倍 c=2 须 4 倍样本！）。",
      "代入原则：假设检验全程在条件“H₀: p = p₀ 成立”下评估尾概率，故真参数已知假设为 p₀，须用 SE₀ = √[p₀(1−p₀)/n]；置信区间则不假设任何特定 p₀，只能以观测样本最优插件估计 p̂ 计算 SE。证毕 ∎"
    ],
    "limit": "失效边界：① 若违背成功-失败条件（如医疗顾问案例 n=62, p₀=0.10 得 np₀ = 6.2 < 10），真实分布显著偏态，正态近似失效；② 观测不独立（如整群相关或伪重复）会严重低估真实标准误；③ 衔接 MIT 6.041SC Lec 20：若底层分布方差无穷（如重尾柯西分布），中心极限定理彻底不成立！",
    "quiz": [
      "检验原假设 H₀: p = 0.10 时，至少需要多大样本量 n 才能满足 OpenIntro 的成功-失败正态近似条件（np₀ ≥ 10 且 n(1−p₀) ≥ 10）？",
      [
        "n ≥ 10",
        "n ≥ 100",
        "n ≥ 1,000"
      ],
      1,
      "若 n = 10，则 np₀ = 1 < 10 严重不达标！",
      "解不等式 0.10 n ≥ 10 与 0.90 n ≥ 10 取较大者。",
      "0.10 n ≥ 10 ⇒ n ≥ 100（此时 n(1−p₀) = 90 ≥ 10 自动满足）。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 13（Inference with mathematical models）",
      "https://openintro-ims.netlify.app/foundations-mathematical"
    ]
  },
  {
    "id": "stat-14",
    "group": "统计学",
    "code": "Ch.14",
    "partId": "stat-p4",
    "title": "决策错误与统计功效",
    "enTitle": "Decision Errors",
    "lab": "hypothesis",
    "lead": "把显著性门槛 α 从 0.05 压紧到 0.001，误报确实少了，为什么漏检有效新药的风险却跟着暴涨？同时做 20 次检验为何几乎必定抓到至少一个“假显著”？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 14 章：2×2 决策错误矩阵、第一类错误 α 与第二类错误 β、统计功效 1−β 与样本量规划、多重比较 FWER 与 p-hacking，并补充 Neyman–Pearson 权衡与 Benjamini–Hochberg FDR。",
    "prerequisite": "第 3 讲独立事件“至少发生一次”公式 1 − (1−p)ᵐ 与第 11/13 章假设检验拒绝域概念。",
    "theorem": "固定样本量时两类错误此消彼长，唯有扩大样本量才能双降；进行 m 次检验时，独立真零假设的族错误率按幂律暴涨，Bonferroni 与 BH-FDR 分别控制 FWER 与错误发现率：",
    "formula": "Power = 1 − β　｜　FWER = 1 − (1 − α)ᵐ ≤ mα　｜　BH: p₍ₖ₎ ≤ (k/m) q",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "Power"
        ],
        [
          "mo",
          "="
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mi",
          "β"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "FWER"
        ],
        [
          "mo",
          "="
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          "−"
        ],
        [
          "msup",
          [
            "mrow",
            [
              "mo",
              "("
            ],
            [
              "mn",
              "1"
            ],
            [
              "mo",
              "−"
            ],
            [
              "mi",
              "α"
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "mi",
            "m"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mrow",
            [
              "mo",
              "("
            ],
            [
              "mi",
              "k"
            ],
            [
              "mo",
              ")"
            ]
          ]
        ],
        [
          "mo",
          "≤"
        ],
        [
          "mfrac",
          [
            "mi",
            "k"
          ],
          [
            "mi",
            "m"
          ]
        ],
        [
          "mi",
          "q"
        ]
      ]
    ],
    "example": "在 α = 0.05 下对 20 个全为无效变量的指标分别做独立检验，至少误报一次假阳性的概率高达 1 − 0.95²⁰ ≈ 64.15%！采用 Bonferroni 校正将单次阈值调至 α* = 0.05/20 = 0.0025，可无条件确保总 FWER ≤ 5%。",
    "task": "① 用补事件独立性与 Boole 并集界分别证明：m 个独立真零假设检验的精确 FWER = 1 − (1−α)ᵐ，且在任意相依结构下将单次阈值设为 α* = α/m 恒保证 FWER ≤ α；② 解释为何把 α 调小会必然拉高 β（降低统计功效），以及为何海量检验（m = 10,000）中常用 Benjamini–Hochberg FDR 替代 Bonferroni。",
    "proof": [
      "独立 FWER 推导：设第 i 次检验犯第一类错误为事件 Eᵢ（P(Eᵢ) = α）。当 m 次检验独立且全为真零假设时，全部不犯错的概率为 (1−α)ᵐ，故至少犯一次错的 FWER = 1 − (1−α)ᵐ。",
      "Bonferroni 无条件上界：即便各检验高度相依，由 Kolmogorov 公理导出的 Boole 并集界直接得 FWER = P(⋃ᵢ₌₁ᵐ Eᵢ) ≤ ∑ᵢ₌₁ᵐ P(Eᵢ) = m · (α/m) = α。",
      "α–β 权衡机制：固定样本量 n 时，原假设与备择分布的相对位置与标准误均锁定。将 α 变小等价于把拒绝临界值推向更远尾部，这必然把更多备择分布下的概率质量划入“不拒绝区”，故 β 严格上升、功效 1−β 严格下降。",
      "BH-FDR 优势：当 m = 10,000 时 Bonferroni 要求 p ≤ 5×10⁻⁶，使真效应极难过关（功效趋近于 0）；Benjamini–Hochberg 阶梯阈值 p₍ₖ₎ ≤ (k/m)q 将控制目标从“绝不允许任何 1 次误报”放宽为“所有报喜结果中假阳性期望比例 ≤ q”，在控制误发现率的同时大幅拯救统计功效。证毕 ∎"
    ],
    "limit": "失效边界：① 切勿把 α = 0.05 当成放之四海而皆准的机械铁律（致命药物审批需严控 α，高危癌症初筛需严控 β）；② 反复窥探未结束的 A/B 实验数据并“一见 p < 0.05 就停表”（Optional stopping / Peeking）是一种隐蔽的多重比较，会把实际假阳性率推高数倍！",
    "quiz": [
      "在固定样本量 n 与真实效应量不变的情况下，如果研究者把显著性水平从 α = 0.05 收紧到 α = 0.01，对第二类错误概率 β 和统计功效（1 − β）的影响是？",
      [
        "β 减小，统计功效升高",
        "β 增大，统计功效降低",
        "β 与统计功效保持不变"
      ],
      1,
      "门槛变严后，不仅假阳性少了，连真正有效果的信号也更难跨过门槛，漏检率 β 会上升！",
      "想象把拒绝域临界线向右移动时，备择假设分布曲线下落在左侧（不拒绝区）的面积如何变化。",
      "收紧 α 必然导致第二类错误概率 β 增大，统计功效 1 − β 随之下降。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 14（Decision Errors）",
      "https://openintro-ims.netlify.app/foundations-errors"
    ]
  },
  {
    "id": "stat-15",
    "group": "统计学",
    "code": "Ch.15",
    "partId": "stat-p4",
    "title": "推断基础应用专题",
    "enTitle": "Applications: Foundations",
    "lab": "inf-compare",
    "lead": "62 例肝移植里仅 3 例出现并发症（4.8% vs 全国 10%）：为什么正态公式算出的置信区间竟然出现了荒谬的“负并发症率”，而随机化模拟却给出了清醒答案？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 15 章：在医疗顾问（3/62）与疟疾疫苗（n=20）等真实数据上横向整合置换检验、Bootstrap 与正态模型，厘清三者一致与分歧边界、统计显著 vs 实际重要，并完整融入 ASA 2016 年 p 值官方声明。",
    "prerequisite": "第 11–14 章的随机化检验、Bootstrap 置信区间、正态数学模型与两类错误框架。",
    "theorem": "三大推断引擎在大样本满足技术条件时高度收敛，在小样本/罕见事件下则按条件严格分流；完整科学推断必须把 p 值、效应量、置信区间与研究设计边界融为一体：",
    "formula": "大样本达标：模拟 ≈ Bootstrap ≈ 正态　｜　p < α（统计显著）≠ 现实重要 / 因果成立",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "Simulation"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "≈"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Bootstrap"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "≈"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Normal"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "n"
        ],
        [
          "mi",
          "p"
        ],
        [
          "mo",
          "≥"
        ],
        [
          "mn",
          "10"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "p"
        ],
        [
          "mo",
          "<"
        ],
        [
          "mi",
          "α"
        ],
        [
          "mo",
          "⇏"
        ],
        [
          "mtext",
          "Effect Size / Causation"
        ]
      ]
    ],
    "example": "对 medical_consultant（3/62 vs 10%），因 np₀ = 6.2 < 10，正态 Z 检验低估 p 值（0.088 vs 精确模拟 0.122），正态 SE 置信区间更滑向荒谬负值 [−0.5%, 10.2%]；而对大样本民调（520/1000），三种方法算出的 p ≈ 0.206 与 95% CI [48.9%, 55.1%] 高度重合！",
    "task": "① 定量验证在 medical_consultant（3/62, p₀ = 0.10）上盲用正态 95% CI 与正态 Z 检验如何违背边界并偏离精确二项尾概率；② 用百万用户 A/B 测试的 Z 分数公式证明：只要样本量 n 足够庞大，任何微不足道的微小差异 δ > 0 都能强行变成 p < 0.001 的“高度统计显著”。",
    "proof": [
      "正态 CI 越界验证：代入 p̂ = 3/62 ≈ 0.04839，SE = √(0.04839×0.95161/62) ≈ 0.02725。95% 下界 = 0.04839 − 1.96×0.02725 ≈ −0.0050（−0.5% < 0），违背比例非负公理！",
      "正态检验偏误验证：用 p₀ = 0.10 得 SE₀ = √(0.1×0.9/62) ≈ 0.03810，Z = (0.04839 − 0.10)/0.03810 ≈ −1.355，查正态左尾得 p ≈ 0.088；而精确二项分布 P(X ≤ 3 | n=62, p=0.10) = ∑_{k=0}^3 C(62,k)0.1^k 0.9^{62−k} ≈ 0.122，正态模型因忽略右偏少算了近三成尾概率。",
      "巨样本显著性证明：固定任意极小非零效应 δ = p − p₀ > 0，检验统计量 Z = δ / √[p₀(1−p₀)/n] = [δ / √(p₀(1−p₀))] · √n。当 n → ∞ 时，无论 δ 多微不足道，|Z| → ∞ 且 p 值 → 0！",
      "结论边界：因此 ASA 2016 声明强调，p 值只反映“与零模型的不相容度”，绝不能替代效应量、置信区间与研究设计（如医疗顾问属非随机观测样本，即使 p < 0.01 也不能断言因果！）。证毕 ∎"
    ],
    "limit": "失效边界：① 切忌仅凭 p < 0.05 的二元红线做科学或商业裁决（ASA 原则 3）；② 小样本未达显著（p = 0.15）绝不证明“没有效果”（可能只是功效不足，“无证据不等于不存在证据”）；③ 脱离研究设计（随机抽样与随机分组），再精密的 p 值与置信区间都无法赋予观测数据因果权或外推权。",
    "quiz": [
      "某大型网站在 n = 1,000,000 的 A/B 测试中测得新按钮让转化率提高 0.05 个百分点，算出 p = 0.0002。按 OpenIntro 第 15 章与 ASA 2016 声明，最合理的综合结论是？",
      [
        "p 极小说明按钮改版带来了极其巨大的商业收益，必须立刻上线",
        "该结果统计上高度显著（不太可能纯属随机），但实际效应量（+0.05 pp）极微小，须结合置信区间与改造成本评估是否具备实际意义",
        "样本量太大导致 p 值计算公式失效，应随机删掉 99% 的数据重算"
      ],
      1,
      "统计显著不等于实际重要！绝不可删数据，但也不能把极小 p 值误当成巨大商业效应。",
      "区分“统计显著性（p < α）”与“实际重要性（效应量与商业收益）”。",
      "大样本把极微小的 +0.05 pp 差异也测出了极小 p 值，决策必须以效应量、置信区间和投入产出为准。"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 15（Applications: Foundations）",
      "https://openintro-ims.netlify.app/foundations-applications"
    ]
  },
  {
    "id": "stat-16",
    "group": "统计学",
    "code": "Ch.16",
    "partId": "stat-p5",
    "title": "单比例推断",
    "enTitle": "Inference for a single proportion",
    "lab": "one-prop",
    "lead": "民调机构想把 95% 置信误差锁死在 ±3% 以内，事前完全不知道支持率高低，为什么只需抽 1,068 人就足够兜底？而 30 次质检零缺陷时，课本标准公式为何竟崩塌成荒谬的 [0%, 0%]？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 16 章：单比例的随机化模拟、Bootstrap 与正态 z 推断、成功-失败条件（np₀ ≥ 10 vs np̂ ≥ 10）、误差界限 ME 与最保守样本量规划，并深入补充 Wilson 得分区间与 Beta–Binomial 贝叶斯共轭对照。",
    "prerequisite": "第 11–14 章的随机化检验、Bootstrap、中心极限定理与成功-失败技术条件。",
    "theorem": "当独立样本满足成功-失败条件时，单样本比例 p̂ 服从正态近似（检验用 p₀ 算 SE₀，区间用 p̂ 算 SE）；由 p(1−p) ≤ 0.25 导出最保守样本量下界，且 Wilson 得分与 Beta–Binomial 共同解决小样本边界崩塌：",
    "formula": "Z = (p̂ − p₀) / √[p₀(1−p₀)/n]　｜　ME = z*·SE　｜　n ≥ (z* / ME)² · 0.25",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "Z"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mover",
              [
                "mi",
                "p"
              ],
              [
                "mo",
                "^"
              ]
            ],
            [
              "mo",
              "−"
            ],
            [
              "msub",
              [
                "mi",
                "p"
              ],
              [
                "mn",
                "0"
              ]
            ]
          ],
          [
            "mrow",
            [
              "mo",
              "√"
            ],
            [
              "mo",
              "("
            ],
            [
              "mfrac",
              [
                "mrow",
                [
                  "msub",
                  [
                    "mi",
                    "p"
                  ],
                  [
                    "mn",
                    "0"
                  ]
                ],
                [
                  "mo",
                  "("
                ],
                [
                  "mn",
                  "1"
                ],
                [
                  "mo",
                  "−"
                ],
                [
                  "msub",
                  [
                    "mi",
                    "p"
                  ],
                  [
                    "mn",
                    "0"
                  ]
                ],
                [
                  "mo",
                  ")"
                ]
              ],
              [
                "mi",
                "n"
              ]
            ],
            [
              "mo",
              ")"
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "ME"
        ],
        [
          "mo",
          "="
        ],
        [
          "msup",
          [
            "mi",
            "z"
          ],
          [
            "mo",
            "*"
          ]
        ],
        [
          "mo",
          "·"
        ],
        [
          "mtext",
          "SE"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "n"
        ],
        [
          "mo",
          "≥"
        ],
        [
          "msup",
          [
            "mrow",
            [
              "mo",
              "("
            ],
            [
              "mfrac",
              [
                "msup",
                [
                  "mi",
                  "z"
                ],
                [
                  "mo",
                  "*"
                ]
              ],
              [
                "mtext",
                "ME"
              ]
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mo",
          "·"
        ],
        [
          "mn",
          "0.25"
        ]
      ]
    ],
    "example": "城市自行车道公投抽访 n = 400 人，228 人赞成（p̂ = 0.57）：检验 H₀: p = 0.50 得 SE₀ = 0.025、Z = 2.80（双侧 p = 0.0051），95% CI 为 [52.15%, 61.85%]；而在医疗顾问 3/62 上，朴素 Wald 区间跌至 [−0.5%, 10.2%]，Wilson 区间 [1.66%, 13.29%] 与均匀先验 Beta(4, 60) 可信区间 [1.76%, 13.29%] 稳守合法边界！",
    "task": "① 通过配方严格证明最保守样本量公式 n ≥ (z*/ME)² · 0.25；② 由得分不等式 |p̂ − p| ≤ z√[p(1−p)/n] 显式推导出 Wilson 得分区间，并验证它在 p̂ = 0 时绝不坍缩；③ 推导 Beta(α, β) 共轭先验在观测到 n 次试验 k 次成功后的精确后验分布与后验均值收缩结构。",
    "proof": [
      "最保守样本量配方证明：令 z*√[p(1−p)/n] ≤ ME，两边平方解得 n ≥ (z*/ME)² · p(1−p)。将二次函数配方写为 p(1−p) = 1/4 − (p − 1/2)² ≤ 1/4，等号当且仅当 p = 0.5 时成立，故代入 p = 0.5 得对一切 p ∈ [0, 1] 皆安全的下界 n ≥ (z*/ME)² · 0.25（计算后须向上取整）。",
      "Wilson 得分区间推导：拒绝用 p̂ 替换 SE 中的未知 p，直接对 (p̂ − p)² ≤ (z²/n) p(1−p) 移项整理为关于 p 的一元二次不等式：(1 + z²/n)p² − (2p̂ + z²/n)p + p̂² ≤ 0。套用求根公式并化简判别式 Δ = 4z²[p̂(1−p̂)/n + z²/(4n²)]，立得中心 (p̂ + z²/(2n))/(1 + z²/n) 与半宽 [z/(1 + z²/n)]√[p̂(1−p̂)/n + z²/(4n²)]。",
      "边界非退化验证：当 k = 0（p̂ = 0）时，二次不等式化为 (1 + z²/n)p² − (z²/n)p ≤ 0，精确解为 p ∈ [0, z²/(n + z²)]——例如 n = 30, z = 1.96 时给出 [0, 11.35%]，彻底避免 Wald 坍缩为 [0, 0] 或越出 [0, 1]！",
      "Beta–Binomial 共轭推导：先验密度 π(p) ∝ p^{α−1}(1−p)^{β−1}，乘以二项似然 L(p; k) ∝ p^k (1−p)^{n−k}，得后验核 π(p | k) ∝ p^{α+k−1}(1−p)^{β+n−k−1}，立即可认出精确后验 p | k ~ Beta(α + k, β + n − k)，其后验均值 (α+k)/(α+β+n) 是先验均值 α/(α+β) 与样本比例 p̂ 的加权收缩平均。证毕 ∎"
    ],
    "limit": "失效边界：① 切勿混淆检验与区间的成功-失败门槛：当 np₀ 和 n(1−p₀) 均 ≥ 10 但 np̂ < 10 时，正态 Z 检验仍成立，但 Wald 置信区间会失真（应改用 Wilson 区间或精确/贝叶斯区间）；② 即使 n = 1,068 满足最保守样本量公式，若抽样是非随机的自愿网络问卷，误差界限 ME 也完全无法框住系统选择偏差！",
    "quiz": [
      "某质检团队希望在 95% 置信水平（z* = 1.96）下估计一款新产品的未知不良率，要求误差界限 ME 不超过 ±5%（0.05）。事前没有任何先验信息，使用最保守样本量公式至少需要抽检多少件产品？",
      [
        "384 件",
        "385 件",
        "196 件"
      ],
      1,
      "384.16 若向下舍入到 384 件，实际误差界限会略微超过 5%！样本量规划必须无条件向上取整！",
      "代入 n ≥ (1.96 / 0.05)² × 0.25 = 39.2² × 0.25 并向上取整。",
      "(1.96/0.05)² × 0.25 = 1536.64 × 0.25 = 384.16，向上取整得 385 件！"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 16（Inference for a single proportion）",
      "https://openintro-ims.netlify.app/inference-one-prop"
    ]
  },
  {
    "id": "stat-17",
    "group": "统计学",
    "code": "Ch.17",
    "partId": "stat-p5",
    "title": "双比例比较推断",
    "enTitle": "Inference for comparing two proportions",
    "lab": "two-prop",
    "lead": "两组样本量悬殊（200 人 vs 800 人），算假设检验标准误时能直接把两个比例求算术平均吗？更致命的是：A/B 测试每天早起偷看一眼 p 值，一破 0.05 就全量上线，假阳性率为何可能超过 5%？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 17 章：CPR 溶栓与加拿大乳腺钼靶随机试验、双比例差置换检验与 Bootstrap 区间、合并比例 SE₀（假设检验）vs 非合并 SE（置信区间）、A/B 测试样本量规划，并深入剖析互联网 A/B 实验 Peeking（反复偷看）假阳性膨胀谬误。",
    "prerequisite": "第 16 章单比例推断、第 7 讲独立随机变量差值方差 Var(X − Y) = Var(X) + Var(Y) 与第 14 章多重比较。",
    "theorem": "两独立样本比例差 p̂₁ − p̂₂ 的方差等于各自方差之和：检验 H₀: p₁ = p₂ 时须用合并比例 p̂_pool 算 SE₀，构造置信区间则用非合并 p̂₁, p̂₂；等分 A/B 实验按 16 倍法则规划样本量，严禁中途随意偷看停表：",
    "formula": "p̂_pool = (k₁+k₂)/(n₁+n₂)　｜　SE₀ = √[p̂_pool(1−p̂_pool)(1/n₁+1/n₂)]　｜　SE_CI = √[p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂]",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mover",
            [
              "mi",
              "p"
            ],
            [
              "mo",
              "^"
            ]
          ],
          [
            "mtext",
            "pool"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "msub",
              [
                "mi",
                "k"
              ],
              [
                "mn",
                "1"
              ]
            ],
            [
              "mo",
              "+"
            ],
            [
              "msub",
              [
                "mi",
                "k"
              ],
              [
                "mn",
                "2"
              ]
            ]
          ],
          [
            "mrow",
            [
              "msub",
              [
                "mi",
                "n"
              ],
              [
                "mn",
                "1"
              ]
            ],
            [
              "mo",
              "+"
            ],
            [
              "msub",
              [
                "mi",
                "n"
              ],
              [
                "mn",
                "2"
              ]
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mtext",
            "SE"
          ],
          [
            "mn",
            "0"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mo",
          "√"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mover",
            [
              "mi",
              "p"
            ],
            [
              "mo",
              "^"
            ]
          ],
          [
            "mtext",
            "pool"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          "−"
        ],
        [
          "msub",
          [
            "mover",
            [
              "mi",
              "p"
            ],
            [
              "mo",
              "^"
            ]
          ],
          [
            "mtext",
            "pool"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "("
        ],
        [
          "mfrac",
          [
            "mn",
            "1"
          ],
          [
            "msub",
            [
              "mi",
              "n"
            ],
            [
              "mn",
              "1"
            ]
          ]
        ],
        [
          "mo",
          "+"
        ],
        [
          "mfrac",
          [
            "mn",
            "1"
          ],
          [
            "msub",
            [
              "mi",
              "n"
            ],
            [
              "mn",
              "2"
            ]
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "在 OpenIntro cpr 心肺复苏溶栓实验中，溶栓组 14/40（35.0%）存活、对照组 11/50（22.0%）存活（差 +13.0 pp）。合并比例 p̂_pool = 25/90 = 0.278，SE₀ = 0.0950，Z = 1.37（双侧 p = 0.171）；非合并 SE_CI = 0.0955，95% CI 为 [−5.7%, +31.7%]（横跨 0，证据尚不充分）。",
    "task": "① 由独立方差可加性推导两独立样本比例差的方差公式，并证明在 H₀: p₁ = p₂ = p 下联合二项对数似然的唯一极大似然估计（MLE）恰为合并比例 p̂_pool = (k₁+k₂)/(n₁+n₂)；② 推导等分 A/B 实验（α = 0.05, 功效 80%）每组样本量的 16 倍速算公式；③ 阐述互联网 A/B 反复 Peeking 为何必然把真实假阳性率推远超 5%。",
    "proof": [
      "差值方差可加性：因两组独立，Cov(p̂₁, p̂₂) = 0，故 Var(p̂₁ − p̂₂) = Var(p̂₁) + (−1)²Var(p̂₂) = p₁(1−p₁)/n₁ + p₂(1−p₂)/n₂。构造置信区间时不假设 p₁ = p₂，直接代入样本值 p̂₁, p̂₂ 得非合并标准误 SE_CI。",
      "合并比例 MLE 推导：在 H₀: p₁ = p₂ = p 约束下，两组观测联合对数似然 ℓ(p) = (k₁+k₂)ln p + (n₁+n₂−k₁−k₂)ln(1−p) + C。令 dℓ/dp = (k₁+k₂)/p − (n₁+n₂−k₁−k₂)/(1−p) = 0，唯一解出 p̂_pool = (k₁+k₂)/(n₁+n₂)，代回上步方差即得 SE₀ = √[p̂_pool(1−p̂_pool)(1/n₁ + 1/n₂)]。",
      "A/B 16 倍样本量推导：设 n₁ = n₂ = n、平均转化率 p̄、最小可检提升 Δ = |p₁ − p₂|。在标准正态近似下要求效应间距 Δ ≥ (z_{α/2} + z_β)·√[2p̄(1−p̄)/n]，两边平方解得 n ≥ 2(z_{α/2}+z_β)²p̄(1−p̄)/Δ²。取 α = 0.05（z_{0.025} = 1.96）与功效 80%（z_{0.20} = 0.842），系数 2(1.96+0.842)² ≈ 15.70 ≈ 16，即得工业界经典 16 倍法则 n ≈ 16p̄(1−p̄)/Δ²。",
      "Peeking 膨胀机理：固定样本检验只保证在预设唯一时刻 T 满足 P(|Z(T)| > 1.96 | H₀) = 0.05；若在时刻 t₁ < t₂ < … < t_m 反复偷看并择机停表，真实假阳性率变为并集事件概率 P(⋃_{j=1}^m {|Z(t_j)| > 1.96})，随偷看次数单调攀升（由重对数律，无限次连续偷看时该概率趋近 100%！）。证毕 ∎"
    ],
    "limit": "失效边界：① 两组必须相互独立——若是对同一批用户做改版前/后的配对观测，严禁套用本节双独立样本公式（应改用配对 McNemar 检验）；② 当任一组样本量极小导致期望成功或失败数 < 10（如某组仅 2 例事件）时，须放弃正态近似改用随机置换检验或第 18 章的 Fisher 精确检验。",
    "quiz": [
      "某互联网团队计划做一场 50/50 均分流量的 A/B 实验，转化率基线约 10%，预设每组收集 4,000 人跑满两周。但产品经理从第 2 天起每天早上检查一次普通 z 检验 p 值，发誓只要哪天 p < 0.05 就立刻停表全量上线。以下判断正确的是？",
      [
        "只要每次看都严格按 p < 0.05 执行，整个实验的假阳性率依然严格等于 5%",
        "根据每日检验结果决定是否提前停表，通常会把整体假阳性率抬高到 5% 以上",
        "每天多看几次反而让检验更严谨，降低了假阳性率"
      ],
      1,
      "普通 z 检验的 5% 误报保障仅对“提前锁死样本量、只看最后一次”有效！反复偷看会极大抬高假阳性率！",
      "把 14 天每天偷看一次想成并集事件：只要任意一天偶然跨过 1.96 就宣布胜利。",
      "反复偷看违背固定样本假设，导致真实第一类错误率大幅膨胀；若需实时监控必须使用成组序贯边界或始终有效 p 值（mSPRT）！"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 17（Inference for comparing two proportions）",
      "https://openintro-ims.netlify.app/inference-two-props"
    ]
  },
  {
    "id": "stat-18",
    "group": "统计学",
    "code": "Ch.18",
    "partId": "stat-p5",
    "title": "二维列联表推断",
    "enTitle": "Inference for two-way tables",
    "lab": "chisq-table",
    "lead": "同时比较三套搜索算法（2×3 列联表）或审计四族群陪审团抽签时，为何不能逐对狂做 z 检验？卡方统计量 χ² 凭什么永远只看右尾？而“女士品茶”只有 8 杯茶时又为何必须请出 Fisher 精确检验？",
    "goal": "1:1 掌握 OpenIntro IMS (2e) 第 18 章：期望频数 E = (行合计×列合计)/总计、皮尔逊卡方统计量 χ² = ∑(O−E)²/E、r×c 独立性检验（df = (r−1)(c−1)）与拟合优度检验（df = k−1）、每格期望 ≥ 5 条件与单右尾 p 值，并完整补充小样本 2×2 表的 Fisher 精确检验。",
    "prerequisite": "第 4 章列联表与边际比例、第 14 章多重比较与第 17 章双比例 z 检验。",
    "theorem": "皮尔逊卡方统计量将整张列联表所有单元格的标准化平方偏离汇总为单一非负检验量（永远右尾检验）；当样本过小违背 E ≥ 5 时，固定边际的 2×2 表由超几何 Fisher 精确检验给出零近似精确 p 值：",
    "formula": "E_ij = (R_i · C_j) / N　｜　χ² = ∑ (O − E)² / E　｜　df = (r − 1)(c − 1) 或 k − 1",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "E"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mi",
              "j"
            ]
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "msub",
              [
                "mi",
                "R"
              ],
              [
                "mi",
                "i"
              ]
            ],
            [
              "mo",
              "·"
            ],
            [
              "msub",
              [
                "mi",
                "C"
              ],
              [
                "mi",
                "j"
              ]
            ]
          ],
          [
            "mi",
            "N"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msup",
          [
            "mi",
            "χ"
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mo",
          "∑"
        ],
        [
          "mfrac",
          [
            "msup",
            [
              "mrow",
              [
                "mo",
                "("
              ],
              [
                "mi",
                "O"
              ],
              [
                "mo",
                "−"
              ],
              [
                "mi",
                "E"
              ],
              [
                "mo",
                ")"
              ]
            ],
            [
              "mn",
              "2"
            ]
          ],
          [
            "mi",
            "E"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "df"
        ],
        [
          "mo",
          "="
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "r"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "c"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "补充的搜索算法 2×3 实验（N = 10,000）中，现行/测试 1/测试 2 三组重搜数分别为 1,489、751、682，算出 χ² = 6.12、df = (2−1)(3−1) = 2，卡方近似右尾 p ≈ e^(−6.12/2) ≈ 0.0469 < 0.05；而在 R. A. Fisher“女士品茶”（8 杯，E = 2 < 5）中，超几何精确概率给出全对 p = 1/C(8,4) = 1/70 ≈ 0.0143！",
    "task": "① 从事件独立性定义推导期望频数公式 E_ij = R_i C_j / N 及自由度 df = (r−1)(c−1)；② 严格证明在行列合计均为正的 2×2 列联表上，皮尔逊卡方统计量 χ² 在代数上恒等于第 17 章双比例合并 z 统计量的平方 Z²；③ 推导固定边际下 2×2 表的 Fisher 超几何精确概率公式。",
    "proof": [
      "期望频数与自由度：在独立性假设 H₀ 下，单元格概率 p_ij = P(行 i)P(列 j)，代入边际最大似然估计 p̂_{i·} = R_i/N 与 p̂_{·j} = C_j/N，乘以总样本量 N 即得期望频数 E_ij = N·(R_i/N)(C_j/N) = R_i C_j / N。整表共 rc 个格子，但受 r 个行合计与 c 个列合计约束（其中有 1 条冗余，因 ∑R_i = ∑C_j = N），故独立自由度 = rc − (r + c − 1) = (r − 1)(c − 1)。",
      "2×2 表 χ² = Z² 精确等价证明：记 2×2 表四格为 (a, b; c, d)，行合计 R₁ = n₁, R₂ = n₂，列合计 C₁ = k₁+k₂, C₂ = N − C₁，合并比例 p̂ = C₁/N。计算第一格偏差 δ = a − R₁C₁/N = n₁(p̂₁ − p̂) = n₁n₂(p̂₁ − p̂₂)/N；因行列合计固定，其余三格偏差精确为 −δ, −δ, +δ！",
      "化简四格之和：χ² = δ²[1/E₁₁ + 1/E₁₂ + 1/E₂₁ + 1/E₂₂] = δ² · N · (1/R₁ + 1/R₂)(1/C₁ + 1/C₂) = [n₁n₂(p̂₁−p̂₂)/N]² · N · [N/(n₁n₂)] · [N/(C₁C₂)] = (p̂₁ − p̂₂)² / [p̂(1−p̂)(1/n₁ + 1/n₂)] = Z²！且标准正态平方 Z² ~ χ²₁，故两检验双侧 p 值毫秒不差！",
      "Fisher 超几何精确推导：在 2×2 表中给定行合计 (R₁, R₂) 与列合计 (C₁, C₂) 且两变量独立，相当于从装有 R₁ 个红球（第 1 行）与 R₂ 个白球（第 2 行）的 N 个球中不放回抽取 C₁ 个球（第 1 列），其中恰好抽中 a 个红球的精确概率为超几何公式 P(A = a) = C(R₁, a)·C(R₂, C₁−a) / C(N, C₁)。证毕 ∎"
    ],
    "limit": "失效边界：① 核验门槛看的是“期望频数 E_ij ≥ 5”而不是“观测频数 O_ij ≥ 5”（观测为 4 但期望为 8 依然合法，观测为 6 但期望为 3 反而失效！）；② 多维列联表拒绝 H₀ 仅证明“整张表存在某种关联”，绝不等于每个格子都显著偏离，须继续检查标准化残差 (O−E)/√E；③ 若同一受试者被重复计入多个格子（如复选题），违反独立性，不可直接套用卡方检验！",
    "quiz": [
      "在一张 4 行 3 列的二维列联表（共 12 个单元格）中做卡方独立性检验，其自由度 df 与 p 值尾部方向分别是？",
      [
        "df = 11，双侧尾部",
        "df = 6，永远右侧上尾",
        "df = 6，双侧尾部"
      ],
      1,
      "df = 11 错套了一维拟合优度公式 k−1；且卡方统计量平方后非负，无论正负偏离都把 χ² 往右推，永远只看右尾！",
      "代入独立性自由度公式 (r − 1)(c − 1)，并思考 (O − E)² ≥ 0 让显著偏离落在曲线的哪一侧。",
      "df = (4 − 1)(3 − 1) = 3 × 2 = 6，且卡方检验永远只取右侧上尾 p = P(χ²₆ ≥ χ²_obs)！"
    ],
    "source": [
      "OpenIntro IMS (2e) · Ch. 18（Inference for two-way tables）",
      "https://openintro-ims.netlify.app/inference-tables"
    ]
  },
  {
    "id": "logic-01",
    "group": "逻辑学",
    "code": "Ch.01",
    "partId": "logic-p1",
    "title": "论证",
    "enTitle": "Arguments",
    "lab": "arguments",
    "lead": "“要么管家干的，要么园丁干的。不是管家干的。因此是园丁干的。”日常争吵与逻辑学中的“论证”有什么本质区别？",
    "goal": "1:1 掌握 forall x: Calgary 第 1 章（论证结构、前提/结论提示词、§1.1 陈述句界定），并补充 Peter Smith 与 Velleman 隐含前提重构标准式。",
    "prerequisite": "无前置数学要求。需仔细区分语法上的陈述句、疑问句、祈使句与感叹句。",
    "theorem": "逻辑学中的论证（Argument）是由一组陈述句（前提 P₁, …, Pₙ）与一个陈述句（结论 C）构成的推理单元；只有具备真假值（Truth value）的陈述句才能充当前提或结论：",
    "formula": "P₁, P₂, …, Pₙ　∴　C　（每句皆为可判定真/假的陈述句）",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "P"
          ],
          [
            "mn",
            "1"
          ]
        ],
        [
          "mo",
          ","
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mi",
            "P"
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mo",
          ","
        ],
        [
          "mo",
          "…"
        ],
        [
          "mo",
          ","
        ],
        [
          "msub",
          [
            "mi",
            "P"
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "∴"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "C"
        ]
      ]
    ],
    "example": "“园丁干的，因为要么管家干的要么园丁干的，而且不是管家干的。”虽然结论写在句首，且合在同一句中文里，但整理为标准式后仍是：P₁ 要么管家干的，要么园丁干的；P₂ 不是管家干的；∴ 园丁干的。",
    "task": "① 说明为何“请立刻逮捕园丁！”不能作为论证前提，而“银河系恒星总数是偶数”尽管人类尚不知真假却可以作为陈述句；② 将一段含“因为”和隐含前提的日常论述重构为标准编号论证式。",
    "proof": [
      "真值承载标准：论证的评估取决于“若前提皆真，结论是否必然为真”。祈使句“请立刻逮捕园丁！”表达命令而非对世界状态的断言，既不为真也不为假，因此无法进入真值推理关系。",
      "真值存在性 vs 可知性：“银河系恒星总数是偶数”客观上必为真或假二居其一，具备确定的真值；逻辑学要求的是“可真可假（truth-apt）”，而非“人类当下已知其真假”。",
      "标准式重构步骤：先圈出结论提示词（因此/所以/可见）与前提提示词（因为/既然），把结论置于 “∴” 之后，拆出所有显式前提并补写省略的隐含桥梁前提。证毕 ∎"
    ],
    "limit": "失效边界：① 看到“因为（because）”时需辨别它是在给出“推理依据（论证）”还是在给出“因果解释（说明已接受事实的原因）”；② 反问句在语用上往往等价于陈述句，分析时需先还原其陈述命题。",
    "quiz": [
      "以下哪句话在逻辑学上“不能”作为论证的前提或结论？",
      [
        "“第 10¹⁰⁰ 个素数以数字 7 结尾。”",
        "“今天到底是不是管家干的？”",
        "“所有猪都会在火星上飞翔。”"
      ],
      1,
      "第 1 句虽未知真假、第 3 句虽明显为假，但二者都是有真值的陈述句！",
      "寻找不具备“真/假”真值的非陈述句。",
      "普通疑问句既不为真也不为假，不是陈述句，不能充当前提或结论。"
    ],
    "source": [
      "forall x: Calgary · Ch. 1（Arguments）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch1"
    ]
  },
  {
    "id": "logic-02",
    "group": "逻辑学",
    "code": "Ch.02",
    "partId": "logic-p1",
    "title": "逻辑学的范围",
    "enTitle": "The scope of logic",
    "lab": "scope",
    "lead": "“所有猪都会飞；苏格拉底是一头猪；因此苏格拉底会飞。”前提荒唐、结论也错，为什么逻辑学家却说这个论证 100% 有效？",
    "goal": "1:1 吃透 forall x: Calgary 第 2 章全部五节：§2.1 后承与有效性、§2.2 可能情形与反例、§2.3 形式有效性、§2.4 健全论证与 §2.5 归纳论证，并衔接 MIT 6.042J 演绎证明标准。",
    "prerequisite": "第 1 章的论证标准式（前提 P₁, …, Pₙ 与结论 C）与陈述句真值概念。",
    "theorem": "论证有效（Valid）当且仅当不存在使全部前提皆真而结论为假的可能情形；论证健全（Sound）当且仅当它既有效且全部前提事实上皆为真：",
    "formula": "有效 ⇔ ¬∃ 可能情形(前提全真 ∧ 结论为假)　｜　健全 ⇔ 有效 ∧ 前提全真",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "Valid"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mo",
          "∃"
        ],
        [
          "mi",
          "w"
        ],
        [
          "mo",
          "("
        ],
        [
          "mtext",
          "Premises"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "w"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mtext",
          "Conclusion"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "w"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Sound"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Valid"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mtext",
          "True Premises"
        ]
      ]
    ],
    "example": "“如果司机干的，则女仆没干；女仆确实没干；∴ 司机干的”是无效论证（肯定后件谬误），因为存在反例情形“园丁干的、司机与女仆均无辜”使前提全真而结论为假；“所有猪都会飞；苏格拉底是猪；∴ 苏格拉底会飞”有效但不健全。",
    "task": "① 证明“每个健全论证必然拥有真结论”；② 分别构造一个“前提全真、结论为真却无效”的论证和一个“前提全假、结论为真却有效”的论证；③ 阐明为何归纳论证在演绎意义下均无效。",
    "proof": [
      "健全必导真结论：设论证健全，则由定义它同时满足（a）有效且（b）全部前提在现实世界 w₀ 中为真。因有效排除了一切“前提全真且结论为假”的可能情形（含 w₀），故结论在 w₀ 中必然为真。",
      "全真却无效反例：P₁ 巴黎在法国（真）；P₂ 1+1=2（真）；∴ 地球绕太阳转（真）。现实世界虽句句皆真，但逻辑上可设想地球不绕太阳转而前提仍真的可能情形，故无效。",
      "全假却有效、结论为真反例：P₁ 所有金属都溶于水（假）；P₂ 盐是金属（假）；∴ 盐溶于水（真）。由形式“∀x(Fx→Gx), Fa ∴ Ga”保证绝无反例，故有效（但不健全）。",
      "归纳论证的本质：如“过去太阳每天东升 ∴ 明天仍会东升”，即便前提为真，逻辑上仍可设想明天太阳熄灭的可能情形而不自相矛盾，因此归纳论证不具备演绎保真性。证毕 ∎"
    ],
    "limit": "失效边界：① 绝不可把“前提和结论都是真话”误等同于“论证有效”，也不可把“论证有效”误当成“结论必然符合现实”；② 归纳论证虽然演绎无效，却不等于“毫无价值”——科学发现与统计推断的核心正是评估归纳强度。",
    "quiz": [
      "关于演绎有效性（Valid）与健全性（Sound），下列哪项陈述严格正确？",
      [
        "一个有效论证的前提必须全部为真",
        "只要所有前提和结论实际上都是真的，该论证就一定有效",
        "一个有效论证完全可以包含假前提甚至假结论，但绝不能前提全真而结论为假"
      ],
      2,
      "前提结论全真仍可能是胡乱拼凑的无效论证；有效论证只要求“保真性”而不要求前提现实为真。",
      "对照 §2.4 四种真假组合表！",
      "有效性排除的唯一组合就是“前提全真、结论为假”。"
    ],
    "source": [
      "forall x: Calgary · Ch. 2（The scope of logic）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch2"
    ]
  },
  {
    "id": "logic-03",
    "group": "逻辑学",
    "code": "Ch.03",
    "partId": "logic-p1",
    "title": "其他逻辑概念",
    "enTitle": "Other logical notions",
    "lab": "notions",
    "lead": "“至少有 4 只长颈鹿”“恰好 7 只大猩猩”“至多 2 只长颈鹿”——两两看都好像没问题，合在一起为何会瞬间塌缩？这与数学里的“反证法”有什么深层联系？",
    "goal": "1:1 掌握 forall x: Calgary 第 3 章全部三节：§3.1 联合可能性（一致性）、§3.2 必然真/必然假/偶然句、§3.3 必然等价，并借助 Velleman 打通“反证法与爆炸原理”的统一语义根基。",
    "prerequisite": "第 2 章的“可能情形（Possible case）”与有效性定义。",
    "theorem": "借助“可能情形”，有效性、联合可能性、必然真假与必然等价全部彼此可互相定义；特别是，一个论证有效当且仅当“前提 + 结论的否定”联合不可能：",
    "formula": "P₁, …, Pₙ ⊨ C　⇔　{P₁, …, Pₙ, ¬C} 联合不可能（不一致）",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "P"
          ],
          [
            "mn",
            "1"
          ]
        ],
        [
          "mo",
          ","
        ],
        [
          "mo",
          "…"
        ],
        [
          "mo",
          ","
        ],
        [
          "msub",
          [
            "mi",
            "P"
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊨"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "C"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "{"
        ],
        [
          "msub",
          [
            "mi",
            "P"
          ],
          [
            "mn",
            "1"
          ]
        ],
        [
          "mo",
          ","
        ],
        [
          "mo",
          "…"
        ],
        [
          "mo",
          ","
        ],
        [
          "msub",
          [
            "mi",
            "P"
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mo",
          ","
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "C"
        ],
        [
          "mo",
          "}"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "联合不可能"
        ]
      ]
    ],
    "example": "“简唯一的哥哥比她矮”与“简唯一的哥哥比她高”联合不可能；“正在下雨或没在下雨”是必然真句；“巴黎是法国首都”虽现实为真却是偶然句；“A 比 B 高”与“B 比 A 矮”必然等价。",
    "task": "仅用“可能情形”定义严格证明：① 论证 P₁, …, Pₙ ∴ C 有效 ⇔ {P₁, …, Pₙ, ¬C} 联合不可能；② 爆炸原理：若前提集合 {P₁, …, Pₙ} 本身联合不可能，则它到任意结论 C 的论证均有效；③ 任意两个必然真句彼此必然等价。",
    "proof": [
      "反证法等价定理：论证有效 ⇔ 不存在可能情形 w 使 P₁,…,Pₙ 全真且 C 为假 ⇔ 不存在可能情形 w 使 P₁,…,Pₙ 全真且 ¬C 为真 ⇔ 集合 {P₁,…,Pₙ, ¬C} 联合不可能。",
      "爆炸原理：若 {P₁,…,Pₙ} 联合不可能，则不存在任何可能情形使前提全真；自然也就不存在“前提全真且 C 为假”的反例情形。因此无论 C 是什么，论证皆满足有效性定义！",
      "必然真句等价性：设 A、B 皆为必然真句，则对任意可能情形 w，A 在 w 中为真且 B 在 w 中为真，两者在一切可能情形下真值完全相同，故必然等价。证毕 ∎"
    ],
    "limit": "失效边界：① “现实为真”不等于“必然为真”（绝大多数事实陈述都是偶然真）；② 集合“两两联合可能”绝不推出“整体联合可能”（例如三句长颈鹿/大猩猩组或“三人中至少一人撒谎”的循环矛盾）；③ 爆炸原理只说明矛盾前提的论证“有效”，绝不说明它“健全”！",
    "quiz": [
      "已知某组前提 {P₁, P₂} 联合不可能（自相矛盾），那么以 P₁, P₂ 为前提、以“月亮是奶酪做的”为结论的论证：",
      [
        "必然无效，因为结论荒谬",
        "必然有效（但不健全）",
        "既有效又健全"
      ],
      1,
      "由于前提自相矛盾，永远不可能全真，因此该论证不健全，却满足“不存在前提全真而结论为假的反例”！",
      "应用爆炸原理与健全性定义。",
      "不存在令前提全真的情形，故找不到反例（有效），但前提不可能全真（不健全）。"
    ],
    "source": [
      "forall x: Calgary · Ch. 3（Other logical notions）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch3"
    ]
  },
  {
    "id": "logic-04",
    "group": "逻辑学",
    "code": "Ch.04",
    "partId": "logic-p2",
    "title": "符号化的第一步",
    "enTitle": "First steps to symbolization",
    "lab": "symbolize",
    "lead": "就算你根本不知道“无政府工团主义者”是什么，为什么依然能一眼判定“珍妮是它；若她是它则迪潘爱读托尔斯泰；∴ 迪潘爱读托尔斯泰”必然有效？",
    "goal": "1:1 掌握 forall x: Calgary 第 4 章（§4.1 凭形式有效、§4.2 因特殊词义有效的边界、§4.3 原子句与符号化对照表），迈出形式语言 TFL 的第一步，并结合 Velleman §1.1 规范数学命题抽象。",
    "prerequisite": "第 1–3 章的论证、有效性、陈述句与逻辑后承概念。",
    "theorem": "真值函项逻辑（TFL）把不可再分的基本陈述抽象为原子句字母 A, B, …, Z，聚焦“凭命题连接形式即有效”的论证骨架，同时自觉划定词汇语义与量词推理的边界：",
    "formula": "A；若 A 则 C　∴　C　（形式有效，与 A、C 具体内容无关）",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "A"
        ],
        [
          "mo",
          ","
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mi",
          "C"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "∴"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "C"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊭"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "U"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "（仅凭 TFL 形式）"
        ]
      ]
    ],
    "example": "“胡安是单身汉 ∴ 胡安未婚”虽直观有效，却属于 §4.2“因特殊词义有效”，在 TFL 里形式只是 B ∴ U；必须补写定义前提 B → U 才显露 TFL 形式有效！另外，若设 B 表示“管家干的”，则“不是管家干的”必须写为 ¬B 而非新字母 N。",
    "task": "① 解释为何“所有鲸鱼是哺乳动物；莫比·迪克是鲸鱼；∴ 莫比·迪克是哺乳动物”无法在 TFL 层面凭形式判定有效；② 指出为何在符号化对照表中，原子句应当写成不含否定词和连接词的肯定简单句。",
    "proof": [
      "TFL 原子不可分性：TFL 把整句陈述视为不可剖析的原子字母，上述三句在 TFL 中只能符号化为三个互不相干的字母 W, M, D。",
      "TFL 形式反例：对形式 W, M ∴ D，只需令 W=真、M=真、D=假即构成形式反例。因此要捕获“所有/某物”这类句内结构，必须在第五篇升级到一阶谓词逻辑（FOL）。",
      "肯定原子句原则：若把“外面没下雨”设为原子句 N，而把“外面在下雨”设为 R，TFL 将失去 R 与 N 互斥的全部结构信息，无法自动识别 {R, N} 的矛盾。将原子句设为肯定简单句 R 并用 ¬R 表达否定，才能让全部逻辑关联显式可见。证毕 ∎"
    ],
    "limit": "失效边界：TFL 只识别由命题联结词决定的有效性，对“单身汉→未婚”（词汇定义）、“a > b 且 b > c ⇒ a > c”（关系传递）和“所有/存在”（量词）本身无能为力；除非显式把这些规则写成额外前提或升级到一阶逻辑 FOL。",
    "quiz": [
      "需要把两句话符号化进 TFL：①“灯开着”；②“灯没开着”。以下哪种符号化对照表最规范？",
      [
        "L：灯开着；N：灯没开着（写为 L 与 N）",
        "L：灯开着（写为 L 与 ¬L）",
        "L：灯没开着；M：灯开着（写为 M 与 L）"
      ],
      1,
      "给互相否定的两句话设两个不同原子字母，会丢失它们之间的逻辑矛盾关系！",
      "遵循 §4.3 原则：原子句尽量取肯定简单句，并把“没/不”抽离为逻辑算子。",
      "设 L =“灯开着”，两句分别记为 L 与 ¬L，使矛盾关系在形式上完全透明。"
    ],
    "source": [
      "forall x: Calgary · Ch. 4（First steps to symbolization）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch4"
    ]
  },
  {
    "id": "logic-05",
    "group": "逻辑学",
    "code": "Ch.05",
    "partId": "logic-p2",
    "title": "联结词",
    "enTitle": "Connectives",
    "lab": "truth",
    "lead": "“只有考过 60 分，才能拿到学分”——箭头究竟是从“考过 60 分”指向“拿学分”，还是从“拿学分”指向“考过 60 分”？“A，除非 B”又该怎么精准翻译？",
    "goal": "1:1 精通 forall x: Calgary 第 5 章全部六节：§5.1 否定 ¬、§5.2 合取 ∧（含 but/although）、§5.3 析取 ∨（相容 vs 排斥）、§5.4 条件句 →、§5.5 双条件 ↔、§5.6 除非 unless，并结合 MIT 6.042J 与 Velleman 吃透充要条件与空真原理。",
    "prerequisite": "第 4 章的原子句与符号化对照表规范。",
    "theorem": "TFL 五大真值函项联结词 ¬, ∧, ∨, →, ↔ 精确刻画日常复合命题；其中“只有 B 才 A（A only if B）”等价于 A → B，“A 除非 B（A unless B）”等价于 A ∨ B（即 ¬B → A），而条件句 A → B 与逆否命题 ¬B → ¬A 逻辑等价：",
    "formula": "(A → B) ⇔ (¬B → ¬A) ⇔ (¬A ∨ B)　｜　(A unless B) ⇔ (A ∨ B)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "("
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "("
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          "∨"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "A unless B"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          "∨"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "设 C=“拿到学分”，P=“考过 60 分”。“只有考过 60 分才拿学分（C only if P）”写成 C → P（拿学分 ⇒ 必考过 60 分，即 P 是必要条件），切忌写成 P → C！“除非下雨，否则去野餐（Picnic unless Rain）”写为 P ∨ R（等价于 ¬R → P）。",
    "task": "① 用四行真值枚举严格验证 A → B 与逆否命题 ¬B → ¬A 同真同假，而与逆命题 B → A 不等价（写出唯一反例行）；② 验证 “A unless B” 的两种写法 A ∨ B 与 ¬B → A 在全部四行真值完全一致。",
    "proof": [
      "枚举 (A, B) 四种真值组合：(T,T), (T,F), (F,T), (F,F)。A → B 仅在 (T,F) 为假，其余三行为真。",
      "考察逆否命题 ¬B → ¬A：它仅当前件 ¬B 为真（即 B=F）且后件 ¬A 为假（即 A=T）时为假——恰好也是唯一的 (T,F) 行！故四行完全重合，逻辑等价。",
      "考察逆命题 B → A：它在 (F,T) 行为假（此时 B=T, A=F），而原命题 A → B 在该行为真（空真），故 (A=F, B=T) 是驳倒“原命题推出逆命题”的唯一反例！",
      "考察 ¬B → A：它仅在 ¬B=T 且 A=F（即 A=F, B=F）时为假，这与相容析取 A ∨ B 仅在 (F,F) 为假的真值表四行完全一致！证毕 ∎"
    ],
    "limit": "失效边界：① 实质条件句 A → B 只表达真值排除关系（排斥 A 真 B 假），不自带因果机制或时间先后；② “因为（because）”不是真值函项联结词，无法仅由两子句真值唯一决定整句真值；③ 自然语言“或”偶含排斥意味，需要时必须显式写为 (A ∨ B) ∧ ¬(A ∧ B)。",
    "quiz": [
      "设 A =“产品通过全部测试”，B =“产品获准发布”。句子“只有通过全部测试，产品才获准发布”应如何精确符号化？",
      [
        "A → B",
        "B → A",
        "A ↔ B"
      ],
      1,
      "A → B 表示“只要通过测试就必发布”（充分条件），而“只有 A 才 B”说明 A 是必要条件！",
      "测试反例：如果产品“未通过测试（¬A）却获准发布（B）”，哪条公式会被判假？",
      "“只有 A 才 B”排斥的是“B 真且 A 假”，恰好对应 B → A（等价于 ¬A → ¬B）。"
    ],
    "source": [
      "forall x: Calgary · Ch. 5（Connectives）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch5"
    ]
  },
  {
    "id": "logic-06",
    "group": "逻辑学",
    "code": "Ch.06",
    "partId": "logic-p2",
    "title": "TFL 的合式语句",
    "enTitle": "Sentences of TFL",
    "lab": "tfl-syntax",
    "lead": "同样是由 TFL 符号拼成的串，为什么 ¬(A ∧ B) 是合法语句，而 A ∧ B ∨ C 和 (A → ¬B 却被判为语法乱码？",
    "goal": "1:1 掌握 forall x: Calgary 第 6 章（§6.1 表达式、§6.2 递归语法定义、§6.3 主逻辑算子与括号简化约定），并结合 MIT 6.042J 理解抽象语法树与唯一可读性。",
    "prerequisite": "第 4–5 章的原子句字母与五大联结词 ¬, ∧, ∨, →, ↔。",
    "theorem": "TFL 的全体合式语句由三条递归（归纳）条款唯一定义：原子句为基，每次应用 ¬ 或带括号的二元联结词构造新句；最后一步引入的联结词即主逻辑算子：",
    "formula": "Base: A ∈ TFL　｜　Step: 𝒜, ℬ ∈ TFL ⇒ ¬𝒜, (𝒜∧ℬ), (𝒜∨ℬ), (𝒜→ℬ), (𝒜↔ℬ) ∈ TFL",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          "∈"
        ],
        [
          "mtext",
          "TFL"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇒"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          ","
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          ","
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "∨"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          ","
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          ","
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "↔"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "∈"
        ],
        [
          "mtext",
          "TFL"
        ]
      ]
    ],
    "example": "在 ¬(A ∨ (B → C)) 中，生成顺序为 B→C ⇒ (A∨(B→C)) ⇒ ¬(A∨(B→C))，最后一步加的 ¬ 是主逻辑算子；而在 (¬A ∨ (B → C)) 中，主逻辑算子是 ∨！",
    "task": "① 对公式 ¬((A ∧ ¬B) → (C ∨ D)) 逐层写出递归生成步骤并指出主逻辑算子；② 用结构归纳思想说明为何每条严格合式的 TFL 语句中，左括号总数必然严格等于右括号总数，且恰好等于二元联结词的个数。",
    "proof": [
      "递归生成树：原子句 A, B, C, D 合法 ⇒ ¬B 合法 ⇒ (A ∧ ¬B) 与 (C ∨ D) 合法 ⇒ ((A ∧ ¬B) → (C ∨ D)) 合法 ⇒ 最外层加否定得 ¬((A ∧ ¬B) → (C ∨ D))，故主逻辑算子为最前面的 ¬。",
      "括号计数结构归纳（基步）：任何原子句含 0 个左括号、0 个右括号、0 个二元联结词，等式 0 = 0 = 0 成立。",
      "归纳步（否定）：若 𝒜 满足 L(𝒜) = R(𝒜) = Bin(𝒜)，则 ¬𝒜 不增加任何括号与二元联结词，等式保持。",
      "归纳步（二元联结词）：若 𝒜、ℬ 满足等式，则 (𝒜 ★ ℬ) 的左括号数 = L(𝒜)+L(ℬ)+1，右括号数 = R(𝒜)+R(ℬ)+1，二元联结词数 = Bin(𝒜)+Bin(ℬ)+1，三者依然严格相等！证毕 ∎"
    ],
    "limit": "失效边界：① 简化约定只允许省去“最外层”一对括号（例如写 A → (B ∧ C)），绝不允许省去内部括号（写 A → B ∧ C 在 forall x 中属不合式）；② ¬ 只紧贴其后紧邻的单个原子句或括号块，切勿混淆 ¬A ∧ B 与 ¬(A ∧ B)！",
    "quiz": [
      "在合式 TFL 语句 ¬(A → B) ∧ (C ∨ ¬D)（已省略最外层括号）中，主逻辑算子（Main logical operator）是哪一个？",
      [
        "最左边的 ¬",
        "中间的 ∧",
        "第一个括号内的 →"
      ],
      1,
      "最左边的 ¬ 只作用在 (A → B) 上！",
      "恢复最外层括号：[¬(A → B) ∧ (C ∨ ¬D)]，看哪一个联结词把左右两大块拼在一起。",
      "∧ 把左侧 ¬(A → B) 与右侧 (C ∨ ¬D) 拼接成整句，是最后一步引入的主逻辑算子！"
    ],
    "source": [
      "forall x: Calgary · Ch. 6（Sentences of TFL）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch6"
    ]
  },
  {
    "id": "logic-07",
    "group": "逻辑学",
    "code": "Ch.07",
    "partId": "logic-p2",
    "title": "歧义",
    "enTitle": "Ambiguity",
    "lab": "ambiguity",
    "lead": "“我们供应蛋糕和冰淇淋或派”——如果今晚没有蛋糕、没有冰淇淋，只有派，餐厅到底算不算兑现承诺？为什么少一对括号会让两种解读真假完全相反？",
    "goal": "1:1 掌握 forall x: Calgary 第 7 章：词汇歧义、结构（句法）歧义、歧义 vs 模糊（Vagueness），以及用 TFL 括号彻底消除作用域歧义，并延伸至合同与代码条件实战。",
    "prerequisite": "第 6 章的 TFL 语法括号与主逻辑算子。",
    "theorem": "自然语言歧义分为词汇歧义与结构歧义，二者均不同于“边界渐变的模糊性”；在 TFL 中，不同括号划分对应截然不同的真值函数：",
    "formula": "(C ∧ I) ∨ P　≠　C ∧ (I ∨ P)　（在 C=F, I=F, P=T 时一真一假！）",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mo",
          "("
        ],
        [
          "mi",
          "C"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mi",
          "I"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "∨"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "≢"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "C"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "I"
        ],
        [
          "mo",
          "∨"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "乔姆斯基名例 “Flying planes can be dangerous” 是典型结构歧义；“高个子/富有”是模糊性而非歧义；而把 “(A → B) → C” 与 “A → (B → C)” 混为一谈在 (A=F, B=T, C=F) 时会得出截然相反的真值（前者为假、后者为真）！",
    "task": "① 构造具体真值指派证明 (C ∧ I) ∨ P 与 C ∧ (I ∨ P) 不逻辑等价；② 构造具体真值指派证明条件句不满足结合律：(A → B) → C 与 A → (B → C) 不逻辑等价！",
    "proof": [
      "证明 ∧/∨ 作用域不等价：取指派 C = F, I = F, P = T。左侧 (F ∧ F) ∨ T = F ∨ T = T；右侧 F ∧ (F ∨ T) = F ∧ T = F。真值相反，故绝不等价！",
      "证明 → 不满足结合律：取指派 A = F, B = T, C = F。",
      "计算左侧 (A → B) → C：先算括号内 F → T = T，再算 T → F = F。",
      "计算右侧 A → (B → C)：先算括号内 T → F = F，再算 F → F = T（空真！）。同一指派下一假一真，彻底证明“A → B → C”不加括号具有致命结构歧义！证毕 ∎"
    ],
    "limit": "失效边界：① 括号只能消除“结构歧义”，无法自动消除“词汇歧义”——后者必须在符号化对照表中把多义词（如“bank”）写成无歧义明确定义；② TFL 假定所有原子陈述都有清晰的二值边界，遇到“高/富有”这类模糊谓词时需先约定精确操作阈值（如“身高 ≥ 180 cm”）。",
    "quiz": [
      "关于“歧义（Ambiguity）”与“模糊（Vagueness）”，以下哪项举例与分类完全准确？",
      [
        "“他很高”属于结构歧义，“飞行的飞机很危险”属于模糊",
        "“他很高”属于模糊（无精确临界线），“飞行的飞机很危险”属于结构歧义（两种语法解析）",
        "两者在逻辑学上是完全同义词"
      ],
      1,
      "“高”没有两套截然不同的词义，而是缺少清晰分界点（模糊）。",
      "回忆 forall x 第 7 章乔姆斯基名例与“tall/rich”对照。",
      "模糊指边界渐变不清晰，歧义指存在两种以上截然不同的语义/句法解读。"
    ],
    "source": [
      "forall x: Calgary · Ch. 7（Ambiguity）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch7"
    ]
  },
  {
    "id": "logic-08",
    "group": "逻辑学",
    "code": "Ch.08",
    "partId": "logic-p2",
    "title": "使用与提及",
    "enTitle": "Use and mention",
    "lab": "use-mention",
    "lead": "“‘特鲁多’是总理”为什么是一句假话，而“‘特鲁多’有三个汉字”却是真话？第 6 章里那些花体字母 𝒜、ℬ 又为何不是 TFL 里的普通字母？",
    "goal": "1:1 掌握 forall x: Calgary 第 8 章（§8.1 引号使用与提及、§8.2 对象语言 vs 元语言、§8.3 元变量），打通形式系统与元理论清晰分层的底层纪律。",
    "prerequisite": "第 6 章的 TFL 递归语法定义。",
    "theorem": "谈论世界对象时直接“使用”名称，谈论符号表达式本身时必须加引号“提及”；研究对象语言（TFL）性质所用的外部语言叫元语言，其中的占位符 𝒜, ℬ 称为元变量：",
    "formula": "对象语言：A ∧ B ∈ TFL　｜　元语言模式：若 𝒜, ℬ 是 TFL 语句，则 (𝒜 ∧ ℬ) 也是",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "对象语言："
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "元语言变量："
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          "∈"
        ],
        [
          "mtext",
          "Meta(TFL)"
        ]
      ]
    ],
    "example": "“北京在中国”使用了“北京”指代城市（真）；“‘北京’由两个汉字组成”提及了词串本身（真）；而“‘北京’在中国”宣称一个字符串在地理版图里（假）！同理，A 是 TFL 对象语言里的具体语句字母，𝒜 则是元语言里指代任意 TFL 语句（如 ¬(P → Q)）的元变量。",
    "task": "① 判断以下三句真假并指出每句是“使用”还是“提及”：（a）9 大于 5；（b）“9” 大于 “5”？（仅作字符比较无大小）应看“‘9’ 是一个阿拉伯数字字符”；（c）9 是一个阿拉伯数字字符；② 阐明若不用元变量 𝒜, ℬ 而直接用 A, B 写递归语法条款会导致什么逻辑错误。",
    "proof": [
      "（a）“9 大于 5”：使用数词 9 和 5 谈论抽象数学数，为真。",
      "（b）“‘9’ 是一个阿拉伯数字字符”：加引号提及符号本身，符号 ‘9’ 确是一个字符，为真。",
      "（c）“9 是一个阿拉伯数字字符”：未加引号使用数 9，但数 9 是抽象数学对象（可用罗马数字 IX 或二进制 1001 书写），本身并不是某个特定字符，故严格为假！",
      "元变量必要性：若把递归规则错写成“若 A 和 B 是 TFL 语句，则 (A ∧ B) 是 TFL 语句”，由于 A, B 是对象语言里两个固定的原子字母，该规则就只能造出唯一一句 (A ∧ B)，永远无法迭代造出 ((A ∧ B) → ¬C) 等无穷多复合句！唯有使用元变量 𝒜, ℬ 才能覆盖全部 TFL 语句。证毕 ∎"
    ],
    "limit": "失效边界：① 在日常中文里为行文流畅有时省略提及引号（如“苹果这个词”），但在形式逻辑、编译器解析与数学基础中必须严格区分对象与表达式；② 在第 12 章与第 21 章中，符号 ⊨ 与 ⊢ 也都属于元语言而非 TFL 对象语言，绝不能写进 TFL 句子内部（如 (A ⊢ B) → C 是不合式的！）。",
    "quiz": [
      "为什么 forall x 第 6 章写递归定义时要用花体 𝒜、ℬ，而不能写成“如果 A 和 B 是 TFL 语句，那么 (A ∧ B) 是 TFL 语句”？",
      [
        "花体字母只是为了排版好看",
        "A 和 B 是 TFL 对象语言里的两个具体原子字母；𝒜 和 ℬ 是元语言里的元变量，可以指代任意复杂的 TFL 语句",
        "TFL 不允许使用字母 A 和 B"
      ],
      1,
      "花体绝不是装饰！它严格区分“对象语言的具体句子”与“元语言的任意语句变量”。",
      "对比对象语言（TFL 内部）与元语言（谈论 TFL 的外部语言）。",
      "元变量 𝒜、ℬ 属于元语言，能够匹配任意简单或复合的 TFL 语句，使递归定义生成无穷多合式语句！"
    ],
    "source": [
      "forall x: Calgary · Ch. 8（Use and mention）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch8"
    ]
  },
  {
    "id": "logic-09",
    "group": "逻辑学",
    "code": "Ch.09",
    "partId": "logic-p3",
    "title": "特征真值表",
    "enTitle": "Characteristic truth tables",
    "lab": "truth",
    "lead": "为什么合取 ∧、析取 ∨、双条件 ↔ 交换左右两支真值表完全不变，唯独条件句 → 一交换就面目全非？前件为假时为何非得把 → 规定为真？",
    "goal": "1:1 掌握 forall x: Calgary 第 9 章：二值原则、五大联结词的特征真值表、对称性 vs 非对称性，并补充 Velleman §1.5 对条件句真值表唯一性的严谨论证。",
    "prerequisite": "第 5–6 章的联结词与主逻辑算子。",
    "theorem": "在二值语义（T/F）下，五个联结词由各自的特征真值表唯一定义；∧, ∨, ↔ 对称，唯有 → 非对称且仅在 (T, F) 取假：",
    "formula": "¬(T)=F, ¬(F)=T　｜　(T→F)=F，其余三行皆为 T",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mo",
          "("
        ],
        [
          "mtext",
          "T"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mtext",
          "F"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "F"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "("
        ],
        [
          "mtext",
          "F"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mtext",
          "T"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mo",
          "("
        ],
        [
          "mtext",
          "F"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mtext",
          "F"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "T"
        ]
      ]
    ],
    "example": "在 2 元布尔函数总共 2⁴ = 16 种真值表中：仅 (T,T) 为真即 ∧；仅 (F,F) 为假即 ∨；仅 (T,F) 为假即 →；(T,T) 与 (F,F) 为真即 ↔。若把 → 的后两行改为 F，它直接塌缩成 ∧；若只把 (F,T) 改为 F，它又塌缩成 ↔！",
    "task": "① 证明共有 16 种不同的二元真值函项；② 运用淘汰法证明：若要求条件句 ★ 满足（1）(T★T)=T、（2）(T★F)=F、（3）不同于 ∧ 且不同于 ↔，则特征真值表 (T, F, T, T) 是唯一可能选择！",
    "proof": [
      "二元真值函项总数：输入 (𝒜, ℬ) 有 2×2 = 4 行，每行输出可独立选 T 或 F，由乘法原理共有 2⁴ = 16 种二元真值函项。",
      "固定前两行：(T★T) = T 与 (T★F) = F 已锁定，仅剩第 3 行 (F★T) 与第 4 行 (F★F) 有 2×2 = 4 种填法：(F,F), (F,T), (T,F), (T,T)。",
      "逐一淘汰：① 填 (F,F) 得到 (T,F,F,F) = 𝒜 ∧ ℬ（合取）；② 填 (F,T) 得到 (T,F,F,T) = 𝒜 ↔ ℬ（双条件）；③ 填 (T,F) 得到 (T,F,T,F) = ℬ（完全忽略前件 𝒜！）。",
      "唯一幸存者：只剩 (T, F, T, T)——即现代逻辑标准的实质条件句 𝒜 → ℬ！证毕 ∎"
    ],
    "limit": "失效边界：① 特征真值表严格依赖二值原则（每句非 T 即 F，无第三真值）；② 切记条件句非对称：绝对不能由 𝒜 → ℬ 成立推出 ℬ → 𝒜 成立（反之亦然）。",
    "quiz": [
      "如果有人试图修改条件句 𝒜 → ℬ 的特征真值表，只把第 3 行 (F, T) 的结果改成 F、保持其他三行不变（即四行变成 T, F, F, T），它实际上退化成了哪个已有联结词？",
      [
        "合取 𝒜 ∧ ℬ",
        "双条件 𝒜 ↔ ℬ",
        "析取 𝒜 ∨ ℬ"
      ],
      1,
      "合取四行是 T, F, F, F；析取四行是 T, T, T, F！",
      "核对 T, F, F, T 正好是“两支真值相同为真，不同为假”。",
      "T, F, F, T 恰好是双条件 𝒜 ↔ ℬ 的特征真值表！"
    ],
    "source": [
      "forall x: Calgary · Ch. 9（Characteristic truth tables）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch9"
    ]
  },
  {
    "id": "logic-10",
    "group": "逻辑学",
    "code": "Ch.10",
    "partId": "logic-p3",
    "title": "真值函项联结词",
    "enTitle": "Truth-functional connectives",
    "lab": "tf-connectives",
    "lead": "“2+2=4”和“肖斯塔科维奇写了 15 首弦乐四重奏”同样都是真话，为什么前面加上“必然有……”后竟然一句真、一句假？这揭示了 TFL 怎样的天生边界？",
    "goal": "1:1 掌握 forall x: Calgary 第 10 章（§10.1 真值函项性定义、§10.2 非真值函项算子反证、§10.3 日常条件句与实质条件句的鸿沟），为后续真值表与第 40 章模态逻辑搭桥。",
    "prerequisite": "第 9 章的特征真值表与第 3 章的必然真/偶然句。",
    "theorem": "联结词是真值函项的，当且仅当复合句真值仅是各子句真值的数学函数；只要存在两组真值完全相同却产生相反输出真值的例子，该联结词就严格不是真值函项的：",
    "formula": "真值函项 ⇔ v(𝒜₁)=v(𝒜₂) ⇒ v(★𝒜₁)=v(★𝒜₂)　（对必然 □、相信、因为均失效！）",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "v"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "𝒜"
          ],
          [
            "mn",
            "1"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "v"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "𝒜"
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇒"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "v"
        ],
        [
          "mo",
          "("
        ],
        [
          "mo",
          "★"
        ],
        [
          "msub",
          [
            "mi",
            "𝒜"
          ],
          [
            "mn",
            "1"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "v"
        ],
        [
          "mo",
          "("
        ],
        [
          "mo",
          "★"
        ],
        [
          "msub",
          [
            "mi",
            "𝒜"
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "对二元连接词“因为（because）”：A=“刚才下过暴雨”（真）、B=“路面湿了”（真）、C=“2+2=4”（真）。“B 因为 A”为真，但“C 因为 A”为假！相同输入 (T, T) 给出相反输出 T 与 F，严格证明“因为”绝非真值函项联结词！",
    "task": "① 用相同输入产生相反输出的严格反证法，分别证明一元算子“小明相信……”与二元算子“……在……之前发生（before）”均不是真值函项联结词；② 说明为什么“尽管如此，TFL 仍用 → 来形式化大部分数学与日常条件句”。",
    "proof": [
      "证明“小明相信……”非真值函项：取两句均为真的语句 A =“1 + 1 = 2”（真）与 B =“2¹³⁶²⁷⁹⁸⁴¹ − 1 是素数”（真）。小明相信 A（真），但小明并不知晓也不相信 B（假）。输入同为 T 而输出一真一假，故非真值函项！",
      "证明“……在……之前发生”非真值函项：取两句均为真的事件语句 E₁ =“牛顿出生”（真）与 E₂ =“爱因斯坦出生”（真）。“E₁ 在 E₂ 之前发生”为真，而“E₂ 在 E₁ 之前发生”为假！两句输入皆为 (T, T) 却输出相反，故非真值函项！",
      "使用 → 的合理性：尽管日常因果与反事实“如果”超出真值表，但任何真值函项近似中，唯有 → 精确捕获“绝不允许前件真而后件假”的核心承诺，且在数学定理（全称量化下的 ∀x(Px → Qx)）中完全严密无损！证毕 ∎"
    ],
    "limit": "失效边界：① 切勿把因果词“因为”强行翻译成 A → B 或 A ∧ B（这会彻底丢失因果方向！）；② 涉及“必然/可能”（模态逻辑 Ch. 40）、“知道/相信”（认知逻辑）或“反事实因果”（统计因果推断 DAG）时，必须离开纯 TFL 框架。",
    "quiz": [
      "下列哪个自然语言连接词或算子“是”严格的真值函项联结词？",
      [
        "“必然有……”（It is necessarily the case that…）",
        "“……因为……”（…because…）",
        "“既非……也非……”（Neither…nor…）"
      ],
      2,
      "“必然”与“因为”在相同真值输入下都可能输出相反真值！",
      "逐项检查：只凭子句的 T/F 能否 100% 唯一算出整句的 T/F？",
      "“既非 A 也非 B”唯一由 (A, B) 真值决定（仅 (F, F) 为真），可写为 ¬(A ∨ B)，是严格真值函项联结词！"
    ],
    "source": [
      "forall x: Calgary · Ch. 10（Truth-functional connectives）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch10"
    ]
  },
  {
    "id": "logic-11",
    "group": "逻辑学",
    "code": "Ch.11",
    "partId": "logic-p3",
    "title": "完整真值表",
    "enTitle": "Complete truth tables",
    "lab": "full-tt",
    "lead": "有了五大联结词的特征表，面对一条包含 3 个原子句和 5 层括号的长公式，怎样按确定次序逐列求值、做到万无一失？它和 CPU 里的逻辑门又有什么血缘关系？",
    "goal": "1:1 掌握 forall x: Calgary 第 11 章：指派（Valuation）定义、n 个不同原子句的 2ⁿ 行标准参照列排布、沿语法树自底向上计算至主逻辑算子列，并补充布尔函数与数字逻辑门（DNF 与 NAND 功能完备性）。",
    "prerequisite": "第 6 章的主逻辑算子与语法解析树，及第 9 章五大联结词特征真值表。",
    "theorem": "对含 n 个互异原子句字母的 TFL 语句，共有 2ⁿ 个不同指派 v；沿语法树自底向上求值，主逻辑算子正下方的最终列唯一刻画该语句对应的 n 元布尔函数：",
    "formula": "行数 = 2ⁿ　｜　n 元布尔函数总数 = 2^(2ⁿ)　｜　主算子列 = 整句真值",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "Rows"
        ],
        [
          "mo",
          "="
        ],
        [
          "msup",
          [
            "mn",
            "2"
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "|"
        ],
        [
          "mtext",
          "Bool"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "n"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "|"
        ],
        [
          "mo",
          "="
        ],
        [
          "msup",
          [
            "mn",
            "2"
          ],
          [
            "msup",
            [
              "mn",
              "2"
            ],
            [
              "mi",
              "n"
            ]
          ]
        ]
      ]
    ],
    "example": "公式 (A ∧ B) → ¬C 含 3 个互异原子句（2³ = 8 行）。先算内层 A ∧ B 与 ¬C，最后算主算子 →：仅在第 1 行 (T, T, T) 为 F（因 T → F = F），其余 7 行全为 T！它精确等价于 ¬(A ∧ (B ∧ C))。",
    "task": "① 证明含 n 个互异原子字母的完整真值表恰好有 2ⁿ 行，且从右数第 k 列以 2^(k−1) 为块长交替排列可不重不漏枚举所有指派；② 结合析取范式（DNF）证明 {¬, ∧, ∨} 与单逻辑门 NAND 均能表达任意一张 n 元真值表。",
    "proof": [
      "指派总数：每个互异原子句字母独立从 {T, F} 中二选一，由乘法原理总指派数 = 2 × 2 × ⋯ × 2（n 个）= 2ⁿ；把 T 视为 1、F 视为 0，2ⁿ 行正好对应 n 位二进制数从 11…1 到 00…0 的降序全排列，故从右数第 k 位恰好每 2^(k−1) 行翻转一次，绝不遗漏亦绝不重复。",
      "DNF 表达任意真值表：任给一张 n 元真值表 f。若全列为 F，用 A₁ ∧ ¬A₁ 即可表达；否则对每个输出为 T 的行 r，构造合取项 C_r（若原子 Aᵢ 在行 r 为 T 则取 Aᵢ，为 F 则取 ¬Aᵢ），令 C_r 仅在行 r 为 T。再将全部 T-行的 C_r 用 ∨ 拼接，即得逐行与 f 吻合的 TFL 公式！",
      "NAND 单门完备性：令 A ↑ B := ¬(A ∧ B)。于是 ¬A ⇔ (A ↑ A)，A ∧ B ⇔ ¬(A ↑ B) ⇔ (A ↑ B) ↑ (A ↑ B)，A ∨ B ⇔ ¬(¬A ∧ ¬B) ⇔ (A ↑ A) ↑ (B ↑ B)。既然 {¬, ∧, ∨} 均可由 NAND 构造，故单用 NAND 即可实现宇宙中任意 n 元真值表！证毕 ∎"
    ],
    "limit": "失效边界：① 同一原子字母在同一句中出现多次（如 (A → B) ∧ ¬A）绝不增加参照列数，n 只计“互异”原子字母个数；② 真值表行数 2ⁿ 随 n 指数暴增（n = 20 即超百万行），因此大公式必须借助第 13–17 章的捷径与自然演绎！",
    "quiz": [
      "合式语句 ((P → Q) ∧ (¬P ∨ R)) ↔ (Q → P) 的完整真值表一共有多少行？",
      [
        "8 行",
        "32 行",
        "64 行"
      ],
      0,
      "不要数符号出现总次数（6 次），只数“互不相同”的原子字母个数！",
      "清点公式里出现过的不同原子字母：P, Q, R，然后计算 2ⁿ。",
      "互异原子字母仅有 P、Q、R 共 n = 3 个，故完整真值表恰有 2³ = 8 行！"
    ],
    "source": [
      "forall x: Calgary · Ch. 11（Complete truth tables）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch11"
    ]
  },
  {
    "id": "logic-12",
    "group": "逻辑学",
    "code": "Ch.12",
    "partId": "logic-p3",
    "title": "语义概念",
    "enTitle": "Semantic concepts",
    "lab": "semantic-eval",
    "lead": "有了完整真值表这台显微镜，怎样用零歧义的机械标准一次性定义重言式、矛盾式、等价、联合可满足性与语义蕴涵（⊨）？为什么矛盾前提能推出任何结论？",
    "goal": "1:1 掌握 forall x: Calgary 第 12 章全部六大语义概念（重言式、矛盾式、偶然句、TFL 等价 ⇔、联合可满足性、语义蕴涵 ⊨ 与有效性）及双旋转门记号，并补充德摩根律、逆否等价与爆炸原理。",
    "prerequisite": "第 3 章的直观逻辑概念、第 8 章的元语言区分与第 11 章的完整联合真值表。",
    "theorem": "在 TFL 中，语义蕴涵、对应条件句重言性与语义不可满足性三者严格等价；单句重言式即空前提语义蕴涵 ⊨ 𝒜：",
    "formula": "𝒜₁,…,𝒜ₙ ⊨ 𝒞　⇔　⊨ (𝒜₁∧…∧𝒜ₙ)→𝒞　⇔　{𝒜₁,…,𝒜ₙ, ¬𝒞} 联合不可满足",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "𝒜"
          ],
          [
            "mn",
            "1"
          ]
        ],
        [
          "mo",
          ","
        ],
        [
          "mo",
          "…"
        ],
        [
          "mo",
          ","
        ],
        [
          "msub",
          [
            "mi",
            "𝒜"
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊨"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒞"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊨"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "𝒜"
          ],
          [
            "mn",
            "1"
          ]
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mo",
          "…"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "msub",
          [
            "mi",
            "𝒜"
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mi",
          "𝒞"
        ]
      ]
    ],
    "example": "用 4 行真值表检验德摩根律 ¬(A ∧ B) ⇔ (¬A ∨ ¬B)：在 (T,T),(T,F),(F,T),(F,F) 四行上，两者主列均为 (F, T, T, T)，逐行吻合 ⇒ TFL 等价！而检验 {A, ¬A} ⊨ B：四行中无任何一行令 A 与 ¬A 同真，故无反例行 ⇒ 爆炸原理严格成立！",
    "task": "仅依第 12 章真值指派定义严格证明：① 𝒜₁, …, 𝒜ₙ ⊨ 𝒞 当且仅当 (𝒜₁ ∧ … ∧ 𝒜ₙ) → 𝒞 是重言式；② 𝒜 ⇔ ℬ 当且仅当 ⊨ (𝒜 ↔ ℬ)；③ 爆炸原理：对任意 𝒜, ℬ，恒有 𝒜, ¬𝒜 ⊨ ℬ。",
    "proof": [
      "对应条件句定理：𝒜₁, …, 𝒜ₙ ⊨ 𝒞 ⇔ 不存在指派 v 使全部 𝒜ᵢ 在 v 下为 T 且 𝒞 为 F ⇔ 不存在指派 v 使合取 (𝒜₁ ∧ … ∧ 𝒜ₙ) 为 T 且 𝒞 为 F ⇔ 对一切指派 v，条件句 (𝒜₁ ∧ … ∧ 𝒜ₙ) → 𝒞 皆不为 F（即全为 T）⇔ ⊨ (𝒜₁ ∧ … ∧ 𝒜ₙ) → 𝒞。",
      "等价与双条件桥接：𝒜 ⇔ ℬ ⇔ 对每个指派 v，v(𝒜) = v(ℬ) ⇔ 对每个指派 v，双条件特征表给出 v(𝒜 ↔ ℬ) = T ⇔ 𝒜 ↔ ℬ 主列全 T，即 ⊨ (𝒜 ↔ ℬ)。",
      "爆炸原理：对任意指派 v，v(𝒜) 非 T 即 F；若 v(𝒜) = T 则 v(¬𝒜) = F，若 v(𝒜) = F 则首个前提已为 F。因此没有任何指派能让 𝒜 与 ¬𝒜 同时为 T，从而绝不存在令前提全 T 而 ℬ 为 F 的反例行，故 𝒜, ¬𝒜 ⊨ ℬ 无条件成立！证毕 ∎"
    ],
    "limit": "失效边界：① TFL 重言式严格窄于一般必然真句（例如“凡单身汉未婚”是必然真句，在 TFL 中却只是偶然原子句 B）；② 双旋转门 ⊨ 严格属于元语言，绝不能写进 TFL 语句内部；③ 条件句的否定 ¬(A → B) 等价于 A ∧ ¬B，绝不等价于 A → ¬B！",
    "quiz": [
      "下列哪一条 TFL 公式与条件句的否定 ¬(A → B) 严格 TFL 等价？",
      [
        "A → ¬B",
        "¬A → ¬B",
        "A ∧ ¬B"
      ],
      2,
      "在 A=F, B=T 时，A→¬B 与 ¬A→¬B 分别为 T 和 F，而 ¬(A→B) = ¬T = F；检查四行就知道只有 A ∧ ¬B 与 ¬(A → B) 完全同真同假！",
      "想清楚 A → B 唯一为假的那一行是什么，那么 ¬(A → B) 就恰好唯一在那一行取真！",
      "A → B 仅在 (A=T, B=F) 为假，故 ¬(A → B) 仅在 (A=T, B=F) 为真，四行精确等于 A ∧ ¬B！"
    ],
    "source": [
      "forall x: Calgary · Ch. 12（Semantic concepts）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch12"
    ]
  },
  {
    "id": "logic-13",
    "group": "逻辑学",
    "code": "Ch.13",
    "partId": "logic-p3",
    "title": "真值表捷径",
    "enTitle": "Truth table shortcuts",
    "lab": "tt-shortcut",
    "lead": "判定一条 4 变量条件链是不是重言式，真得老老实实手写 16 行上百个格子吗？反过来假设它“取假”并顺藤摸瓜倒推，为什么 4 步就能直接终结战斗？",
    "goal": "1:1 掌握 forall x: Calgary 第 13 章：短路跳列求值与逆向反推（间接真值表）法，学会识别唯一强制联结词、何时必须完备分支，并打通计算机科学中 SAT 与 DPLL 单元传播的核心直觉。",
    "prerequisite": "第 11–12 章的完整真值表与六大语义概念。",
    "theorem": "通过假设待证全称语义性质的反例状态（如令重言式候选 = F，或令前提全 T、结论 F）并逆向传播唯一强制真值，若所有分支皆导矛盾则原性质严格得证：",
    "formula": "(𝒜→ℬ)=F ⇒ 𝒜=T, ℬ=F　｜　(𝒜∧ℬ)=T ⇒ 𝒜=T, ℬ=T　｜　(𝒜∨ℬ)=F ⇒ 𝒜=F, ℬ=F",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mo",
          "("
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "F"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇒"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "T"
        ],
        [
          "mo",
          ","
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "F"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "∨"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "F"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇒"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "F"
        ],
        [
          "mo",
          ","
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "F"
        ]
      ]
    ],
    "example": "判定 16 行论证 A ∨ B, A → C, B → D ⊨ C ∨ D：令结论 C ∨ D = F ⇒ 唯一迫使 C = F, D = F；代入 A → C = T 与 B → D = T ⇒ 唯一迫使 A = F, B = F；代回前提 1 得 A ∨ B = F ≠ T 矛盾！零分支 4 步秒证有效！",
    "task": "① 用逆向反推法在 5 步内证明三变量假言三段论 ((A → B) ∧ (B → C)) → (A → C) 是重言式（跳过全部 8 行）；② 阐明当逆向推导出现分叉（如 A ↔ B = T）时为何必须穷尽每一条分支才能证明有效，并将其与 DPLL 单元传播+回溯对照。",
    "proof": [
      "逆向假设重言式候选为 F：主算子 → 为 F 唯一迫使前件 (A → B) ∧ (B → C) = T 且后件 (A → C) = F。",
      "唯一强制传播：由 (A → C) = F 唯一迫使 A = T 且 C = F；由合取为 T 唯一迫使 A → B = T 且 B → C = T。",
      "单元传播导出冲突：将 A = T 代入 A → B = T 迫使 B = T；再将 B = T, C = F 代入 B → C = T 得 T → F = F ≠ T，直接矛盾！故绝无令整式为 F 的指派，严格证出其为重言式。",
      "分叉完备性与 DPLL 对应：若某一步允许两套局部赋值（如 A ↔ B = T 分为 TT 与 FF 两支），只证出第一支矛盾并不能排除第二支藏着合法反例——必须每条分支全爆矛盾才算穷尽全部 2ⁿ 行（这正是 DPLL 算法“单元传播 + 分支回溯”证明 UNSAT 的精确逻辑！）。证毕 ∎"
    ],
    "limit": "失效边界：① 分支漏掉任何一种合法子情形都会导致把无效论证误判为有效；② 捷径与 DPLL 虽然在绝大多数实用公式上快如闪电，但布尔可满足性（SAT）本质上是 NP 完全问题，极端构造的公式最坏情况下仍会发生指数级分支爆炸！",
    "quiz": [
      "在逆向反推检验中，以下哪一种目标设定能“唯一强制”确定左右两支子句的真值，完全不需要分情况讨论？",
      [
        "设定 𝒜 → ℬ = T",
        "设定 𝒜 ↔ ℬ = T",
        "设定 𝒜 → ℬ = F"
      ],
      2,
      "𝒜 → ℬ = T 有 3 种可能组合，𝒜 ↔ ℬ = T 有 TT 与 FF 两种组合，都需要分叉！",
      "回想四大唯一强制联结词状态：→ 为 F、∧ 为 T、∨ 为 F、¬ 翻转。",
      "𝒜 → ℬ = F 唯一迫使 𝒜 = T 且 ℬ = F，零分叉！"
    ],
    "source": [
      "forall x: Calgary · Ch. 13（Truth table shortcuts）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch13"
    ]
  },
  {
    "id": "logic-14",
    "group": "逻辑学",
    "code": "Ch.14",
    "partId": "logic-p3",
    "title": "局部真值表",
    "enTitle": "Partial truth tables",
    "lab": "partial-tt",
    "lead": "要推翻一条含 8 个原子句（256 行）的“有效论证”宣称，你需要画满 256 行吗？为什么只要精妙构造 1 行就能一剑封喉，而写满 255 行“支持行”却依然什么都证不出？",
    "goal": "1:1 掌握 forall x: Calgary 第 14 章：全称证明 vs 存在证伪的语义不对称性、用单行（或双行）局部真值表与短横（–）记号果断证伪重言式/矛盾式/等价/有效性，并养成反例驱动的数学证明习惯。",
    "prerequisite": "第 12–13 章的语义概念定义与逆向寻找反例技巧。",
    "theorem": "所有存在型语义断言（非重言、非矛盾、不等价、联合可满足、无效 ⊭；以及双行证偶然句）均可由局部真值表一锤定音；反之，任何全称型断言（重言、矛盾、等价、不可满足、有效 ⊨）绝不可仅靠部分行证出：",
    "formula": "Γ ⊭ 𝒞 ⇔ ∃v (v(Γ)=T ∧ v(𝒞)=F)　｜　偶然 ⇔ ∃v₁(v₁=T) ∧ ∃v₂(v₂=F)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "Γ"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊭"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒞"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "∃"
        ],
        [
          "mi",
          "v"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "v"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "Γ"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "T"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mi",
          "v"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "𝒞"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mtext",
          "F"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "1 行即可证伪"
        ]
      ]
    ],
    "example": "证伪 A ∨ B, B → C ⊨ A → C：只需一行局部真值表 A=T, B=F, C=F，算出 A ∨ B = T、B → C = T、A → C = F，立刻宣告无效！又如证伪 (A ∨ B) → (C ∧ D) 为重言式，写 A=T, B=–, C=F, D=– 一行同时覆盖 4 个完整反例行！",
    "task": "① 用严格量词逻辑解释为何“1 行局部真值表足以证伪有效性，但哪怕 2ⁿ − 1 行前提结论全真也无法证明有效性”；② 为公式 (A → B) ∨ (B → C) 的“偶然性”或“(A → B) ⇔ (¬A → ¬B) 的不等价性”给出精确局部真值表，并核查前式其实是不是偶然句！",
    "proof": [
      "量词不对称证明：有效性 Γ ⊨ 𝒞 是全称陈述 ∀v [v(Γ)=T → v(𝒞)=T]，其否定是存在陈述 ∃v [v(Γ)=T ∧ v(𝒞)=F]。依据存在引入，展示单个满足条件的指派 v₀ 即可完备证伪；而检查 2ⁿ−1 个指派仍留有最后 1 个未检指派可能为反例，故绝不可宣布全称成立。",
      "否命题不等价局部表：取单行 A=F, B=T。算得 A → B = F → T = T，而 ¬A → ¬B = T → F = F。同指派下一真一假，1 行彻底击碎 (A → B) ⇔ (¬A → ¬B)！",
      "防坑验证 (A → B) ∨ (B → C)：尝试用局部真值表找 F 行——要令主 ∨ 为 F 必须 A → B = F 且 B → C = F，前者迫使 B = F，后者迫使 B = T，直接矛盾！这说明该句其实是重言式（绝非偶然句）——切忌盲目假定公式偶然，局部表必须实际算通每一列！证毕 ∎"
    ],
    "limit": "失效边界：① 切勿落入“找到一行前提真、结论也真就以为论证有效”的经典陷阱（如肯定后件在 T,T 行前提结论全真，却在 F,T 行崩塌）；② 证明“偶然句”至少需要 2 行局部真值表（1 行 T + 1 行 F），单靠 1 行只能证“非重言”或“非矛盾”之一！",
    "quiz": [
      "为了用局部真值表严格证明某条含 6 个原子字母（完整表 64 行）的语句是“偶然句（Contingent）”，最少需要写出几行？",
      [
        "1 行",
        "2 行（一行令整句为 T，另一行令整句为 F）",
        "64 行全部写完"
      ],
      1,
      "只写 1 行 T 只能证明它“不是矛盾式”（它仍可能是重言式！），只写 1 行 F 只能证明它“不是重言式”！",
      "偶然句定义 = 至少一行 T 且至少一行 F。",
      "1 行证非矛盾 + 1 行证非重言，恰好最少 2 行即可彻底证出偶然句！"
    ],
    "source": [
      "forall x: Calgary · Ch. 14（Partial truth tables）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch14"
    ]
  },
  {
    "id": "logic-15",
    "group": "逻辑学",
    "code": "Ch.15",
    "partId": "logic-p4",
    "title": "自然演绎的基本思想",
    "enTitle": "The very idea of natural deduction",
    "lab": "deduction",
    "lead": "当论证有 30 个原子句时，真值表会暴涨到十亿行以上；进入一阶逻辑后，无穷论域更让真值表彻底消失。怎样像数学家一样，只用十几行规则推导就铁板钉钉证明结论？",
    "goal": "1:1 掌握 forall x: Calgary 第 15 章：2ⁿ 指数爆炸瓶颈、语法推导（⊢）与语义蕴涵（⊨）的根本区分、Fitch 证明竖线结构、临时假设与关闭子证明的可访问性铁律，并补充根岑（Gentzen, 1934）自然演绎历史脉络。",
    "prerequisite": "第 8 章的对象/元语言区分与第 12 章的语义蕴涵 ⊨。",
    "theorem": "自然演绎在纯语法层定义形式可推导性 ⊢（存在遵守 Fitch 作用域与基本推理规则的有限推导序列），与语义层 ⊨ 独立并行，并将在可靠性与完备性下殊途同归：",
    "formula": "Γ ⊢ 𝒞（存在有限 Fitch 推导）　vs.　Γ ⊨ 𝒞（语义无反例）",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "Γ"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊢"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒞"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "（语法证明）"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "Γ"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊨"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒞"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "（语义蕴涵）"
        ]
      ]
    ],
    "example": "在 6 行 Fitch 证明中证 A → B, B → C ⊢ A → C：前提写于主横线上方（1–2 行）；第 3 行拉出缩进竖线立临时假设 A（AS），第 4–5 行借外层前提两次消去得 B、C；第 6 行关闭子证明撤销假设 A，用 →I 3–5 在主层得出无条件结论 A → C！",
    "task": "① 定量对比含 n = 30 个原子句的论证用真值表与自然演绎的规模差异；② 用反例阐明为什么一旦关闭子证明，就绝不允许在主证明中单独引用子证明内部推导出的某一行！",
    "proof": [
      "规模对比：n = 30 时真值表行数 = 2³⁰ = 1,073,741,824（超 10.7 亿行），人工甚至普通表格渲染完全不可能；而在自然演绎中，推导步数只随论证逻辑链深度线性增长（例如 29 步条件链传递仅需约 32 行 Fitch 证明！）。",
      "破坏作用域的致命反例：假设前提为空，我们在子证明第 1 行立临时假设 A（AS），第 2 行用 R 1 重申 A，然后关闭子证明。若允许第 3 行在主证明里非法引用子证明内部第 2 行写出 A，我们就将从“零前提”非法证出任意偶然句 A（甚至矛盾式 A ∧ ¬A）！",
      "正确撤销机制：子证明内部每条结论的真理性都严格附带条件“倘若临时假设成立”；关闭子证明时必须通过合法撤销规则（如 →I 把“设 A 推 B”打包成 A → B）把临时假设显式吸收进结论，方能严守可靠性（⊢ ⇒ ⊨）！证毕 ∎"
    ],
    "limit": "失效边界：① 在自然演绎中绝不给句子写 T/F 真值，也不允许把元符号 ⊢ 塞进 TFL 括号内；② 自然演绎擅长“证明有效”（给出一段有限推导），但仅靠“我没找到证明”绝不能证明论证无效——证伪仍需回到第 14 章局部真值表（或后续一阶反模型）！",
    "quiz": [
      "在 Fitch 证明中，第 3–6 行是一个已关闭的子证明（第 3 行假设 P，第 6 行推出 Q）。现在写到主证明第 8 行，以下哪种引用方式严格合法？",
      [
        "在主证明第 8 行单独引用第 6 行写 R 6 得出 Q",
        "在主证明第 8 行通过撤销规则（如 →I 3–6）整体引用闭子证明区间 3–6",
        "在主证明第 8 行单独引用第 3 行假设 P"
      ],
      1,
      "第 3–6 行已经关闭，单独掏出里面的第 3 行或第 6 行会泄漏未撤销的临时假设！",
      "牢记黄金可访问性铁律：绝不可单独引用已关闭子证明内部的单行。",
      "已关闭的子证明只能作为一个整体区间（3–6）被撤销规则（→I, ¬I, IP, ∨E, ↔I）引用！"
    ],
    "source": [
      "forall x: Calgary · Ch. 15（The very idea of natural deduction）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch15"
    ]
  },
  {
    "id": "logic-16",
    "group": "逻辑学",
    "code": "Ch.16",
    "partId": "logic-p4",
    "title": "TFL 基本推导规则",
    "enTitle": "Basic rules for TFL",
    "lab": "fitch-rules",
    "lead": "13 条基本规则就能穷尽整个经典命题逻辑的全部有效推理！每一条联结词为什么都成对拥有“引入”与“消去”？为什么 ¬I 与 IP 看似相似，却横跨了构造主义与经典逻辑的鸿沟？",
    "goal": "1:1 精通 forall x: Calgary 第 16 章全部 13 条基本 Fitch 规则（R, ∧I/∧E, →I/→E, ↔I/↔E, ∨I/∨E, ¬I/¬E, ⊥E, IP）的精确条件、引用格式与整句主算子禁令，并对应 Velleman Ch. 3 数学证明模板。",
    "prerequisite": "第 6 章主逻辑算子与第 15 章 Fitch 证明与子证明作用域规则。",
    "theorem": "五大联结词各自配备对称的引入（I）与消去（E）规则，辅以重申 R、爆炸 ⊥E 与间接证明 IP；所有规则均严格仅作用于可访问整句的主逻辑算子：",
    "formula": "¬E: 𝒜, ¬𝒜 ⊢ ⊥　｜　⊥E: ⊥ ⊢ ℬ　｜　¬I: [𝒜 ⇝ ⊥] ⊢ ¬𝒜　｜　IP: [¬𝒜 ⇝ ⊥] ⊢ 𝒜",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          ","
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "⊢"
        ],
        [
          "mo",
          "⊥"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊥"
        ],
        [
          "mo",
          "⊢"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "["
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "⇝"
        ],
        [
          "mo",
          "⊥"
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          "⊢"
        ],
        [
          "mi",
          "𝒜"
        ]
      ]
    ],
    "example": "用 4 行基本规则证双重否取消去 ¬¬A ⊢ A：① 1 | ¬¬A (PR)；② 2 | | ¬A (AS)；③ 3 | | ⊥ (¬E 2, 1)；④ 4 | A (IP 2–3)！注意第 3 行把 ¬A 当作 𝒳、把 ¬¬A 当作 ¬𝒳，完全严丝合缝！",
    "task": "① 仅用第 16 章基本规则严格写出合取交换律 A ∧ B ⊢ B ∧ A 与条件逆否 A → B ⊢ ¬B → ¬A 的完整 Fitch 证明；② 用反例证明为何绝不能把 ∧E 偷用在 (A ∧ B) → C 的内部子公式上。",
    "proof": [
      "合取交换律 A ∧ B ⊢ B ∧ A：1 | A ∧ B (PR)；2 | A (∧E 1)；3 | B (∧E 1)；4 | B ∧ A (∧I 3, 2)。",
      "条件逆否 A → B ⊢ ¬B → ¬A：1 | A → B (PR)；2 | | ¬B (AS，供 →I)；3 | | | A (AS，供 ¬I)；4 | | | B (→E 1, 3)；5 | | | ⊥ (¬E 4, 2)；6 | | ¬A (¬I 3–5)；7 | ¬B → ¬A (→I 2–6)。",
      "内部子公式犯规反例：若允许对 1 | (A ∧ B) → C 直接用 ∧E 写成 2 | A → C，取指派 A=T, B=F, C=F：前提 (T ∧ F) → F = F → F = T，结论 T → F = F！一条非法规则立刻从真前提推出了假结论，彻底摧毁系统可靠性！证毕 ∎"
    ],
    "limit": "失效边界：① 切勿混淆 ¬I（设 𝒜 推 ⊥ 得 ¬𝒜）与 IP（设 ¬𝒜 推 ⊥ 得 𝒜）；② ∨E 要求两支子证明必须抵达“一字不差完全相同”的末行结论 𝒞；③ 绝不可把两条规则合并成一步偷懒跳过（例如直接从 ¬A → B 与 ¬A 一步跳出 B 没写中间前提，或把 ∧E 伸进括号内部）。",
    "quiz": [
      "在 Fitch 证明中，假设你已经开启子证明（第 2 行假设 ¬Q），并在第 5 行顺利推出了矛盾 ⊥。现在关闭子证明，在第 6 行你想直接得出不带否定号的 Q，应该标注哪条基本规则？",
      [
        "¬I 2–5",
        "IP 2–5",
        "⊥E 5"
      ],
      1,
      "¬I 2–5 会在假设 ¬Q 外面再添一个否定号，得到的是 ¬¬Q 而不是 Q！⊥E 5 只能在子证明内部使用，不能撤销子证明。",
      "对比 ¬I（添否定号）与 IP（剥否定号）的精确形式。",
      "假设 ¬Q 推出 ⊥，关闭子证明直接剥去否定号得出 Q，正是间接证明 IP 2–5！"
    ],
    "source": [
      "forall x: Calgary · Ch. 16（Basic rules for TFL）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch16"
    ]
  },
  {
    "id": "logic-17",
    "group": "逻辑学",
    "code": "Ch.17",
    "partId": "logic-p4",
    "title": "构造证明的策略",
    "enTitle": "Constructing proofs",
    "lab": "deduction",
    "lead": "给你零条前提，要求只凭 13 条基本规则证出排中律 ⊢ A ∨ ¬A——既证不出 A 也证不出 ¬A，如何借助 IP + ¬I 的双层嵌套华丽破局？面对陌生证明题怎样告别盲猜？",
    "goal": "1:1 掌握 forall x: Calgary 第 17 章：目标主算子逆向搭建 + 前提正向拆解双引擎策略、∨E 分情况与 ¬I/IP 破僵局战术（含选言三段论、德摩根律与零前提排中律），并结合 MIT 6.042J Ch. 1 做好证明宏观架构规划。",
    "prerequisite": "第 14 章局部真值表快速验伪与第 16 章全部 13 条基本规则。",
    "theorem": "构造 TFL 自然演绎证明遵循双引擎协同策略：按目标主算子自顶向下预设引入子证明，按前提主算子自底向上执行消去拆解，遇析取目标或僵局时果断切入间接证明 IP：",
    "formula": "逆向（按目标主算子定引入）＋ 正向（按前提拆 ∧E/→E/∨E）＋ IP 破局",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "Goal"
        ],
        [
          "mo",
          ":"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          "⇒"
        ],
        [
          "mtext",
          "→I"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Premise"
        ],
        [
          "mo",
          ":"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "∨"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          "⇒"
        ],
        [
          "mtext",
          "∨E"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Stuck"
        ],
        [
          "mo",
          "⇒"
        ],
        [
          "mtext",
          "IP"
        ]
      ]
    ],
    "example": "零前提证排中律 ⊢ A ∨ ¬A：因无法单证 A 或 ¬A，退一步开 IP 假设 1 | ¬(A ∨ ¬A)；内开 ¬I 假设 2 | | A ⇒ 3 | | A ∨ ¬A (∨I 2) ⇒ 4 | | ⊥ (¬E 3,1) ⇒ 5 | ¬A (¬I 2–4)；再由 5 行用 ∨I 得 6 | A ∨ ¬A ⇒ 7 | ⊥ (¬E 6,1) ⇒ 8 A ∨ ¬A (IP 1–7)！",
    "task": "① 仅用第 16 章基本规则，按双引擎策略完整写出 ¬A → B ⊢ A ∨ B 的 10 行 Fitch 证明；② 完整写出德摩根律方向 ¬(A ∨ B) ⊢ ¬A ∧ ¬B 的 10 行 Fitch 证明，并标出每一步属于逆向搭架还是正向消去。",
    "proof": [
      "证明 ¬A → B ⊢ A ∨ B（IP 破析取僵局）：1 | ¬A → B (PR)；2 | | ¬(A ∨ B) (AS，IP 逆向破局)；3 | | | A (AS，内层 ¬I 猎捕 ¬A)；4 | | | A ∨ B (∨I 3)；5 | | | ⊥ (¬E 4, 2)；6 | | ¬A (¬I 3–5)；7 | | B (→E 1, 6，正向触发条件前提！)；8 | | A ∨ B (∨I 7)；9 | | ⊥ (¬E 8, 2)；10 | A ∨ B (IP 2–9)。",
      "证明 ¬(A ∨ B) ⊢ ¬A ∧ ¬B（逆向拆 ∧I + 双 ¬I）：目标主算子为 ∧，拆为子目标 ¬A 与 ¬B；对子目标 ¬A 开 ¬I：2 | | A (AS) ⇒ 3 | | A ∨ B (∨I 2) ⇒ 4 | | ⊥ (¬E 3, 1) ⇒ 5 | ¬A (¬I 2–4)。",
      "对称完成第二支子目标 ¬B：6 | | B (AS) ⇒ 7 | | A ∨ B (∨I 6) ⇒ 8 | | ⊥ (¬E 7, 1) ⇒ 9 | ¬B (¬I 6–8)；最后 10 | ¬A ∧ ¬B (∧I 5, 9) 收官！证毕 ∎"
    ],
    "limit": "失效边界：① 面对析取目标 𝒜 ∨ ℬ 时切忌盲目强攻其中一支——务必先确认是否单支可证，若否立刻改用 IP；② 动手前若感觉论证可疑，先花 30 秒用第 14 章局部真值表试探反例，否则可能对着一个根本无效的伪命题白白耗尽几小时！",
    "quiz": [
      "给定单前提 ¬A → B，目标是要证出 A ∨ B。为什么直接尝试先证 A（再用 ∨I）或先证 B（再用 ∨I）必然失败，而应当果断采用哪种策略？",
      [
        "因为 A 与 B 单独都不是 ¬A → B 的语义后承；应采用间接证明 IP，假设 ¬(A ∨ B) 去推导 ⊥",
        "因为前提里没有析取符号 ∨，所以该论证本身根本无效",
        "应当直接对前提使用 ∨E 分情况讨论"
      ],
      0,
      "该论证完全有效（¬A → B ⇔ A ∨ B！），只是单凭它无法确定 A 和 B 哪一个单独为真；前提主算子是 → 而非 ∨，不能用 ∨E！",
      "回想零前提证排中律 ⊢ A ∨ ¬A 时怎样突破析取目标死胡同！",
      "既无 ¬A → B ⊨ A（反例 A=F, B=T）也无 ¬A → B ⊨ B（反例 A=T, B=F），必须开 IP 假设 ¬(A ∨ B) 破局！"
    ],
    "source": [
      "forall x: Calgary · Ch. 17（Constructing proofs）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch17"
    ]
  },
  {
    "id": "logic-18",
    "group": "逻辑学",
    "code": "Ch.18",
    "partId": "logic-p4",
    "title": "TFL 附加规则",
    "enTitle": "Additional rules for TFL",
    "lab": "tfl-extra-rules",
    "lead": "用第 16 章的基本规则已经能证明每一条有效的 TFL 论证，为什么每次排除一个析取支或逆向推否定后件时，都得重写七八行子证明？这五条附加规则能怎样一键提速，又为何直觉主义者偏偏拒收其中一条？",
    "goal": "1:1 掌握 forall x: Calgary 第 18 章全部五条 TFL 附加规则（DS、MT、DNE、DeM、LEM）的精确格式与整行主算子纪律，并深入理解直觉主义逻辑 vs 古典逻辑中 IP / DNE / LEM 的特殊地位。",
    "prerequisite": "第 16–17 章的 TFL 基本推导规则（R、∧I/E、→I/E、∨I/E、↔I/E、¬I/E、X/⊥E、IP）与 Fitch 子证明结构。",
    "theorem": "在保持古典 TFL 推演范围不变的前提下，选言三段论 DS、否定后件 MT、双重否定消去 DNE、德摩根规则 DeM（四向）与排中律分情况规则 LEM 极大压缩证明长度；在直觉主义基础之上，IP、DNE 与 LEM 三者严格互推：",
    "formula": "DS: 𝒜∨ℬ, ¬𝒜 ⊢ ℬ　｜　MT: 𝒜→ℬ, ¬ℬ ⊢ ¬𝒜　｜　DNE: ¬¬𝒜 ⊢ 𝒜　｜　DeM: ¬(𝒜∨ℬ) ⊣⊢ ¬𝒜∧¬ℬ, ¬(𝒜∧ℬ) ⊣⊢ ¬𝒜∨¬ℬ",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mo",
          "¬"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "∨"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊣⊢"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊣⊢"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "∨"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊢"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒜"
        ]
      ]
    ],
    "example": "用附加规则证明 P → Q ⊢ ¬P ∨ Q 仅需 7 行：开启 LEM 两支子证明——支 1 假设 P，由 →E 得 Q，再由 ∨I 得 ¬P ∨ Q；支 2 假设 ¬P，一步 ∨I 直接得 ¬P ∨ Q；两支合并应用 LEM 即得 ¬P ∨ Q！",
    "task": "① 用第 18 章附加规则给出 P → Q ⊢ ¬P ∨ Q 的简洁 Fitch 证明；② 在直觉主义逻辑（含 R, ∧I/E, ∨I/E, →I/E, ¬I/E, X）之上，证明“若接受排中律 𝒜 ∨ ¬𝒜，则立刻可推出双重否定消去 DNE（¬¬𝒜 ⊢ 𝒜）”，揭示古典三巨头（IP / DNE / LEM）为何命运相连。",
    "proof": [
      "证明 P → Q ⊢ ¬P ∨ Q（使用 LEM）：前提 1 为 P → Q；开子证明 1（行 2–4）：假设 P → 用 →E 1, 2 得 Q → 用 ∨I 得 ¬P ∨ Q；开子证明 2（行 5–6）：假设 ¬P → 用 ∨I 直接得 ¬P ∨ Q；行 7 用 LEM 2–4, 5–6 释放两支得 ¬P ∨ Q。",
      "证明 LEM ⇒ DNE（前提 ¬¬𝒜，可用 𝒜 ∨ ¬𝒜）：利用排中律对 𝒜 分两支（∨E 作用在 𝒜 ∨ ¬𝒜 上，即 LEM 规则）。",
      "支 1：假设 𝒜，直接重申 R 得目标 𝒜。",
      "支 2：假设 ¬𝒜，与前提 ¬¬𝒜 应用 ¬E 得 ⊥，再由构造性爆炸规则 X (⊥E) 得目标 𝒜。两支均达 𝒜，故由 LEM 推出 𝒜（即 DNE）。证毕 ∎"
    ],
    "limit": "失效边界：① 包括 DNE 与 DeM 在内的全部自然演绎规则只作用于“整行主算子”，严禁伸手改写括号内部的嵌入子公式（如一步把 ¬¬A → B 改成 A → B 属非法！）；② MT 严格在前件前添一层 ¬（由 ¬A → B 与 ¬B 经 MT 先得 ¬¬A，下一行才用 DNE 得 A）；③ 绝不可把否定前件谬误（A → B, ¬A ⊬ ¬B）误当成 MT！",
    "quiz": [
      "在 forall x: Calgary 第 18 章中，已知行 1 为 ¬A → B、行 2 为 ¬B。严格应用一次 MT（否定后件）规则后，行 3 应当写出什么？",
      [
        "A",
        "¬¬A（下一行再用 DNE 化简为 A）",
        "B"
      ],
      1,
      "MT 严格机械地在条件句前件（这里是 ¬A）前面再加一个否定号，不能跳过 DNE 一步到位！",
      "核对 MT 模式：由 𝒜 → ℬ 与 ¬ℬ 推出 ¬𝒜，此处令 𝒜 = ¬A！",
      "代入 𝒜 = ¬A 得 ¬𝒜 = ¬¬A，随后在行 4 引用 DNE 3 才能严格得到 A。"
    ],
    "source": [
      "forall x: Calgary · Ch. 18（Additional rules for TFL）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch18"
    ]
  },
  {
    "id": "logic-19",
    "group": "逻辑学",
    "code": "Ch.19",
    "partId": "logic-p4",
    "title": "证明论概念",
    "enTitle": "Proof-theoretic concepts",
    "lab": "proof-concepts",
    "lead": "我们在真值表世界里有重言式、逻辑等价与语义蕴涵（⊨），那在只管摆弄符号、完全不看真值的自然演绎世界（⊢）里，什么是“零前提就能证出的定理”？为什么苦想三小时找不到证明，却丝毫不能证明“它不可证”？",
    "goal": "1:1 掌握 forall x: Calgary 第 19 章四大核心证明论概念——可推导性（Γ ⊢ 𝒜）、定理（⊢ 𝒜）、可证明等价（𝒜 ⊣⊢ ℬ）与证明论不一致（Γ ⊢ ⊥），并构建完整的语义（⊨）↔ 语法（⊢）罗塞塔石碑。",
    "prerequisite": "第 12 章的语义概念（⊨、重言式、逻辑等价、联合可满足性）与第 16–18 章的 Fitch 自然演绎规则。",
    "theorem": "证明论概念完全依据“是否存在合法 Fitch 证明”定义，与真值表语义概念一一对应；同时 ⊢ 满足自反性、单调性、传递性（Cut）以及演绎等价与归谬等价：",
    "formula": "Γ ⊢ 𝒜（可推导）｜ ⊢ 𝒜（定理）｜ 𝒜 ⊣⊢ ℬ（可证明等价）｜ Γ ⊢ ⊥（不一致）",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "Γ"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊢"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊢"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊣⊢"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "ℬ"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "Γ"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊢"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⊥"
        ]
      ]
    ],
    "example": "无矛盾律 ¬(A ∧ ¬A) 是 TFL 定理（⊢ ¬(A ∧ ¬A)）：Fitch 横线上方放 0 条前提，行 1 开子证明假设 A ∧ ¬A，行 2–3 经 ∧E 拆出 A 与 ¬A，行 4 经 ¬E 得 ⊥，行 5 经 ¬I 1–4 释放假设即证出定理！",
    "task": "① 用零前提证明确立 ⊢ A → (B → A) 是 TFL 定理；② 证明可推导性满足归谬等价定理：Γ ⊢ 𝒜 当且仅当 Γ, ¬𝒜 ⊢ ⊥；③ 说明为何“证明 Γ ⊢ ⊥（不一致）”只需交出一份证明，而“证明 Γ ⊬ ⊥（一致）”无法仅靠列举失败尝试完成。",
    "proof": [
      "零前提证定理 ⊢ A → (B → A)：前提区留空；行 1 开子证明假设 A；行 2 嵌套子证明假设 B；行 3 用 R 1 重申 A；行 4 用 →I 2–3 得 B → A；行 5 用 →I 1–4 释放外层假设得 A → (B → A)，零前提证毕！",
      "归谬等价（⇒）：若 Γ ⊢ 𝒜，则在前提 Γ, ¬𝒜 下先照搬 Γ 推 𝒜 的证明得 𝒜，再与前提 ¬𝒜 用 ¬E 得 ⊥，故 Γ, ¬𝒜 ⊢ ⊥。",
      "归谬等价（⇐）：若 Γ, ¬𝒜 ⊢ ⊥，则在前提 Γ 下开启子证明假设 ¬𝒜，内部运行原证明得 ⊥，再由 IP 关闭子证明即得 𝒜，故 Γ ⊢ 𝒜。",
      "正反断言不对称性：“Γ ⊢ ⊥”是存在断言（存在 1 份合法证明即完结），而“Γ ⊬ ⊥”是全称断言（遍及无穷多份有限证明全无 ⊥），因此无法靠穷举证明来确立一致性，必须借助第 21 章的可靠性定理！证毕 ∎"
    ],
    "limit": "失效边界：① 符号 ⊢ 与 ⊨ 同属元语言（第 8 章），绝不可写进 TFL 括号内（如 (A ⊢ B) → C 非法！）；② 证明 𝒜 ⊣⊢ ℬ 必须完成两个方向（𝒜 ⊢ ℬ 与 ℬ ⊢ 𝒜），单向推导绝不足以确立等价；③ 证明 Γ ⊢ 𝒜 允许不使用 Γ 中全部前提（如 A, B ⊢ A 合法），切勿误以为闲置前提犯规。",
    "quiz": [
      "根据 forall x: Calgary 第 19 章的严格定义，如何直接确立“语句 A 与语句 B 在 TFL 中可证明等价（A ⊣⊢ B）”？",
      [
        "只需构造一个从 A 出发推出 B 的 Fitch 证明即可",
        "构造两个证明：一个证明 A ⊢ B，另一个证明 B ⊢ A（或零前提证出 ⊢ A ↔ B）",
        "画一张真值表确认 A 与 B 列完全相同即可直接宣称按第 19 章定义可证明等价"
      ],
      1,
      "单向 A ⊢ B 只能说明 B 可由 A 推出，未必能反推（如 A ∧ B ⊢ A 但 A ⊬ A ∧ B）！画真值表确认的是语义等价 ⇔，在未引第 21 章完备性前并不直接等于第 19 章的语法定义。",
      "核对双向旋转门 ⊣⊢ 的定义：左侧 ⊢ 与右侧 ⊣ 同时成立！",
      "可证明等价 A ⊣⊢ B 定义为 A ⊢ B 且 B ⊢ A（与零前提证出双条件定理 ⊢ A ↔ B 相互可转）。"
    ],
    "source": [
      "forall x: Calgary · Ch. 19（Proof-theoretic concepts）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch19"
    ]
  },
  {
    "id": "logic-20",
    "group": "逻辑学",
    "code": "Ch.20",
    "partId": "logic-p4",
    "title": "导出规则",
    "enTitle": "Derived rules",
    "lab": "derived-rules",
    "lead": "第 18 章一下加了 DS、MT、DNE、DeM、LEM 五条捷径规则——我们有没有偷偷增强了逻辑系统的威力，甚至悄悄放进了原本证不出的新定理？为什么逻辑学家既爱用捷径，又坚持把“基本规则集”缩到最小？",
    "goal": "1:1 掌握 forall x: Calgary 第 20 章的导出规则思想：用第 16 章基本规则逐一严格推导出 DS、MT、DNE、DeM 与 LEM，理解保守扩张与宏展开编译算法，并衔接数学引理（Lemma）封装思想。",
    "prerequisite": "第 16 章全部基本规则与第 18 章全部附加规则。",
    "theorem": "第 18 章的每一条附加规则皆可仅由第 16 章基本规则构造的模式证明完全替代，因此引入附加规则构成对基本 TFL 系统的严格保守扩张（Conservative extension）：",
    "formula": "Γ ⊢_basic 𝒜　⟺　Γ ⊢_full 𝒜　（附加规则 = 可机械展开的证明宏，零新增可证结论）",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "Γ"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mo",
            "⊢"
          ],
          [
            "mtext",
            "basic"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⟺"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "Γ"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mo",
            "⊢"
          ],
          [
            "mtext",
            "full"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "𝒜"
        ]
      ]
    ],
    "example": "DNE（¬¬𝒜 ⊢ 𝒜）只需 4 行基本规则：1. ¬¬𝒜（前提）；2. | ¬𝒜（假设）；3. | ⊥（¬E 2, 1）；4. 𝒜（IP 2–3）。MT（𝒜→ℬ, ¬ℬ ⊢ ¬𝒜）只需 6 行基本规则，且收尾用 ¬I 而非 IP！",
    "task": "① 仅使用第 16 章基本规则，写出 DS（𝒜 ∨ ℬ, ¬𝒜 ⊢ ℬ）与排中律定理（⊢ 𝒜 ∨ ¬𝒜）的完整模式证明；② 用对“导出规则使用次数 k”的数学归纳法，严格证明保守扩张定理 Γ ⊢_full 𝒜 ⇒ Γ ⊢_basic 𝒜。",
    "proof": [
      "导出 DS（𝒜∨ℬ, ¬𝒜 ⊢ ℬ）：前提 1 为 𝒜∨ℬ，前提 2 为 ¬𝒜；开情况 1（行 3–5）：假设 𝒜 → ¬E 3, 2 得 ⊥ → X (⊥E) 4 得 ℬ；开情况 2（行 6–7）：假设 ℬ → R 6 得 ℬ；行 8 用 ∨E 1, 3–5, 6–7 得 ℬ。",
      "导出排中律引擎 ⊢ 𝒜∨¬𝒜：行 1 假设 ¬(𝒜∨¬𝒜)；行 2 内层假设 𝒜 → 行 3 ∨I 得 𝒜∨¬𝒜 → 行 4 ¬E 3, 1 得 ⊥；行 5 ¬I 2–4 得 ¬𝒜；行 6 ∨I 5 得 𝒜∨¬𝒜；行 7 ¬E 6, 1 得 ⊥；行 8 IP 1–7 得 𝒜∨¬𝒜！此后 LEM 的两支子证明直接用 ∨E 接在该定理上即可。",
      "保守扩张归纳证明（基步 k = 0）：若某证明含 0 次导出规则，它本身已是纯基本规则证明。",
      "归纳步（k → k−1）：设任何含 ≤ k−1 次导出规则的证明均可编译为纯基本证明。任取含 k 次导出规则的证明，找到最早出现导出规则的那一行，将其具体公式代入对应基本模式模板原位展开并重排行号；所得合法证明仅含 k−1 次导出规则，由归纳假设可完全消去！证毕 ∎"
    ],
    "limit": "失效边界：① 一条候选快捷规则必须先用基本规则（或已证导出规则，绝不可循环论证！）严格导出后才能纳入导出规则库；② 展开宏时必须核对缩进作用域与行号引用，避免把子证明内部变量/假设泄露到外层；③ 绝不能为了图省事把未经导出的“看着很像对”的规则（如 𝒜∨ℬ ⊢ 𝒜）混入证明！",
    "quiz": [
      "仅用第 16 章基本规则推导否定后件规则 MT（𝒜 → ℬ, ¬ℬ ⊢ ¬𝒜）时，最核心、最简洁的收尾释放规则是哪一条？",
      [
        "间接证明 IP",
        "否定引入 ¬I（假设 𝒜，由 →E 得 ℬ，与 ¬ℬ 经 ¬E 得 ⊥，释放即得 ¬𝒜）",
        "析取消去 ∨E"
      ],
      1,
      "目标是带否定号的 ¬𝒜，直接假设 𝒜 导 ⊥ 后用 ¬I 即可，根本无需动用古典的 IP！",
      "回忆第 17 章策略：目标主算子是 ¬ 时，首选假设去掉 ¬ 后的内部公式并用 ¬I！",
      "MT 只需 6 行纯基本规则：前提 𝒜→ℬ、¬ℬ；假设 𝒜 → →E 得 ℬ → ¬E 得 ⊥ → ¬I 推出 ¬𝒜！"
    ],
    "source": [
      "forall x: Calgary · Ch. 20（Derived rules）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch20"
    ]
  },
  {
    "id": "logic-21",
    "group": "逻辑学",
    "code": "Ch.21",
    "partId": "logic-p4",
    "title": "可靠性与完备性",
    "enTitle": "Soundness and completeness",
    "lab": "sound-complete",
    "lead": "真值表（⊨）靠穷举真假值判定有效，Fitch 证明（⊢）靠机械符号规则步步推演——两个彻底独立的系统，凭什么保证“一个算得出来，另一个也一定证得出来，且绝不互打脸”？",
    "goal": "1:1 掌握 forall x: Calgary 第 21 章的可靠性（Γ ⊢ 𝒜 ⇒ Γ ⊨ 𝒜）与完备性（Γ ⊨ 𝒜 ⇒ Γ ⊢ 𝒜）精确定义，用四类具体玩具系统证伪二者互相蕴含，并融通形式系统设计的两大黄金标准。",
    "prerequisite": "第 12 章语义蕴涵（⊨）、第 14 章局部真值表反例与第 19–20 章证明论概念（⊢）。",
    "theorem": "TFL 自然演绎系统同时满足可靠性（不产伪证）与完备性（无漏网真理），由此使语义世界 ⊨ 与语法世界 ⊢ 彻底重合：",
    "formula": "可靠性：Γ ⊢ 𝒜 ⇒ Γ ⊨ 𝒜　｜　完备性：Γ ⊨ 𝒜 ⇒ Γ ⊢ 𝒜　⇒　Γ ⊢ 𝒜 ⇔ Γ ⊨ 𝒜",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "可靠："
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "Γ"
        ],
        [
          "mo",
          "⊢"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "⇒"
        ],
        [
          "mi",
          "Γ"
        ],
        [
          "mo",
          "⊨"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "完备："
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "Γ"
        ],
        [
          "mo",
          "⊨"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          "⇒"
        ],
        [
          "mi",
          "Γ"
        ],
        [
          "mo",
          "⊢"
        ],
        [
          "mi",
          "𝒜"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "设玩具系统 S₁ 仅保留重申规则 R：它 100% 可靠（永不证出假话），却极度不完备（连 A ∧ B ⊢ A 都证不出！）。设玩具系统 S₂ 在第 16 章上私加伪规则“由 𝒜 ∨ ℬ 推 𝒜”：它仍 100% 完备（旧定理照样全能证），却彻底不可靠（能证出无效式 A ∨ B ⊢ A，在 A=F, B=T 处翻车！）。",
    "task": "① 构造四个具体玩具系统，分别落在（可靠+完备、可靠+不完备、不可靠+完备、不可靠+不完备）四个象限，严格证明可靠性与完备性互不蕴含；② 证明“只需可靠性定理本身（无需完备性）”，即可用单行真值表反例严格证伪任何 Fitch 证明的存在性（Γ ⊭ 𝒜 ⇒ Γ ⊬ 𝒜）。",
    "proof": [
      "可靠且不完备（S₁ = 仅含 R）：每条可证论证必形如 Γ ⊢ 𝒜（其中 𝒜 ∈ Γ），显然 Γ ⊨ 𝒜（可靠）；但 A ∧ B ⊨ A 却无法仅靠 R 证出（不完备）。",
      "完备且不可靠（S₂ = Ch. 16 + 伪规则“𝒜 ∨ ℬ ⊢ 𝒜”）：因 S₂ 包含全部 Ch. 16 规则且后者完备，故 S₂ 仍完备；但 S₂ 能证出 A ∨ B ⊢ A，而在赋值 A = F, B = T 下前提真结论假（A ∨ B ⊭ A），故不可靠！",
      "既不可靠又不完备（S₃ = 仅含伪规则“𝒜 ⊢ ¬𝒜”）：证出无效式 A ⊢ ¬A（不可靠），且证不出有效式 A ∧ B ⊢ A（不完备）；而标准 TFL Fitch 落在第四象限（可靠且完备，第 45–46 章严格证明）。",
      "反例一票否决（可靠性的逆否定理）：可靠性断言 (Γ ⊢ 𝒜) ⇒ (Γ ⊨ 𝒜)。由逆否等价立即得到 ¬(Γ ⊨ 𝒜) ⇒ ¬(Γ ⊢ 𝒜)，即 Γ ⊭ 𝒜 ⇒ Γ ⊬ 𝒜！因此只要抓出 1 行令 Γ 全真且 𝒜 为假的真值指派，就以数学确定性证明宇宙中绝不存在任何有限步 Fitch 证明。证毕 ∎"
    ],
    "limit": "失效边界：① 切勿混淆“论证的健全性（Ch. 2：有效 + 现实前提皆真）”与“证明系统的可靠性（Ch. 21：凡可证必有效）”！② 完备性保证了每个有效论证“存在”证明，但并不承诺证明很短（在复杂布尔公式中证明长度可能极长）；③ 超出 TFL/FOL 进入含算术的公理系统后，哥德尔第一不完备定理（1931）证明一致且有效公理化的算术系统无法对所有真算术命题完备！",
    "quiz": [
      "如果在标准 TFL 自然演绎系统中偷偷添加一条错误规则“肯定后件式（由 𝒜 → ℬ 与 ℬ 推出 𝒜）”，新系统在可靠性与完备性上会变成什么状态？",
      [
        "依然可靠，但变得不完备",
        "依然完备，但丧失可靠性（不可靠）",
        "既不可靠也不完备"
      ],
      1,
      "新增规则不会删除任何原有的有效证明，因此所有语义后承依然可证（完备性保留），但它现在能证出无效论证！",
      "分别检验：原有的有效论证还能证吗（完备）？能不能证出有反例的无效论证（可靠）？",
      "所有原本可证的结论仍然可证（完备），但新规则可证出 A → B, B ⊢ A（在 A=F, B=T 处为反例），因此系统丧失可靠性！"
    ],
    "source": [
      "forall x: Calgary · Ch. 21（Soundness and completeness）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch21"
    ]
  },
  {
    "id": "logic-22",
    "group": "逻辑学",
    "code": "Ch.22",
    "partId": "logic-p5",
    "title": "一阶逻辑的构件",
    "enTitle": "Building blocks of FOL",
    "lab": "fol-blocks",
    "lead": "“所有鲸鱼都是哺乳动物；莫比·迪克是鲸鱼；∴ 莫比·迪克是哺乳动物”——小学生都能一眼看出必然有效，为什么学了 21 章的 TFL 却彻底哑火？拆开简单句内部需要哪五大核心积木？",
    "goal": "1:1 掌握 forall x: Calgary 第 22 章（第五篇开篇）：TFL 局限、个体常元/名称（a–r）、一元与多元谓词（Fx, Lxy, Bxyz）、非空论域（UD）、个体变元（x, y, z）与量词（∀, ∃），并融入 Velleman §2.1 自由变元 vs 约束变元。",
    "prerequisite": "第 4 章形式有效性与第 5–6 章 TFL 联结词和语法基础。",
    "theorem": "一阶逻辑（FOL）在保留全部 TFL 联结词之上，引入非空论域 UD、个体常元、n 元谓词、变元与量词 ∀/∃，得以精确剖开句内结构；唯有不含任何自由变元的闭公式才是具备真值的 FOL 语句：",
    "formula": "∀x (Wx → Mx),  Wm  ∴  Mm　｜　Laj ≠ Lja　｜　∃x Fx 意为“至少一个”",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mo",
          "∀"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "W"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mi",
          "M"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          ","
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "W"
        ],
        [
          "mi",
          "m"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "∴"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "M"
        ],
        [
          "mi",
          "m"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "L"
        ],
        [
          "mi",
          "a"
        ],
        [
          "mi",
          "j"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "≠"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "L"
        ],
        [
          "mi",
          "j"
        ],
        [
          "mi",
          "a"
        ]
      ]
    ],
    "example": "设论域 UD = 全体人类，Lxy =“x 爱 y”，a = 爱丽丝，b = 鲍勃。则 Lab 表示“爱丽丝爱鲍勃”，Lba 表示“鲍勃爱爱丽丝”，Laa 表示“爱丽丝爱自己”；而在数学中，∃x(x² = 2) 在有理数域 ℚ 为假，在实数域 ℝ 立刻为真！",
    "task": "① 用反例说明为何“所有鲸鱼是哺乳动物；莫比是鲸鱼；∴ 莫比是哺乳动物”在 TFL 形式下无效，而在 FOL 下结构完全透明；② 说明为何 FOL 要求论域 UD 非空且常元必须指称论域中唯一对象；③ 按 Velleman §2.1 区分 ∀x(Fx → Gxy) 与 ∀x Fx ∧ Gx 中自由变元与约束变元的归属。",
    "proof": [
      "TFL 失效诊断：上述三句均无 TFL 联结词，在 TFL 中只能符号化为互不相干的三原子句 A, B ∴ C；令 A=T, B=T, C=F 即驳倒 TFL 形式有效性。进入 FOL 后写作 ∀x(Wx → Mx), Wm ∴ Mm，谓词 W、M 与常元 m 的内在咬合关系一目了然！",
      "论域与名称纪律：若论域为空则量词无扫描对象，名称也无法找到指称实体；规定 UD 非空且每个常元 a–r 在 UD 内恰好指称唯一 1 个对象（允许不同名称如 c, t 指向同一人），从而保证所有原子句（如 Wm）均有确定真值。",
      "自由 vs 约束变元（Velleman §2.1）：在 ∀x(Fx → Gxy) 中，x 位于 ∀x 括号作用域内为约束变元，y 无对应量词捕获为自由变元——该式是依赖 y 的开公式而非闭语句！",
      "作用域截断陷阱：在 ∀x Fx ∧ Gx 中，∀x 仅紧贴约束紧随其后的 Fx，后半截 Gx 中的 x 暴露在作用域之外成为自由变元！欲同时约束两处必须显式套括号写作 ∀x(Fx ∧ Gx)。证毕 ∎"
    ],
    "limit": "失效边界：① 切勿混淆常元（a–r，固定指代某 1 个体）与变元（s–z，量词驱动的占位符）；② 存在量词 ∃x Fx 严格意为“论域中至少有 1 个对象满足 F”（兼容全部满足），绝非日常汉语里的“某些但不是全部”或“复数至少两个”；③ 多元谓词参数顺序不可随意颠倒（Babc ≠ Bbac）。",
    "quiz": [
      "按 Velleman §2.1 与 forall x 第 22 章规范，关于公式 ∀x Fx ∧ Gx（注意没有外层括号把 Gx 括进 ∀x 作用域），以下哪项判断严格正确？",
      [
        "它是合法闭语句，∀x 自动管辖整行直到句末",
        "Fx 里的 x 是约束变元，但 Gx 里的 x 漏在作用域外成了自由变元，因此它不是闭语句！",
        "两个 x 都是个体常元"
      ],
      1,
      "量词与否定号 ¬ 一样，不加括号时只紧贴作用于紧随其后的最小公式单元（即 Fx）！",
      "类比第 6 章的 ¬A ∧ B vs ¬(A ∧ B)：查看 ∀x 后面紧跟着哪一块完整公式。",
      "∀x 仅捕获 Fx 里的 x，Gx 里的 x 是自由变元；若要同时约束两处必须加括号写 ∀x(Fx ∧ Gx)！"
    ],
    "source": [
      "forall x: Calgary · Ch. 22（Building blocks of FOL）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch22"
    ]
  },
  {
    "id": "logic-23",
    "group": "逻辑学",
    "code": "Ch.23",
    "partId": "logic-p5",
    "title": "单量词语句",
    "enTitle": "Sentences with one quantifier",
    "lab": "quantifiers",
    "lead": "“所有鲸鱼都是哺乳动物”为什么绝不能写成 ∀x(Wx ∧ Mx)？“有些鲸鱼是哺乳动物”又为什么绝不能写成 ∃x(Wx → Mx)？当一个宇宙里根本没有独角兽时，“所有独角兽都是紫色的”竟然是真是假？",
    "goal": "1:1 精通 forall x: Calgary 第 23 章：全称 ∀ 配 → 与存在 ∃ 配 ∧ 铁律、亚里士多德 A/E/I/O 四类直言命题符号化、量词否定等价、高陷阱日常句式（Only / 和 / Any）以及空谓词与空真，并融入 Velleman §2.2 空集子集证明。",
    "prerequisite": "第 5 章实质条件句空真原理、第 18 章德摩根律与第 22 章 FOL 论域与量词构件。",
    "theorem": "单量词受限量化严格遵循“全称配条件、存在配合取”铁律，量词否定遵循广义德摩根翻转律；现代 FOL 剥离存在预设，空谓词上的全称条件句恒空真：",
    "formula": "∀x(Fx → Gx)　｜　∃x(Fx ∧ Gx)　｜　¬∀x Fx ⇔ ∃x ¬Fx　｜　∅ ⊆ B ⇔ ∀x(x ∈ ∅ → x ∈ B)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mo",
          "∀"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mi",
          "G"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "∃"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mi",
          "G"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mo",
          "∀"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "∃"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "x"
        ]
      ]
    ],
    "example": "亚里士多德四型对照：A（所有 F 是 G）∀x(Fx → Gx)；E（没有 F 是 G）∀x(Fx → ¬Gx) ⇔ ¬∃x(Fx ∧ Gx)；I（有些 F 是 G）∃x(Fx ∧ Gx)；O（有些 F 不是 G / 并非所有 F 是 G）∃x(Fx ∧ ¬Gx) ⇔ ¬∀x(Fx → Gx)。",
    "task": "① 分别构造 1 元素极简反模型彻底击碎两种经典错配：∀x(Wx ∧ Mx) 与 ∃x(Wx → Mx)；② 推导 ¬∀x(Fx → Gx) ⇔ ∃x(Fx ∧ ¬Gx)，解释为何“并非所有 F 是 G”等价于 O 型而非 E 型；③ 按 Velleman §2.2 用空真原理严格证明“空集 ∅ 是任意集合 B 的子集”。",
    "proof": [
      "击碎 ∀x(Wx ∧ Mx)：构造论域 UD = {鲸鱼 m, 岩石 r}，Wm=T, Mm=T, Wr=F, Mr=F。现实“所有鲸鱼是哺乳动物”为真，但对 x=r 有 Wr ∧ Mr = F，故 ∀x(Wx ∧ Mx) 被判假！它错把条件限制写成了“宇宙万物皆鲸鱼”。",
      "击碎 ∃x(Wx → Mx)：构造无鲸荒漠论域 UD = {石子 r}，Wr=F, Mr=F。“有些鲸鱼是哺乳动物”显然为假，但对 x=r 有 Wr → Mr = (F → F) = T（空真！），故 ∃x(Wx → Mx) 竟被判真！它根本没要求存在任何鲸鱼。",
      "推导全称条件句否定：由量词否定得 ¬∀x(Fx → Gx) ⇔ ∃x ¬(Fx → Gx)；再由条件句否定等价 ¬(𝒜 → ℬ) ⇔ 𝒜 ∧ ¬ℬ（因仅前真后假才使条件句为假），立得 ∃x(Fx ∧ ¬Gx)——即 O 型“至少存在一个反例 F 不是 G”！",
      "Velleman §2.2 空集子集定理：集合定义 A ⊆ B ⇔ ∀x(x ∈ A → x ∈ B)。取 A = ∅ 得 ∀x(x ∈ ∅ → x ∈ B)。对任何对象 x，前件 x ∈ ∅ 恒为假，因此条件句 x ∈ ∅ → x ∈ B 对一切 x 空真成立（无任何反例），故 ∅ ⊆ B 恒成立！证毕 ∎"
    ],
    "limit": "失效边界：① 切勿把日常“只有 F 才是 G”误译为 ∀x(Fx → Gx)——它与“只有…才”完全一致，箭头反向为 ∀x(Gx → Fx)！② 切勿把“所有猫和狗都是哺乳动物”译为 ∀x((Cx ∧ Dx) → Mx)（没有既是猫又是狗的生物！应译为 ∀x((Cx ∨ Dx) → Mx)）；③ 现代 FOL 中 A 型 ∀x(Fx → Gx) 绝不逻辑蕴涵 I 型 ∃x(Fx ∧ Gx)（当 F 为空谓词时 A 真而 I 假）！",
    "quiz": [
      "设论域为全体生物，W(x)=“x 是鲸鱼”，M(x)=“x 是哺乳动物”。如果某人把“有些鲸鱼是哺乳动物”误写成了 ∃x(Wx → Mx)，这个公式在一个“完全没有鲸鱼、只有一块石头”的宇宙里是真是假？",
      [
        "为假，因为一只鲸鱼也没有",
        "为真！因为石头满足 W(r)=假，使条件句 W(r) → M(r) 空真，从而令整句错误地判真",
        "既不为真也不为假"
      ],
      1,
      "正是因为空真漏洞，∃x(Wx → Mx) 只要宇宙里存在随便一个“非鲸鱼”就立刻为真，彻底失去了表达“存在鲸鱼”的能力！",
      "把石头 r 代入 W(r) → M(r)，核对第 9 章特征真值表 (F → F) 的真值！",
      "W(r) = F 令 W(r) → M(r) = T（空真），故存在至少一个 x 令 Wx → Mx 为真——这正是存在量词必须配 ∧（∃x(Wx ∧ Mx)）而非 → 的铁证！"
    ],
    "source": [
      "forall x: Calgary · Ch. 23（Sentences with one quantifier）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch23"
    ]
  },
  {
    "id": "logic-24",
    "group": "逻辑学",
    "code": "Ch.24",
    "partId": "logic-p5",
    "title": "多重一般性",
    "enTitle": "Multiple generality",
    "lab": "quantifiers",
    "lead": "每个人都有一把能打开自己房门的钥匙。这句话能保证有一把钥匙打开所有房门吗？把“有一把”放在不同位置，开锁的任务就变了。",
    "goal": "把多目关系与带代词的复句逐层译成一阶逻辑，用关系矩阵判定量词的依赖方向，再把同一方法用到连续性定义。",
    "prerequisite": "第 22–23 章的论域、谓词和受限量化，及条件句的否定。",
    "theorem": "固定一个对所有对象都适用的见证，就能为任意对象给出见证。反向推理可能失败。",
    "formula": "∃y∀x Rxy ⊨ ∀x∃y Rxy ｜ ∀x∃y Rxy ⊭ ∃y∀x Rxy",
    "example": "设 x 遍历用户，y 遍历设备，Rxy 表示 x 能用 y。甲只能用平板，乙只能用电脑，丙只能用手机。矩阵每行都有勾，却没有一列全打勾。",
    "task": "从语义定义证明共同见证蕴涵逐个见证。在同一非空论域上构造反例，并证明反例的最小规模。",
    "proof": [
      "假设 ∃y∀x Rxy 为真。取一个满足 ∀x Rxb 的对象 b，并在整个推理中固定它。",
      "任取 a，得 Rab，因而 ∃y Ray。由于 a 任意，可得 ∀x∃y Rxy。这里固定的 b 可以反复使用。",
      "取 D={a,b}，令 R 只包含 (a,a) 和 (b,b)。每行有真值，所以 ∀x∃y Rxy 成立。第 a 列缺 (b,a)，第 b 列缺 (a,b)，故 ∃y∀x Rxy 为假。",
      "若 D 只有 a，两式都化为 Raa，不可能一真一假。因此两个元素已是最小反例。"
    ],
    "limit": "同类相邻量词可交换，混合量词一般不可交换。∀x∃y 允许 y 依赖 x，也允许所有 x 恰巧共用同一 y。矩阵实验默认行、列各有自己的取值范围。",
    "quiz": [
      "把三个用户的可用设备分别记为 {平板, 手机}、{电脑, 手机}、{手机}。下列哪项成立？",
      [
        "只有逐个见证成立",
        "逐个见证与共同见证都成立",
        "只有共同见证成立"
      ],
      1,
      "手机这一列全为真，故每行也至少有一个真值。",
      "找出三个集合的交集。",
      "交集为 {手机}，所以可固定手机为共同见证。"
    ],
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mo",
          "∃"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          "∀"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mi",
          "R"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          "⊨"
        ],
        [
          "mo",
          "∀"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "∃"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mi",
          "R"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "∀"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "∃"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mi",
          "R"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          "⊭"
        ],
        [
          "mo",
          "∃"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          "∀"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mi",
          "R"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mi",
          "y"
        ]
      ]
    ],
    "source": [
      "forall x: Calgary · Ch. 24（Multiple generality）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch24"
    ]
  },
  {
    "id": "logic-25",
    "group": "逻辑学",
    "code": "Ch.25",
    "partId": "logic-p5",
    "title": "同一性",
    "enTitle": "Identity",
    "lab": "fol-identity",
    "lead": "名单上出现两个名字，能证明到了两个人吗？如果一人用过两个笔名，数名字就会数错。怎样用一阶逻辑保证数的是不同对象？",
    "goal": "用同一性表达排除、最高级和精确计数，区分至多一个与唯一存在，并完成存在性和唯一性的分步证明。",
    "prerequisite": "第 24 章的多重量化和受限量词。",
    "theorem": "唯一存在要求找到一个满足条件的对象，并证明任何满足条件的对象都与它相同。",
    "formula": "∃!x Fx ⇔ ∃x(Fx ∧ ∀y(Fy → y=x))",
    "example": "若 F 的外延为空，∀x∀y((Fx ∧ Fy) → x=y) 为真，∃!x Fx 却为假。把第一个对象加入 F 后，两式才同时为真。",
    "task": "证明 ∃!x Fx 的展开式等价于“至少一个 F 且至多一个 F”，再说明去掉任一条件会怎样。",
    "proof": [
      "设有见证 a 满足 Fa ∧ ∀y(Fy → y=a)。由 Fa 可知至少一个 F 存在。",
      "任取满足 F 的 b 和 c，有 b=a 且 c=a，由同一性的对称性和传递性得 b=c，故至多一个。",
      "反向，先由存在性取满足 F 的 a。再任取 b 并假设 Fb，由至多一个知 b=a。因此 ∀y(Fy → y=a)，以 a 为见证得到展开式。",
      "当 F 为空时只满足至多一个，当 F 有两个元素时只满足至少一个。这说明合取的两项都不可省略。"
    ],
    "limit": "默认论域非空，允许多个名称共指。写 x≠y 是 ¬(x=y) 的缩写。若用变量逐一列出 n 个对象，必须确保它们两两不同。",
    "quiz": [
      "把实验中 F 的开关全部关闭，此时哪句为真？",
      [
        "至少一个 F",
        "恰好一个 F",
        "至多一个 F"
      ],
      2,
      "没有两个互异的 F，所以至多一个成立。",
      "用“找不到两个不同的 F”来读至多一个。",
      "F 的个数为 0，满足 0≤1，却不满足 0=1。"
    ],
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mo",
          "∃"
        ],
        [
          "mo",
          "!"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mo",
          "∃"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mo",
          "∀"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "source": [
      "forall x: Calgary · Ch. 25（Identity）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch25"
    ]
  },
  {
    "id": "logic-26",
    "group": "逻辑学",
    "code": "Ch.26",
    "partId": "logic-p5",
    "title": "FOL 的合式语句",
    "enTitle": "Sentences of FOL",
    "lab": "fol-scope",
    "lead": "给 ∀x Fx → Gx 加一对括号，就能让一个自由的 x 变成受约束的 x。如何从语法树里看出差别？",
    "goal": "从项和原子公式递归构造公式，逐次标记自由出现与约束出现，判断闭合性，并在代换前检查变量捕获。",
    "prerequisite": "第 6 章的主联结词，第 22–25 章的谓词、量词和同一性。",
    "theorem": "用 FV 表示公式的自由变元集合。二元联结词合并两侧集合，量词只从自己作用域的集合中移除所量化的变元。",
    "formula": "FV(∀x A)=FV(A)∖{x} ｜ FV(∃x A)=FV(A)∖{x}",
    "example": "(∀x Fx → Gx) 的主联结词是 →。前件的 x 受约束，后件的 x 自由。∀x(Fx → Gx) 的最外层是量词，两次 x 都受约束。",
    "task": "对 (∀x(Ex ∨ Dy) → ∃z(Ex → Lzx)) 自底向上求自由变元集合，并给出一个闭合式。",
    "proof": [
      "左边的 Ex 和 Dy 分别有自由变元 x、y。取并集后由 ∀x 移除 x，左边剩 {y}。",
      "右边的 Ex 与 Lzx 合起来有 {x,z}。∃z 只移除 z，右边剩 {x}。",
      "最外层的 → 取并集，整式的自由变元集合为 {x,y}。左边的 ∀x 无法跨过主联结词。",
      "把左侧约束的 x 改名为 w，得到 (∀w(Ew ∨ Dy) → ∃z(Ex → Lzx))。再用 ∀x∀y 量化整个括号，即得一种全称闭包。"
    ],
    "limit": "自由或约束针对具体出现位置。闭合性只判定是否还有自由参数，不能保证一个语句在所有解释下为真。代换时须防止自由变元被意外绑定。",
    "quiz": [
      "在 (∀x Fx ∧ Rxy) 中，Rxy 里的 x 和 y 分别如何？",
      [
        "都自由",
        "只有 y 自由",
        "都受约束"
      ],
      0,
      "∀x 的作用域到 Fx 为止。",
      "先找根节点 ∧，再看右分支往上经过哪些量词。",
      "从右侧 Rxy 向上只经过 ∧，没有量词，因此两个变元都自由。"
    ],
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "V"
        ],
        [
          "mo",
          "("
        ],
        [
          "mo",
          "∀"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "V"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "∖"
        ],
        [
          "mo",
          "{"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "}"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "V"
        ],
        [
          "mo",
          "("
        ],
        [
          "mo",
          "∃"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "V"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "∖"
        ],
        [
          "mo",
          "{"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "}"
        ]
      ]
    ],
    "source": [
      "forall x: Calgary · Ch. 26（Sentences of FOL）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch26"
    ]
  },
  {
    "id": "logic-27",
    "group": "逻辑学",
    "code": "Ch.27",
    "partId": "logic-p5",
    "title": "确定摹状词",
    "enTitle": "Definite descriptions",
    "lab": "russell-desc",
    "lead": "“这次比赛的冠军戴了眼镜。”如果比赛取消了，怎样否定这句话才不会暗中假设比赛有一位冠军？",
    "goal": "用罗素的分析把确定摹状词展开为存在、唯一和谓述三部分，区分否定整个断言与只否定末尾性质。",
    "prerequisite": "第 25 章的唯一存在，第 26 章的闭语句和作用域。",
    "theorem": "按罗素的量化分析，“那个 F 是 G”要求恰有一个 F，且这个对象具有 G。否定符号的位置决定是否仍要求唯一存在。",
    "formula": "∃x(Fx ∧ ∀y(Fy → y=x) ∧ Gx)",
    "example": "比赛有两名并列冠军，只有甲戴眼镜。虽有且仅有一名戴眼镜的冠军，但“唯一的冠军戴眼镜”在这里为假。",
    "task": "证明在恰有一个 F 的前提下，窄否定与宽否定同值。去掉前提后，分别用零个和两个 F 检验。",
    "proof": [
      "令 U(x) 缩写 Fx ∧ ∀y(Fy → y=x)。肯定句为 ∃x(U(x) ∧ Gx)，窄否定为 ∃x(U(x) ∧ ¬Gx)，宽否定为 ¬∃x(U(x) ∧ Gx)。",
      "若唯一的 F 是 a，则 U(x) 恰在 x=a 时成立。肯定句化为 Ga，另外两句都化为 ¬Ga。",
      "若没有 F，就没有对象满足 U。若有两个不同的 F，选任何一个都会被另一个推翻唯一性，同样没有对象满足 U。",
      "所以缺少唯一见证时，肯定句和窄否定都假，宽否定为真。窄否定总蕴涵宽否定，反向需要额外的唯一存在前提。"
    ],
    "limit": "本章真值判定采用经典二值逻辑和罗素分析。另一些自然语言理论把唯一存在视作预设，预设失败时的处理方式会不同。",
    "quiz": [
      "若有两位并列冠军，都没戴眼镜，“并非唯一的冠军戴了眼镜”和“唯一的冠军没戴眼镜”依次为？",
      [
        "真、真",
        "真、假",
        "假、真"
      ],
      1,
      "外部否定为真。内部否定仍要求有唯一冠军。",
      "先检查“唯一冠军”能否通过，再看否定位置。",
      "冠军有两位，所以两个含唯一见证要求的肯定存在式都失败。"
    ],
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mo",
          "∃"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mo",
          "∀"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mi",
          "y"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mi",
          "G"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "source": [
      "forall x: Calgary · Ch. 27（Definite descriptions）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch27"
    ]
  },
  {
    "id": "logic-28",
    "group": "逻辑学",
    "code": "Ch.28",
    "partId": "logic-p5",
    "title": "一阶逻辑中的歧义",
    "enTitle": "Ambiguity",
    "lab": "fol-ambiguity",
    "lead": "“每位评委都选了一件作品。”可能每人各有所爱，也可能所有人都选了同一件。怎样设计一个小例子，让两种读法给出不同的判断？",
    "goal": "识别量词、否定、条件句与摹状词的作用域歧义，用小模型比较读法的强弱，并把含混的数学断言改写为明确的定义。",
    "prerequisite": "第 24–27 章的量词次序、同一性、作用域和罗素分析。",
    "theorem": "否定全称肯定句只需一个反例。全称否定句则要求每个满足限制条件的对象都不具有目标性质。",
    "formula": "¬∀x(Fx → Gx) ⇔ ∃x(Fx ∧ ¬Gx)",
    "example": "一枚金币和一块黄铜都闪光，只有金币是金子。“闪光的不全是金子”真，“凡是闪光的都不是金子”假。",
    "task": "比较 A=¬∀x(Fx → Gx) 与 B=∀x(Fx → ¬Gx)。证明在 F 非空时 B 蕴涵 A，再检验去掉前提后两个方向是否成立。",
    "proof": [
      "由量词否定和实质条件句的真值条件，A 等价于 ∃x(Fx ∧ ¬Gx)。",
      "若至少有一个 F，取见证 a。假设 B，代入 a 得 Fa → ¬Ga，故 Fa ∧ ¬Ga，推出 A。",
      "若 F 为空，B 空真，A 没有见证而为假。因此没有非空前提时 B 不蕴涵 A。",
      "取 F={a,b}，G={a}。b 使 A 为真，a 使 B 为假。由此即使 F 非空，A 也不蕴涵 B。"
    ],
    "limit": "构造模型可以证明两种公式含义不同。决定说话者原意还需要语境。若某个方向依赖对象存在，应把存在前提写进论证。",
    "quiz": [
      "若 F 为空，“并非所有 F 都是 G”和“没有 F 是 G”依次为何值？",
      [
        "都真",
        "假、真",
        "真、假"
      ],
      1,
      "前句要求有反例，后句排除共同成员。",
      "先把前句写成存在式。",
      "找不到 F 且非 G 的见证，所以前句假。F 与 G 的交集为空，所以后句真。"
    ],
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mo",
          "¬"
        ],
        [
          "mo",
          "∀"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mi",
          "G"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mo",
          "∃"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "F"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mo",
          "¬"
        ],
        [
          "mi",
          "G"
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "source": [
      "forall x: Calgary · Ch. 28（Ambiguity）",
      "https://forallx.openlogicproject.org/forallxyyc.html#Ch28"
    ]
  },
  {
    "id": "dec-01",
    "group": "决策理论",
    "code": "Ch.01",
    "partId": "dec-g1",
    "title": "导论",
    "enTitle": "Introduction",
    "lab": "decision-types",
    "lead": "天气预报暴雨概率 95%，你理性带伞却撞上 5% 的晴天；朋友买千万分之一中奖率的负期望彩票却中了大奖。谁做了“理性决策”，谁做了“正确决策”？",
    "goal": "1:1 掌握 Martin Peterson《决策理论导论 (2e)》第 1 章全部五节：§1.1 规范性 vs 描述性、§1.2 理性 vs 正确、§1.3 风险/无知/不确定性三分法、§1.4 博弈与社会选择、§1.5 决策论简史，并补充 UC Berkeley Data 102 统计决策视角。",
    "prerequisite": "无高阶前置要求。了解基础概率概念有助于理解“风险 vs 无知”的边界。",
    "theorem": "规范性决策理论评判的是“在事前可得信息下是否按最优程序行动（理性）”，而非“事后撞大运结果是否最好（正确）”；按概率认知完整度，决策环境分为确定性、风险、无知与不确定性：",
    "formula": "规范（应当如何选）≠ 描述（实际怎么选）　｜　事前理性（Ex Ante）≠ 事后正确（Ex Post）",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "Normative"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "≠"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Descriptive"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Rational (ex ante)"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "≠"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Right (ex post)"
        ]
      ]
    ],
    "example": "假设带伞在雨天收益 +8、晴天收益 −1；不带伞在雨天收益 −15、晴天收益 +10。当暴雨概率 p = 0.95 时，带伞期望收益 +7.55 远高于不带伞的 −13.75，故带伞高度理性——即便事后撞上 5% 晴天使其未成为事后“正确”选择。",
    "task": "① 用一个具体收益例子严格区分“理性但不正确”与“正确但不理性”两种象限，说明为何“以成败论英雄（结果偏误）”会破坏长期决策质量；② 辨析风险（Risk）、无知（Ignorance）与不确定性（Ambiguity）的精确区别。",
    "proof": [
      "构建决策场景：设行动 a₁（稳健方案）以 95% 概率得 +10、5% 得 +10（期望 +10）；行动 a₂（盲目豪赌）以 95% 概率亏 −100、5% 概率赢 +20（期望 −94）。",
      "象限一（理性但不正确）：选择 a₁ 事前期望占绝对优势，完全理性；若碰巧落入 5% 极端状态，事后 a₂ 收益 +20 > +10，此时 a₁ 是“理性但不正确”。",
      "象限二（正确但不理性）：同一极端状态下，押注 a₂ 的赌徒事后拿到 +20，表面上“正确”，但事前期望为 −94 严重非理性。若按结果偏误模仿 a₂，重复决策必然破产。",
      "三分法边界：风险=状态集合与精确概率均已知；无知=知道可能状态但完全无法给出概率；不确定性/模糊性=仅知概率约束区间（如埃尔斯伯格摸球罐）或广义统称非确定环境。证毕 ∎"
    ],
    "limit": "失效边界：① 切忌用“现实人类经常做不到”去否定规范性准则（这混淆了描述与规范）；② 现实问题往往介于“纯风险”与“纯无知”之间的灰色地带（模型概率本身存在估计误差），需结合敏感性分析审慎处理。",
    "quiz": [
      "某人拒绝购买一份预期赔付率极低的保险，后来果然未出险省了保费；另一位医生依据 90% 治愈率临床证据开出标准方案，患者却不幸遇到 10% 罕见不良反应。按 Peterson §1.2，医生的决策属于？",
      [
        "不理性且不正确",
        "理性但不正确",
        "正确但不理性"
      ],
      1,
      "医生严格遵循事前最佳概率证据行动，因此高度理性；只是事后落入了小概率不利结果。",
      "把“事前信息下的最优程序（理性）”与“事后实际结果（正确）”彻底解耦。",
      "医生事前决策程序最优（理性），但事后实际后果并非最理想（事后不正确）。"
    ],
    "source": [
      "Martin Peterson · An Introduction to Decision Theory (2e) Ch. 1",
      "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40"
    ]
  },
  {
    "id": "dec-02",
    "group": "决策理论",
    "code": "Ch.02",
    "partId": "dec-g1",
    "title": "决策矩阵",
    "enTitle": "The decision matrix",
    "lab": "matrix",
    "lead": "把现实困境装进一张“行动 × 状态”表格，看似简单——但为什么漏掉“什么都不做”、或者把“受自己行动影响的结果”误写进状态列，会让整个决策模型瞬间崩塌？",
    "goal": "1:1 掌握 Martin Peterson《决策理论导论 (2e)》第 2 章全部四节：§2.1 自然状态三原则、§2.2 结果完整粒度、§2.3 行动作为函数 a: S → O、§2.4 决策树等竞争形式化，并补充 UC Berkeley Data 102 损失矩阵等价性与 Clemen & Reilly 决策树建模。",
    "prerequisite": "第 1 章的规范性决策框架与基础函数概念 f: S → O。",
    "theorem": "标准决策矩阵由三元组 (A, S, O) 构成：自然状态 S 必须两两互斥、集体完备且独立于行动；每个行动都是映射 a: S → O；最大化收益矩阵 u(a, s) 与最小化统计损失矩阵 L(s, a) = −u(a, s) 完全等价：",
    "formula": "a: S → O，oᵢⱼ = aᵢ(sⱼ)　｜　argmax E[u(a, S)] = argmin E[L(S, a)]",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ":"
        ],
        [
          "mi",
          "S"
        ],
        [
          "mo",
          "→"
        ],
        [
          "mi",
          "O"
        ],
        [
          "mo",
          ","
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mi",
            "o"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mi",
              "j"
            ]
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "msub",
          [
            "mi",
            "a"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "s"
          ],
          [
            "mi",
            "j"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "munder",
          [
            "mtext",
            "argmax"
          ],
          [
            "mi",
            "a"
          ]
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mi",
          "u"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "S"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          "="
        ],
        [
          "munder",
          [
            "mtext",
            "argmin"
          ],
          [
            "mi",
            "a"
          ]
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mi",
          "L"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "S"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "]"
        ]
      ]
    ],
    "example": "在质检放行二元决策中（Data 102 补充）：状态 S={缺陷(概率 p), 合格(1−p)}，行动 A={拦截复检(成本 c), 直接放行(缺陷损失 L)}。放行期望损失 pL，复检期望损失 c，当且仅当 p > c/L 时最优行动切换为复检——收益矩阵与损失矩阵给出完全相同的阈值 p* = c/L！",
    "task": "① 证明任意正仿射变换 u′(a, s) = α·u(a, s) + β（α > 0）以及令 L(s, a) = max_a′ u(a′, s) − u(a, s)（遗憾损失）均不改变期望最优行动；② 说明为什么“考试及格/不及格”不能直接作为“复习/不复习”决策矩阵的自然状态，应如何修正。",
    "proof": [
      "正仿射不变性：对任意状态分布 P(s)，E[u′(a, S)] = α·E[u(a, S)] + β。因 α > 0 严格保序且平移常数 β 与行动 a 无关，故 argmax_a E[u′] = argmax_a E[u]。",
      "遗憾损失等价性：记 M(S) = max_a′ u(a′, S)（只依赖自然状态 S，与所选行动 a 无关）。于是 E[L(S, a)] = E[M(S)] − E[u(a, S)]。因 E[M(S)] 为常数，最小化期望遗憾精确等价于最大化期望效用！",
      "行动-状态独立性破缺修正：“复习”会直接提高“及格”概率，故“及格/不及格”不是独立于行动的自然状态！正确建模应把状态改为不受复习控制的外部试卷难度（如 s₁=试题偏易、s₂=试题偏难），而把“及格/不及格”写进对应的结果单元格 oᵢⱼ 中。证毕 ∎"
    ],
    "limit": "失效边界：① 若把受行动影响的事件错放进状态列，期望值公式 ∑ P(s)u(a, s) 立刻失效（需用因果条件概率或决策树）；② 决策矩阵不适合多阶段动态决策（先调研、看结果、再决定），此类问题应切换到决策树（§2.4 / Clemen & Reilly）；③ 漏写“维持现状”行常导致选出次优方案。",
    "quiz": [
      "某人决定“是否带头盔骑车”，想画决策矩阵。以下哪组自然状态列满足 Peterson §2.1“互斥、完备且独立于行动”的全部要求？",
      [
        "{发生交通事故, 头部受伤}",
        "{不发生事故, 发生事故}",
        "{骑车摔倒, 天气下雨}"
      ],
      1,
      "“头部受伤”直接受“是否带头盔”影响（不独立且与交通事故重叠）；“摔倒”与“下雨”既不互斥也不完备！",
      "逐一检查互斥性、完备性与行动独立性三条纪律。",
      "{不发生事故, 发生事故} 互斥、完备且（在简化模型下）先于头盔保护作用，是否受伤则写入结果单元格！"
    ],
    "source": [
      "Martin Peterson · An Introduction to Decision Theory (2e) Ch. 2",
      "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40"
    ]
  },
  {
    "id": "dec-03",
    "group": "决策理论",
    "code": "Ch.03",
    "partId": "dec-g1",
    "title": "无知下的决策",
    "enTitle": "Decisions under ignorance",
    "lab": "ignorance",
    "lead": "对未来概率一无所知时，有人说“先保最坏底线（Maximin）”，有人说“少留遗憾（Minimax Regret）”，有人说“全按等概率算”。为什么每条规则都会撞上无法回避的反例？",
    "goal": "1:1 掌握 Martin Peterson《决策理论导论 (2e)》第 3 章全部五节（§3.1 强/弱支配、§3.2 Maximin/Leximin、§3.3 Maximax/Hurwicz α、§3.4 极小极大遗憾与 IIA 违背、§3.5 不充分理由原则），并补充 Milnor 不可能性定理。",
    "prerequisite": "第 2 章的决策矩阵 (A, S, O) 与遗憾值计算 Regret(a, s) = max_a′ u(a′, s) − u(a, s)。",
    "theorem": "无知下首先剔除被支配行动；四大主流规则分别优化最坏底线、最好上限、α 凸组合与最大遗憾，但由 Milnor 定理无一能同时满足全部理性公理：",
    "formula": "Hurwicz: α·max + (1−α)·min　｜　Minimax Regret: argmin_i max_j [M_j − uᵢⱼ]",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "Hurwicz"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "α"
        ],
        [
          "mo",
          "⋅"
        ],
        [
          "mtext",
          "max"
        ],
        [
          "mo",
          "+"
        ],
        [
          "mo",
          "("
        ],
        [
          "mn",
          "1"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mi",
          "α"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mtext",
          "min"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "MR"
        ],
        [
          "mo",
          "="
        ],
        [
          "munder",
          [
            "mtext",
            "argmin"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "munder",
          [
            "mtext",
            "max"
          ],
          [
            "mi",
            "j"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "M"
          ],
          [
            "mi",
            "j"
          ]
        ],
        [
          "mo",
          "−"
        ],
        [
          "msub",
          [
            "mi",
            "u"
          ],
          [
            "mrow",
            [
              "mi",
              "i"
            ],
            [
              "mi",
              "j"
            ]
          ]
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "在收益矩阵 A=(40,42,44)、B=(25,65,55)、C=(10,50,95) 中：Maximin 选 A（底线 40），Maximax 选 C（上限 95），极小极大遗憾也选 C（最大遗憾 30 < B 的 40）。但只要往表里加一个没人会选的 D=(10,120,15)，第二列最优跃升至 120，极小极大遗憾的胜者竟从 C 突然翻成了 B（违背 IIA）！",
    "task": "① 用上述矩阵完整演算极小极大遗憾为何会因为加入不选的选项 D 而翻转胜者（违背无关选项独立性 IIA）；② 构造 2×2 变 2×3 的状态细分反例，证明不充分理由原则（Laplace 等权）依赖主观状态切分！",
    "proof": [
      "无 D 时列最优为 (40, 65, 95)。各行遗憾：A=(0,23,51)→max 51；B=(15,0,40)→max 40；C=(30,15,0)→max 30。故极小极大遗憾选 C（30 最小）。",
      "加入 D=(10,120,15) 后列最优变为 (40, 120, 95)。各行最大遗憾：A→78；B→max(15,55,40)=55；C→max(30,70,0)=70；D→80。此时最小最大遗憾变成 B（55 < 70），加入落选选项 D 竟使 B 逆袭 C！",
      "不充分理由原则反例：设行动 a₁ 在“下雨”得 10、“不下雨”得 0（等权均值 5）；行动 a₂ 在“下雨”得 0、“不下雨”得 9（等权均值 4.5），此时推荐 a₁。",
      "现在仅把“不下雨”细分为两个互斥状态“晴天”与“多云”（物理世界丝毫未变！）：a₁=(10,0,0) 等权均值暴跌至 3.33，而 a₂=(0,9,9) 等权均值飙升至 6.00，排序瞬间彻底反转！证毕 ∎"
    ],
    "limit": "失效边界：① 面对完全无知，没有任何一把万能尺子（Milnor 1954 不可能性定理）；② Maximin 适合涉及破产或生死存亡的底线防守，但在常规经营中过于保守；③ 极小极大遗憾对备选集边界极敏感，不充分理由原则对状态切分粒度极敏感。",
    "quiz": [
      "某无知决策矩阵只有两行：a₁=(0, 1000000)，a₂=(1, 1)。按最保守的 Maximin 准则会选哪一个？这暴露了 Maximin 的什么著名缺陷？",
      [
        "选 a₁；暴露了过度冒险",
        "选 a₂；为了 1 元底线微弱优势放弃 100 万元巨大收益，完全无视非最坏状态",
        "两者打平，需用 Leximin"
      ],
      1,
      "a₁ 的最坏值 0 < a₂ 的最坏值 1，所以 Maximin 会硬选 a₂！",
      "比较两行的行最小值：min(a₁)=0 vs min(a₂)=1。",
      "Maximin 只盯每行最小值，机械选出 a₂=(1,1)，暴露出它对巨大上行收益完全失明的极端保守缺陷！"
    ],
    "source": [
      "Martin Peterson · An Introduction to Decision Theory (2e) Ch. 3",
      "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40"
    ]
  },
  {
    "id": "dec-04",
    "group": "决策理论",
    "code": "Ch.04",
    "partId": "dec-g1",
    "title": "风险下的决策",
    "enTitle": "Decisions under risk",
    "lab": "risk-paradoxes",
    "lead": "一个抛硬币赌局的数学期望奖金竟然是无穷大，却没人肯出 25 元玩一次；为什么绝大多数人在阿莱悖论和埃尔斯伯格悖论里，都会亲手击碎期望效用公理？",
    "goal": "1:1 掌握 Martin Peterson《决策理论导论 (2e)》第 4 章全部六节（§4.1 期望值 vs 效用、§4.2 大数定律辩护与局限、§4.3 公理化预告、§4.4 阿莱悖论、§4.5 埃尔斯伯格悖论、§4.6 圣彼得堡悖论），并补充 Data 102 贝叶斯风险决策。",
    "prerequisite": "第 1–3 章的决策框架与离散随机变量期望计算 E[X] = ∑ pᵢ xᵢ。",
    "theorem": "风险下决策从“最大化期望货币 EV”升级为“最大化期望效用 EU”，但在阿莱与埃尔斯伯格悖论中，真实偏好仍会违背独立性公理：",
    "formula": "EV = ∑ (1/2)ⁿ·2ⁿ = ∞　｜　EU = ∑ pᵢ u(xᵢ)　｜　Allais: A≻B ∧ D≻C 不可共存",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "EV"
        ],
        [
          "mo",
          "="
        ],
        [
          "munderover",
          [
            "mo",
            "∑"
          ],
          [
            "mrow",
            [
              "mi",
              "n"
            ],
            [
              "mo",
              "="
            ],
            [
              "mn",
              "1"
            ]
          ],
          [
            "mi",
            "∞"
          ]
        ],
        [
          "mfrac",
          [
            "mn",
            "1"
          ],
          [
            "msup",
            [
              "mn",
              "2"
            ],
            [
              "mi",
              "n"
            ]
          ]
        ],
        [
          "mo",
          "⋅"
        ],
        [
          "msup",
          [
            "mn",
            "2"
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "∞"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "EU"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mo",
          "∑"
        ],
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mi",
            "j"
          ]
        ],
        [
          "mi",
          "u"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "x"
          ],
          [
            "mi",
            "j"
          ]
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "在阿莱悖论中：A=(100% 得 100万) vs B=(10% 得 500万, 89% 得 100万, 1% 得 0)，偏好 A 意味着 0.11 u(1M) > 0.10 u(5M) + 0.01 u(0)；而 C=(11% 得 100万, 89% 得 0) vs D=(10% 得 500万, 90% 得 0)，偏好 D 却要求 0.11 u(1M) < 0.10 u(5M) + 0.01 u(0)——直接导出数学矛盾！",
    "task": "① 严格证明圣彼得堡赌局的期望货币值发散到 +∞，并计算对数效用 u(x) = ln(x) 下的有限期望效用（以及确定性等价金额）；② 严格代数证明阿莱悖论中同时选择 A ≻ B 与 D ≻ C 与任何期望效用函数 u 都不相容。",
    "proof": [
      "圣彼得堡 EV 发散：首次正面出现在第 n 次的概率为 2⁻ⁿ，奖金为 2ⁿ，故 EV = ∑ₙ₌₁^∞ 2⁻ⁿ · 2ⁿ = ∑ 1 = +∞。",
      "对数效用收敛：EU = ∑ₙ₌₁^∞ 2⁻ⁿ ln(2ⁿ) = ln(2) · ∑ₙ₌₁^∞ n · 2⁻ⁿ。因等比导数级数 ∑ n·2⁻ⁿ = 2（恰好是 Geometric(1/2) 的期望！），故 EU = 2 ln(2) = ln(4)！其确定性等价 e^{ln 4} 仅为 4 元！",
      "阿莱悖论代数矛盾：设存在任意效用函数 u 令 EU(A) > EU(B)，即 1·u(1M) > 0.10 u(5M) + 0.89 u(1M) + 0.01 u(0)。",
      "两边同减 0.89 u(1M) 再同加 0.89 u(0)，立刻得 0.11 u(1M) + 0.89 u(0) > 0.10 u(5M) + 0.90 u(0)，这恰好就是 EU(C) > EU(D)！因此任何同时选 A 和 D 的偏好都不可能由任何效用函数 u 表示！证毕 ∎"
    ],
    "limit": "失效边界：① 即便换用对数效用 ln(x)，只要把圣彼得堡第 n 次奖金改为 e^{2ⁿ}，期望效用仍会发散（Menger 1934 超级圣彼得堡悖论，说明效用须有界）；② 埃尔斯伯格悖论表明，当概率本身不可靠（模糊性）时，单纯的风险期望效用模型会面临强烈行为挑战。",
    "quiz": [
      "在圣彼得堡赌局（第 n 次首现正面赔 2ⁿ 元）中，如果采用伯努利对数效用 u(x) = ln(x)（忽略初始财富），该赌局的确定性等价金额（即满足 ln(CE) = EU 的确定金额 CE）等于多少元？",
      [
        "4 元",
        "25 元",
        "无穷大"
      ],
      0,
      "虽然期望奖金是无穷大，但在对数效用下 EU = 2 ln(2) = ln(4)！",
      "算出 EU = ∑ n·2⁻ⁿ ln(2) = 2 ln(2)，再解 ln(CE) = 2 ln(2)。",
      "CE = e^{2 ln 2} = 4 元！这直观解释了为何普通人绝不肯花大钱买这场“无穷期望”赌局。"
    ],
    "source": [
      "Martin Peterson · An Introduction to Decision Theory (2e) Ch. 4",
      "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40"
    ]
  },
  {
    "id": "dec-05",
    "group": "决策理论",
    "code": "Ch.05",
    "partId": "dec-g2",
    "title": "效用理论",
    "enTitle": "Utility",
    "lab": "vnm-utility",
    "lead": "摄氏 20 度并不是 10 度的“两倍热”，为什么冯·诺依曼-摩根斯坦效用也像温度一样只有差值比有意义？仅仅靠对彩票的“更喜欢/无差异”判断，怎么竟能精确测出效用数值？",
    "goal": "1:1 掌握 Martin Peterson《决策理论导论 (2e)》第 5 章（§5.1 序数效用与局限、§5.2 序数/区间/比率三类测量标度、§5.3 vNM 四大公理、§5.4 期望效用表示定理与正仿射唯一性、§5.5 公理哲学争议与抽水泵论证）。",
    "prerequisite": "第 4 章的期望效用概念与彩票概率加权计算 ∑ pᵢ u(xᵢ)。",
    "theorem": "若彩票上的偏好关系 ≽ 满足完备性、传递性、独立性与连续性四条 vNM 公理，则存在基数（区间标度）效用函数 u 使 L₁ ≽ L₂ ⇔ EU(L₁) ≥ EU(L₂)，且 u 在正仿射变换下唯一：",
    "formula": "L₁ ≽ L₂ ⇔ ∑ pᵢ u(xᵢ) ≥ ∑ qᵢ u(xᵢ)　｜　u′(x) = a·u(x) + b（a > 0）",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "L"
          ],
          [
            "mn",
            "1"
          ]
        ],
        [
          "mo",
          "≽"
        ],
        [
          "msub",
          [
            "mi",
            "L"
          ],
          [
            "mn",
            "2"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇔"
        ],
        [
          "mspace"
        ],
        [
          "munder",
          [
            "mo",
            "∑"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "msub",
          [
            "mi",
            "p"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mi",
          "u"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "x"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "≥"
        ],
        [
          "munder",
          [
            "mo",
            "∑"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "msub",
          [
            "mi",
            "q"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mi",
          "u"
        ],
        [
          "mo",
          "("
        ],
        [
          "msub",
          [
            "mi",
            "x"
          ],
          [
            "mi",
            "i"
          ]
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "u"
        ],
        [
          "mo",
          "′"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "a"
        ],
        [
          "mi",
          "u"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "x"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "+"
        ],
        [
          "mi",
          "b"
        ],
        [
          "mo",
          ","
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ">"
        ],
        [
          "mn",
          "0"
        ]
      ]
    ],
    "example": "锚定 u(0元)=0、u(1000元)=1。若你在“稳拿 400 元”与“65% 赢 1000 元、35% 得 0 元”之间无差异，则精确标定出 u(400元)=0.65。若改用正仿射标度 v(x)=100u(x)+20，三点变为 (20, 85, 120)，但差值比 (120−85)/(85−20)=35/65=7/13 丝毫不变！",
    "task": "① 证明任意正仿射变换 u′(x) = a·u(x) + b（a > 0）严格保持一切彩票的期望效用排序且保持任意四点差值比不变；② 构造严格反例证明纯序数效用的非线性单调变换会翻转彩票偏好；③ 写出针对循环偏好 A ≻ B ≻ C ≻ A 的三步抽水泵论证。",
    "proof": [
      "正仿射保序性：对任意彩票 L₁=(pᵢ) 与 L₂=(qᵢ)（∑ pᵢ = ∑ qᵢ = 1），EU′(L₁) = ∑ pᵢ(a·u(xᵢ)+b) = a·EU(L₁) + b。因 a > 0 且平移常数 b 相同，故 EU′(L₁) ≥ EU′(L₂) ⇔ EU(L₁) ≥ EU(L₂)。",
      "差值比不变性：[u′(x)−u′(y)] / [u′(z)−u′(w)] = [a(u(x)−u(y))] / [a(u(z)−u(w))] = [u(x)−u(y)] / [u(z)−u(w)]，常数 b 相减消去、正因子 a 约去，证得 vNM 效用为区间标度！",
      "序数非线性反例：设 C ≻ B ≻ A，u₁=(0, 2, 10) 与 u₂=(0, 8, 10) 皆保序；对彩票 L=0.5A+0.5C（均值 5）与稳拿 B，u₁ 判 L ≻ B（5 > 2），u₂ 却判 B ≻ L（8 > 5），可见单靠序数标度绝无定义期望效用的可能！",
      "抽水泵捍卫传递性：设主体初始持有 C 且坚持 A ≻ B ≻ C ≻ A。对手收微费 ε > 0 换 C→B，再收 ε 换 B→A，再收 ε 换 A→C——主体回到原点 C 却白白流失 3ε，反复循环直至资金耗尽。证毕 ∎"
    ],
    "limit": "失效边界：① vNM 效用是区间标度而非比率标度，绝不可说“u=20 的快乐是 u=10 的两倍”，更不可把不同人的 vNM 效用直接相加；② 完备性面临不可通约价值挑战，独立性面临阿莱悖论挑战，连续性面临词典序/神圣价值挑战，且具前瞻性的主体可通过逆向归纳识破朴素抽水泵。",
    "quiz": [
      "已知某主体的 vNM 效用函数为 u(A)=0、u(B)=0.6、u(C)=1。以下哪一种变换后的函数依然 100% 等价地表示同一彩票偏好关系？",
      [
        "v(x) = u(x)²",
        "v(x) = 50·u(x) − 10",
        "v(x) = −2·u(x) + 10"
      ],
      1,
      "平方变换是非线性的会扭曲彩票权重比较；乘以 −2 会把整个偏好顺序彻底倒转！",
      "vNM 效用唯一容许的变换是正仿射变换 v(x) = a·u(x) + b（要求 a > 0）。",
      "v(x) = 50·u(x) − 10 满足 a = 50 > 0，是合法正仿射变换，严格保持全部彩票排序与差值比！"
    ],
    "source": [
      "Martin Peterson · An Introduction to Decision Theory (2e) Ch. 5",
      "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40"
    ]
  },
  {
    "id": "dec-06",
    "group": "决策理论",
    "code": "Ch.06",
    "partId": "dec-g2",
    "title": "概率的数学基础",
    "enTitle": "The mathematics of probability",
    "lab": "counting",
    "lead": "从全部正整数 {1, 2, 3, …} 中“完全等概率地随机抽一个数”——听起来合情合理，为什么 Kolmogorov 概率公理却证明这件事在数学上绝对不可能？",
    "goal": "1:1 掌握 Martin Peterson《决策理论导论 (2e)》第 6 章：命题/事件两套等价的 Kolmogorov 概率公理、一致信念代数推论、条件概率与贝叶斯定理（衔接 MIT 6.041SC Lec 1–2）、Popper 原初条件函数，以及有限可加性与可数可加性之争。",
    "prerequisite": "MIT 6.041SC Lec 1–2 的集合概率与贝叶斯法则，以及基础逻辑蕴涵 ⊨ 符号。",
    "theorem": "Kolmogorov 概率公理（非负、规范、可加）生成整套一致信念代数（补集、逻辑单调、容斥、贝叶斯赔率更新）；强化的可数可加性与德菲内蒂的有限可加性在自然数均匀彩票上产生根本分叉：",
    "formula": "P(A ∨ B) = P(A) + P(B) − P(A ∧ B)　｜　A ⊨ B ⇒ P(A) ≤ P(B)　｜　∑ₙ₌₁^∞ p ∈ {0, ∞} ≠ 1",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          "∨"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "+"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "−"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          "∧"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          "⊨"
        ],
        [
          "mi",
          "B"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "⇒"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "A"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "≤"
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "B"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "在自然数公平彩票中，若要求每个正整数 n ∈ ℕ 的概率皆等于常数 p：按可数可加性，p = 0 导出总概率 ∑ 0 = 0 ≠ 1，p > 0 导出总概率 ∑ p = ∞ ≠ 1，两头皆矛盾！而放宽为有限可加性（de Finetti）后，可令每个单点概率为 0 且 P(ℕ)=1、P(偶数)=1/2。",
    "task": "① 从命题概率三条公理严格证明逻辑蕴涵单调性（A ⊨ B ⇒ P(A) ≤ P(B)）及合取不等式 P(A ∧ B) ≤ P(A)；② 完整证明在可数可加性公理下，正整数集 ℕ 上绝不存在等概率分布；③ 指出传统商式条件概率在 P(B) = 0 时的失效边界及 Popper 函数的应对。",
    "proof": [
      "逻辑蕴涵单调性：若 A ⊨ B，则 B 逻辑等价于互斥析取 A ∨ (B ∧ ¬A)。由等价性与有限可加性得 P(B) = P(A) + P(B ∧ ¬A)；再由非负性 P(B ∧ ¬A) ≥ 0，立得 P(A) ≤ P(B)。取 A = X ∧ Y、B = X，即得 P(X ∧ Y) ≤ P(X)。",
      "自然数彩票反证（情形 p = 0）：假定可数可加性且 ∀n ∈ ℕ, P({n}) = p。因单点集两两互斥且并集为 ℕ，得 1 = P(ℕ) = ∑ₙ₌₁^∞ P({n})。若 p = 0，右侧等于 0，与 1 = 0 矛盾！",
      "情形 p > 0：由实数阿基米德性质，存在正整数 N > 1/p。此时前 N 个互斥单点并集概率 P({1,…,N}) = N·p > 1，直接违背规范性推出的一切概率 ≤ 1（无穷级数亦发散至 +∞ ≠ 1）！",
      "零概率条件化边界：商式定义 P(A | B) = P(A ∧ B) / P(B) 在 P(B) = 0（如连续变量单点事件）时陷入 0/0 无定义；Popper 函数通过把二元 P(A | B) 设为原初公理对象来规避此局限。证毕 ∎"
    ],
    "limit": "失效边界：① 命题概率公理暗含“逻辑全知”（要求主体对一切逻辑等价命题赋予完全相同的概率，现实人类难以做到）；② 放弃可数可加性退守有限可加性虽救活了 ℕ 上的公平彩票，却会破坏无穷划分下的“凝聚性（Conglomerability）”并暴露于可数无穷荷兰赌！",
    "quiz": [
      "某分析师声称两个命题的概率分别是 P(A) = 0.70、P(B) = 0.60，且两者同时为真的概率 P(A ∧ B) = 0.20。这组信念违背了哪条数学定律？",
      [
        "不违背任何公理，完全自洽",
        "违背一般加法公式与规范性：算出的 P(A ∨ B) = 0.70 + 0.60 − 0.20 = 1.10 > 1",
        "违背了事件必须相互独立的要求"
      ],
      1,
      "虽然每个单独概率都在 [0, 1] 之间，但合起来把并集概率推过了 1！",
      "代入容斥公式 P(A ∨ B) = P(A) + P(B) − P(A ∧ B) 检查是否超过 1。",
      "P(A ∨ B) = 1.10 > 1 违背 Kolmogorov 规范性公理，合取概率必须满足 Fréchet 下界 P(A ∧ B) ≥ 0.30！"
    ],
    "source": [
      "Martin Peterson · An Introduction to Decision Theory (2e) Ch. 6",
      "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40"
    ]
  },
  {
    "id": "dec-07",
    "group": "决策理论",
    "code": "Ch.07",
    "partId": "dec-g2",
    "title": "概率的哲学解释",
    "enTitle": "The philosophy of probability",
    "lab": "prob-phil",
    "lead": "同一句话“这位 58 岁患者明天手术成功的概率是 85%”，频率派、倾向派、古典派、逻辑派和贝叶斯派给出了五种截然不同的解释——为什么连在圆里画一根随机弦都能算出 1/2、1/3、1/4 三个答案？",
    "goal": "1:1 掌握 Martin Peterson《决策理论导论 (2e)》第 7 章五大概率哲学流派（古典/贝特朗悖论、相对频率/单次与参考类问题、倾向/汉弗莱斯悖论、逻辑/Carnap 确认函数、主观贝叶斯/先验任意性），并深入补充医学与司法预测中的参考类问题。",
    "prerequisite": "第 6 章的 Kolmogorov 概率公理与贝叶斯反演公式。",
    "theorem": "Kolmogorov 公理是纯形式句法，对语义解释保持中立；五大哲学流派分别把概率锚定于对称计数、极限频率、物理倾向、逻辑蕴涵与主观信念度，各自面临标志性悖论：",
    "formula": "古典: |A|/|Ω| (Bertrand 1/2, 1/3, 1/4)　｜　频率: lim mₙ/n (参考类)　｜　倾向 (Humphreys)　｜　主观: Credence",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "mtext",
          "Classical:"
        ],
        [
          "mspace"
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mo",
              "|"
            ],
            [
              "mi",
              "A"
            ],
            [
              "mo",
              "|"
            ]
          ],
          [
            "mrow",
            [
              "mo",
              "|"
            ],
            [
              "mi",
              "Ω"
            ],
            [
              "mo",
              "|"
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Freq:"
        ],
        [
          "mspace"
        ],
        [
          "munder",
          [
            "mtext",
            "lim"
          ],
          [
            "mrow",
            [
              "mi",
              "n"
            ],
            [
              "mo",
              "→"
            ],
            [
              "mi",
              "∞"
            ]
          ]
        ],
        [
          "mfrac",
          [
            "msub",
            [
              "mi",
              "m"
            ],
            [
              "mi",
              "n"
            ]
          ],
          [
            "mi",
            "n"
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mtext",
          "Logical:"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "c"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "H"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "在贝特朗悖论中，求半径 R 的圆内随机弦长超过内接正三角形边长 √3 R 的概率：端点圆周均匀法得 1/3，半径距离均匀法得 1/2，弦中点圆盘面积均匀法得 π(R/2)² / (πR²) = 1/4！三种“无差异”定义互不相容。",
    "task": "① 严格推演贝特朗悖论中三种几何参数化为何分别导出 1/3、1/2 与 1/4；② 解释汉弗莱斯悖论如何借助贝叶斯反演冲击波普尔的倾向解释；③ 用偏差-方差权衡剖析医学预后中的参考类问题。",
    "proof": [
      "贝特朗解法一（圆周角均匀）：固定弦一端点于内接正三角形某顶点，另一端点落在对边所对 120° 弧上时弦长超过 √3 R，概率 = 120° / 360° = 1/3。",
      "贝特朗解法二与三（径向距离 vs 盘面中点）：弦长 > √3 R ⇔ 弦中点到圆心距离 d < R/2。若 d 在 [0, R] 均匀分布，概率 = (R/2)/R = 1/2；若弦中点在整张圆盘面积上均匀分布，概率 = π(R/2)² / (πR²) = 1/4！",
      "汉弗莱斯悖论：物理倾向是单向因果属性（发射 → 击中），满足正方向 P(击中 | 发射)；但 Kolmogorov 演算结合贝叶斯公式强制存在反方向条件概率 P(发射 | 击中)——而未来探测结果并无逆转时间引发过去发射的物理倾向，故倾向不能直接等同于 Kolmogorov 概率！",
      "参考类两难：宽参考类（全体同龄人）样本量大、方差极低，但忽略个体特征造成严重系统偏差；极致细窄参考类（匹配个体全部特征）近乎无偏，样本量却塌缩至 n ≤ 1 使估计方差爆炸——与统计学习偏差-方差权衡完全同构。证毕 ∎"
    ],
    "limit": "失效边界：① 没有任何单一解释能包打天下——量子衰变和赌场骰子天然贴近客观倾向/频率，而一次性商业并购或孤立临床决策天然依赖主观贝叶斯信念度；② 现代哲学中“概率多元论”与 Lewis 首席原则（Principal Principle）主张让主观信念度主动校准到已知客观机遇。",
    "quiz": [
      "为什么保罗·汉弗莱斯（Paul Humphreys, 1985）认为卡尔·波普尔的“物理倾向解释（Propensity）”无法直接充当 Kolmogorov 概率公理的模型？",
      [
        "因为物理世界不存在任何随机现象",
        "因为物理倾向是单向因果属性（因→果），而 Kolmogorov 贝叶斯反演强制生成的“果→因”条件概率没有对应的物理倾向",
        "因为倾向解释无法处理硬币正反面"
      ],
      1,
      "波普尔提出倾向论恰恰就是为了解释量子和硬币等单次物理随机性！",
      "对比“发射引发击中”与“击中反推发射”的因果方向对称性。",
      "贝叶斯公式要求条件概率双向可逆，但物理因果倾向不可逆，这正是汉弗莱斯悖论的核心！"
    ],
    "source": [
      "Martin Peterson · An Introduction to Decision Theory (2e) Ch. 7",
      "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40"
    ]
  },
  {
    "id": "dec-08",
    "group": "决策理论",
    "code": "Ch.08",
    "partId": "dec-g2",
    "title": "贝叶斯主义与实用论证",
    "enTitle": "Bayesianism and pragmatic arguments",
    "lab": "dutch-book",
    "lead": "如果你认定互斥事件 A、B 的公平下注率分别是 0.65 和 0.55（之和超 1），庄家不用猜真相就能让你稳输不赢！更惊人的是，你甚至还能为一份“含噪的市场调研报告”算出精确到小数点的最高预算上限！",
    "goal": "1:1 掌握 Martin Peterson《决策理论导论 (2e)》第 8 章：同步荷兰赌定理与逆荷兰赌定理、历时荷兰赌与贝叶斯条件化、萨维奇主观期望效用（SEU）概览，以及信息价值 EVPI/EVSI 与 Clemen & Reilly 第 12 章实验预算补充。",
    "prerequisite": "第 5 章的期望效用、第 6 章的 Kolmogorov 概率公理与贝叶斯法则。",
    "theorem": "主观信念免受同步与历时荷兰赌套利的充要条件是静态服从 Kolmogorov 公理、动态服从贝叶斯条件化；对理性贝叶斯决策者，任何含噪实验的信息价值严格受限于 0 ≤ EVSI ≤ EVPI：",
    "formula": "P_new(H) = P(H ∧ E) / P(E)　｜　0 ≤ EVSI ≤ EVPI = E[max_a u(a, S)] − max_a E[u(a, S)]",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mi",
            "P"
          ],
          [
            "mtext",
            "new"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "H"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "mfrac",
          [
            "mrow",
            [
              "mi",
              "P"
            ],
            [
              "mo",
              "("
            ],
            [
              "mi",
              "H"
            ],
            [
              "mo",
              "∧"
            ],
            [
              "mi",
              "E"
            ],
            [
              "mo",
              ")"
            ]
          ],
          [
            "mrow",
            [
              "mi",
              "P"
            ],
            [
              "mo",
              "("
            ],
            [
              "mi",
              "E"
            ],
            [
              "mo",
              ")"
            ]
          ]
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "mn",
          "0"
        ],
        [
          "mo",
          "≤"
        ],
        [
          "mtext",
          "EVSI"
        ],
        [
          "mo",
          "≤"
        ],
        [
          "mtext",
          "EVPI"
        ],
        [
          "mo",
          "="
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "munder",
          [
            "mtext",
            "max"
          ],
          [
            "mi",
            "a"
          ]
        ],
        [
          "mi",
          "u"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "S"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "]"
        ],
        [
          "mo",
          "−"
        ],
        [
          "munder",
          [
            "mtext",
            "max"
          ],
          [
            "mi",
            "a"
          ]
        ],
        [
          "mi",
          "E"
        ],
        [
          "mo",
          "["
        ],
        [
          "mi",
          "u"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "S"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "]"
        ]
      ]
    ],
    "example": "在 Clemen & Reilly 试销预算例中：先验 P(好)=0.4，上线收益 (+100, −40)，不上线 (0, 0)。无调研 EMV=16，完全信息期望 40 ⇒ EVPI=24。若试销灵敏度与特异度均为 0.8，贝叶斯更新后含调研毛期望 27.2 ⇒ EVSI=11.2。若调研报价 12 万，因 12 > 11.2（NVSI = −0.8），理性决策是拒买调研！",
    "task": "① 完整证明当互斥事件满足 q(A) + q(B) > q(A ∨ B) 时必存在同步荷兰赌，并用期望线性性两行证明逆荷兰赌定理；② 构造精确的 3 笔赌约证明偏离贝叶斯条件化 r < P(H | E) 必遭历时荷兰赌；③ 用 Jensen 不等式证明 Good 定理 0 ≤ EVSI ≤ EVPI。",
    "proof": [
      "同步荷兰赌（可加性破缺）：设 A、B 互斥且 Δ = q(A) + q(B) − q(A ∨ B) > 0。令主体买 1 元 A 票、买 1 元 B 票、卖 1 元 A∨B 票。在三种状态（A 真、B 真、皆假）下，赔付项 (1−1)、(1−1)、(0−0) 全部精确抵消，主体在每一世界均恒定净亏 Δ > 0！",
      "逆荷兰赌定理：若信念 P 满足 Kolmogorov 公理，则每份公平赌约 Xₖ 的期望净损益 E_P[Xₖ] = Sₖ(P(Aₖ)−P(Aₖ)) = 0。由期望线性性 E_P[∑ Xₖ] = 0，故不可能在所有可能状态下同时严格小于 0，绝无荷兰赌！",
      "历时荷兰赌（设 P(E)=e, P(H∧E)=h, p=h/e, 计划更新 r < p）：t₀ 时主体买 1 元 H∧E 票（付 h）、卖 r 元 E 票（收 r·e）；若 E 发生则 t₁ 时主体按新信念卖 1 元 H 票（收 r）。逐一核验三状态：H∧E 得 (1−h)+(r·e−r)+(r−1) = r·e−h；¬H∧E 得 −h+(r·e−r)+r = r·e−h；¬E 得 −h+r·e。三态全恒定净亏 e(p−r) > 0！",
      "Good 信息价值不等式：对每条信号 z，显然 max_a E[u(a,S)|z] ≥ E[u(a*,S)|z]（a* 为无信息最优行动），两边对 Z 取期望并由全期望定理即得 E_Z[max_a E[u|Z]] ≥ E[u(a*,S)] ⇒ EVSI ≥ 0；同理每态取极值满足 E[u(a,S)|z] ≤ E[max_a′ u(a′,S)|z]，两边对 Z 取期望即得 EVSI ≤ EVPI。证毕 ∎"
    ],
    "limit": "失效边界：① 荷兰赌假设货币效用线性与打包原则，纯认识论辩护可转向 Joyce（1998）Brier 评分准确度支配定理；② Good 定理“免费信息非负”仅适用于单人理性决策——在多人博弈（如抢跑或暴露底牌）中，免费公开信息甚至可能损害自身均衡收益！",
    "quiz": [
      "某公司决定是否上线新产品：无调研时最优期望收益为 16 万，全知信息下期望收益为 40 万。一家咨询公司开价 30 万兜售一份“准确率 90% 的市场调研报告”。在无需算具体 EVSI 的情况下，你立刻可以做出什么判断？",
      [
        "立刻购买，90% 准确率非常划算",
        "直接拒绝！因为完全信息上限 EVPI 才 40 − 16 = 24 万，任何含噪调研的 EVSI 绝不可能超过 24 万",
        "信息不足，必须先算出条件概率才能决定"
      ],
      1,
      "EVPI 是连“100% 绝对精准先知”都封顶的最高价！",
      "先用 EVPI = 40 − 16 算出绝对上限，再套用 EVSI ≤ EVPI！",
      "EVPI = 24 万 < 报价 30 万，因 EVSI ≤ EVPI，该调研必亏无疑，无需细算即可秒拒！"
    ],
    "source": [
      "Martin Peterson · An Introduction to Decision Theory (2e) Ch. 8",
      "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40"
    ]
  },
  {
    "id": "dec-09",
    "group": "决策理论",
    "code": "Ch.09",
    "partId": "dec-g2",
    "title": "因果决策论 vs 证据决策论",
    "enTitle": "Causal vs. evidential decision theory",
    "lab": "newcomb",
    "lead": "透明盒里明晃晃放着 1,000 美元，不透明盒里装的是 100 万还是 0 元，早在昨天就被 99% 精准的预测者封箱决定。为什么“拿双盒”严格支配“拿单盒”，条件期望效用却高喊拿单盒能赚 99 万？",
    "goal": "1:1 掌握 Martin Peterson《决策理论导论 (2e)》第 9 章：纽科姆问题（Nozick 1969）、证据决策论 EDT（Jeffrey）、因果决策论 CDT（Gibbard–Harper / Lewis / Skyrms）与因果支配、吸烟基因病变医学纽科姆问题、挠痒痒辩护与大马士革之死，并跨学科衔接 Judea Pearl 的 do(a) 干预演算。",
    "prerequisite": "第 2 章支配原则、第 5–8 章期望效用与贝叶斯条件概率，以及统计学第 2–3 章混杂因果图（DAG）。",
    "theorem": "当自然状态与当下行动满足“因果独立”却存在“统计/证据相关”时，证据决策论（按观测条件概率加权）与因果决策论（按反事实条件句概率、因果依赖划分或 Pearl 干预分布加权）产生根本分叉：",
    "formula": "EU_EDT(a) = ∑ P(s | a) u(a, s)　｜　EU_CDT(a) = ∑ P(a □→ s) u(a, s) = ∑ P(s | do(a)) u(a, s)",
    "formulaMl": [
      "equation",
      [
        "mrow",
        [
          "msub",
          [
            "mtext",
            "EU"
          ],
          [
            "mtext",
            "EDT"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "munder",
          [
            "mo",
            "∑"
          ],
          [
            "mi",
            "s"
          ]
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "s"
        ],
        [
          "mo",
          "∣"
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "u"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "s"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mo",
          "｜"
        ],
        [
          "mspace"
        ],
        [
          "msub",
          [
            "mtext",
            "EU"
          ],
          [
            "mtext",
            "CDT"
          ]
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "munder",
          [
            "mo",
            "∑"
          ],
          [
            "mi",
            "s"
          ]
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          "□→"
        ],
        [
          "mi",
          "s"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "u"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "s"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          "="
        ],
        [
          "munder",
          [
            "mo",
            "∑"
          ],
          [
            "mi",
            "s"
          ]
        ],
        [
          "mi",
          "P"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "s"
        ],
        [
          "mo",
          "∣"
        ],
        [
          "mtext",
          "do"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mo",
          ")"
        ],
        [
          "mspace"
        ],
        [
          "mi",
          "u"
        ],
        [
          "mo",
          "("
        ],
        [
          "mi",
          "a"
        ],
        [
          "mo",
          ","
        ],
        [
          "mi",
          "s"
        ],
        [
          "mo",
          ")"
        ]
      ]
    ],
    "example": "假设预测者对两种选择的条件准确率均为 99%，且金额与效用成正比。EDT 算出单盒期望 $990,000、双盒期望 $11,000。CDT 在两个行动下采用相同的满盒概率 q，因此无论 q 取何值，多拿透明盒都多得 $1,000。",
    "task": "① 推导标准纽科姆问题（A=$1,000、B=$1,000,000）中 EDT 从双盒翻转为单盒的精确准确率阈值 p*，并证明 CDT 对一切 q ∈ [0, 1] 恒推双盒；② 在吸烟基因病变混杂叉 S ← G → C 中对比 EDT、CDT 与 Pearl 后门调整公式 P(C | do(S))；③ 验证挠痒痒辩护 G → T → S 的条件独立屏蔽机制并指出其失效边界。",
    "proof": [
      "纽科姆 EDT 翻转阈值：设对称准确率 p = P(s₁|a₁) = P(s₂|a₂)（以千美元计）。EU_EDT(a₁) = 1000p，EU_EDT(a₂) = (1−p)(1001) + p(1) = 1001 − 1000p。令两者相等得 2000p = 1001 ⇒ p* = 1001/2000 = 0.5005（50.05%），凡 p > 0.5005 则 EDT 必推单盒！",
      "CDT 绝对双盒证明：因 B 盒昨日已封装，无逆向因果，故对任意当下先验 q = P(s₁) ∈ [0,1]，有 P(a₁ □→ s₁) = P(a₂ □→ s₁) = q。算得 EU_CDT(a₁) = 1000q、EU_CDT(a₂) = 1001q + 1(1−q) = 1000q + 1，差值恒为 +1 千美元（+$1,000）> 0，与因果支配完全等价！",
      "吸烟病变与 Pearl 后门调整等价性：仅在此假想模型中，设无 S → C 箭头，且有混杂叉 S ← G → C 中，干预 do(S=s) 切除入边 G → S，使 G 与 S 在手术图上 d-分离，故 P(G | do(S=s)) = P(G)，进而 EU_Pearl(s) = ∑_g P(g) u(s, g) = EU_CDT(s)——由模型设定得出 +10 效用差，摆脱了观测条件概率 P(G | S) 沿后门路径回传造成的假关联！",
      "挠痒痒辩护与边界：若 G 仅通过意识渴望 T 驱动吸烟（因果链 G → T → S），以中间节点 T 为条件构成 d-分离，得 P(G | S, T) = P(G | T)，此时条件版 EDT 退化为 CDT；但只要潜意识通道绕开内省 T 使 G 与 S 仍直接相关，屏蔽即告失效。证毕 ∎"
    ],
    "limit": "对称的条件准确率比总体准确率更强。若两类预测的准确率不同，须分别计算。使用干预概率还需要给定因果结构。下文的吸烟病变是刻意假设吸烟不致癌的虚构模型，与现实相反。现实中吸烟可导致肺癌。",
    "quiz": [
      "在假想模型 S ← G → C 中，S 没有指向 C 的因果路径。为什么观测到 S 和人为设定 S 可能得到不同的 C 的概率？",
      [
        "人为设定 S 就能反向改变 G",
        "观察 S 会更新对 G 的判断，而设定 S 不改变 G 的分布",
        "任意两个相关变量之间都有直接因果作用"
      ],
      1,
      "两种计算中，对共同原因 G 的加权分布不同。",
      "比较观测条件概率 P(G | ¬S) = 0.1 与干预概率 P(G | do(¬S)) = P(G) = 0.5 的本质区别！",
      "观察时用 P(G | S) 加权，干预时用 P(G) 加权。这里 G 先于行动发生，干预 S 不会反向改变 G。"
    ],
    "source": [
      "Martin Peterson · An Introduction to Decision Theory (2e) Ch. 9",
      "https://www.cambridge.org/core/books/an-introduction-to-decision-theory/6F6B6051E4C9A1727126F504691D1A40"
    ]
  }
]
