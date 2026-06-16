import { create } from 'zustand'
import type { Template, TemplateCategory, User } from '@/types'
import type { GridSize } from '@/store/usePixelStore'
import { generateThumbnail, generateId } from '@/lib/thumbnail'
import { TEMPLATE_CATEGORIES } from '@/types'

const TEMPLATES_KEY = 'pixel-studio-templates'
const DOWNLOADED_KEY = 'pixel-studio-downloaded-templates'
const LIKED_KEY = 'pixel-studio-liked-templates'

interface TemplateStore {
  templates: Template[]
  isLoading: boolean
  category: TemplateCategory | 'all'
  searchQuery: string
  sortBy: 'popular' | 'newest' | 'downloads'

  setCategory: (cat: TemplateCategory | 'all') => void
  setSearchQuery: (q: string) => void
  setSortBy: (sort: 'popular' | 'newest' | 'downloads') => void
  fetchTemplates: () => Promise<void>
  publishTemplate: (
    user: User,
    title: string,
    description: string,
    category: TemplateCategory,
    tags: string[],
    gridSize: GridSize,
    cells: string[]
  ) => Promise<{ success: boolean; message: string; template?: Template }>
  downloadTemplate: (id: string) => Promise<{ success: boolean; message: string }>
  likeTemplate: (id: string) => Promise<{ success: boolean; message: string }>
  getFilteredTemplates: () => Template[]
  getTopDownloaded: (limit?: number) => Template[]
  isDownloaded: (id: string) => boolean
  isLiked: (id: string) => boolean
}

function createSimpleCells(pattern: string[], gridSize: number): string[] {
  const cells: string[] = []
  for (let i = 0; i < gridSize * gridSize; i++) {
    const row = Math.floor(i / gridSize)
    const col = i % gridSize
    if (row < pattern.length && col < pattern[row].length) {
      const char = pattern[row][col]
      if (char === '#') {
        cells.push('#ffffff')
      } else if (char === 'r') {
        cells.push('#ff4757')
      } else if (char === 'o') {
        cells.push('#ff6b35')
      } else if (char === 'y') {
        cells.push('#ffdd59')
      } else if (char === 'g') {
        cells.push('#2ed573')
      } else if (char === 'b') {
        cells.push('#1e90ff')
      } else if (char === 'p') {
        cells.push('#a55eea')
      } else if (char === 'k') {
        cells.push('#000000')
      } else {
        cells.push('')
      }
    } else {
      cells.push('')
    }
  }
  return cells
}

