import { useState, useEffect } from 'react'
import { X, Save } from 'lucide-react'
import { useCloudStore } from '@/store/useCloudStore'
import { usePixelStore } from '@/store/usePixelStore'
import { useAuthStore } from '@/store/useAuthStore'
import type { CloudArtwork } from '@/types'

interface SaveModalProps {
  isOpen: boolean
  onClose: () => void
  existingArtwork?: CloudArtwork
  onSaved?: (artwork: CloudArtwork) => void
}

export default function SaveModal({ isOpen, onClose, existingArtwork, onSaved }: SaveModalProps) {
  const [title, setTitle] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const saveArtwork = useCloudStore((s) => s.saveArtwork)
  const gridSize = usePixelStore((s) => s.gridSize)
  const cells = usePixelStore((s) => s.cells)
  const showToast = usePixelStore((s) => s.showToast)
  const user = useAuthStore((s) => s.user)

  useEffect(() => {
    if (isOpen) {
      setTitle(existingArtwork?.title || '')
      setError('')
    }
  }, [isOpen, existingArtwork])

  if (!isOpen || !user) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('请输入作品标题')
      return
    }

    setSaving(true)
    setError('')

    try {
      const result = await saveArtwork(
        user,
        title.trim(),
        gridSize,
        cells,
        existingArtwork?.id
      )
      if (result.success && result.artwork) {
        showToast(result.message)
        onSaved?.(result.artwork)
        onClose()
      } else {
        setError(result.message)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-[#12121f] border border-white/[0.06] rounded-2xl shadow-2xl overflow-hidden">
        <div className="p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Save size={18} className="text-[#00d4aa]" />
              {existingArtwork ? '更新作品' : '保存到云端'}
            </h2>
            <button
              onClick={onClose}
              className="p-1 text-white/40 hover:text-white/70 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-white/50 mb-1.5">作品标题</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="给你的作品起个名字"
                autoFocus
                className="w-full px-3 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-lg text-white placeholder-white/20 text-sm focus:outline-none focus:border-[#00d4aa]/40 transition-colors"
              />
            </div>

            <div className="flex items-center gap-3 p-3 bg-white/[0.02] rounded-lg">
              <div className="w-16 h-16 bg-[#1e1e30] rounded-lg overflow-hidden flex-shrink-0">
                <canvas
                  ref={(canvas) => {
                    if (!canvas) return
                    const ctx = canvas.getContext('2d')!
                    const scale = 64 / gridSize
                    canvas.width = 64
                    canvas.height = 64
                    ctx.fillStyle = '#1e1e30'
                    ctx.fillRect(0, 0, 64, 64)
                    for (let i = 0; i < cells.length; i++) {
                      if (cells[i]) {
                        const row = Math.floor(i / gridSize)
                        const col = i % gridSize
                        ctx.fillStyle = cells[i]
                        ctx.fillRect(col * scale, row * scale, scale, scale)
                      }
                    }
                  }}
                  className="w-full h-full"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
              <div className="text-xs text-white/40">
                <p>尺寸：{gridSize}×{gridSize}</p>
                <p>像素数：{gridSize * gridSize}</p>
              </div>
            </div>

            {error && (
              <div className="text-xs text-[#ff4757] bg-[#ff4757]/10 px-3 py-2 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 bg-gradient-to-r from-[#00d4aa] to-[#2ed573] text-white text-sm font-medium rounded-lg shadow-lg shadow-[#00d4aa]/20 hover:shadow-xl hover:shadow-[#00d4aa]/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? '保存中...' : existingArtwork ? '更新' : '保存'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
