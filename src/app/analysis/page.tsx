'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/sidebar'
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Calculator,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Download,
  Zap,
  Target,
  Users,
  Database,
  Loader2,
  ChevronDown
} from 'lucide-react'

interface Dataset {
  id: string
  name: string
  columns: string[]
  rowCount: number
  experimentId?: string
  experimentName?: string
}

interface AnalysisResult {
  controlCount: number
  treatmentCount: number
  controlValue: number
  treatmentValue: number
  improvement: number
  pValue: number
  isSignificant: boolean
  confidenceLevel: number
}

// 统计计算函数
function calculateZTest(
  controlMean: number,
  treatmentMean: number,
  controlCount: number,
  treatmentCount: number,
  controlStd: number = 0.5
): { pValue: number; isSignificant: boolean } {
  // 两样本 z 检验
  const pooledStd = controlStd * Math.sqrt(1/controlCount + 1/treatmentCount)
  const zScore = Math.abs(treatmentMean - controlMean) / pooledStd
  
  // 近似 p-value (双尾检验)
  const pValue = 2 * (1 - normalCDF(zScore))
  
  return { pValue, isSignificant: pValue < 0.05 }
}

function normalCDF(x: number): number {
  const a1 = 0.254829592
  const a2 = -0.284496736
  const a3 = 1.421413741
  const a4 = -1.453152027
  const a5 = 1.061405429
  const p = 0.3275911

  const sign = x < 0 ? -1 : 1
  x = Math.abs(x) / Math.sqrt(2)

  const t = 1.0 / (1.0 + p * x)
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x)

  return 0.5 * (1.0 + sign * y)
}