function generateMockTemplates(): Template[] {
  const avatarPattern = [
    '................',
    '....rrrrrr......',
    '...rrrrrrrr.....',
    '..rrwwrrwwrr....',
    '..rrkkrrkkrr....',
    '..rrrrrrrrrr....',
    '...rrrooorr.....',
    '....rrrrrr......',
    '.....oooo.......',
    '................',
    '...gggggggg.....',
    '..gggggggggg....',
    '..gggggggggg....',
    '...gggggggg.....',
    '................',
    '................',
  ]
  const emojiHappy = [
    '................',
    '....yyyyyy......',
    '...yyyyyyyy.....',
    '..yywwyywwyy....',
    '..yykkyykkyy....',
    '..yyyyyyyyyy....',
    '...yyoooyyy.....',
    '....yyyyyy......',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ]
  const gameCoin = [
    '................',
    '.....yyyyy......',
    '....yyyyyyy.....',
    '...yyyooyyy.....',
    '...yyoyoyyy.....',
    '...yyooyyyy.....',
    '...yyyyyyyy.....',
    '....yyyyyyy.....',
    '.....yyyyy......',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ]
  const iconHeart = [
    '................',
    '...rr....rr.....',
    '..rrrr..rrrr....',
    '.rrrrrrrrrrrr...',
    '.rrrrrrrrrrrr...',
    '.rrrrrrrrrrrr...',
    '..rrrrrrrrrr....',
    '...rrrrrrrr.....',
    '....rrrrrr......',
    '.....rrrr.......',
    '......rr........',
    '................',
    '................',
    '................',
    '................',
    '................',
  ]
  const bgStarry = [
    '................',
    '..w.....w....w..',
    '...w........w...',
    '........w.......',
    '.w.........w....',
    '....w...........',
    '.......w....w...',
    '..w.............',
    '...........w....',
    '....w...w.......',
    '.........w......',
    '.w..............',
    '......w.........',
    '...w........w...',
    '........w.......',
    '................',
  ]
  const emojiSad = [
    '................',
    '....bbbbbb......',
    '...bbbbbbbb.....',
    '..bbwwbbwwbb....',
    '..bbkkbbkkbb....',
    '..bbbbbbbbbb....',
    '....bbbbbb......',
    '...bbooobb......',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ]
  const gameSword = [
    '.......ss.......',
    '......ssss......',
    '.......ss.......',
    '.......ss.......',
    '.......ss.......',
    '.......ss.......',
    '.......ss.......',
    '.....yyssyy.....',
    '....yyyyyyyy....',
    '.....yy..yy.....',
    '.......bb.......',
    '......bbbb......',
    '.......bb.......',
    '................',
    '................',
    '................',
  ]
  const iconStar = [
    '................',
    '.......y........',
    '......yyy.......',
    '......yyy.......',
    '..yyyyyyyyyyy...',
    '...yyyyyyyyy....',
    '....yyyyyyy.....',
    '...yyyyyyyyy....',
    '..yyy.....yyy...',
    '.yy........yy...',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ]

  const templates: Template[] = [
    {
      id: 'mock-1',
      userId: 'user-1',
      username: '像素达人',
      userAvatar: '#ff6b35',
      title: '可爱小人头像',
      description: '一个简单可爱的像素小人头像，适合做个人头像',
      category: 'avatar',
      tags: ['可爱', '人物', '简约'],
      gridSize: 16 as GridSize,
      cells: createSimpleCells(avatarPattern, 16),
      thumbnail: '',
      downloads: 328,
      likes: 156,
      createdAt: Date.now() - 86400000 * 5,
    },
    {
      id: 'mock-2',
      userId: 'user-2',
      username: '表情控',
      userAvatar: '#ffdd59',
      title: '开心笑脸',
      description: '经典黄色笑脸表情，传递好心情',
      category: 'emoji',
      tags: ['开心', '笑脸', '经典'],
      gridSize: 16 as GridSize,
      cells: createSimpleCells(emojiHappy, 16),
      thumbnail: '',
      downloads: 512,
      likes: 289,
      createdAt: Date.now() - 86400000 * 3,
    },
    {
      id: 'mock-3',
      userId: 'user-3',
      username: '游戏设计师',
      userAvatar: '#2ed573',
      title: '金币素材',
      description: '像素风金币图标，适合游戏UI使用',
      category: 'game',
      tags: ['金币', '道具', 'UI'],
      gridSize: 16 as GridSize,
      cells: createSimpleCells(gameCoin, 16),
      thumbnail: '',
      downloads: 892,
      likes: 445,
      createdAt: Date.now() - 86400000 * 10,
    },
    {
      id: 'mock-4',
      userId: 'user-1',
      username: '像素达人',
      userAvatar: '#ff6b35',
      title: '爱心图标',
      description: '红色爱心，可用于收藏、喜欢等按钮',
      category: 'icon',
      tags: ['爱心', '红色', '按钮'],
      gridSize: 16 as GridSize,
      cells: createSimpleCells(iconHeart, 16),
      thumbnail: '',
      downloads: 667,
      likes: 312,
      createdAt: Date.now() - 86400000 * 7,
    },
    {
      id: 'mock-5',
      userId: 'user-4',
      username: '星空画师',
      userAvatar: '#5352ed',
      title: '星空背景',
      description: '简约星空像素画，可作背景素材',
      category: 'background',
      tags: ['星空', '背景', '简约'],
      gridSize: 16 as GridSize,
      cells: createSimpleCells(bgStarry, 16),
      thumbnail: '',
      downloads: 234,
      likes: 98,
      createdAt: Date.now() - 86400000 * 2,
    },
    {
      id: 'mock-6',
      userId: 'user-2',
      username: '表情控',
      userAvatar: '#ffdd59',
      title: '难过蓝脸',
      description: '忧郁的蓝色表情，表示悲伤或难过',
      category: 'emoji',
      tags: ['难过', '蓝色', '表情'],
      gridSize: 16 as GridSize,
      cells: createSimpleCells(emojiSad, 16),
      thumbnail: '',
      downloads: 178,
      likes: 67,
      createdAt: Date.now() - 86400000 * 1,
    },
    {
      id: 'mock-7',
      userId: 'user-3',
      username: '游戏设计师',
      userAvatar: '#2ed573',
      title: '像素宝剑',
      description: '一把像素风格的宝剑，游戏武器素材',
      category: 'game',
      tags: ['武器', '剑', '装备'],
      gridSize: 16 as GridSize,
      cells: createSimpleCells(gameSword, 16),
      thumbnail: '',
      downloads: 445,
      likes: 203,
      createdAt: Date.now() - 86400000 * 8,
    },
    {
      id: 'mock-8',
      userId: 'user-5',
      username: '图标达人',
      userAvatar: '#a55eea',
      title: '星星图标',
      description: '黄色五角星，用于评分或收藏',
      category: 'icon',
      tags: ['星星', '评分', '收藏'],
      gridSize: 16 as GridSize,
      cells: createSimpleCells(iconStar, 16),
      thumbnail: '',
      downloads: 567,
      likes: 278,
      createdAt: Date.now() - 86400000 * 6,
    },
  ]

  return templates.map((t) => ({
    ...t,
    thumbnail: generateThumbnail(t.cells, t.gridSize),
  }))
}

