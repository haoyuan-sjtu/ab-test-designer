# AB Test Designer

**AI 驱动的 A/B 测试实验设计平台**

一款智能化的 A/B 测试实验设计工具，通过 AI 辅助实验目标解析、指标推荐和人群定向，帮助产品团队快速完成实验设计流程。

## ✨ 核心特性

### 🎯 智能目标解析
- 支持自然语言描述实验目标
- AI 自动识别目标类型（转化/留存/收入/体验）
- 自动匹配业务场景（新功能/改版/定价/活动/流程优化）

### 📊 智能指标推荐
- 基于实验目标自动推荐核心指标
- 根据数据源字段智能匹配可用指标
- 规则引擎 + AI 双重推荐机制
- 支持指标自定义计算方式

### 📁 数据源管理
- 支持多种数据格式上传
- 自动识别数据字段
- 智能检测实验分组字段
- 数据预览与校验

### 👥 人群定向
- 支持会员类型筛选
- 支持渠道、地区定向
- 支持业务模式筛选
- 自定义时间范围

### 🔄 实验管理
- 完整的实验设计流程
- 历史实验记录
- 实验结果分析
- 数据导出

## 🛠️ 技术栈

| 类别 | 技术 |
|------|------|
| **前端框架** | Next.js 16 + React 19 |
| **开发语言** | TypeScript |
| **样式方案** | Tailwind CSS 4 |
| **UI 组件** | Radix UI + shadcn/ui |
| **后端服务** | Next.js API Routes |
| **数据库** | Supabase (PostgreSQL) |
| **AI 能力** | 百度千帆 (文心一言) |
| **状态管理** | React Hooks |

## 📦 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9 或 pnpm >= 8

### 安装依赖

```bash
cd ab-test-designer
npm install
```

### 环境配置

创建 `.env.local` 文件：

```env
# 百度千帆 API（AI 能力）
QIANFAN_API_KEY=your_qianfan_api_key
QIANFAN_BASE_URL=https://qianfan.baidubce.com/v2

# Supabase（数据库）
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3001

### 构建生产版本

```bash
npm run build
npm run start
```

## 📁 项目结构

```
ab-test-designer/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx           # 首页 - 实验设计向导
│   │   ├── analysis/          # 结果分析页面
│   │   ├── data/              # 数据管理页面
│   │   ├── history/           # 历史记录页面
│   │   ├── settings/          # 设置页面
│   │   └── api/               # API 路由
│   │       ├── calculate/      # 样本量计算
│   │       ├── datasets/       # 数据集管理
│   │       ├── experiments/    # 实验管理
│   │       ├── metrics/        # 指标模板
│   │       ├── parse/          # 目标解析
│   │       └── recommend/      # 指标推荐
│   ├── components/            # React 组件
│   │   ├── ui/               # 基础 UI 组件
│   │   ├── goal-input.tsx    # 目标输入组件
│   │   ├── metric-selector.tsx # 指标选择器
│   │   ├── audience-targeting.tsx # 人群定向
│   │   ├── design-summary.tsx # 设计摘要
│   │   ├── step-wizard.tsx   # 步骤向导
│   │   └── sidebar.tsx       # 侧边导航
│   ├── lib/                   # 工具库
│   │   ├── metric-rules.ts   # 指标规则引擎
│   │   ├── openai.ts         # AI 能力封装
│   │   ├── supabase.ts       # 数据库客户端
│   │   └── utils.ts          # 通用工具函数
│   └── hooks/                 # 自定义 Hooks
│       └── use-form-validation.ts
├── public/                    # 静态资源
├── package.json
└── README.md
```

## 🔌 API 接口

### 目标解析

```http
POST /api/parse/goal
Content-Type: application/json

{
  "userInput": "测试新首页设计能否提高新会员的首单转化率"
}

# Response
{
  "goalType": "conversion",
  "businessScenario": "ui_redesign",
  "keyPoints": ["新会员", "首单转化"],
  "suggestedMetrics": ["首单转化率", "下单转化率"]
}
```

### 指标推荐

```http
POST /api/recommend/metrics
Content-Type: application/json

{
  "goal": "提高首单转化率",
  "goalType": "conversion",
  "businessScenario": "ui_redesign"
}

# Response
{
  "coreMetrics": [...],
  "auxiliaryMetrics": [...],
  "suggestion": "建议重点关注首单转化率..."
}
```

### 样本量计算

```http
POST /api/calculate/sample-size
Content-Type: application/json

{
  "baselineRate": 5.0,
  "mde": 0.5,
  "significanceLevel": 0.05,
  "power": 0.8
}
```

### 实验管理

```http
# 创建实验
POST /api/experiments

# 获取实验列表
GET /api/experiments

# 获取实验结果
GET /api/experiments/results?id=exp-xxx
```

## 📊 指标规则引擎

项目内置了针对不同目标的指标推荐规则：

| 目标类型 | 核心指标 | 辅助指标 |
|----------|----------|----------|
| **转化提升** | 首单转化率、下单转化率、注册转化率 | 客单价、下单时长、跳出率 |
| **留存改善** | 7日留存率、30日留存率、复购率 | 活跃天数、使用频次、投诉率 |
| **收入增长** | ARPU、GMV、客单价 | 下单频次、会员续费率 |
| **体验优化** | NPS评分、任务完成率、满意度 | 投诉率、客服咨询量 |

## 🎨 设计理念

### 五步向导流程

```
数据源选择 → 实验目标 → 指标配置 → 人群定向 → 设计确认
     ↓            ↓           ↓           ↓           ↓
  上传数据     AI解析     智能推荐     筛选条件     保存实验
```

### AI 辅助设计

- **目标解析**：自然语言 → 结构化目标类型
- **指标推荐**：规则引擎 + AI 双重推荐
- **数据匹配**：自动检测数据源字段可用性
- **智能建议**：基于场景提供实验建议

## 🔧 配置说明

### 百度千帆 API

1. 访问 [百度智能云](https://cloud.baidu.com/)
2. 开通千帆大模型服务
3. 创建应用获取 API Key
4. 配置环境变量

### Supabase 配置

1. 访问 [Supabase](https://supabase.com/)
2. 创建新项目
3. 获取项目 URL 和 API Keys
4. 创建数据表（可选，支持 localStorage 模式）

## 📈 性能优化

- 支持 localStorage 本地存储，无需后端即可运行
- API 失败自动降级到本地存储
- 组件懒加载
- Tailwind CSS 按需生成

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

- [Next.js](https://nextjs.org/) - React 框架
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架
- [shadcn/ui](https://ui.shadcn.com/) - UI 组件库
- [Supabase](https://supabase.com/) - 后端服务
- [百度千帆](https://cloud.baidu.com/product/wenxinworkshop) - AI 能力

---

**Made with ❤️ by [Your Name]**
