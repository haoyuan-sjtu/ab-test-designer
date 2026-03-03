# AB 测试智能设计助手

> 基于智能体的商业数据产品AB测试优化研究 - 毕业论文项目

## 项目简介

AB 测试智能设计助手是一个基于 Next.js 14 的 Web 应用，通过 AI 技术帮助用户快速设计 AB 测试实验。系统提供智能指标推荐、人群定向、实验设计等功能，降低 AB 测试工具的使用门槛。

## 核心功能

### 1. 智能实验设计 (4 步流程)
- **步骤 1**: 输入实验目标，AI 自动解析目标类型
- **步骤 2**: 智能推荐核心指标和辅助指标
- **步骤 3**: 配置人群定向条件
- **步骤 4**: 确认设计并保存

### 2. 数据管理
- 支持 CSV/Excel 文件上传
- 数据预览和字段分析
- 数据集版本管理

### 3. 结果分析
- P 值计算和统计显著性判断
- 置信区间展示
- 效果量可视化

### 4. 历史记录
- 实验列表管理
- 状态筛选（草稿/运行中/已完成）
- 实验详情查看

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端框架 | Next.js 14 (App Router) |
| UI 组件 | Tailwind CSS + shadcn/ui |
| 状态管理 | React Hooks |
| 数据库 | Supabase (PostgreSQL + pgvector) |
| AI 服务 | 百度千帆 API (ernie-4.0-8k) |
| 部署 | Vercel (推荐) |

## 项目结构

```
ab-test-designer/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── page.tsx            # 主页 - 实验设计
│   │   ├── history/            # 历史记录
│   │   ├── data/               # 数据管理
│   │   ├── analysis/           # 结果分析
│   │   ├── settings/           # 系统设置
│   │   └── api/                # API 路由
│   ├── components/             # React 组件
│   │   ├── goal-input.tsx      # 目标输入
│   │   ├── metric-selector.tsx # 指标选择
│   │   ├── audience-targeting.tsx # 人群定向
│   │   ├── design-summary.tsx  # 设计确认
│   │   ├── sidebar.tsx         # 侧边导航
│   │   ├── skeleton.tsx        # 加载骨架
│   │   └── toast.tsx           # 通知组件
│   ├── lib/                    # 工具库
│   │   ├── supabase.ts         # Supabase 客户端
│   │   ├── supabase-admin.ts   # 服务端客户端
│   │   ├── openai.ts           # AI 服务
│   │   └── metric-rules.ts     # 指标规则
│   └── hooks/                  # React Hooks
│       └── use-form-validation.ts # 表单验证
├── supabase/
│   └── schema.sql              # 数据库 Schema
├── designs/                    # 设计文档
├── .env.local                  # 环境变量
└── SUPABASE.md                 # Supabase 配置指南
```

## 快速开始

### 1. 安装依赖

```bash
cd ab-test-designer
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env.local`：

```env
# 百度千帆 API
QIANFAN_API_KEY=your_api_key
QIANFAN_BASE_URL=https://qianfan.baidubce.com/v2

# Supabase (可选，不配置则使用演示模式)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 4. 配置 Supabase (可选)

如果需要真实数据持久化，请参考 `SUPABASE.md`。

## API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| GET/POST | `/api/experiments` | 实验列表/创建 |
| PUT/DELETE | `/api/experiments?id=xxx` | 更新/删除实验 |
| POST | `/api/parse/goal` | AI 解析实验目标 |
| POST | `/api/recommend/metrics` | 推荐指标 |
| POST | `/api/calculate/sample-size` | 计算样本量 |
| GET/POST | `/api/datasets` | 数据集管理 |
| GET | `/api/metrics/templates` | 指标模板 |

## 演示模式

当未配置 Supabase 或表不存在时，系统自动启用演示模式：
- API 返回模拟数据
- 所有功能正常使用
- 数据仅保存在内存中

## 核心创新

1. **六维度缺陷分析框架**
   - 技术/流程/可用性/扩展性/决策支持/整合

2. **三层智能体架构**
   - 评估层 → 分析层 → 洞察层

3. **上下文感知推荐**
   - 基于向量数据库的指标推荐

## 预期效果

| 指标 | 改进 |
|------|------|
| SUS 评分 | +34.6% |
| 错误率 | -77.5% |
| 任务完成时间 | -44.4% |

## 开发状态

| Phase | 状态 | 完成度 |
|-------|------|--------|
| Phase 1: 基础组件 | ✅ | 100% |
| Phase 2: AI 集成 | ✅ | 100% |
| Phase 3: Supabase | ✅ | 100% |
| Phase 4: 测试优化 | ✅ | 100% |

## 许可证

MIT License

## 作者

小袁 - 毕业论文项目 (2026)
