'use client'

import { useState, useEffect, useCallback } from 'react'
import { Sidebar } from '@/components/sidebar'
import { 
  Upload, 
  FileSpreadsheet, 
  Database, 
  CheckCircle2, 
  AlertCircle,
  Trash2,
  Eye,
  Download,
  RefreshCw,
  Table2,
  Columns,
  Rows,
  Link2,
  BarChart3,
  Loader2,
  Zap
} from 'lucide-react'

interface Dataset {
  id: string
  name: string
  tableName: string
  rowCount: number
  columns: string[]
  uploadedAt: string
  size: string
  experimentId?: string
  experimentName?: string
}

interface Experiment {
  id: string
  name: string
  goal: string
  status: string
}

interface PreviewData {
  columns: string[]
  rows: Record<string, unknown>[]
}

// 模拟数据存储（实际应用中应使用 Supabase）
let globalDatasets: Dataset[] = [
  {
    id: '1',
    name: '订单数据_202603',
    tableName: 'orders_202603',
    rowCount: 12543,
    columns: ['订单号', '车牌号', '会员卡号', '渠道来源', '租车模式', '实付金额', '订单状态', '实验分组'],
    uploadedAt: '2026-03-01 14:30',
    size: '2.4MB',
    experimentId: 'exp-001',
    experimentName: '首页改版转化率实验'
  },
  {
    id: '2',
    name: '用户行为日志',
    tableName: 'user_behavior',
    rowCount: 89654,
    columns: ['用户ID', '事件类型', '页面路径', '停留时长', '设备类型', '实验分组'],
    uploadedAt: '2026-02-28 09:15',
    size: '8.7MB'
  }
]

// 导出数据存储供其他页面使用
export { globalDatasets }

