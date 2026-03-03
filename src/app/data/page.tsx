'use client'

import { useState, useCallback } from 'react'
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
  Rows
} from 'lucide-react'

interface Dataset {
  id: string
  name: string
  tableName: string
  rowCount: number
  columns: string[]
  uploadedAt: string
  size: string
}

const mockDatasets: Dataset[] = [
  {
    id: '1',
    name: '订单数据_202603',
    tableName: 'orders_202603',
    rowCount: 12543,
    columns: ['订单号', '车牌号', '会员卡号', '渠道来源', '租车模式', '实付金额', '订单状态'],
    uploadedAt: '2026-03-01 14:30',
    size: '2.4MB'
  },
  {
    id: '2',
    name: '用户行为日志',
    tableName: 'user_behavior',
    rowCount: 89654,
    columns: ['用户ID', '事件类型', '页面路径', '停留时长', '设备类型'],
    uploadedAt: '2026-02-28 09:15',
    size: '8.7MB'
  }
]

interface PreviewData {
  columns: string[]
  rows: Record<string, unknown>[]
}

export default function DataPage() {
  const [datasets, setDatasets] = useState<Dataset[]>(mockDatasets)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [previewData, setPreviewData] = useState<PreviewData | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleFileSelect = (file: File) => {
    const validTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
    
    if (!validTypes.includes(file.type) && !file.name.endsWith('.csv') && !file.name.endsWith('.xlsx')) {
      alert('请上传 CSV 或 Excel 文件')
      return
    }
    
    setSelectedFile(file)
    
    const mockPreview: PreviewData = {
      columns: ['订单号', '车牌号', '会员名称', '渠道来源', '租车模式', '实付金额', '订单状态'],
      rows: [
        { 订单号: 'ORD001', 车牌号: '京A12345', 会员名称: '张三', 渠道来源: 'APP', 租车模式: '短租', 实付金额: 258, 订单状态: '已完成' },
        { 订单号: 'ORD002', 车牌号: '京B67890', 会员名称: '李四', 渠道来源: '小程序', 租车模式: '长租', 实付金额: 3200, 订单状态: '已完成' },
        { 订单号: 'ORD003', 车牌号: '沪C11223', 会员名称: '王五', 渠道来源: 'APP', 租车模式: '短租', 实付金额: 189, 订单状态: '进行中' },
      ]
    }
    setPreviewData(mockPreview)
  }

  const handleUpload = async () => {
    if (!selectedFile) return
    
    setUploading(true)
    setUploadProgress(0)
    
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
      
      const newDataset: Dataset = {
        id: Date.now().toString(),
        name: selectedFile.name.replace(/\.(csv|xlsx)$/i, ''),
        tableName: `data_${Date.now()}`,
        rowCount: Math.floor(Math.random() * 10000) + 1000,
        columns: previewData?.columns || [],
        uploadedAt: new Date().toLocaleString('zh-CN'),
        size: `${(selectedFile.size / 1024 / 1024).toFixed(1)}MB`
      }
      
      setDatasets(prev => [newDataset, ...prev])
      setSelectedFile(null)
      setPreviewData(null)
      setUploading(false)
      setUploadProgress(0)
    }, 2500)
  }

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个数据集吗？此操作不可撤销。')) {
      setDatasets(prev => prev.filter(d => d.id !== id))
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
            <p className="text-sm" style={{ color: '#64748b' }}>导入和管理实验数据</p>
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
            
            {/* Upload Section */}
            <div 
              className="rounded-2xl p-6 shadow-card"
              style={{ background: '#ffffff' }}
            >
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#0f172a' }}>
                <Upload className="w-5 h-5" style={{ color: '#0891b2' }} />
                导入数据
              </h2>
              
              {/* Drop Zone */}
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
                <p className="text-sm" style={{ color: '#94a3b8' }}>支持 CSV、Excel 格式，最大 50MB</p>
              </div>

              {/* Upload Progress */}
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

              {/* Preview & Confirm */}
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

                  {/* Preview Table */}
                  <div 
                    className="rounded-xl overflow-hidden"
                    style={{ border: '1px solid #e2e8f0' }}
                  >
                    <div 
                      className="p-3 flex items-center gap-2"
                      style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}
                    >
                      <Eye className="w-4 h-4" style={{ color: '#94a3b8' }} />
                      <span className="text-sm" style={{ color: '#64748b' }}>数据预览</span>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr style={{ background: '#f8fafc' }}>
                            {previewData.columns.map((col, i) => (
                              <th key={i} className="px-4 py-2 text-left font-medium" style={{ color: '#0f172a' }}>
                                {col}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {previewData.rows.map((row, i) => (
                            <tr key={i} style={{ borderTop: '1px solid #f1f5f9' }}>
                              {previewData.columns.map((col, j) => (
                                <td key={j} className="px-4 py-2" style={{ color: '#64748b' }}>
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

            {/* Existing Datasets */}
            <div 
              className="rounded-2xl p-6 shadow-card"
              style={{ background: '#ffffff' }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold flex items-center gap-2" style={{ color: '#0f172a' }}>
                  <Table2 className="w-5 h-5" style={{ color: '#0891b2' }} />
                  已导入数据集
                </h2>
                <button 
                  className="px-3 py-1.5 rounded-lg text-sm flex items-center gap-2"
                  style={{ background: '#f1f5f9', color: '#64748b' }}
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
                      className="rounded-xl p-4 transition-all card-hover"
                      style={{ background: '#ffffff', border: '1px solid #f1f5f9' }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div 
                              className="w-10 h-10 rounded-lg flex items-center justify-center"
                              style={{ background: 'rgba(8, 145, 178, 0.1)' }}
                            >
                              <Database className="w-5 h-5" style={{ color: '#0891b2' }} />
                            </div>
                            <div>
                              <h3 className="font-medium" style={{ color: '#0f172a' }}>{dataset.name}</h3>
                              <p className="text-xs" style={{ color: '#94a3b8' }}>
                                表名: {dataset.tableName}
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
                                style={{ background: '#f1f5f9', color: '#64748b' }}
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

                        <div className="flex items-center gap-2">
                          <button
                            className="p-2 rounded-lg"
                            style={{ background: '#f1f5f9' }}
                          >
                            <Eye className="w-4 h-4" style={{ color: '#64748b' }} />
                          </button>
                          <button
                            className="p-2 rounded-lg"
                            style={{ background: '#f1f5f9' }}
                          >
                            <Download className="w-4 h-4" style={{ color: '#64748b' }} />
                          </button>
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
