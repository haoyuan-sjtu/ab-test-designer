-- AB Test Designer - Supabase Schema
-- 在 Supabase SQL Editor 中执行此脚本

-- 1. 实验表
CREATE TABLE IF NOT EXISTS experiments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  goal TEXT NOT NULL,
  goal_type VARCHAR(50),
  business_scenario VARCHAR(100),
  core_metrics JSONB DEFAULT '[]',
  auxiliary_metrics JSONB DEFAULT '[]',
  audience_config JSONB DEFAULT '{}',
  sample_size_per_group INTEGER DEFAULT 2000,
  estimated_days INTEGER DEFAULT 7,
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'running', 'completed', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  user_id UUID REFERENCES auth.users(id)
);

-- 2. 数据集表
CREATE TABLE IF NOT EXISTS datasets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  table_name VARCHAR(100) UNIQUE NOT NULL,
  row_count INTEGER DEFAULT 0,
  columns JSONB DEFAULT '[]',
  file_size VARCHAR(50),
  file_type VARCHAR(20),
  storage_path VARCHAR(500),
  uploaded_at TIMESTAMPTZ DEFAULT NOW(),
  user_id UUID REFERENCES auth.users(id)
);

-- 3. 实验结果表
CREATE TABLE IF NOT EXISTS experiment_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  experiment_id UUID REFERENCES experiments(id) ON DELETE CASCADE,
  control_value DECIMAL(10, 4),
  treatment_value DECIMAL(10, 4),
  improvement DECIMAL(10, 4),
  p_value DECIMAL(10, 6),
  confidence_level INTEGER DEFAULT 95,
  sample_size INTEGER,
  is_significant BOOLEAN DEFAULT FALSE,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 指标模板表
CREATE TABLE IF NOT EXISTS metric_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(20) CHECK (category IN ('core', 'auxiliary')),
  goal_type VARCHAR(50),
  calculation TEXT,
  data_fields JSONB DEFAULT '[]',
  description TEXT,
  embedding VECTOR(1536), -- OpenAI embedding dimension
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_experiments_status ON experiments(status);
CREATE INDEX IF NOT EXISTS idx_experiments_user_id ON experiments(user_id);
CREATE INDEX IF NOT EXISTS idx_datasets_user_id ON datasets(user_id);
CREATE INDEX IF NOT EXISTS idx_experiment_results_experiment_id ON experiment_results(experiment_id);

-- 更新时间触发器
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_experiments_updated_at
  BEFORE UPDATE ON experiments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- RLS 策略 (Row Level Security)
ALTER TABLE experiments ENABLE ROW LEVEL SECURITY;
ALTER TABLE datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiment_results ENABLE ROW LEVEL SECURITY;

-- 用户只能访问自己的数据
CREATE POLICY "Users can view own experiments" ON experiments
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own experiments" ON experiments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own experiments" ON experiments
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own experiments" ON experiments
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own datasets" ON datasets
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own datasets" ON datasets
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own datasets" ON datasets
  FOR DELETE USING (auth.uid() = user_id);

-- 初始化指标模板数据
INSERT INTO metric_templates (name, category, goal_type, calculation, data_fields, description) VALUES
('转化率', 'core', 'conversion', '转化用户数 / 总用户数 * 100', '["会员卡号", "订单状态"]', '衡量用户完成目标行为的比例'),
('客单价', 'core', 'revenue', 'SUM(实付金额) / 订单数', '["实付金额", "订单号"]', '平均每笔订单的金额'),
('留存率', 'core', 'retention', '留存用户数 / 初始用户数 * 100', '["会员卡号", "登录日期"]', '用户持续使用产品的比例'),
('点击率', 'auxiliary', 'conversion', '点击次数 / 展示次数 * 100', '["事件类型", "页面路径"]', '用户点击的比例'),
('注册转化率', 'core', 'conversion', '注册成功数 / 访问数 * 100', '["用户ID", "注册时间"]', '访客转化为注册用户的比例'),
('复购率', 'auxiliary', 'retention', '复购用户数 / 总用户数 * 100', '["会员卡号", "订单号"]', '用户再次购买的比例'),
('GMV', 'core', 'revenue', 'SUM(实付金额)', '["实付金额"]', '商品交易总额'),
('日均活跃用户', 'auxiliary', 'retention', 'COUNT(DISTINCT 会员卡号) WHERE DATE(登录时间) = CURRENT_DATE', '["会员卡号", "登录时间"]', '每日活跃用户数')
ON CONFLICT DO NOTHING;

-- 视图：实验概览
CREATE OR REPLACE VIEW experiment_overview AS
SELECT 
  e.id,
  e.name,
  e.goal,
  e.status,
  e.created_at,
  e.estimated_days,
  er.improvement,
  er.is_significant,
  er.p_value
FROM experiments e
LEFT JOIN experiment_results er ON e.id = er.experiment_id;

-- 函数：计算样本量
CREATE OR REPLACE FUNCTION calculate_sample_size(
  baseline_rate DECIMAL,
  mde DECIMAL,
  alpha DECIMAL DEFAULT 0.05,
  power DECIMAL DEFAULT 0.8
)
RETURNS INTEGER AS $$
DECLARE
  z_alpha DECIMAL;
  z_beta DECIMAL;
  p1 DECIMAL;
  p2 DECIMAL;
  p_avg DECIMAL;
  n INTEGER;
BEGIN
  -- 近似计算
  z_alpha := 1.96; -- 95% 置信度
  z_beta := 0.84;  -- 80% 功效
  
  p1 := baseline_rate / 100.0;
  p2 := (baseline_rate + mde) / 100.0;
  p_avg := (p1 + p2) / 2.0;
  
  n := CEIL(2 * POWER(z_alpha * SQRT(2 * p_avg * (1 - p_avg)) + 
                       z_beta * SQRT(p1 * (1 - p1) + p2 * (1 - p2)), 2) / 
            POWER(p2 - p1, 2));
  
  RETURN n;
END;
$$ LANGUAGE plpgsql;
