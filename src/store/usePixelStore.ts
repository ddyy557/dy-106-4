import { create } from 'zustand'

export type GridSize = 16 | 32 | 64
export type ToolType = 'brush' | 'eraser' | 'bucket'

export interface SaveData {
  gridSize: GridSize
  cells: string[]
  timestamp: number
}

const PRESET_COLORS = [
  '#000000', '#1a1a2e', '#434343', '#666666',
  '#999999', '#b7b7b7', '#cccccc', '#ffffff',
  '#ff4757', '#ff6b35', '#ffa502', '#ffdd59',
  '#2ed573', '#00d4aa', '#1e90ff', '#5352ed',
  '#a55eea', '#ff6b81', '#7bed9f', '#70a1ff',
  '#eccc68', '#ff7f50', '#c0392b', '#8e44ad',
  '#2c3e50', '#27ae60', '#2980b9', '#d35400',
  '#f39c12', '#e74c3c', '#1abc9c', '#34495e',
]

const STORAGE_KEY = 'pixel-art-studio-save'
const MAX_HISTORY = 50

function createEmptyCells(size: GridSize): string[] {
  return Array(size * size).fill('')
}

function floodFill(cells: string[], size: number, index: number, newColor: string): string[] {
  const targetColor = cells[index]
  if (targetColor === newColor) return cells

  const result = [...cells]
  const visited = new Set<number>()
  const queue = [index]

  while (queue.length > 0) {
    const current = queue.shift()!
    if (visited.has(current)) continue
    if (result[current] !== targetColor) continue

    visited.add(current)
    result[current] = newColor

    const row = Math.floor(current / size)
    const col = current % size

    if (row > 0) queue.push(current - size)
    if (row < size - 1) queue.push(current + size)
    if (col > 0) queue.push(current - 1)
    if (col < size - 1) queue.push(current + 1)
  }

  return result
}

interface PixelStore {
  gridSize: GridSize
  cells: string[]
  currentColor: string
  currentTool: ToolType
  showGrid: boolean
  recentColors: string[]
  past: string[][]
  future: string[][]
  isPainting: boolean
  strokeStartCells: string[] | null
  toastMessage: string | null

  setGridSize: (size: GridSize) => void
  setTool: (tool: ToolType) => void
  setColor: (color: string) => void
  toggleGrid: () => void
  paintCell: (index: number) => void
  startPainting: () => void
  stopPainting: () => void
  undo: () => void
  redo: () => void
  clearCanvas: () => void
  saveToLocal: () => void
  loadFromLocal: () => void
  exportImage: () => void
  showToast: (msg: string) => void
}

export { PRESET_COLORS, STORAGE_KEY, floodFill, createEmptyCells }

export const usePixelStore = create<PixelStore>((set, get) => ({
  gridSize: 16,
  cells: createEmptyCells(16),
  currentColor: '#ff4757',
  currentTool: 'brush',
  showGrid: true,
  recentColors: ['#ff4757'],
  past: [],
  future: [],
  isPainting: false,
  strokeStartCells: null,
  toastMessage: null,

  setGridSize: (size) => {
    set({
      gridSize: size,
      cells: createEmptyCells(size),
      past: [],
      future: [],
      strokeStartCells: null,
    })
  },

  setTool: (tool) => set({ currentTool: tool }),

  setColor: (color) => {
    const recent = get().recentColors
    const updated = [color, ...recent.filter((c) => c !== color)].slice(0, 12)
    set({ currentColor: color, recentColors: updated })
  },

  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),

  paintCell: (index) => {
    const { cells, gridSize, currentTool, currentColor, past, strokeStartCells } = get()
    if (index < 0 || index >= cells.length) return

    if (currentTool === 'bucket') {
      const newCells = floodFill(cells, gridSize, index, currentColor)
      if (newCells === cells) return
      set({
        cells: newCells,
        past: [...past.slice(-MAX_HISTORY), cells],
        future: [],
      })
      return
    }

    const newColor = currentTool === 'eraser' ? '' : currentColor
    if (cells[index] === newColor) return

    const newCells = [...cells]
    newCells[index] = newColor

    if (strokeStartCells) {
      set({
        cells: newCells,
        future: [],
      })
    } else {
      set({
        cells: newCells,
        past: [...past.slice(-MAX_HISTORY), cells],
        future: [],
        strokeStartCells: cells,
      })
    }
  },

  startPainting: () => set({ isPainting: true }),

  stopPainting: () => {
    const { strokeStartCells, past, cells } = get()
    if (strokeStartCells && !past.includes(strokeStartCells)) {
      set({
        isPainting: false,
        strokeStartCells: null,
        past: [...past.slice(-MAX_HISTORY), strokeStartCells],
      })
    } else {
      set({ isPainting: false, strokeStartCells: null })
    }
  },

  undo: () => {
    const { past, cells } = get()
    if (past.length === 0) return
    const previous = past[past.length - 1]
    set({
      cells: previous,
      past: past.slice(0, -1),
      future: [cells, ...get().future].slice(0, MAX_HISTORY),
    })
  },

  redo: () => {
    const { future, cells } = get()
    if (future.length === 0) return
    const next = future[0]
    set({
      cells: next,
      past: [...get().past, cells].slice(-MAX_HISTORY),
      future: future.slice(1),
    })
  },

  clearCanvas: () => {
    const { cells, gridSize, past } = get()
    set({
      cells: createEmptyCells(gridSize),
      past: [...past.slice(-MAX_HISTORY), cells],
      future: [],
    })
  },

  saveToLocal: () => {
    const { gridSize, cells } = get()
    const data: SaveData = {
      gridSize,
      cells,
      timestamp: Date.now(),
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    get().showToast('画布已保存')
  },

  loadFromLocal: () => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const data: SaveData = JSON.parse(raw)
      if (data.gridSize && data.cells) {
        set({
          gridSize: data.gridSize,
          cells: data.cells,
          past: [],
          future: [],
        })
      }
    } catch {
      // ignore corrupt data
    }
  },

  exportImage: () => {
    const { gridSize, cells } = get()
    const scale = Math.max(16, Math.floor(512 / gridSize))
    const canvas = document.createElement('canvas')
    canvas.width = gridSize * scale
    canvas.height = gridSize * scale
    const ctx = canvas.getContext('2d')!

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    for (let i = 0; i < cells.length; i++) {
      if (cells[i]) {
        const row = Math.floor(i / gridSize)
        const col = i % gridSize
        ctx.fillStyle = cells[i]
        ctx.fillRect(col * scale, row * scale, scale, scale)
      }
    }

    canvas.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `pixel-art-${gridSize}x${gridSize}.png`
      a.click()
      URL.revokeObjectURL(url)
    })
    get().showToast('图片已导出')
  },

  showToast: (msg) => {
    set({ toastMessage: msg })
    setTimeout(() => set({ toastMessage: null }), 2000)
  },
}))

let autoSaveTimer: ReturnType<typeof setTimeout> | null = null

usePixelStore.subscribe((state, prevState) => {
  if (state.cells !== prevState.cells || state.gridSize !== prevState.gridSize) {
    if (autoSaveTimer) clearTimeout(autoSaveTimer)
    autoSaveTimer = setTimeout(() => {
      const { gridSize, cells } = usePixelStore.getState()
      const data: SaveData = { gridSize, cells, timestamp: Date.now() }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    }, 1000)
  }
})
