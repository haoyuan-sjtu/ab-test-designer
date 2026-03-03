'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/sidebar'
import { Settings, Database, Key, Bell, Palette, Globe } from 'lucide-react'

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    theme: 'light',
    notifications: true,
    autoSave: true,
    language: 'zh-CN',
    dataRetention: '90',
  })

  const settingSections = [
    {
      title: '外观设置',
      icon: Palette,
      settings: [
        {
          id: 'theme',
          label: '主题模式',
          type: 'select',
          options: [
            { value: 'light', label: '浅色' },
            { value: 'dark', label: '深色' },
            { value: 'system', label: '跟随系统' },
          ],
        },
      ],
    },
    {
      title: '数据设置',
      icon: Database,
      settings: [
        {
          id: 'dataRetention',
          label: '数据保留时间',
          type: 'select',
          options: [
            { value: '30', label: '30 天' },
            { value: '90', label: '90 天' },
            { value: '180', label: '180 天' },
            { value: '365', label: '365 天' },
          ],
        },
      ],
    },
    {
      title: '通知设置',
      icon: Bell,
      settings: [
        {
          id: 'notifications',
          label: '实验完成通知',
          type: 'toggle',
        },
        {
          id: 'autoSave',
          label: '自动保存草稿',
          type: 'toggle',
        },
      ],
    },
    {
      title: '语言设置',
      icon: Globe,
      settings: [
        {
          id: 'language',
          label: '界面语言',
          type: 'select',
          options: [
            { value: 'zh-CN', label: '简体中文' },
            { value: 'en-US', label: 'English (US)' },
          ],
        },
      ],
    },
  ]

  return (
    <main className="min-h-screen flex bg-hmi-gradient">
      <Sidebar activePath="/settings" />
      
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header 
          className="h-16 flex items-center justify-between px-6"
          style={{ 
            background: '#ffffff',
            borderBottom: '1px solid #f1f5f9'
          }}
        >
          <div className="flex items-center gap-3">
            <Settings className="w-5 h-5" style={{ color: '#0891b2' }} />
            <h1 className="text-xl font-bold" style={{ color: '#0f172a' }}>设置</h1>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 bg-grid p-6 overflow-auto">
          <div className="max-w-3xl mx-auto space-y-6">
            {settingSections.map((section) => {
              const SectionIcon = section.icon
              return (
                <div 
                  key={section.title}
                  className="rounded-xl shadow-card"
                  style={{ background: '#ffffff' }}
                >
                  <div 
                    className="px-5 py-4 flex items-center gap-3"
                    style={{ borderBottom: '1px solid #f1f5f9' }}
                  >
                    <SectionIcon className="w-5 h-5" style={{ color: '#0891b2' }} />
                    <h2 className="font-semibold" style={{ color: '#0f172a' }}>{section.title}</h2>
                  </div>
                  <div className="p-5 space-y-4">
                    {section.settings.map((setting) => (
                      <div key={setting.id} className="flex items-center justify-between">
                        <label className="text-sm" style={{ color: '#0f172a' }}>
                          {setting.label}
                        </label>
                        {setting.type === 'toggle' && (
                          <button
                            className="w-12 h-6 rounded-full relative transition-all"
                            style={{
                              background: settings[setting.id as keyof typeof settings] 
                                ? '#0891b2' 
                                : '#e2e8f0',
                            }}
                            onClick={() => setSettings({
                              ...settings,
                              [setting.id]: !settings[setting.id as keyof typeof settings]
                            })}
                          >
                            <div 
                              className="w-5 h-5 rounded-full absolute top-0.5 transition-all"
                              style={{
                                background: '#ffffff',
                                left: settings[setting.id as keyof typeof settings] 
                                  ? 'calc(100% - 22px)' 
                                  : '2px',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                              }}
                            />
                          </button>
                        )}
                        {setting.type === 'select' && (
                          <select
                            className="px-3 py-2 rounded-lg text-sm"
                            style={{
                              background: '#f8fafc',
                              border: '1px solid #e2e8f0',
                              color: '#0f172a',
                            }}
                            value={settings[setting.id as keyof typeof settings] as string}
                            onChange={(e) => setSettings({
                              ...settings,
                              [setting.id]: e.target.value
                            })}
                          >
                            {setting.options?.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}

            {/* API Keys Section */}
            <div 
              className="rounded-xl shadow-card"
              style={{ background: '#ffffff' }}
            >
              <div 
                className="px-5 py-4 flex items-center gap-3"
                style={{ borderBottom: '1px solid #f1f5f9' }}
              >
                <Key className="w-5 h-5" style={{ color: '#0891b2' }} />
                <h2 className="font-semibold" style={{ color: '#0f172a' }}>API 密钥</h2>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium" style={{ color: '#0f172a' }}>百度千帆 API</p>
                    <p className="text-xs" style={{ color: '#94a3b8' }}>用于 AI 智能推荐</p>
                  </div>
                  <span 
                    className="px-3 py-1 rounded-full text-xs"
                    style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}
                  >
                    已配置
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium" style={{ color: '#0f172a' }}>Supabase</p>
                    <p className="text-xs" style={{ color: '#94a3b8' }}>用于数据存储</p>
                  </div>
                  <span 
                    className="px-3 py-1 rounded-full text-xs"
                    style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}
                  >
                    已配置
                  </span>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <button 
              className="w-full py-3 rounded-xl text-sm font-medium transition-all"
              style={{ 
                background: '#0891b2',
                color: '#ffffff',
                boxShadow: '0 4px 12px rgba(8, 145, 178, 0.25)'
              }}
            >
              保存设置
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
