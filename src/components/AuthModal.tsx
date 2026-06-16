import { useState } from 'react'
import { X, User, Lock } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { cn } from '@/lib/utils'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  defaultMode?: 'login' | 'register'
}

export default function AuthModal({ isOpen, onClose, defaultMode = 'login' }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const login = useAuthStore((s) => s.login)
  const register = useAuthStore((s) => s.register)

  if (!isOpen) return null

  const resetForm = () => {
    setUsername('')
    setPassword('')
    setConfirmPassword('')
    setError('')
  }

  const handleModeSwitch = (newMode: 'login' | 'register') => {
    setMode(newMode)
    resetForm()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (mode === 'register') {
        if (password !== confirmPassword) {
          setError('两次密码输入不一致')
          setLoading(false)
          return
        }
        const result = await register(username, password)
        if (result.success) {
          onClose()
          resetForm()
        } else {
          setError(result.message)
        }
      } else {
        const result = await login(username, password)
        if (result.success) {
          onClose()
          resetForm()
        } else {
          setError(result.message)
        }
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-[#12121f] border border-white/[0.06] rounded-2xl shadow-2xl overflow-hidden">
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-[#ff6b35]/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-[#5352ed]/20 rounded-full blur-3xl" />

        <div className="relative p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-white">
              {mode === 'login' ? '登录账号' : '注册账号'}
            </h2>
            <button
              onClick={onClose}
              className="p-1 text-white/40 hover:text-white/70 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex gap-2 mb-6 bg-white/[0.03] p-1 rounded-lg">
            <button
              onClick={() => handleModeSwitch('login')}
              className={cn(
                'flex-1 py-2 text-sm font-medium rounded-md transition-all',
                mode === 'login'
                  ? 'bg-[#ff6b35] text-white shadow-md shadow-[#ff6b35]/20'
                  : 'text-white/40 hover:text-white/70'
              )}
            >
              登录
            </button>
            <button
              onClick={() => handleModeSwitch('register')}
              className={cn(
                'flex-1 py-2 text-sm font-medium rounded-md transition-all',
                mode === 'register'
                  ? 'bg-[#ff6b35] text-white shadow-md shadow-[#ff6b35]/20'
                  : 'text-white/40 hover:text-white/70'
              )}
            >
              注册
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-white/50 mb-1.5">用户名</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入用户名"
                  className="w-full pl-9 pr-3 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-lg text-white placeholder-white/20 text-sm focus:outline-none focus:border-[#ff6b35]/40 focus:bg-white/[0.05] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/50 mb-1.5">密码</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full pl-9 pr-3 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-lg text-white placeholder-white/20 text-sm focus:outline-none focus:border-[#ff6b35]/40 focus:bg-white/[0.05] transition-colors"
                />
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs text-white/50 mb-1.5">确认密码</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="请再次输入密码"
                    className="w-full pl-9 pr-3 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-lg text-white placeholder-white/20 text-sm focus:outline-none focus:border-[#ff6b35]/40 focus:bg-white/[0.05] transition-colors"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="text-xs text-[#ff4757] bg-[#ff4757]/10 px-3 py-2 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-gradient-to-r from-[#ff6b35] to-[#ff4757] text-white text-sm font-medium rounded-lg shadow-lg shadow-[#ff6b35]/20 hover:shadow-xl hover:shadow-[#ff6b35]/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '处理中...' : mode === 'login' ? '登录' : '注册'}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-white/30">
            {mode === 'login' ? '还没有账号？' : '已有账号？'}
            <button
              onClick={() => handleModeSwitch(mode === 'login' ? 'register' : 'login')}
              className="ml-1 text-[#ff6b35] hover:text-[#ff8c5a] transition-colors"
            >
              {mode === 'login' ? '立即注册' : '去登录'}
            </button>
          </p>

          <div className="mt-6 pt-4 border-t border-white/[0.06]">
            <p className="text-[10px] text-white/20 text-center">
              登录后可同步画作到云端、发布模板到市场
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