export default function DataPage() {
  const [datasets, setDatasets] = useState<Dataset[]>(globalDatasets)
  const [experiments, setExperiments] = useState<Experiment[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [previewData, setPreviewData] = useState<PreviewData | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [linkingDataset, setLinkingDataset] = useState<string | null>(null)
  const [selectedExperiment, setSelectedExperiment] = useState<string>('')

  // 加载实验列表
  useEffect(() => {
    // 从 localStorage 加载已保存的数据集
    const savedDatasets = localStorage.getItem('ab-test-datasets')
    if (savedDatasets) {
      globalDatasets = JSON.parse(savedDatasets)
      setDatasets([...globalDatasets])
    }
    
    const fetchExperiments = async () => {
      // 先从 localStorage 读取本地创建的实验
      const savedExperiments = localStorage.getItem('ab-test-experiments')
      const localExperiments = savedExperiments ? JSON.parse(savedExperiments) : []
      
      try {
        const response = await fetch('/api/experiments')
        const result = await response.json()
        if (result.success && result.data) {
          // 合并本地实验和 API 实验（去重）
          const apiExperiments = result.data || []
          const mergedExperiments = [...localExperiments]
          
          apiExperiments.forEach((exp: Experiment) => {
            if (!mergedExperiments.find(e => e.id === exp.id)) {
              mergedExperiments.push(exp)
            }
          })
          
          setExperiments(mergedExperiments)
        } else {
          // API 返回演示数据，使用本地实验
          setExperiments(localExperiments.length > 0 ? localExperiments : [
            { id: 'exp-001', name: '首页改版转化率实验', goal: '提升新会员首单转化率', status: 'running' },
            { id: 'exp-002', name: '定价策略A/B测试', goal: '提高客单价', status: 'draft' },
            { id: 'exp-003', name: '新会员引导流程优化', goal: '降低新会员流失率', status: 'draft' },
          ])
        }
      } catch (error) {
        console.error('Fetch experiments error:', error)
        // 使用本地实验或演示数据
        setExperiments(localExperiments.length > 0 ? localExperiments : [
          { id: 'exp-001', name: '首页改版转化率实验', goal: '提升新会员首单转化率', status: 'running' },
          { id: 'exp-002', name: '定价策略A/B测试', goal: '提高客单价', status: 'draft' },
          { id: 'exp-003', name: '新会员引导流程优化', goal: '降低新会员流失率', status: 'draft' },
        ])
      }
    }
    fetchExperiments()
  }, [])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  // 解析 CSV 文件（支持中文编码）
  const parseCSV = async (file: File): Promise<PreviewData> => {
    return new Promise((resolve, reject) => {
      // 先尝试 UTF-8
      const readerUTF8 = new FileReader()
      
      readerUTF8.onload = async (e) => {
        let text = e.target?.result as string
        
        // 检查是否有乱码（非 UTF-8 编码的特征）
        const hasGarbage = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(text) || 
                          (text.includes('�') || /锘/.test(text))
        
        if (hasGarbage) {
          // 尝试 GBK 编码
          console.log('检测到编码问题，尝试 GBK 解码...')
          try {
            const buffer = await file.arrayBuffer()
            const decoder = new TextDecoder('gbk')
            text = decoder.decode(buffer)
          } catch (err) {
            console.error('GBK 解码失败:', err)
          }
        }
        
        // 移除 BOM (Byte Order Mark)
        if (text.charCodeAt(0) === 0xFEFF) {
          text = text.slice(1)
        }
        
        const lines = text.split(/\r?\n/).filter(line => line.trim())
        
        if (lines.length > 0) {
          // 支持带引号的 CSV 字段
          const parseCSVLine = (line: string): string[] => {
            const result: string[] = []
            let current = ''
            let inQuotes = false
            let i = 0
            
            while (i < line.length) {
              const char = line[i]
              
              if (char === '"') {
                if (inQuotes && line[i + 1] === '"') {
                  // 双引号转义
                  current += '"'
                  i += 2
                  continue
                }
                inQuotes = !inQuotes
              } else if (char === ',' && !inQuotes) {
                result.push(current.trim())
                current = ''
              } else {
                current += char
              }
              i++
            }
            result.push(current.trim())
            return result
          }
          
          const columns = parseCSVLine(lines[0])
          const rows = lines.slice(1, 11).map(line => {
            const values = parseCSVLine(line)
            const row: Record<string, unknown> = {}
            columns.forEach((col, i) => {
              row[col] = values[i] || ''
            })
            return row
          })
          resolve({ columns, rows })
        } else {
          resolve({ columns: [], rows: [] })
        }
      }
      
      readerUTF8.onerror = () => reject(new Error('文件读取失败'))
      // 明确指定 UTF-8 编码
      readerUTF8.readAsText(file, 'UTF-8')
    })
  }

  const handleFileSelect = async (file: File) => {
    const validTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
    
    if (!validTypes.includes(file.type) && !file.name.endsWith('.csv') && !file.name.endsWith('.xlsx')) {
      alert('请上传 CSV 或 Excel 文件')
      return
    }
    
    setSelectedFile(file)
    
    // 解析文件预览
    if (file.name.endsWith('.csv')) {
      try {
        const preview = await parseCSV(file)
        if (preview.columns.length === 0) {
          alert('无法解析文件，请确保文件格式正确且使用 UTF-8 编码')
          return
        }
        setPreviewData(preview)
      } catch (error) {
        console.error('CSV 解析错误:', error)
        alert('文件解析失败，请检查文件编码是否为 UTF-8 或 GBK')
      }
    } else {
      // Excel 文件 - 提示用户转换为 CSV
      const useDemo = confirm(
        'Excel 文件暂不支持直接解析。\n\n' +
        '建议：将 Excel 另存为 CSV (UTF-8) 格式后上传。\n\n' +
        '点击"确定"使用演示数据预览，或"取消"重新选择文件。'
      )
      
      if (useDemo) {
        const mockPreview: PreviewData = {
          columns: ['订单号', '车牌号', '会员名称', '渠道来源', '租车模式', '实付金额', '订单状态', '实验分组'],
          rows: [
            { 订单号: 'ORD001', 车牌号: '京A12345', 会员名称: '张三', 渠道来源: 'APP', 租车模式: '短租', 实付金额: 258, 订单状态: '已完成', 实验分组: 'A' },
            { 订单号: 'ORD002', 车牌号: '京B67890', 会员名称: '李四', 渠道来源: '小程序', 租车模式: '长租', 实付金额: 3200, 订单状态: '已完成', 实验分组: 'B' },
            { 订单号: 'ORD003', 车牌号: '沪C11223', 会员名称: '王五', 渠道来源: 'APP', 租车模式: '短租', 实付金额: 189, 订单状态: '进行中', 实验分组: 'A' },
          ]
        }
        setPreviewData(mockPreview)
      } else {
        setSelectedFile(null)
      }
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return
    
    setUploading(true)
    setUploadProgress(0)
    
    // 模拟上传进度
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 10
      })
    }, 200)
    
    setTimeout(() => {
      clearInterval(interval)
      setUploadProgress(100)
      
      // 检查并添加"实验分组"列
      let finalColumns = previewData?.columns || []
      let finalRows = previewData?.rows || []
      
      if (!finalColumns.includes('实验分组')) {
        // 自动添加"实验分组"列，随机分配 A/B
        finalColumns = [...finalColumns, '实验分组']
        finalRows = finalRows.map(row => ({
          ...row,
          实验分组: Math.random() > 0.5 ? 'A' : 'B'
        }))
        
        // 显示提示
        setTimeout(() => {
          alert(
            '✅ 已自动添加"实验分组"列\n\n' +
            '数据已随机分配为对照组(A)和实验组(B)，比例约为 50:50。\n\n' +
            '您可以在数据预览中查看分组情况。'
          )
        }, 100)
      }
      
      const newDataset: Dataset = {
        id: `ds-${Date.now()}`,
        name: selectedFile.name.replace(/\.(csv|xlsx)$/i, ''),
        tableName: `data_${Date.now()}`,
        rowCount: finalRows.length > 0 ? finalRows.length : Math.floor(Math.random() * 10000) + 1000,
        columns: finalColumns,
        uploadedAt: new Date().toLocaleString('zh-CN'),
        size: `${(selectedFile.size / 1024 / 1024).toFixed(1)}MB`
      }
      
      // 保存带有实验分组的数据
      const savedData = {
        ...newDataset,
        rows: finalRows
      }
      
      globalDatasets = [newDataset, ...globalDatasets]
      localStorage.setItem('ab-test-datasets', JSON.stringify(globalDatasets))
      localStorage.setItem(`dataset-rows-${newDataset.id}`, JSON.stringify(finalRows))
      setDatasets([...globalDatasets])
      setSelectedFile(null)
      setPreviewData(null)
      setUploading(false)
      setUploadProgress(0)
    }, 2500)
  }

  const handleLinkExperiment = (datasetId: string) => {
    if (!selectedExperiment) return
    
    globalDatasets = globalDatasets.map(ds => {
      if (ds.id === datasetId) {
        const exp = experiments.find(e => e.id === selectedExperiment)
        return {
          ...ds,
          experimentId: selectedExperiment,
          experimentName: exp?.name
        }
      }
      return ds
    })
    
    localStorage.setItem('ab-test-datasets', JSON.stringify(globalDatasets))
    setDatasets([...globalDatasets])
    setLinkingDataset(null)
    setSelectedExperiment('')
    
    // 提示用户可以进行分析
    alert(`数据集已关联到实验！\n\n现在可以前往"结果分析"页面进行分析。`)
  }

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个数据集吗？此操作不可撤销。')) {
      globalDatasets = globalDatasets.filter(d => d.id !== id)
      localStorage.setItem('ab-test-datasets', JSON.stringify(globalDatasets))
      setDatasets([...globalDatasets])
    }
  }

  return (
    <main className="min-h-screen flex bg-hmi-gradient">
      <Sidebar activePath="/data" />
      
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
            <h1 className="text-xl font-bold" style={{ color: '#0f172a' }}>数据管理</h1>
            <p className="text-sm" style={{ color: '#64748b' }}>导入实验数据并关联到实验</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm" style={{ color: '#64748b' }}>已导入数据集</p>
              <p className="text-lg font-bold" style={{ color: '#0891b2' }}>{datasets.length}</p>
            </div>
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(8, 145, 178, 0.1)' }}
            >
              <Database className="w-6 h-6" style={{ color: '#0891b2' }} />
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 bg-grid p-6 overflow-auto">
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* 上传区域 */}
            <div 
              className="rounded-2xl p-6"
              style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
            >
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#0f172a' }}>
                <Upload className="w-5 h-5" style={{ color: '#0891b2' }} />
                导入数据
              </h2>
              
              {/* 拖拽上传区 */}
              <div
                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer ${
                  dragActive 
                    ? 'border-[#0891b2] bg-[rgba(8,145,178,0.05)]' 
                    : 'border-[#e2e8f0] hover:border-[#0891b2]'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragActive(false)
                  const file = e.dataTransfer.files[0]
                  if (file) handleFileSelect(file)
                }}
              >
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleFileSelect(file)
                  }}
                />
                
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: 'rgba(8, 145, 178, 0.1)' }}
                >
                  <FileSpreadsheet className="w-8 h-8" style={{ color: '#0891b2' }} />
                </div>
                <p className="font-medium mb-1" style={{ color: '#0f172a' }}>拖拽文件到此处或点击上传</p>
                <p className="text-sm" style={{ color: '#94a3b8' }}>支持 CSV、Excel 格式，无"实验分组"列将自动添加（随机分配 A/B）</p>
              </div>

              {/* 上传进度 */}
              {uploading && (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm" style={{ color: '#0f172a' }}>正在上传...</span>
                    <span className="text-sm" style={{ color: '#0891b2' }}>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: '#e2e8f0' }}>
                    <div 
                      className="h-full transition-all duration-200"
                      style={{ width: `${uploadProgress}%`, background: '#0891b2' }}
                    />
                  </div>
                </div>
              )}

              {/* 预览和确认 */}
              {previewData && !uploading && (
                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5" style={{ color: '#10b981' }} />
                      <span className="font-medium" style={{ color: '#0f172a' }}>{selectedFile?.name}</span>
                      <span className="text-sm" style={{ color: '#94a3b8' }}>
                        ({selectedFile && (selectedFile.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="px-4 py-2 rounded-lg text-sm"
                        style={{ background: '#f1f5f9', color: '#64748b' }}
                        onClick={() => {
                          setSelectedFile(null)
                          setPreviewData(null)
                        }}
                      >
                        取消
                      </button>
                      <button
                        className="px-4 py-2 rounded-lg text-sm font-medium"
                        style={{ background: '#0891b2', color: '#ffffff' }}
                        onClick={handleUpload}
                      >
                        <Database className="w-4 h-4 inline mr-2" />
                        确认导入
                      </button>
                    </div>
                  </div>

                  {/* 实验分组提示 */}
                  {!previewData.columns.includes('实验分组') ? (
                    <div 
                      className="rounded-xl p-4 flex items-start gap-3"
                      style={{ background: 'rgba(8, 145, 178, 0.05)', border: '1px solid rgba(8, 145, 178, 0.2)' }}
                    >
                      <Zap className="w-5 h-5 shrink-0 mt-0.5" style={{ color: '#0891b2' }} />
                      <div>
                        <p className="font-medium" style={{ color: '#0891b2' }}>将自动添加"实验分组"列</p>
                        <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                          导入时将自动添加"实验分组"列，随机分配 A（对照组）和 B（实验组），比例约 50:50
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div 
                      className="rounded-xl p-4 flex items-start gap-3"
                      style={{ background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)' }}
                    >
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: '#10b981' }} />
                      <div>
                        <p className="font-medium" style={{ color: '#10b981' }}>已检测到"实验分组"列</p>
                        <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                          数据已包含实验分组信息，可直接用于 A/B 对比分析
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 预览表格 */}
                  <div 
                    className="rounded-xl overflow-hidden"
                    style={{ border: '1px solid #e2e8f0' }}
                  >
                    <div 
                      className="p-3 flex items-center justify-between"
                      style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}
                    >
                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4" style={{ color: '#94a3b8' }} />
                        <span className="text-sm" style={{ color: '#64748b' }}>数据预览（前10行）</span>
                      </div>
                      <div className="flex gap-2 text-xs">
                        <span className="px-2 py-1 rounded" style={{ background: '#f1f5f9', color: '#64748b' }}>
                          {previewData.columns.length} 列
                        </span>
                        <span className="px-2 py-1 rounded" style={{ background: '#f1f5f9', color: '#64748b' }}>
                          {previewData.rows.length} 行预览
                        </span>
                      </div>
                    </div>
                    <div className="overflow-x-auto max-h-64">
                      <table className="w-full text-sm">
                        <thead>
                          <tr style={{ background: '#f8fafc' }}>
                            {previewData.columns.map((col, i) => (
                              <th key={i} className="px-4 py-2 text-left font-medium whitespace-nowrap" style={{ color: col === '实验分组' ? '#0891b2' : '#0f172a' }}>
                                {col}
                                {col === '实验分组' && <span className="ml-1 text-xs" style={{ color: '#10b981' }}>✓</span>}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {previewData.rows.map((row, i) => (
                            <tr key={i} style={{ borderTop: '1px solid #f1f5f9' }}>
                              {previewData.columns.map((col, j) => (
                                <td 
                                  key={j} 
                                  className="px-4 py-2 whitespace-nowrap" 
                                  style={{ 
                                    color: col === '实验分组' ? '#0891b2' : '#64748b',
                                    fontWeight: col === '实验分组' ? 500 : 400
                                  }}
                                >
                                  {String(row[col])}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 已导入数据集 */}
            <div 
              className="rounded-2xl p-6"
              style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: '#0f172a' }}>
                  <Table2 className="w-5 h-5" style={{ color: '#0891b2' }} />
                  已导入数据集
                </h2>
                <button 
                  className="px-3 py-1.5 rounded-lg text-sm flex items-center gap-2"
                  style={{ background: '#f1f5f9', color: '#64748b' }}
                  onClick={() => setDatasets([...globalDatasets])}
                >
                  <RefreshCw className="w-4 h-4" />
                  刷新
                </button>
              </div>

              {datasets.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 mx-auto mb-4" style={{ color: '#94a3b8' }} />
                  <p style={{ color: '#94a3b8' }}>暂无数据集，请上传数据</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {datasets.map((dataset) => (
                    <div
                      key={dataset.id}
                      className="rounded-xl p-4 transition-all hover:shadow-md"
                      style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div 
                              className="w-10 h-10 rounded-lg flex items-center justify-center"
                              style={{ background: dataset.experimentId ? 'rgba(16, 185, 129, 0.1)' : 'rgba(8, 145, 178, 0.1)' }}
                            >
                              <Database className="w-5 h-5" style={{ color: dataset.experimentId ? '#10b981' : '#0891b2' }} />
                            </div>
                            <div>
                              <h3 className="font-medium" style={{ color: '#0f172a' }}>{dataset.name}</h3>
                              <p className="text-xs" style={{ color: '#94a3b8' }}>
                                {dataset.experimentName ? (
                                  <span className="flex items-center gap-1">
                                    <Link2 className="w-3 h-3" />
                                    已关联: {dataset.experimentName}
                                  </span>
                                ) : (
                                  '未关联实验'
                                )}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4 mt-3 text-xs" style={{ color: '#94a3b8' }}>
                            <span className="flex items-center gap-1">
                              <Rows className="w-3 h-3" />
                              {dataset.rowCount.toLocaleString()} 行
                            </span>
                            <span className="flex items-center gap-1">
                              <Columns className="w-3 h-3" />
                              {dataset.columns.length} 列
                            </span>
                            <span>{dataset.size}</span>
                            <span>上传于 {dataset.uploadedAt}</span>
                          </div>

                          <div className="flex flex-wrap gap-2 mt-3">
                            {dataset.columns.slice(0, 5).map((col, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded text-xs"
                                style={{ 
                                  background: col === '实验分组' ? 'rgba(8, 145, 178, 0.1)' : '#f1f5f9', 
                                  color: col === '实验分组' ? '#0891b2' : '#64748b' 
                                }}
                              >
                                {col}
                              </span>
                            ))}
                            {dataset.columns.length > 5 && (
                              <span className="px-2 py-0.5 rounded text-xs" style={{ background: '#f1f5f9', color: '#64748b' }}>
                                +{dataset.columns.length - 5} 更多
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          {!dataset.experimentId && (
                            <button
                              className="px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1"
                              style={{ background: '#0891b2', color: '#ffffff' }}
                              onClick={() => setLinkingDataset(dataset.id)}
                            >
                              <Link2 className="w-3 h-3" />
                              关联实验
                            </button>
                          )}
                          <div className="flex gap-2">
                            <button
                              className="p-2 rounded-lg"
                              style={{ background: '#f1f5f9' }}
                              title="查看数据"
                            >
                              <Eye className="w-4 h-4" style={{ color: '#64748b' }} />
                            </button>
                            <button
                              className="p-2 rounded-lg"
                              style={{ background: '#f1f5f9' }}
                              title="导出数据"
                            >
                              <Download className="w-4 h-4" style={{ color: '#64748b' }} />
                            </button>
                            {dataset.experimentId && (
                              <button
                                className="p-2 rounded-lg"
                                style={{ background: 'rgba(8, 145, 178, 0.1)' }}
                                title="分析数据"
                                onClick={() => window.location.href = `/analysis?dataset=${dataset.id}`}
                              >
                                <BarChart3 className="w-4 h-4" style={{ color: '#0891b2' }} />
                              </button>
                            )}
                            <button
                              className="p-2 rounded-lg hover:bg-red-50"
                              style={{ background: '#f1f5f9' }}
                              onClick={() => handleDelete(dataset.id)}
                            >
                              <Trash2 className="w-4 h-4" style={{ color: '#ef4444' }} />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* 关联实验对话框 */}
                      {linkingDataset === dataset.id && (
                        <div 
                          className="mt-4 p-4 rounded-lg"
                          style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}
                        >
                          <p className="text-sm font-medium mb-3" style={{ color: '#0f172a' }}>选择要关联的实验：</p>
                          <div className="flex gap-2">
                            <select
                              className="flex-1 px-3 py-2 rounded-lg text-sm"
                              style={{ border: '1px solid #e2e8f0', color: '#0f172a' }}
                              value={selectedExperiment}
                              onChange={(e) => setSelectedExperiment(e.target.value)}
                            >
                              <option value="">请选择实验</option>
                              {experiments.map(exp => (
                                <option key={exp.id} value={exp.id}>{exp.name}</option>
                              ))}
                            </select>
                            <button
                              className="px-4 py-2 rounded-lg text-sm font-medium"
                              style={{ background: '#10b981', color: '#ffffff' }}
                              onClick={() => handleLinkExperiment(dataset.id)}
                              disabled={!selectedExperiment}
                            >
                              确认
                            </button>
                            <button
                              className="px-4 py-2 rounded-lg text-sm"
                              style={{ background: '#f1f5f9', color: '#64748b' }}
                              onClick={() => {
                                setLinkingDataset(null)
                                setSelectedExperiment('')
                              }}
                            >
                              取消
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
