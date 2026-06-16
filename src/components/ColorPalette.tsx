import { usePixelStore, PRESET_COLORS } from '@/store/usePixelStore'

export default function ColorPalette() {
  const currentColor = usePixelStore((s) => s.currentColor)
  const setColor = usePixelStore((s) => s.setColor)
  const recentColors = usePixelStore((s) => s.recentColors)

  return (
    <div className="flex flex-col gap-4 min-w-[200px]">
      <div>
        <div className="text-[8px] font-pixel text-[#ff6b35]/60 tracking-wider mb-2.5">
          PALETTE
        </div>
        <div className="grid grid-cols-8 gap-[3px]">
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => setColor(color)}
              className={`
                w-[22px] h-[22px] rounded-[3px] transition-all duration-150 border
                ${currentColor === color
                  ? 'border-white scale-125 shadow-lg shadow-white/15 z-10'
                  : 'border-white/[0.06] hover:scale-110 hover:border-white/25 hover:z-10'
                }
              `}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="text-[8px] font-pixel text-[#ff6b35]/60 tracking-wider mb-2.5">
          CUSTOM
        </div>
        <div className="flex items-center gap-2">
          <div className="relative group">
            <input
              type="color"
              value={currentColor}
              onChange={(e) => setColor(e.target.value)}
              className="w-9 h-8 rounded cursor-pointer border border-white/[0.08] bg-transparent
                hover:border-[#ff6b35]/40 transition-colors"
            />
          </div>
          <span className="text-[11px] text-white/40 font-mono tracking-tight">{currentColor}</span>
        </div>
      </div>

      {recentColors.length > 1 && (
        <div>
          <div className="text-[8px] font-pixel text-[#ff6b35]/60 tracking-wider mb-2.5">
            RECENT
          </div>
          <div className="flex flex-wrap gap-[3px]">
            {recentColors.map((color) => (
              <button
                key={color}
                onClick={() => setColor(color)}
                className={`
                  w-[18px] h-[18px] rounded-[2px] transition-all duration-150 border
                  ${currentColor === color
                    ? 'border-white scale-110'
                    : 'border-white/[0.04] hover:scale-105 hover:border-white/20'
                  }
                `}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-1 pt-3 border-t border-white/[0.04]">
        <div className="text-[8px] font-pixel text-[#ff6b35]/60 tracking-wider mb-2.5">
          CURRENT
        </div>
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-lg border-2 border-white/15 shadow-inner transition-colors duration-200"
            style={{ backgroundColor: currentColor }}
          />
          <div className="text-[11px] text-white/35 leading-relaxed">
            <div className="font-mono">{currentColor}</div>
            <div className="text-[9px] text-white/20 mt-0.5">点击取色器自定义</div>
          </div>
        </div>
      </div>
    </div>
  )
}
