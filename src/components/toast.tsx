'use client'

import { useState, useEffect, createContext, useContext, useCallback } from 'react'
import { CheckCircle2, XCircle, AlertCircle, Info, X } from 'lucide-react'

type ToastType = 'success' | 'error' | 'warning' | 'info'

interface Toast {
  id: string
  message: string
  type: ToastType
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void
}

const ToastContext = createContext<ToastContextType | null>(null)

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now().toString()
    setToasts(prev => [...prev, { id, message, type }])
  }, [])

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div 
        className="fixed bottom-6 right-6 z-50 flex flex-col gap-3"
        style={{ maxWidth: '400px' }}
      >
        {toasts.map(toast => (
          <ToastItem 
            key={toast.id} 
            toast={toast} 
            onClose={() => removeToast(toast.id)} 
          />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000)
    return () => clearTimeout(timer)
  }, [onClose])

  const config = {
    success: { 
      icon: CheckCircle2, 
      bg: 'rgba(16, 185, 129, 0.1)', 
      border: 'rgba(16, 185, 129, 0.3)',
      color: '#10b981'
    },
    error: { 
      icon: XCircle, 
      bg: 'rgba(239, 68, 68, 0.1)', 
      border: 'rgba(239, 68, 68, 0.3)',
      color: '#ef4444'
    },
    warning: { 
      icon: AlertCircle, 
      bg: 'rgba(245, 158, 11, 0.1)', 
      border: 'rgba(245, 158, 11, 0.3)',
      color: '#f59e0b'
    },
    info: { 
      icon: Info, 
      bg: 'rgba(8, 145, 178, 0.1)', 
      border: 'rgba(8, 145, 178, 0.3)',
      color: '#0891b2'
    },
  }

  const { icon: Icon, bg, border, color } = config[toast.type]

  return (
    <div 
      className="flex items-center gap-3 p-4 rounded-xl shadow-lg animate-in slide-in-from-right"
      style={{ 
        background: bg, 
        border: `1px solid ${border}`,
      }}
    >
      <Icon className="w-5 h-5 shrink-0" style={{ color }} />
      <p className="text-sm flex-1" style={{ color: '#0f172a' }}>{toast.message}</p>
      <button 
        onClick={onClose}
        className="shrink-0 p-1 rounded hover:bg-black/5 transition-colors"
      >
        <X className="w-4 h-4" style={{ color: '#94a3b8' }} />
      </button>
    </div>
  )
}
