import OpenAI from 'openai'

const client = new OpenAI({
  apiKey: process.env.NEXT_PUBLIC_QIANFAN_API_KEY || process.env.QIANFAN_API_KEY,
  baseURL: process.env.QIANFAN_BASE_URL || 'https://qianfan.baidubce.com/v2',
  dangerouslyAllowBrowser: true,
})

export async function parseGoal(userInput: string) {
  const prompt = `你是一个 AB 测试专家。请分析用户的实验目标，提取关键信息。

用户输入: ${userInput}

请返回 JSON 格式：
{
  "goalType": "conversion|retention|revenue|experience",
  "businessScenario": "new_feature|ui_redesign|pricing|campaign|process_optimization|other",
  "keyPoints": ["关键点1", "关键点2"],
  "suggestedMetrics": ["指标1", "指标2"]
}

只返回 JSON，不要其他内容。`

  try {
    const response = await client.chat.completions.create({
      model: 'ernie-4.0-8k',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    })

    const content = response.choices[0].message.content || '{}'
    return JSON.parse(content)
  } catch (error) {
    console.error('Parse goal error:', error)
    return {
      goalType: 'conversion',
      businessScenario: 'other',
      keyPoints: [],
      suggestedMetrics: [],
    }
  }
}

export async function recommendMetrics(
  goal: string,
  scenario: string,
  ruleMetrics: string[],
  vectorMetrics: string[]
) {
  const prompt = `你是一个 AB 测试指标专家。基于以下信息推荐合适的评估指标。

实验目标: ${goal}
业务场景: ${scenario}
规则匹配指标: ${ruleMetrics.join(', ')}
相似案例指标: ${vectorMetrics.join(', ')}

请返回 JSON 格式：
{
  "coreMetrics": [
    {
      "name": "指标名称",
      "relevanceScore": 95,
      "calculation": "计算方式",
      "dataFields": ["字段1", "字段2"],
      "description": "说明"
    }
  ],
  "auxiliaryMetrics": [...],
  "suggestion": "AI 建议"
}

只返回 JSON，不要其他内容。`

  try {
    const response = await client.chat.completions.create({
      model: 'ernie-4.0-8k',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
    })

    const content = response.choices[0].message.content || '{}'
    return JSON.parse(content)
  } catch (error) {
    console.error('Recommend metrics error:', error)
    return { coreMetrics: [], auxiliaryMetrics: [], suggestion: '' }
  }
}

export async function calculateSampleSize(
  baselineRate: number,
  mde: number,
  significanceLevel: number = 0.05,
  power: number = 0.8
) {
  const prompt = `你是一个统计学家。请计算 AB 测试所需的样本量。

基准转化率: ${baselineRate}%
最小可检测效应: ${mde}%
显著性水平: ${significanceLevel}
统计功效: ${power}

请返回：
{
  "sampleSizePerGroup": 数值,
  "formula": "使用的公式",
  "explanation": "计算说明"
}

只返回 JSON，不要其他内容。`

  try {
    const response = await client.chat.completions.create({
      model: 'ernie-4.0-8k',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
    })

    const content = response.choices[0].message.content || '{}'
    return JSON.parse(content)
  } catch (error) {
    console.error('Calculate sample size error:', error)
    return { sampleSizePerGroup: 2000, formula: '', explanation: '' }
  }
}

export { client }
