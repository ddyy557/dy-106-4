import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Undo2, Redo2, Download, Save, FolderOpen,
  Trash2, Grid3x3, Grid2x2, LayoutGrid,
  Cloud, Upload, Store, User
} from 'lucide-react'
import { usePixelStore, type GridSize } from '@/store/usePixelStore'
import { useAuthStore } from '@/store/useAuthStore'
import SaveModal from '@/components/SaveModal'
import PublishTemplateModal from '@/components/PublishTemplateModal'
import AuthModal from '@/components/AuthModal'
import { cn } from '@/lib/utils'

const GRID_SIZES: { size: GridSize; label: string; icon: React.ReactNode }[] = [
  { size: 16, label: '16×16', icon: <Grid2x2 size={12} /> },
  { size: 32, label: '32×32', icon: <Grid3x3 size={12} /> },
  { size: 64, label: '64×64', icon: <LayoutGrid size={12} /> },
]

export default function ActionBar() {
  const navigate = useNavigate()
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [showPublishModal, setShowPublishModal] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  const gridSize = usePixelStore((s) => s.gridSize)
  const setGridSize = usePixelStore((s) => s.setGridSize)
  const showGrid = usePixelStore((s) => s.showGrid)
  const toggleGrid = usePixelStore((s) => s.toggleGrid)
  const undo = usePixelStore((s) => s.undo)
  const redo = usePixelStore((s) => s.redo)
  const clearCanvas = usePixelStore((s) => s.clearCanvas)
  const saveToLocal = usePixelStore((s) => s.saveToLocal)
  const loadFromLocal = usePixelStore((s) => s.loadFromLocal)
  const exportImage = usePixelStore((s) => s.exportImage)
  const past = usePixelStore((s) => s.past)
  const future = usePixelStore((s) => s.future)

  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const showToast = usePixelStore((s) => s.showToast)

  const handleCloudSave = () => {
    if (!user) {
      setShowAuth(true)
      return
    }
    setShowSaveModal(true)
  }

  const handlePublish = () => {
    if (!user) {
      setShowAuth(true)
      return
    }
    setShowPublishModal(true)
  }

  const handleLogout = () => {
    logout()
    setShowUserMenu(false)
    showToast('已退出登录')
  }

  return (
    <>
      <div className="flex items-center gap-1 flex-wrap">
        <div className="flex items-center gap-0.5 bg-white/[0.03] border border-white/[0.06] rounded-lg p-0.5">
          {GRID_SIZES.map(({ size, label, icon }) => (
            <button
              key={size}
              onClick={() => setGridSize(size)}
              className={`
                flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-all duration-200
                ${gridSize === size
                  ? 'bg-[#ff6b35] text-white shadow-md shadow-[#ff6b35]/20'
                  : 'text-white/40 hover:text-white/70 hover:bg-white/[0.04]'
                }
              `}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>

        <div className="w-px h-5 bg-white/[0.06] mx-0.5" />

        <div className="flex items-center gap-0.5">
          <button
            onClick={undo}
            disabled={past.length === 0}
            className="p-1.5 rounded-md text-white/40 hover:text-white/80 hover:bg-white/[0.04]
              disabled:opacity-20 disabled:cursor-not-allowed transition-all duration-150"
            title="撤销 (Ctrl+Z)"
          >
            <Undo2 size={16} />
          </button>
          <button
            onClick={redo}
            disabled={future.length === 0}
            className="p-1.5 rounded-md text-white/40 hover:text-white/80 hover:bg-white/[0.04]
              disabled:opacity-20 disabled:cursor-not-allowed transition-all duration-150"
            title="重做 (Ctrl+Shift+Z)"
          >
            <Redo2 size={16} />
          </button>
        </div>

        <div className="w-px h-5 bg-white/[0.06] mx-0.5" />

        <button
          onClick={toggleGrid}
          className={`
            p-1.5 rounded-md transition-all duration-150
            ${showGrid
              ? 'text-[#00d4aa] bg-[#00d4aa]/10 shadow-sm shadow-[#00d4aa]/10'
              : 'text-white/40 hover:text-white/70 hover:bg-white/[0.04]'}
          `}
          title={showGrid ? '隐藏网格线' : '显示网格线'}
        >
          <Grid3x3 size={16} />
        </button>

        <div className="w-px h-5 bg-white/[0.06] mx-0.5 hidden sm:block" />

        <div className="hidden sm:flex items-center gap-0.5">
          <button
            onClick={saveToLocal}
            className="flex items-center gap-1 px-2 py-1 rounded-md text-white/45
              hover:text-white/80 hover:bg-white/[0.04] transition-all duration-150 text-[11px]"
            title="保存到浏览器本地"
          >
            <Save size={13} />
            <span>本地</span>
          </button>

          <button
            onClick={loadFromLocal}
            className="flex items-center gap-1 px-2 py-1 rounded-md text-white/45
              hover:text-white/80 hover:bg-white/[0.04] transition-all duration-150 text-[11px]"
            title="加载本地存档"
          >
            <FolderOpen size={13} />
            <span>加载</span>
          </button>
        </div>

        <button
          onClick={handleCloudSave}
          className={cn(
            'flex items-center gap-1 px-2 py-1 rounded-md transition-all duration-150 text-[11px]',
            user
              ? 'text-[#00d4aa] bg-[#00d4aa]/10 hover:bg-[#00d4aa]/20'
              : 'text-white/45 hover:text-[#00d4aa] hover:bg-[#00d4aa]/10'
          )}
          title="保存到云端"
        >
          <Cloud size={13} />
          <span className="hidden sm:inline">云端</span>
        </button>

        <button
          onClick={handlePublish}
          className={cn(
            'flex items-center gap-1 px-2 py-1 rounded-md transition-all duration-150 text-[11px]',
            user
              ? 'text-[#a55eea] bg-[#a55eea]/10 hover:bg-[#a55eea]/20'
              : 'text-white/45 hover:text-[#a55eea] hover:bg-[#a55eea]/10'
          )}
          title="发布到模板市场"
        >
          <Upload size={13} />
          <span className="hidden md:inline">发布</span>
        </button>

        <div className="w-px h-5 bg-white/[0.06] mx-0.5" />

        <button
          onClick={clearCanvas}
          className="flex items-center gap-1 px-2 py-1 rounded-md text-white/45
            hover:text-[#ff4757] hover:bg-[#ff4757]/10 transition-all duration-150 text-[11px]"
          title="清空画布"
        >
          <Trash2 size={13} />
          <span className="hidden sm:inline">清空</span>
        </button>

        <button
          onClick={exportImage}
          className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#ff6b35]/10
            text-[#ff6b35] hover:bg-[#ff6b35]/20 transition-all duration-150 text-[11px] font-medium
            border border-[#ff6b35]/20"
          title="导出为PNG图片"
        >
          <Download size={13} />
          <span className="hidden sm:inline">导出</span>
        </button>

        <div className="w-px h-5 bg-white/[0.06] mx-0.5 hidden md:block" />

        <button
          onClick={() => navigate('/templates')}
          className="flex items-center gap-1 px-2 py-1 rounded-md text-white/45
            hover:text-white/80 hover:bg-white/[0.04] transition-all duration-150 text-[11px]"
          title="模板市场"
        >
          <Store size={13} />
          <span className="hidden lg:inline">市场</span>
        </button>

        <div className="relative">
          {user ? (
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-lg hover:bg-white/[0.04] transition-colors"
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center"
                style={{ backgroundColor: user.avatar }}
              >
                <User size={12} className="text-white" />
              </div>
              <span className="hidden md:inline text-[11px] text-white/60">{user.username}</span>
            </button>
          ) : (
            <button
              onClick={() => setShowAuth(true)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.06]
                text-white/60 hover:bg-white/[0.1] hover:text-white/80 transition-all text-[11px]"
            >
              <User size={13} />
              <span className="hidden md:inline">登录</span>
            </button>
          )}

          {showUserMenu && user && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowUserMenu(false)}
              />
              <div className="absolute right-0 top-full mt-1.5 w-40 bg-[#12121f] border border-white/[0.06] rounded-xl shadow-xl z-50 overflow-hidden">
                <button
                  onClick={() => {
                    setShowUserMenu(false)
                    navigate('/my-works')
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-left text-[12px] text-white/60 hover:bg-white/[0.04] hover:text-white/80 transition-colors"
                >
                  <Cloud size={14} />
                  我的作品
                </button>
                <button
                  onClick={() => {
                    setShowUserMenu(false)
                    navigate('/templates')
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-left text-[12px] text-white/60 hover:bg-white/[0.04] hover:text-white/80 transition-colors"
                >
                  <Store size={14} />
                  模板市场
                </button>
                <div className="border-t border-white/[0.06]" />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-left text-[12px] text-[#ff4757]/70 hover:bg-[#ff4757]/10 hover:text-[#ff4757] transition-colors"
                >
                  退出登录
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <SaveModal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
      />

      <PublishTemplateModal
        isOpen={showPublishModal}
        onClose={() => setShowPublishModal(false)}
      />

      <AuthModal
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
        defaultMode="login"
      />
    </>
  )
}
