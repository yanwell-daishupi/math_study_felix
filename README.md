# 数理图鉴 · 人教版初中数学可视化精讲

一款面向人教版初中数学（七年级上册～九年级下册）的交互式可视化学习与自测诊断应用。将抽象定理转化为可拖动的动态图形，结合高频易错正误对比与分册综合诊断测验，帮助学生高效建立知识体系并精准查漏补缺。

---

## 核心特性

- **全六册 29 章完整梳理**：覆盖人教版七上、七下、八上、八下、九上、九下全部 29 章，每章提供「一句话吃透本章」、KaTeX 高清数学公式精讲、知识脉络（前置/后续章节）跳转。
- **全 29 章专属交互式动态图形实验室**：每章配备可交互的 SVG 动态图形实验，例如：
  - 数与代数：动态数轴与绝对值距离、天平平衡解方程、不等式组数轴交集、乘法公式几何面积证明、分式方程增根透视仪、一次/二次/反比例函数动态参数与区间最值实验室。
  - 图形与几何：动态三角形与钝角高线外落、SSA 反例圆弧双解演示、“将军饮马”对称点最短路径、勾股定理与赵爽弦图、特殊平行四边形平滑变形、双等边“手拉手”旋转全等、圆周角优劣弧双解与垂径定理、相似三角形三大模型、锐角三角函数实时计算、三视图与虚实线演示。
  - 统计与概率：频数分布直方图与扇形圆心角联动、极端异常值对方差与中位数敏感度实验、大数定律抛硬币/掷骰子随机模拟器。
- **高频易错点与避坑专题库**：每章配备「❌ 常见错解 vs ✅ 正确思路」对比卡片、错因剖析与「💡 避坑口诀」，并提供全初中易错库筛选总览。
- **分层随堂易错微测（共 174 题）**：每章配备 **★★ 中级 3 题 + ★★★ 高级 3 题**，支持按难度筛选、即时批改与详细解析。
- **全六册综合验收测验与诊断报告（共 84 题）**：每册一套中高级综合测验（覆盖该册全部章节），交卷后自动生成 **《分章节掌握度诊断报告》**，直观展示各章掌握率、强弱评级及优先复习路径。
- **本地学习进度记录**：自动在本地保存「已掌握章节」「收藏重点」与各册测验成绩诊断历史。

---

## 本地开发与运行（Windows / macOS）

环境要求：Node.js 18+

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器（默认 http://127.0.0.1:5173）
npm run dev

# 3. 生产构建（类型检查 + 打包至 dist/）
npm run build
```

---

## 在 macOS 上打包为原生 iPad App（Capacitor + Xcode）

环境要求：macOS、Node.js 18+、Xcode、CocoaPods（`brew install cocoapods`）

```bash
# 1. 克隆仓库并安装依赖
git clone https://github.com/yanwell-daishupi/math_study_felix.git
cd math_study_felix
npm install

# 2. 构建前端生产包
npm run build

# 3. 初始化并生成原生 iOS / iPadOS Xcode 工程
npx cap init "数理图鉴" com.shulitujian.pepmath --web-dir dist
npx cap add ios
npx cap sync ios

# 4. 在 Xcode 中打开工程
npx cap open ios
```

在 Xcode 中：
1. 左侧点击 `App` → **General → Supported Destinations** 确认包含 `iPad`。
2. **Signing & Capabilities → Team** 选择您的 Apple ID（免费个人 Apple ID 即可直装至自己的 iPad）。
3. 数据线连接 iPad（iPadOS 16+ 需在「设置 → 隐私与安全性」开启开发者模式），顶部设备选择您的 iPad，点击 **▶ Run** 即可安装运行。

> 后续修改前端代码后，只需执行 `npm run build && npx cap sync ios` 即可同步更新到 Xcode 工程。

---

## 目录结构

```text
├── public/                     # PWA 清单与离线缓存脚本
├── src/
│   ├── components/
│   │   ├── labs/               # 29 章专属交互式 SVG 图形实验室
│   │   ├── BookExamView.tsx    # 分册综合验收测验与分章节诊断报告
│   │   ├── ChapterView.tsx     # 章节精讲、易错卡片与分层微测
│   │   ├── DashboardView.tsx   # 全六册学习总览与进度面板
│   │   ├── LabGalleryView.tsx  # 交互图形实验室大全
│   │   ├── PitfallBankView.tsx # 全初中高频易错避坑专题库
│   │   └── MathText.tsx        # KaTeX 数学公式渲染组件
│   ├── data/
│   │   ├── books.ts            # 六册教材元数据
│   │   ├── grade7.ts~grade9.ts # 29 章知识点与易错点内容
│   │   ├── quizzes/            # 29 章 × 6 题中高级随堂微测题库
│   │   └── exams/              # 6 册整册综合诊断测验题库
│   ├── types/curriculum.ts     # TypeScript 数据类型定义
│   ├── App.tsx                 # 应用主框架与导航状态管理
│   └── index.css               # 响应式样式与视觉主题
├── index.html                  # 页面入口与 iPadOS Web App 元信息
├── package.json
└── vite.config.mjs
```

---

## 技术栈

- **框架**：React 18 + TypeScript + Vite 5
- **公式排版**：KaTeX（本地字体打包，支持离线渲染）
- **图标与图形**：Lucide React + 原生响应式交互 SVG
- **移动端封装**：Capacitor (iOS / iPadOS)
