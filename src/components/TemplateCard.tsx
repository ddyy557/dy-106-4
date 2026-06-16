import { Download, Heart, User } from 'lucide-react'
import type { Template } from '@/types'
import { useTemplateStore } from '@/store/useTemplateStore'
import { cn } from '@/lib/utils'

interface TemplateCardProps {
  template: Template
  onUse: (template: Template) => void
}

export default function TemplateCard({ template, onUse }: TemplateCardProps) {
  const downloadTemplate = useTemplateStore((s) => s.downloadTemplate)
  const likeTemplate = useTemplateStore((s) => s.likeTemplate)
  const isDownloaded = useTemplateStore((s) => s.isDownloaded)
  const isLiked = useTemplateStore((s) => s.isLiked)

  const downloaded = isDownloaded(template.id)
  const liked = isLiked(template.id)

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await downloadTemplate(template.id)
  }

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await likeTemplate(template.id)
  }

  return (
    <div
      className="group bg-[#12121f] border border-white/[0.06] rounded-xl overflow-hidden hover:border-[#ff6b35]/30 transition-all duration-300 hover:shadow-xl hover:shadow-[#ff6b35]/5 cursor-pointer"
      onClick={() => onUse(template)}
    >
      <div className="relative aspect-square bg-[#1e1e30] overflow-hidden">
        <img
          src={template.thumbnail}
          alt={template.title}
          className="w-full h-full object-contain p-4"
          style={{ imageRendering: 'pixelated' }}
        />
        <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleLike}
            className={cn(
              'p-1.5 rounded-md backdrop-blur-sm transition-colors',
              liked
                ? 'bg-[#ff4757]/90 text-white'
                : 'bg-black/40 text-white/70 hover:bg-black/60 hover:text-white'
            )}
          >
            <Heart size={14} fill={liked ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={handleDownload}
            className={cn(
              'p-1.5 rounded-md backdrop-blur-sm transition-colors',
              downloaded
                ? 'bg-[#2ed573]/90 text-white'
                : 'bg-black/40 text-white/70 hover:bg-black/60 hover:text-white'
            )}
          >
            <Download size={14} />
          </button>
        </div>
        <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/40 backdrop-blur-sm rounded-md text-[10px] text-white/70">
          {template.gridSize}×{template.gridSize}
        </div>
      </div>

      <div className="p-3">
        <h3 className="text-sm font-medium text-white/90 truncate mb-1">
          {template.title}
        </h3>
        <p className="text-xs text-white/40 line-clamp-2 h-8 mb-2">
          {template.description}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center"
              style={{ backgroundColor: template.userAvatar }}
            >
              <User size={10} className="text-white" />
            </div>
            <span className="text-[11px] text-white/40 truncate max-w-[80px]">
              {template.username}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-white/40">
            <span className="flex items-center gap-0.5">
              <Download size={11} />
              {template.downloads}
            </span>
            <span className="flex items-center gap-0.5">
              <Heart size={11} />
              {template.likes}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
