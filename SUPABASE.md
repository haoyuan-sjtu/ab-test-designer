# AB Test Designer - Supabase 配置指南

## 1. 创建 Supabase 项目

1. 访问 [Supabase Dashboard](https://supabase.com/dashboard)
2. 点击 "New Project" 创建新项目
3. 填写项目名称和数据库密码
4. 选择离你最近的区域
5. 等待项目创建完成（约 2 分钟）

## 2. 获取 API 凭证

1. 进入项目设置 → API
2. 复制以下值到 `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=你的项目URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon key
   SUPABASE_SERVICE_ROLE_KEY=你的service_role key（可选，用于绕过RLS）
   ```

## 3. 创建数据库表

### 方法一：使用 SQL Editor

1. 进入 SQL Editor
2. 复制 `supabase/schema.sql` 的内容
3. 点击 "Run" 执行

### 方法二：使用 Supabase CLI

```bash
# 安装 CLI
npm install -g supabase

# 登录
supabase login

# 关联项目
supabase link --project-ref 你的项目ID

# 推送迁移
supabase db push
```

## 4. 配置 Storage（可选）

如果需要文件上传功能：

1. 进入 Storage 页面
2. 创建名为 `datasets` 的 bucket
3. 设置为 public 或配置 RLS 策略

## 5. 启用 pgvector（可选）

如果需要向量搜索功能：

```sql
-- 在 SQL Editor 中执行
CREATE EXTENSION IF NOT EXISTS vector;
```

## 6. 验证配置

运行开发服务器并访问 http://localhost:3001：

```bash
npm run dev
```

如果配置正确，实验保存时会返回真实数据；如果表不存在，会自动使用演示模式。

## 表结构说明

### experiments 表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| name | VARCHAR | 实验名称 |
| goal | TEXT | 实验目标 |
| goal_type | VARCHAR | 目标类型 |
| status | VARCHAR | 状态 |
| core_metrics | JSONB | 核心指标 |
| auxiliary_metrics | JSONB | 辅助指标 |
| audience_config | JSONB | 人群配置 |

### datasets 表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| name | VARCHAR | 数据集名称 |
| table_name | VARCHAR | 表名 |
| row_count | INTEGER | 行数 |
| columns | JSONB | 列信息 |

### experiment_results 表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| experiment_id | UUID | 关联实验 |
| control_value | DECIMAL | 对照组值 |
| treatment_value | DECIMAL | 实验组值 |
| improvement | DECIMAL | 提升百分比 |
| p_value | DECIMAL | P值 |
| is_significant | BOOLEAN | 是否显著 |

### metric_templates 表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| name | VARCHAR | 指标名称 |
| category | VARCHAR | 类别 |
| goal_type | VARCHAR | 目标类型 |
| calculation | TEXT | 计算公式 |
| embedding | VECTOR | 向量嵌入 |

## API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| GET/POST | /api/experiments | 实验列表/创建 |
| PUT/DELETE | /api/experiments?id=xxx | 更新/删除实验 |
| GET/POST | /api/experiments/results | 实验结果 |
| GET/POST/DELETE | /api/datasets | 数据集管理 |
| GET | /api/metrics/templates | 指标模板 |

## 演示模式

如果 Supabase 未配置或表不存在，API 会自动返回演示数据，确保应用可以正常运行。
