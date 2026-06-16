import React, { useRef, useEffect, useCallback } from 'react'
import { usePixelStore } from '@/store/usePixelStore'

export default function PixelCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const lastPaintedRef = useRef<number | null>(null)
  const hoverIndexRef = useRef<number | null>(null)
  const animFrameRef = useRef<number>(0)

  const gridSize = usePixelStore((s) => s.gridSize)
  const cells = usePixelStore((s) => s.cells)
  const currentTool = usePixelStore((s) => s.currentTool)
  const currentColor = usePixelStore((s) => s.currentColor)
  const showGrid = usePixelStore((s) => s.showGrid)
  const isPainting = usePixelStore((s) => s.isPainting)

  const paintCell = usePixelStore((s) => s.paintCell)
  const startPainting = usePixelStore((s) => s.startPainting)
  const stopPainting = usePixelStore((s) => s.stopPainting)

  const CANVAS_SIZE = 576
  const cellSize = CANVAS_SIZE / gridSize

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)

    ctx.fillStyle = '#1e1e30'
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)

    for (let i = 0; i < cells.length; i++) {
      const row = Math.floor(i / gridSize)
      const col = i % gridSize
      if (cells[i]) {
        ctx.fillStyle = cells[i]
      } else {
        const isLight = (row + col) % 2 === 0
        ctx.fillStyle = isLight ? '#2a2a42' : '#252540'
      }
      ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize)
    }

    if (showGrid) {
      ctx.strokeStyle = 'rgba(255,255,255,0.05)'
      ctx.lineWidth = 0.5
      for (let i = 0; i <= gridSize; i++) {
        ctx.beginPath()
        ctx.moveTo(i * cellSize, 0)
        ctx.lineTo(i * cellSize, CANVAS_SIZE)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(0, i * cellSize)
        ctx.lineTo(CANVAS_SIZE, i * cellSize)
        ctx.stroke()
      }
    }

    const hi = hoverIndexRef.current
    if (hi !== null && hi >= 0 && hi < cells.length) {
      const row = Math.floor(hi / gridSize)
      const col = hi % gridSize
      const x = col * cellSize
      const y = row * cellSize

      if (currentTool === 'eraser') {
        ctx.fillStyle = 'rgba(255, 71, 87, 0.25)'
      } else if (currentTool === 'bucket') {
        ctx.fillStyle = 'rgba(0, 212, 170, 0.2)'
      } else {
        ctx.fillStyle = currentColor + '55'
      }
      ctx.fillRect(x, y, cellSize, cellSize)

      ctx.strokeStyle = currentTool === 'eraser'
        ? 'rgba(255, 71, 87, 0.8)'
        : currentTool === 'bucket'
        ? 'rgba(0, 212, 170, 0.8)'
        : 'rgba(255, 255, 255, 0.7)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(x + 0.75, y + 0.75, cellSize - 1.5, cellSize - 1.5)
    }
  }, [cells, gridSize, cellSize, showGrid, currentTool, currentColor])

  useEffect(() => {
    cancelAnimationFrame(animFrameRef.current)
    animFrameRef.current = requestAnimationFrame(drawCanvas)
    return () => cancelAnimationFrame(animFrameRef.current)
  }, [drawCanvas])

  const getCellIndex = (clientX: number, clientY: number): number => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    const scaleX = CANVAS_SIZE / rect.width
    const scaleY = CANVAS_SIZE / rect.height
    const x = (clientX - rect.left) * scaleX
    const y = (clientY - rect.top) * scaleY
    const col = Math.floor(x / cellSize)
    const row = Math.floor(y / cellSize)
    if (col < 0 || col >= gridSize || row < 0 || row >= gridSize) return -1
    return row * gridSize + col
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    const index = getCellIndex(e.clientX, e.clientY)
    if (index < 0) return
    startPainting()
    lastPaintedRef.current = index
    paintCell(index)
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const index = getCellIndex(e.clientX, e.clientY)
    if (index !== hoverIndexRef.current) {
      hoverIndexRef.current = index
      drawCanvas()
    }
    if (!isPainting) return
    if (currentTool === 'bucket') return
    if (index < 0 || index === lastPaintedRef.current) return
    lastPaintedRef.current = index
    paintCell(index)
  }

  const handleMouseUp = () => {
    stopPainting()
    lastPaintedRef.current = null
  }

  const handleMouseLeave = () => {
    hoverIndexRef.current = null
    drawCanvas()
    if (isPainting) {
      stopPainting()
      lastPaintedRef.current = null
    }
  }

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    const touch = e.touches[0]
    const index = getCellIndex(touch.clientX, touch.clientY)
    if (index < 0) return
    startPainting()
    lastPaintedRef.current = index
    paintCell(index)
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    if (!isPainting || currentTool === 'bucket') return
    const touch = e.touches[0]
    const index = getCellIndex(touch.clientX, touch.clientY)
    if (index < 0 || index === lastPaintedRef.current) return
    lastPaintedRef.current = index
    paintCell(index)
  }

  const handleTouchEnd = () => {
    stopPainting()
    lastPaintedRef.current = null
  }

  const cursorStyle = currentTool === 'eraser'
    ? 'crosshair'
    : currentTool === 'bucket'
    ? 'cell'
    : 'crosshair'

  return (
    <div ref={containerRef} className="flex items-center justify-center">
      <div className="relative">
        <div className="absolute -inset-1 bg-gradient-to-br from-[#ff6b35]/20 via-transparent to-[#5352ed]/20 rounded-xl blur-sm pointer-events-none" />
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="relative border-2 border-white/10 rounded-lg shadow-2xl shadow-black/50"
          style={{
            cursor: cursorStyle,
            maxWidth: '100%',
            maxHeight: 'calc(100vh - 200px)',
            aspectRatio: '1',
            imageRendering: 'pixelated',
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />
      </div>
    </div>
  )
}
