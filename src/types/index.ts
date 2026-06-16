import type { GridSize } from '@/store/usePixelStore'

export interface User {
  id: string
  username: string
  avatar: string
  createdAt: number
}

export interface CloudArtwork {
  id: string
  userId: string
  username: string
  title: string
  gridSize: GridSize
  cells: string[]
  thumbnail: string
  createdAt: number
  updatedAt: number
}

export type TemplateCategory = 'avatar' | 'emoji' | 'game' | 'icon' | 'background' | 'other'

export const TEMPLATE_CATEGORIES: { value: TemplateCategory; label: string; icon: string }[] = [
  { value: 'avatar', label: '头像', icon: '👤' },
  { value: 'emoji', label: '表情包', icon: '😀' },
  { value: 'game', label: '游戏素材', icon: '🎮' },
  { value: 'icon', label: '图标', icon: '✨' },
  { value: 'background', label: '背景', icon: '🖼️' },
  { value: 'other', label: '其他', icon: '🎨' },
]

export interface Template {
  id: string
  userId: string
  username: string
  userAvatar: string
  title: string
  description: string
  category: TemplateCategory
  tags: string[]
  gridSize: GridSize
  cells: string[]
  thumbnail: string
  downloads: number
  likes: number
  createdAt: number
}
