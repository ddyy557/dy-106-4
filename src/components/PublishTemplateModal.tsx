import { useState, useEffect } from 'react'
import { X, Upload, Tag } from 'lucide-react'
import { useTemplateStore } from '@/store/useTemplateStore'
import { usePixelStore } from '@/store/usePixelStore'
import { useAuthStore } from '@/store/useAuthStore'
import { TEMPLATE_CATEGORIES } from '@/types'
import type { TemplateCategory } from '@/types'
import { cn } from '@/lib/utils'

interface PublishTemplateModalProps {
  isOpen: boolean
  onClose: () => void
  onPublished?: () => void
}

export default function PublishTemplateModal({
  isOpen,
  onClose,
  onPublished,
}: PublishTemplateModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<TemplateCategory>('other')
  const [tagsInput, setTagsInput] = useState('')
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState('')

  const publishTemplate = useTemplateStore((s) => s.publishTemplate)
  const gridSize = usePixelStore((s) => s.gridSize)
  const cells = usePixelStore((s) => s.cells)
  const showToast = usePixelStore((s) => s.showToast)
  const user = useAuthStore((s) => s.user)

  useEffect(() => {
    if (isOpen) {
      setTitle('')
      setDescription('')
      setCategory('other')
      setTagsInput('')
      setError('')
    }
  }, [isOpen])

  if (!isOpen || !user) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('请输入模板标题')
      return
    }

    const tags = tagsInput
      .split(/[,，\s]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0)

    setPublishing(true)
    setError('')

    try {
      const result = await publishTemplate(
        user,
        title.trim(),
        description.trim(),
        category,
        tags,
        gridSize,
        cells
      )
      if (result.success) {
        showToast('模板发布成功')
        onPublished?.()
        onClose()
      } else {
        setError(result.message)
      }
    } finally {
      setPublishing(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-[#12121f] border border-white/[0.06] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Upload size={18} className="text-[#a55eea]" />
              发布模板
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
              <label className="block text-xs text-white/50 mb-1.5">模板标题 *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="给你的模板起个名字"
                autoFocus
                maxLength={30}
                className="w-full px-3 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-lg text-white placeholder-white/20 text-sm focus:outline-none focus:border-[#a55eea]/40 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs text-white/50 mb-1.5">描述</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="简单介绍一下这个模板..."
                rows={3}
                maxLength={200}
                className="w-full px-3 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-lg text-white placeholder-white/20 text-sm focus:outline-none focus:border-[#a55eea]/40 transition-colors resize-none"
              />
            </div>

            <div>
              <label className="block text-xs text-white/50 mb-1.5">分类</label>
              <div className="grid grid-cols-3 gap-1.5">
                {TEMPLATE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={cn(
                      'flex flex-col items-center gap-1 py-2 px-2 rounded-lg text-xs transition-all',
                      category === cat.value
                        ? 'bg-[#a55eea]/20 text-[#a55eea] border border-[#a55eea]/30'
                        : 'bg-white/[0.03] text-white/50 border border-transparent hover:bg-white/[0.06]'
                    )}
                  >
                    <span className="text-base">{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/50 mb-1.5 flex items-center gap-1">
                <Tag size={12} />
                标签
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="用逗号或空格分隔，如：可爱, 简约"
                className="w-full px-3 py-2.5 bg-white/[0.03] border border-white/[0.06] rounded-lg text-white placeholder-white/20 text-sm focus:outline-none focus:border-[#a55eea]/40 transition-colors"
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
                <p className="text-[#a55eea]/70">发布后所有人都能看到</p>
              </div>
            </div>

            {error && (
              <div className="text-xs text-[#ff4757] bg-[#ff4757]/10 px-3 py-2 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={publishing}
              className="w-full py-2.5 bg-gradient-to-r from-[#a55eea] to-[#5352ed] text-white text-sm font-medium rounded-lg shadow-lg shadow-[#a55eea]/20 hover:shadow-xl hover:shadow-[#a55eea]/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {publishing ? '发布中...' : '发布到模板市场'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
