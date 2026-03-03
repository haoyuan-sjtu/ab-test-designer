import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, isDemoMode, type DatasetInsert } from '@/lib/supabase-admin'

// 演示数据
const demoDatasets = [
  {
    id: 'ds-001',
    name: '订单数据_202603',
    table_name: 'orders_202603',
    row_count: 12543,
    columns: ['订单号', '车牌号', '会员卡号', '渠道来源', '租车模式', '实付金额', '订单状态'],
    file_size: '2.4MB',
    file_type: 'csv',
    uploaded_at: '2026-03-01T14:30:00Z',
  },
  {
    id: 'ds-002',
    name: '用户行为日志',
    table_name: 'user_behavior',
    row_count: 89654,
    columns: ['用户ID', '事件类型', '页面路径', '停留时长', '设备类型'],
    file_size: '8.7MB',
    file_type: 'csv',
    uploaded_at: '2026-02-28T09:15:00Z',
  },
]

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const name = formData.get('name') as string

    if (!file) {
      return NextResponse.json({ 
        error: '未提供文件',
        success: false 
      }, { status: 400 })
    }

    // 验证文件类型
    const validTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
    const isValidType = validTypes.includes(file.type) || file.name.endsWith('.csv') || file.name.endsWith('.xlsx')
    
    if (!isValidType) {
      return NextResponse.json({ 
        error: '仅支持 CSV 和 Excel 文件',
        success: false 
      }, { status: 400 })
    }

    // 演示模式
    if (isDemoMode) {
      const newDataset = {
        id: `ds-${Date.now()}`,
        name: name || file.name.replace(/\.(csv|xlsx)$/i, ''),
        table_name: `dataset_${Date.now()}`,
        row_count: 0,
        columns: [],
        file_size: `${(file.size / 1024).toFixed(1)}KB`,
        file_type: file.name.endsWith('.xlsx') ? 'xlsx' : 'csv',
        uploaded_at: new Date().toISOString(),
      }
      return NextResponse.json({
        success: true,
        data: newDataset,
        message: '数据集已上传（演示模式）',
        demo: true,
      })
    }

    // 生成表名
    const tableName = `dataset_${Date.now()}`
    
    // 上传文件到 Supabase Storage
    const fileName = `${Date.now()}_${file.name}`
    const { data: uploadData, error: uploadError } = await supabaseAdmin!
      .storage
      .from('datasets')
      .upload(fileName, file)

    if (uploadError) {
      console.error('Storage upload error:', uploadError)
    }

    // 创建数据集记录
    const dataset: DatasetInsert = {
      name: name || file.name.replace(/\.(csv|xlsx)$/i, ''),
      table_name: tableName,
      row_count: 0,
      columns: [],
      file_size: `${(file.size / 1024).toFixed(1)}KB`,
      file_type: file.name.endsWith('.xlsx') ? 'xlsx' : 'csv',
      storage_path: uploadData?.path || null,
    }

    const { data, error } = await supabaseAdmin!
      .from('datasets')
      .insert(dataset)
      .select()
      .single()

    if (error) {
      console.error('Supabase insert error:', error)
      return NextResponse.json({ 
        error: error.message || '上传失败',
        success: false 
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data,
      message: '数据集已上传',
    })
  } catch (error) {
    console.error('Upload dataset error:', error)
    return NextResponse.json({ 
      error: '服务器错误',
      success: false 
    }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = parseInt(searchParams.get('offset') || '0')

    // 演示模式
    if (isDemoMode) {
      const paginatedData = demoDatasets.slice(offset, offset + limit)
      return NextResponse.json({
        success: true,
        data: paginatedData,
        count: demoDatasets.length,
        demo: true,
      })
    }

    const { data, error, count } = await supabaseAdmin!
      .from('datasets')
      .select('*', { count: 'exact' })
      .order('uploaded_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      console.error('Supabase query error:', error)
      return NextResponse.json({ 
        error: error.message || '查询失败',
        success: false 
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      data,
      count,
    })
  } catch (error) {
    console.error('Get datasets error:', error)
    return NextResponse.json({ 
      error: '服务器错误',
      success: false 
    }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ 
        error: '缺少数据集 ID',
        success: false 
      }, { status: 400 })
    }

    // 演示模式
    if (isDemoMode) {
      return NextResponse.json({
        success: true,
        message: '数据集已删除（演示模式）',
        demo: true,
      })
    }

    // 获取数据集信息
    const { data: dataset } = await supabaseAdmin!
      .from('datasets')
      .select('storage_path')
      .eq('id', id)
      .single()

    // 删除文件
    if (dataset?.storage_path) {
      await supabaseAdmin!
        .storage
        .from('datasets')
        .remove([dataset.storage_path])
    }

    // 删除记录
    const { error } = await supabaseAdmin!
      .from('datasets')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Supabase delete error:', error)
      return NextResponse.json({ 
        error: error.message || '删除失败',
        success: false 
      }, { status: 500 })
      }

    return NextResponse.json({
      success: true,
      message: '数据集已删除',
    })
  } catch (error) {
    console.error('Delete dataset error:', error)
    return NextResponse.json({ 
      error: '服务器错误',
      success: false 
    }, { status: 500 })
  }
}