function getAllTemplates(): Template[] {
  try {
    const raw = localStorage.getItem(TEMPLATES_KEY)
    if (!raw) {
      const mock = generateMockTemplates()
      localStorage.setItem(TEMPLATES_KEY, JSON.stringify(mock))
      return mock
    }
    const templates = JSON.parse(raw) as Template[]
    const hasEmptyThumb = templates.some((t) => !t.thumbnail)
    if (hasEmptyThumb) {
      const filled = templates.map((t) => ({
        ...t,
        thumbnail: t.thumbnail || generateThumbnail(t.cells, t.gridSize),
      }))
      localStorage.setItem(TEMPLATES_KEY, JSON.stringify(filled))
      return filled
    }
    return templates
  } catch {
    const mock = generateMockTemplates()
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(mock))
    return mock
  }
}

function saveAllTemplates(templates: Template[]) {
  localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates))
}

function getDownloadedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(DOWNLOADED_KEY)
    if (!raw) return new Set()
    return new Set(JSON.parse(raw) as string[])
  } catch {
    return new Set()
  }
}

function saveDownloadedIds(ids: Set<string>) {
  localStorage.setItem(DOWNLOADED_KEY, JSON.stringify(Array.from(ids)))
}

function getLikedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(LIKED_KEY)
    if (!raw) return new Set()
    return new Set(JSON.parse(raw) as string[])
  } catch {
    return new Set()
  }
}

function saveLikedIds(ids: Set<string>) {
  localStorage.setItem(LIKED_KEY, JSON.stringify(Array.from(ids)))
}

export const useTemplateStore = create<TemplateStore>((set, get) => ({
  templates: [],
  isLoading: false,
  category: 'all',
  searchQuery: '',
  sortBy: 'popular',

  setCategory: (cat) => set({ category: cat }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setSortBy: (sort) => set({ sortBy: sort }),

  fetchTemplates: async () => {
    set({ isLoading: true })
    await new Promise((r) => setTimeout(r, 400))
    const templates = getAllTemplates()
    set({ templates, isLoading: false })
  },

  publishTemplate: async (user, title, description, category, tags, gridSize, cells) => {
    await new Promise((r) => setTimeout(r, 500))
    if (!title.trim()) {
      return { success: false, message: '请输入标题' }
    }
    const all = getAllTemplates()
    const thumbnail = generateThumbnail(cells, gridSize)
    const template: Template = {
      id: generateId(),
      userId: user.id,
      username: user.username,
      userAvatar: user.avatar,
      title: title.trim(),
      description: description.trim(),
      category,
      tags,
      gridSize,
      cells,
      thumbnail,
      downloads: 0,
      likes: 0,
      createdAt: Date.now(),
    }
    all.unshift(template)
    saveAllTemplates(all)
    set({ templates: all })
    return { success: true, message: '发布成功', template }
  },

  downloadTemplate: async (id) => {
    await new Promise((r) => setTimeout(r, 300))
    const all = getAllTemplates()
    const idx = all.findIndex((t) => t.id === id)
    if (idx === -1) {
      return { success: false, message: '模板不存在' }
    }
    all[idx] = { ...all[idx], downloads: all[idx].downloads + 1 }
    saveAllTemplates(all)
    set({ templates: all })

    const downloaded = getDownloadedIds()
    downloaded.add(id)
    saveDownloadedIds(downloaded)

    return { success: true, message: '下载成功' }
  },

  likeTemplate: async (id) => {
    await new Promise((r) => setTimeout(r, 200))
    const all = getAllTemplates()
    const idx = all.findIndex((t) => t.id === id)
    if (idx === -1) {
      return { success: false, message: '模板不存在' }
    }
    const liked = getLikedIds()
    if (liked.has(id)) {
      liked.delete(id)
      all[idx] = { ...all[idx], likes: Math.max(0, all[idx].likes - 1) }
    } else {
      liked.add(id)
      all[idx] = { ...all[idx], likes: all[idx].likes + 1 }
    }
    saveAllTemplates(all)
    saveLikedIds(liked)
    set({ templates: all })
    return { success: true, message: liked.has(id) ? '已收藏' : '已取消收藏' }
  },

  getFilteredTemplates: () => {
    const { templates, category, searchQuery, sortBy } = get()
    let filtered = [...templates]

    if (category !== 'all') {
      filtered = filtered.filter((t) => t.category === category)
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      )
    }

    if (sortBy === 'popular') {
      filtered.sort((a, b) => b.downloads + b.likes - (a.downloads + a.likes))
    } else if (sortBy === 'newest') {
      filtered.sort((a, b) => b.createdAt - a.createdAt)
    } else if (sortBy === 'downloads') {
      filtered.sort((a, b) => b.downloads - a.downloads)
    }

    return filtered
  },

  getTopDownloaded: (limit = 5) => {
    const { templates } = get()
    return [...templates].sort((a, b) => b.downloads - a.downloads).slice(0, limit)
  },

  isDownloaded: (id) => getDownloadedIds().has(id),
  isLiked: (id) => getLikedIds().has(id),
}))
