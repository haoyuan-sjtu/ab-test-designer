export const goalMetricMap: Record<string, {
  core: string[]
  auxiliary: string[]
}> = {
  conversion: {
    core: ['首单转化率', '下单转化率', '注册转化率'],
    auxiliary: ['客单价', '下单时长', '跳出率', '页面停留时间'],
  },
  retention: {
    core: ['7日留存率', '30日留存率', '复购率'],
    auxiliary: ['活跃天数', '使用频次', '投诉率'],
  },
  revenue: {
    core: ['ARPU', 'GMV', '客单价'],
    auxiliary: ['下单频次', '会员续费率', '优惠券使用率'],
  },
  experience: {
    core: ['NPS评分', '任务完成率', '满意度评分'],
    auxiliary: ['投诉率', '客服咨询量', '响应时间'],
  },
}

export const metricDefinitions: Record<string, {
  name: string
  calculation: string
  dataFields: string[]
  description: string
}> = {
  '首单转化率': {
    name: '首单转化率',
    calculation: '首次下单会员数 / 新注册会员数 × 100%',
    dataFields: ['订单状态', '会员卡号', '下单时间', '注册时间'],
    description: '衡量新会员在注册后完成首次下单的比例',
  },
  '下单转化率': {
    name: '下单转化率',
    calculation: '下单用户数 / 访问用户数 × 100%',
    dataFields: ['订单状态', '会员卡号'],
    description: '衡量访问用户转化为下单用户的比例',
  },
  '7日留存率': {
    name: '7日留存率',
    calculation: '7天后仍活跃用户数 / 首日活跃用户数 × 100%',
    dataFields: ['会员卡号', '订单日期'],
    description: '衡量用户在首次使用7天后仍活跃的比例',
  },
  '客单价': {
    name: '客单价',
    calculation: '总收入 / 订单数',
    dataFields: ['实付金额', '订单号'],
    description: '衡量每笔订单的平均收入',
  },
  'ARPU': {
    name: 'ARPU',
    calculation: '总收入 / 活跃用户数',
    dataFields: ['实付金额', '会员卡号'],
    description: '衡量每用户平均收入',
  },
  'NPS评分': {
    name: 'NPS评分',
    calculation: '推荐者比例 - 贬损者比例',
    dataFields: ['NPS问卷结果'],
    description: '衡量用户净推荐值',
  },
  '复购率': {
    name: '复购率',
    calculation: '有重复购买的用户数 / 总购买用户数 × 100%',
    dataFields: ['会员卡号', '订单状态'],
    description: '衡量用户重复购买的比例',
  },
  'GMV': {
    name: 'GMV',
    calculation: '订单金额总和',
    dataFields: ['应收金额', '订单状态'],
    description: '衡量商品交易总额',
  },
}

export const channelOptions = ['APP', '小程序', 'H5', '线下']
export const regionOptions = ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京']
export const rentalModeOptions = ['短租', '长租']

export const scenarioLabels: Record<string, string> = {
  new_feature: '新功能上线',
  ui_redesign: '界面改版',
  pricing: '定价策略',
  campaign: '活动运营',
  process_optimization: '流程优化',
  other: '其他',
}
