import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, TrendingUp, Clock, Download, ArrowLeft, Store } from 'lucide-react'
import { useTemplateStore } from '@/store/useTemplateStore'
import { usePixelStore } from '@/store/usePixelStore'
import { useAuthStore } from '@/store/useAuthStore'
import { TEMPLATE_CATEGORIES } from '@/types'
import type { Template, TemplateCategory } from '@/types'
import TemplateCard from '@/components/TemplateCard'
import AuthModal from '@/components/AuthModal'
import { cn } from '@/lib/utils'

export default function TemplateMarket() {
  const navigate = useNavigate()
  const [showAuth, setShowAuth] = useState(false)

  const templates = useTemplateStore((s) => s.templates)
  const isLoading = useTemplateStore((s) => s.isLoading)
  const category = useTemplateStore((s) => s.category)
  const searchQuery = useTemplateStore((s) => s.searchQuery)
  const sortBy = useTemplateStore((s) => s.sortBy)
  const fetchTemplates = useTemplateStore((s) => s.fetchTemplates)
  const setCategory = useTemplateStore((s) => s.setCategory)
  const setSearchQuery = useTemplateStore((s) => s.setSearchQuery)
  const setSortBy = useTemplateStore((s) => s.setSortBy)
  const getFilteredTemplates = useTemplateStore((s) => s.getFilteredTemplates)
  const getTopDownloaded = useTemplateStore((s) => s.getTopDownloaded)

  const setGridSize = usePixelStore((s) => s.setGridSize)
  const showToast = usePixelStore((s) => s.showToast)
  const user = useAuthStore((s) => s.user)

  const filtered = getFilteredTemplates()
  const topDownloaded = getTopDownloaded(5)

  useEffect(() => {
    fetchTemplates()
  }, [fetchTemplates])

  const handleUseTemplate = (template: Template) => {
    if (!user) {
      setShowAuth(true)
      return
    }
    setGridSize(template.gridSize)
    const cells = usePixelStore.getState().cells
    usePixelStore.setState({
      cells: [...template.cells],
      past: [],
      future: [],
    })
    showToast(`已导入模板：${template.title}`)
    navigate('/')
  }

  const allCategories = [{ value: 'all' as const, label: '全部', icon: '🎨' }, ...TEMPLATE_CATEGORIES]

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
              <Store size={18} className="text-[#ff6b35]" />
              <h1 className="font-pixel text-[10px] text-white tracking-wider">
                TEMPLATE MARKET
              </h1>
            </div>
          </div>

          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索模板、标签..."
                className="w-full pl-9 pr-3 py-1.5 bg-white/[0.03] border border-white/[0.06] rounded-lg text-sm text-white placeholder-white/20 focus:outline-none focus:border-[#ff6b35]/40 transition-colors"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 py-4 relative z-10">
        <div className="flex gap-4">
          <aside className="w-56 shrink-0 hidden lg:block">
            <div className="bg-[#12121f] border border-white/[0.04] rounded-xl p-4 sticky top-20">
              <h2 className="text-sm font-medium text-white/80 mb-3">分类</h2>
              <div className="space-y-1">
                {allCategories.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => setCategory(cat.value as TemplateCategory | 'all')}
                    className={cn(
                      'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all',
                      category === cat.value
                        ? 'bg-[#ff6b35]/15 text-[#ff6b35]'
                        : 'text-white/50 hover:text-white/70 hover:bg-white/[0.03]'
                    )}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-white/[0.06]">
                <h2 className="text-sm font-medium text-white/80 mb-3">排序</h2>
                <div className="space-y-1">
                  {[
                    { value: 'popular', label: '最热门', icon: TrendingUp },
                    { value: 'downloads', label: '下载最多', icon: Download },
                    { value: 'newest', label: '最新发布', icon: Clock },
                  ].map((item) => (
                    <button
                      key={item.value}
                      onClick={() => setSortBy(item.value as 'popular' | 'newest' | 'downloads')}
                      className={cn(
                        'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all',
                        sortBy === item.value
                          ? 'bg-[#ff6b35]/15 text-[#ff6b35]'
                          : 'text-white/50 hover:text-white/70 hover:bg-white/[0.03]'
                      )}
                    >
                      <item.icon size={14} />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/[0.06]">
                <h2 className="text-sm font-medium text-white/80 mb-3 flex items-center gap-1.5">
                  <TrendingUp size={14} className="text-[#ff6b35]" />
                  下载榜
                </h2>
                <div className="space-y-2">
                  {topDownloaded.map((tpl, idx) => (
                    <div
                      key={tpl.id}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/[0.03] cursor-pointer transition-colors"
                      onClick={() => handleUseTemplate(tpl)}
                    >
                      <span
                        className={cn(
                          'w-5 h-5 flex items-center justify-center text-[10px] font-bold rounded',
                          idx === 0 && 'bg-[#ffd700]/20 text-[#ffd700]',
                          idx === 1 && 'bg-[#c0c0c0]/20 text-[#c0c0c0]',
                          idx === 2 && 'bg-[#cd7f32]/20 text-[#cd7f32]',
                          idx > 2 && 'bg-white/[0.06] text-white/40'
                        )}
                      >
                        {idx + 1}
                      </span>
                      <img
                        src={tpl.thumbnail}
                        alt={tpl.title}
                        className="w-7 h-7 rounded object-contain bg-[#1e1e30] p-0.5"
                        style={{ imageRendering: 'pixelated' }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-white/70 truncate">{tpl.title}</p>
                        <p className="text-[10px] text-white/30">{tpl.downloads} 下载</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            <div className="lg:hidden flex gap-2 mb-4 overflow-x-auto pb-2">
              {allCategories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setCategory(cat.value as TemplateCategory | 'all')}
                  className={cn(
                    'shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs transition-all',
                    category === cat.value
                      ? 'bg-[#ff6b35] text-white'
                      : 'bg-white/[0.04] text-white/50'
                  )}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-8 h-8 border-2 border-[#ff6b35]/30 border-t-[#ff6b35] rounded-full animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-4xl mb-3">🔍</div>
                <p className="text-white/40 text-sm">没有找到相关模板</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {filtered.map((template) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    onUse={handleUseTemplate}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} defaultMode="login" />
    </div>
  )
}
