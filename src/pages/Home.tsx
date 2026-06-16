import { useEffect, useCallback } from 'react'
import PixelCanvas from '@/components/PixelCanvas'
import ToolBar from '@/components/ToolBar'
import ColorPalette from '@/components/ColorPalette'
import ActionBar from '@/components/ActionBar'
import { usePixelStore } from '@/store/usePixelStore'

export default function Home() {
  const loadFromLocal = usePixelStore((s) => s.loadFromLocal)
  const currentTool = usePixelStore((s) => s.currentTool)
  const undo = usePixelStore((s) => s.undo)
  const redo = usePixelStore((s) => s.redo)
  const setTool = usePixelStore((s) => s.setTool)
  const toastMessage = usePixelStore((s) => s.toastMessage)
  const gridSize = usePixelStore((s) => s.gridSize)

  useEffect(() => {
    loadFromLocal()
  }, [loadFromLocal])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
      e.preventDefault()
      if (e.shiftKey) {
        redo()
      } else {
        undo()
      }
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'y') {
      e.preventDefault()
      redo()
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey) {
      if (e.key === 'b' || e.key === 'B') setTool('brush')
      if (e.key === 'e' || e.key === 'E') setTool('eraser')
      if (e.key === 'g' || e.key === 'G') setTool('bucket')
    }
  }, [undo, redo, setTool])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  const toolLabel = currentTool === 'brush' ? '画笔' : currentTool === 'eraser' ? '橡皮擦' : '油漆桶'

  return (
    <div className="min-h-screen bg-[#0a0a14] text-white flex flex-col">
      <div className="scanline-overlay" />

      <header className="border-b border-white/[0.04] bg-[#0a0a14]/90 backdrop-blur-md relative z-10">
        <div className="max-w-[1400px] mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="pixel-float w-8 h-8 rounded-lg bg-gradient-to-br from-[#ff6b35] to-[#ff4757] flex items-center justify-center shadow-lg shadow-[#ff6b35]/20">
              <span className="font-pixel text-white text-[8px]">P</span>
            </div>
            <div>
              <h1 className="font-pixel text-[10px] text-white tracking-wider">
                PIXEL STUDIO
              </h1>
              <p className="text-[9px] text-white/20 tracking-wide">像素画创作板 · {gridSize}×{gridSize}</p>
            </div>
          </div>
          <ActionBar />
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row items-start justify-center gap-3 p-3 max-w-[1400px] mx-auto w-full relative z-10">
        <aside className="flex lg:flex-col items-center lg:items-start gap-2 order-2 lg:order-1 lg:pt-6">
          <div className="bg-[#12121f] border border-white/[0.04] rounded-xl p-2.5 shadow-lg shadow-black/20">
            <ToolBar />
          </div>
          <div className="hidden lg:block text-center mt-1">
            <span className="text-[8px] font-pixel text-white/15 tracking-wider">
              {toolLabel}
            </span>
          </div>
        </aside>

        <div className="flex-1 flex items-center justify-center order-1 lg:order-2 w-full">
          <PixelCanvas />
        </div>

        <aside className="order-3 lg:pt-6">
          <div className="bg-[#12121f] border border-white/[0.04] rounded-xl p-3.5 shadow-lg shadow-black/20">
            <ColorPalette />
          </div>
        </aside>
      </main>

      <footer className="border-t border-white/[0.03] py-2 text-center relative z-10">
        <span className="text-[8px] font-pixel text-white/10 tracking-widest">
          PIXEL STUDIO · B/E/G 切换工具 · CTRL+Z/Y 撤销重做
        </span>
      </footer>

      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 toast-enter">
          <div className="px-4 py-2 bg-[#1a1a2e] border border-[#ff6b35]/30 rounded-lg shadow-xl shadow-black/40">
            <span className="text-sm text-white/90 font-medium">{toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  )
}
