import { Paintbrush, Eraser, PaintBucket } from 'lucide-react'
import { usePixelStore, type ToolType } from '@/store/usePixelStore'

const tools: { type: ToolType; icon: React.ReactNode; label: string; shortcut: string }[] = [
  { type: 'brush', icon: <Paintbrush size={18} />, label: '画笔', shortcut: 'B' },
  { type: 'eraser', icon: <Eraser size={18} />, label: '橡皮擦', shortcut: 'E' },
  { type: 'bucket', icon: <PaintBucket size={18} />, label: '油漆桶', shortcut: 'G' },
]

export default function ToolBar() {
  const currentTool = usePixelStore((s) => s.currentTool)
  const setTool = usePixelStore((s) => s.setTool)

  return (
    <div className="flex flex-row lg:flex-col gap-1.5">
      {tools.map(({ type, icon, label, shortcut }) => (
        <button
          key={type}
          onClick={() => setTool(type)}
          className={`
            group relative flex items-center justify-center w-10 h-10 rounded-lg
            transition-all duration-200 border
            ${currentTool === type
              ? 'bg-[#ff6b35] text-white border-[#ff6b35]/50 shadow-lg shadow-[#ff6b35]/25 scale-105 tool-active'
              : 'bg-white/[0.03] text-white/50 border-white/[0.06] hover:bg-white/[0.08] hover:text-white/80 hover:border-white/10'
            }
          `}
          title={`${label} (${shortcut})`}
        >
          {icon}
          <span className="absolute left-full ml-2 px-2 py-1 bg-[#1a1a2e] border border-white/10 text-white text-[10px] rounded
            opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none
            hidden lg:block z-50 shadow-lg">
            {label} <span className="text-white/30 ml-1">{shortcut}</span>
          </span>
          <span className="absolute top-full mt-2 px-2 py-1 bg-[#1a1a2e] border border-white/10 text-white text-[10px] rounded
            opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none
            lg:hidden z-50 shadow-lg">
            {label} <span className="text-white/30 ml-1">{shortcut}</span>
          </span>
        </button>
      ))}

      <div className="hidden lg:block w-full h-px bg-white/[0.06] my-1" />
      <div className="hidden lg:block text-center">
        <span className="text-[8px] font-pixel text-[#ff6b35]/60 tracking-wider">
          {currentTool === 'brush' && 'BRUSH'}
          {currentTool === 'eraser' && 'ERASE'}
          {currentTool === 'bucket' && 'FILL'}
        </span>
      </div>
    </div>
  )
}