function StatCard({ 
  icon: Icon, 
  label, 
  value, 
  unit = '',
  accent = false 
}: { 
  icon: React.ElementType
  label: string
  value: string | number
  unit?: string
  accent?: boolean
}) {
  return (
    <div 
      className="p-4 rounded-xl"
      style={{ 
        background: accent ? 'rgba(8, 145, 178, 0.08)' : '#f8fafc',
        border: accent ? '1px solid rgba(8, 145, 178, 0.2)' : '1px solid #f1f5f9'
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4" style={{ color: accent ? '#0891b2' : '#94a3b8' }} />
        <span className="text-xs" style={{ color: '#64748b' }}>{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span 
          className="text-2xl font-bold"
          style={{ color: accent ? '#0891b2' : '#0f172a' }}
        >
          {value}
        </span>
        {unit && <span className="text-sm" style={{ color: '#94a3b8' }}>{unit}</span>}
      </div>
    </div>
  )
}

export default function AnalysisPage() {
  const [datasets, setDatasets] = useState<Dataset[]>([])
  const [selectedDataset, setSelectedDataset] = useState<string>('')
  const [metricField, setMetricField] = useState<string>('')
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  // 加载数据集
  useEffect(() => {
    // 从 localStorage 获取数据集
    const savedDatasets = localStorage.getItem('ab-test-datasets')
    if (savedDatasets) {
      const parsed = JSON.parse(savedDatasets)
      if (parsed.length > 0) {
        setDatasets(parsed.filter((ds: Dataset) => ds.experimentId))
        return
      }
    }
    
    // 如果没有保存的数据，使用演示数据
    const demoDatasets: Dataset[] = [
      {
        id: 'ds-demo-001',
        name: '订单数据_演示',
        columns: ['订单号', '会员卡号', '实付金额', '订单状态', '转化率', '实验分组'],
        rowCount: 12543,
        experimentId: 'exp-001',
        experimentName: '首页改版转化率实验'
      },
      {
        id: 'ds-demo-002',
        name: '用户行为日志_演示',
        columns: ['用户ID', '事件类型', '停留时长', '点击率', '实验分组'],
        rowCount: 89654,
        experimentId: 'exp-002',
        experimentName: '定价策略A/B测试'
      }
    ]
    setDatasets(demoDatasets)
  }, [])

  const currentDataset = datasets.find(ds => ds.id === selectedDataset)

  const runAnalysis = async () => {
    if (!selectedDataset || !metricField) return

    setIsAnalyzing(true)

    // 模拟分析计算
    await new Promise(resolve => setTimeout(resolve, 1500))

    // 生成模拟结果
    const controlValue = 10 + Math.random() * 5
    const treatmentValue = controlValue * (1 + (Math.random() * 0.3 - 0.1))
    const controlCount = Math.floor(500 + Math.random() * 500)
    const treatmentCount = Math.floor(500 + Math.random() * 500)
    
    const improvement = ((treatmentValue - controlValue) / controlValue) * 100
    const { pValue, isSignificant } = calculateZTest(
      controlValue,
      treatmentValue,
      controlCount,
      treatmentCount
    )

    setAnalysisResult({
      controlCount,
      treatmentCount,
      controlValue: parseFloat(controlValue.toFixed(2)),
      treatmentValue: parseFloat(treatmentValue.toFixed(2)),
      improvement: parseFloat(improvement.toFixed(1)),
      pValue: parseFloat(pValue.toFixed(4)),
      isSignificant,
      confidenceLevel: 95
    })

    setIsAnalyzing(false)
  }

  return (
    <main className="min-h-screen flex bg-hmi-gradient">
      <Sidebar activePath="/analysis" />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header 
          className="h-16 flex items-center justify-between px-6"
          style={{ 
            background: '#ffffff',
            borderBottom: '1px solid #f1f5f9'
          }}
        >
          <div>
            <h1 className="text-xl font-bold" style={{ color: '#0f172a' }}>结果分析</h1>
            <p className="text-sm" style={{ color: '#64748b' }}>选择数据集和指标进行分析</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              className="px-4 py-2 rounded-lg text-sm flex items-center gap-2"
              style={{ background: '#f1f5f9', color: '#64748b' }}
            >
              <RefreshCw className="w-4 h-4" />
              刷新
            </button>
            {analysisResult && (
              <button 
                className="px-4 py-2 rounded-lg text-sm font-medium"
                style={{ background: '#0891b2', color: '#ffffff' }}
              >
                <Download className="w-4 h-4 inline mr-2" />
                导出报告
              </button>
            )}
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 bg-grid p-6 overflow-auto">
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* 数据选择区 */}
            <div 
              className="rounded-2xl p-6"
              style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
            >
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#0f172a' }}>
                <Database className="w-5 h-5" style={{ color: '#0891b2' }} />
                选择数据源
              </h2>

              {datasets.length === 0 ? (
                <div 
                  className="rounded-xl p-8 text-center"
                  style={{ background: '#f8fafc', border: '1px dashed #e2e8f0' }}
                >
                  <AlertCircle className="w-12 h-12 mx-auto mb-4" style={{ color: '#94a3b8' }} />
                  <p className="font-medium" style={{ color: '#0f172a' }}>暂无可分析的数据集</p>
                  <p className="text-sm mt-2" style={{ color: '#64748b' }}>
                    请先在<a href="/data" className="text-[#0891b2] hover:underline">数据管理</a>页面上传数据并关联实验
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* 数据集选择 */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#0f172a' }}>
                      数据集
                    </label>
                    <div className="relative">
                      <select
                        className="w-full px-4 py-3 rounded-xl text-sm appearance-none cursor-pointer"
                        style={{ 
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          color: '#0f172a'
                        }}
                        value={selectedDataset}
                        onChange={(e) => {
                          setSelectedDataset(e.target.value)
                          setMetricField('')
                          setAnalysisResult(null)
                        }}
                      >
                        <option value="">请选择数据集</option>
                        {datasets.map(ds => (
                          <option key={ds.id} value={ds.id}>{ds.name}</option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#94a3b8' }} />
                    </div>
                  </div>

                  {/* 指标字段选择 */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: '#0f172a' }}>
                      分析指标
                    </label>
                    <div className="relative">
                      <select
                        className="w-full px-4 py-3 rounded-xl text-sm appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{ 
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          color: '#0f172a'
                        }}
                        value={metricField}
                        onChange={(e) => setMetricField(e.target.value)}
                        disabled={!selectedDataset}
                      >
                        <option value="">请选择指标</option>
                        {currentDataset?.columns
                          .filter(col => col !== '实验分组')
                          .map(col => (
                            <option key={col} value={col}>{col}</option>
                          ))}
                      </select>
                      <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: '#94a3b8' }} />
                    </div>
                  </div>

                  {/* 分析按钮 */}
                  <div className="flex items-end">
                    <button
                      className="w-full px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{ 
                        background: isAnalyzing ? '#94a3b8' : '#0891b2', 
                        color: '#ffffff' 
                      }}
                      onClick={runAnalysis}
                      disabled={!selectedDataset || !metricField || isAnalyzing}
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          分析中...
                        </>
                      ) : (
                        <>
                          <Calculator className="w-4 h-4" />
                          开始分析
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* 数据集信息 */}
              {currentDataset && (
                <div 
                  className="mt-4 p-4 rounded-xl"
                  style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ background: 'rgba(16, 185, 129, 0.1)' }}
                      >
                        <CheckCircle2 className="w-5 h-5" style={{ color: '#10b981' }} />
                      </div>
                      <div>
                        <p className="font-medium" style={{ color: '#0f172a' }}>{currentDataset.name}</p>
                        <p className="text-xs" style={{ color: '#94a3b8' }}>
                          关联实验: {currentDataset.experimentName} · {currentDataset.rowCount.toLocaleString()} 行数据
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {currentDataset.columns.filter(c => c !== '实验分组').map(col => (
                        <span
                          key={col}
                          className="px-2 py-1 rounded text-xs"
                          style={{ 
                            background: col === metricField ? 'rgba(8, 145, 178, 0.1)' : '#f1f5f9',
                            color: col === metricField ? '#0891b2' : '#64748b'
                          }}
                        >
                          {col}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 分析结果 */}
            {analysisResult && (
              <>
                {/* 核心指标 */}
                <div 
                  className="rounded-2xl p-6"
                  style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: '#0f172a' }}>
                      <BarChart3 className="w-5 h-5" style={{ color: '#0891b2' }} />
                      分析结果
                    </h2>
                    <div 
                      className="flex items-center gap-2 px-4 py-2 rounded-lg"
                      style={{ 
                        background: analysisResult.isSignificant 
                          ? analysisResult.improvement > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'
                          : 'rgba(245, 158, 11, 0.1)',
                        color: analysisResult.isSignificant 
                          ? analysisResult.improvement > 0 ? '#10b981' : '#ef4444'
                          : '#f59e0b'
                      }}
                    >
                      {analysisResult.isSignificant ? (
                        analysisResult.improvement > 0 ? (
                          <>
                            <TrendingUp className="w-5 h-5" />
                            <span className="font-bold text-lg">+{analysisResult.improvement}%</span>
                          </>
                        ) : (
                          <>
                            <TrendingDown className="w-5 h-5" />
                            <span className="font-bold text-lg">{analysisResult.improvement}%</span>
                          </>
                        )
                      ) : (
                        <>
                          <AlertCircle className="w-5 h-5" />
                          <span>暂不显著</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* 统计卡片 */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <StatCard icon={Users} label="对照组样本" value={analysisResult.controlCount.toLocaleString()} />
                    <StatCard icon={Users} label="实验组样本" value={analysisResult.treatmentCount.toLocaleString()} />
                    <StatCard icon={Target} label="对照组均值" value={analysisResult.controlValue} unit="%" />
                    <StatCard icon={Target} label="实验组均值" value={analysisResult.treatmentValue} unit="%" accent />
                  </div>

                  {/* 显著性判断 */}
                  <div 
                    className="rounded-xl p-4"
                    style={{ 
                      background: analysisResult.isSignificant 
                        ? 'rgba(16, 185, 129, 0.05)' 
                        : 'rgba(245, 158, 11, 0.05)',
                      border: `1px solid ${analysisResult.isSignificant ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)'}`
                    }}
                  >
                    <div className="flex items-center gap-3">
                      {analysisResult.isSignificant ? (
                        <>
                          <CheckCircle2 className="w-6 h-6" style={{ color: '#10b981' }} />
                          <div>
                            <p className="font-medium" style={{ color: '#10b981' }}>结果具有统计显著性</p>
                            <p className="text-sm" style={{ color: '#64748b' }}>
                              P值 = {analysisResult.pValue} &lt; 0.05，置信水平 {analysisResult.confidenceLevel}%
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-6 h-6" style={{ color: '#f59e0b' }} />
                          <div>
                            <p className="font-medium" style={{ color: '#f59e0b' }}>结果暂不具有统计显著性</p>
                            <p className="text-sm" style={{ color: '#64748b' }}>
                              P值 = {analysisResult.pValue} &gt; 0.05，建议继续收集数据
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* 分析建议 */}
                <div 
                  className="rounded-2xl p-6"
                  style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
                >
                  <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: '#0f172a' }}>
                    <Zap className="w-5 h-5" style={{ color: '#0891b2' }} />
                    分析建议
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div 
                      className="p-4 rounded-xl"
                      style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}
                    >
                      <h4 className="font-medium mb-2" style={{ color: '#0f172a' }}>样本量</h4>
                      <p className="text-sm" style={{ color: '#64748b' }}>
                        {analysisResult.controlCount + analysisResult.treatmentCount > 1000 
                          ? '✅ 样本量充足，结果可信'
                          : '⚠️ 建议增加样本量至每组 500+'}
                      </p>
                    </div>
                    <div 
                      className="p-4 rounded-xl"
                      style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}
                    >
                      <h4 className="font-medium mb-2" style={{ color: '#0f172a' }}>效果量</h4>
                      <p className="text-sm" style={{ color: '#64748b' }}>
                        {Math.abs(analysisResult.improvement) > 5 
                          ? '✅ 提升幅度明显，业务价值高'
                          : 'ℹ️ 提升幅度较小，需权衡成本'}
                      </p>
                    </div>
                    <div 
                      className="p-4 rounded-xl"
                      style={{ background: '#f8fafc', border: '1px solid #f1f5f9' }}
                    >
                      <h4 className="font-medium mb-2" style={{ color: '#0f172a' }}>下一步</h4>
                      <p className="text-sm" style={{ color: '#64748b' }}>
                        {analysisResult.isSignificant 
                          ? '✅ 可考虑全量上线新方案'
                          : '⏳ 继续观察或调整实验设计'}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* 空状态提示 */}
            {!selectedDataset && datasets.length > 0 && (
              <div 
                className="rounded-2xl p-12 text-center"
                style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
              >
                <BarChart3 className="w-16 h-16 mx-auto mb-4" style={{ color: '#94a3b8' }} />
                <p className="text-lg font-medium" style={{ color: '#0f172a' }}>选择数据集开始分析</p>
                <p className="text-sm mt-2" style={{ color: '#64748b' }}>
                  已有 {datasets.length} 个数据集可供分析
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
