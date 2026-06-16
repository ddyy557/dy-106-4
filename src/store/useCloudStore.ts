import { create } from 'zustand'
import type { CloudArtwork, User } from '@/types'
import type { GridSize } from '@/store/usePixelStore'
import { generateThumbnail, generateId } from '@/lib/thumbnail'

const CLOUD_ARTWORKS_KEY = 'pixel-studio-cloud-artworks'

interface CloudStore {
  artworks: CloudArtwork[]
  isLoading: boolean

  fetchArtworks: (userId: string) => Promise<void>
  saveArtwork: (
    user: User,
    title: string,
    gridSize: GridSize,
    cells: string[],
    existingId?: string
  ) => Promise<{ success: boolean; message: string; artwork?: CloudArtwork }>
  deleteArtwork: (id: string) => Promise<{ success: boolean; message: string }>
  getArtwork: (id: string) => CloudArtwork | undefined
}

function getAllArtworks(): CloudArtwork[] {
  try {
    const raw = localStorage.getItem(CLOUD_ARTWORKS_KEY)
    if (!raw) return []
    return JSON.parse(raw) as CloudArtwork[]
  } catch {
    return []
  }
}

function saveAllArtworks(artworks: CloudArtwork[]) {
  localStorage.setItem(CLOUD_ARTWORKS_KEY, JSON.stringify(artworks))
}

export const useCloudStore = create<CloudStore>((set, get) => ({
  artworks: [],
  isLoading: false,

  fetchArtworks: async (userId) => {
    set({ isLoading: true })
    await new Promise((r) => setTimeout(r, 300))
    const all = getAllArtworks()
    const userArtworks = all.filter((a) => a.userId === userId).sort((a, b) => b.updatedAt - a.updatedAt)
    set({ artworks: userArtworks, isLoading: false })
  },

  saveArtwork: async (user, title, gridSize, cells, existingId) => {
    await new Promise((r) => setTimeout(r, 400))
    const all = getAllArtworks()
    const thumbnail = generateThumbnail(cells, gridSize)
    const now = Date.now()

    if (existingId) {
      const idx = all.findIndex((a) => a.id === existingId)
      if (idx !== -1 && all[idx].userId === user.id) {
        all[idx] = {
          ...all[idx],
          title,
          gridSize,
          cells,
          thumbnail,
          updatedAt: now,
        }
        saveAllArtworks(all)
        const userArtworks = all.filter((a) => a.userId === user.id).sort((a, b) => b.updatedAt - a.updatedAt)
        set({ artworks: userArtworks })
        return { success: true, message: '保存成功', artwork: all[idx] }
      }
    }

    const artwork: CloudArtwork = {
      id: generateId(),
      userId: user.id,
      username: user.username,
      title,
      gridSize,
      cells,
      thumbnail,
      createdAt: now,
      updatedAt: now,
    }

    all.push(artwork)
    saveAllArtworks(all)
    const userArtworks = all.filter((a) => a.userId === user.id).sort((a, b) => b.updatedAt - a.updatedAt)
    set({ artworks: userArtworks })
    return { success: true, message: '保存到云端成功', artwork }
  },

  deleteArtwork: async (id) => {
    await new Promise((r) => setTimeout(r, 300))
    const all = getAllArtworks()
    const filtered = all.filter((a) => a.id !== id)
    saveAllArtworks(filtered)
    set({ artworks: get().artworks.filter((a) => a.id !== id) })
    return { success: true, message: '已删除' }
  },

  getArtwork: (id) => {
    return get().artworks.find((a) => a.id === id)
  },
}))
