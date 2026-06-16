import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Edit, Cloud, User, LogOut } from 'lucide-react'
import { useCloudStore } from '@/store/useCloudStore'
import { usePixelStore } from '@/store/usePixelStore'
import { useAuthStore } from '@/store/useAuthStore'
import type { CloudArtwork } from '@/types'
import SaveModal from '@/components/SaveModal'
import AuthModal from '@/components/AuthModal'
import { cn } from '@/lib/utils'

export default function MyWorks() {
  const navigate = useNavigate()
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [editingArtwork, setEditingArtwork] = useState<CloudArtwork | null>(null)

  const artworks = useCloudStore((s) => s.artworks)
  const isLoading = useCloudStore((s) => s.isLoading)
  const fetchArtworks = useCloudStore((s) => s.fetchArtworks)
  const deleteArtwork = useCloudStore((s) => s.deleteArtwork)

  const setGridSize = usePixelStore((s) => s.setGridSize)
  const showToast = usePixelStore((s) => s.showToast)
  const cells = usePixelStore((s) => s.cells)
  const gridSize = usePixelStore((s) => s.gridSize)

  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  useEffect(() => {
    if (user) {
      fetchArtworks(user.id)
    }
  }, [user, fetchArtworks])

  const handleOpenArtwork = (artwork: CloudArtwork) => {
    setGridSize(artwork.gridSize)
    usePixelStore.setState({
      cells: [...artwork.cells],
      past: [],
      future: [],
    })
    showToast(`已打开：${artwork.title}`)
    navigate('/')
  }

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm('确定要删除这幅作品吗？')) {
      const result = await deleteArtwork(id)
      showToast(result.message)
    }
  }

  const handleEdit = (artwork: CloudArtwork, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingArtwork(artwork)
    setShowSaveModal(true)
  }

  const handleSaveNew = () => {
    if (!user) {
      setShowAuth(true)
      return
    }
    setEditingArtwork(null)
    setShowSaveModal(true)
  }

  const handleLogout = () => {
    if (confirm('确定要退出登录吗？')) {
      logout()
      showToast('已退出登录')
      navigate('/')
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0a0a14] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">☁️</div>
          <h2 className="text-lg font-medium text-white/80 mb-2">登录后查看云端作品</h2>
          <p className="text-sm text-white/40 mb-6">登录账号即可在多设备间同步你的像素画</p>
          <button
            onClick={() => setShowAuth(true)}
            className="px-6 py-2 bg-gradient-to-r from-[#ff6b35] to-[#ff4757] text-white text-sm font-medium rounded-lg shadow-lg shadow-[#ff6b35]/20 hover:shadow-xl transition-all"
          >
            立即登录
          </button>
        </div>
        <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} defaultMode="login" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a14] text-white">
      <div className="scanline-overlay" />

      <header className="border-b border-white/[0.04] bg-[#0a0a14]/90 backdrop-blur-md relative z-10 sticky top-0">
        <div className="max-w-[1400px] mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="p-1.5 text-white/40 hover:text-white/80 hover:bg-white/[0.04] rounded-lg transition-colors"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="flex items-center gap-2">
              <Cloud size={18} className="text-[#00d4aa]" />
              <h1 className="font-pixel text-[10px] text-white tracking-wider">
                MY WORKS
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-white/[0.03] rounded-lg">
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center"
                style={{ backgroundColor: user.avatar }}
              >
                <User size={12} className="text-white" />
              </div>
              <span className="text-sm text-white/70">{user.username}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-white/40 hover:text-[#ff4757] hover:bg-[#ff4757]/10 rounded-lg transition-colors"
              title="退出登录"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 py-4 relative z-10">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-white/40">
            共 <span className="text-white/70">{artworks.length}</span> 幅作品
          </p>
          <button
            onClick={handleSaveNew}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-[#00d4aa] to-[#2ed573] text-white text-sm font-medium rounded-lg shadow-lg shadow-[#00d4aa]/20 hover:shadow-xl transition-all"
          >
            <Plus size={14} />
            保存当前画布
          </button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-[#00d4aa]/30 border-t-[#00d4aa] rounded-full animate-spin" />
          </div>
        ) : artworks.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-3">🎨</div>
            <p className="text-white/40 text-sm mb-4">还没有云端作品</p>
            <button
              onClick={handleSaveNew}
              className="px-4 py-2 bg-white/[0.06] text-white/70 text-sm rounded-lg hover:bg-white/[0.1] transition-colors"
            >
              保存第一幅作品
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {artworks.map((artwork) => (
              <div
                key={artwork.id}
                className="group bg-[#12121f] border border-white/[0.06] rounded-xl overflow-hidden hover:border-[#00d4aa]/30 transition-all cursor-pointer"
                onClick={() => handleOpenArtwork(artwork)}
              >
                <div className="relative aspect-square bg-[#1e1e30]">
                  <img
                    src={artwork.thumbnail}
                    alt={artwork.title}
                    className="w-full h-full object-contain p-3"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => handleEdit(artwork, e)}
                      className="p-1.5 bg-black/40 text-white/70 hover:bg-black/60 hover:text-white rounded-md backdrop-blur-sm transition-colors"
                      title="编辑"
                    >
                      <Edit size={12} />
                    </button>
                    <button
                      onClick={(e) => handleDelete(artwork.id, e)}
                      className="p-1.5 bg-black/40 text-white/70 hover:bg-[#ff4757]/80 hover:text-white rounded-md backdrop-blur-sm transition-colors"
                      title="删除"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/40 backdrop-blur-sm rounded-md text-[10px] text-white/70">
                    {artwork.gridSize}×{artwork.gridSize}
                  </div>
                </div>
                <div className="p-2.5">
                  <h3 className="text-sm font-medium text-white/90 truncate">
                    {artwork.title}
                  </h3>
                  <p className="text-[11px] text-white/40 mt-0.5">
                    {new Date(artwork.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <SaveModal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        existingArtwork={editingArtwork || undefined}
      />
    </div>
  )
}
