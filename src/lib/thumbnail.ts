import type { GridSize } from '@/store/usePixelStore'

export function generateThumbnail(cells: string[], gridSize: GridSize): string {
  const scale = Math.max(4, Math.floor(64 / gridSize))
  const size = gridSize * scale
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#1e1e30'
  ctx.fillRect(0, 0, size, size)

  for (let i = 0; i < cells.length; i++) {
    if (cells[i]) {
      const row = Math.floor(i / gridSize)
      const col = i % gridSize
      ctx.fillStyle = cells[i]
      ctx.fillRect(col * scale, row * scale, scale, scale)
    }
  }

  return canvas.toDataURL('image/png')
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}
