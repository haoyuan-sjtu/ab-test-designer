'use client'

import { useState, useEffect } from 'react'
import { 
  FlaskConical, 
  LayoutDashboard, 
  Settings, 
  History, 
  Database, 
  BarChart3, 
  ChevronRight 
} from 'lucide-react'
import Link from 'next/link'

const sidebarItems = [
  { icon: LayoutDashboard, label: '仪表盘', href: '/' },
  { icon: FlaskConical, label: '实验设计', href: '/', isDefault: true },
  { icon: Database, label: '数据管理', href: '/data' },
  { icon: BarChart3, label: '结果分析', href: '/analysis' },
  { icon: History, label: '历史记录', href: '/history' },
  { icon: Settings, label: '设置', href: '/settings' },
]

interface SidebarProps {
  activePath?: string
}

export function Sidebar({ activePath }: SidebarProps) {
  const [currentPath, setCurrentPath] = useState(activePath || '/')

  useEffect(() => {
    if (!activePath && typeof window !== 'undefined') {
      setCurrentPath(window.location.pathname)
    }
  }, [activePath])

  return (
    <aside 
      className="w-16 lg:w-64 flex flex-col h-screen sticky top-0"
      style={{ 
        background: '#ffffff',
        borderRight: '1px solid #e2e8f0'
      }}
    >
      {/* Logo */}
      <div 
        className="h-16 flex items-center justify-center lg:justify-start lg:px-6"
        style={{ borderBottom: '1px solid #f1f5f9' }}
      >
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ 
            background: 'linear-gradient(135deg, #0891b2 0%, #0e7490 100%)',
            boxShadow: '0 4px 12px rgba(8, 145, 178, 0.25)'
          }}
        >
          <FlaskConical className="w-5 h-5 text-white" />
        </div>
        <span className="hidden lg:block ml-3 font-semibold text-lg" style={{ color: '#0f172a' }}>AB Test</span>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-2 lg:p-4 space-y-1">
        {sidebarItems.map((item, idx) => {
          let isActive = false
          if (item.isDefault && currentPath === '/') {
            isActive = true
          } else if (item.href !== '/') {
            isActive = currentPath.startsWith(item.href)
          }
          
          return (
            <Link
              key={idx}
              href={item.href}
              className={`nav-item w-full flex items-center justify-center lg:justify-start p-3 rounded-xl ${
                isActive ? 'active' : ''
              }`}
              style={isActive ? {
                background: 'rgba(8, 145, 178, 0.12)',
                boxShadow: 'inset 3px 0 0 #0891b2'
              } : {}}
            >
              <item.icon 
                className="w-5 h-5" 
                style={{ color: isActive ? '#0891b2' : '#94a3b8' }} 
              />
              <span 
                className="hidden lg:block ml-3"
                style={{ color: isActive ? '#0891b2' : '#64748b' }}
              >
                {item.label}
              </span>
              {isActive && (
                <ChevronRight className="hidden lg:block w-4 h-4 ml-auto" style={{ color: '#0891b2' }} />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Bottom Section - Storage Info */}
      <div 
        className="p-2 lg:p-4"
        style={{ borderTop: '1px solid #f1f5f9' }}
      >
        <div className="hidden lg:block glass-card rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs" style={{ color: '#64748b' }}>数据存储</span>
            <span className="text-xs" style={{ color: '#0891b2' }}>Supabase</span>
          </div>
          <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: '#e2e8f0' }}>
            <div className="h-full w-1/3 rounded-full" style={{ background: '#0891b2' }} />
          </div>
          <p className="text-xs mt-2" style={{ color: '#94a3b8' }}>已用 32MB / 500MB</p>
        </div>
      </div>
    </aside>
  )
}
