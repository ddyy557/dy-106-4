import { create } from 'zustand'
import type { User } from '@/types'

const USERS_KEY = 'pixel-studio-users'
const CURRENT_USER_KEY = 'pixel-studio-current-user'

interface AuthStore {
  user: User | null
  isLoading: boolean

  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>
  register: (username: string, password: string) => Promise<{ success: boolean; message: string }>
  logout: () => void
  checkAuth: () => void
}

function getStoredUsers(): Map<string, { password: string; user: User }> {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (!raw) return new Map()
    const arr = JSON.parse(raw) as { username: string; password: string; user: User }[]
    return new Map(arr.map((item) => [item.username, { password: item.password, user: item.user }]))
  } catch {
    return new Map()
  }
}

function saveUsers(users: Map<string, { password: string; user: User }>) {
  const arr = Array.from(users.entries()).map(([username, data]) => ({
    username,
    password: data.password,
    user: data.user,
  }))
  localStorage.setItem(USERS_KEY, JSON.stringify(arr))
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

function generateAvatar(seed: string): string {
  const colors = ['#ff6b35', '#ff4757', '#00d4aa', '#5352ed', '#a55eea', '#2ed573', '#ffa502']
  const idx = seed.charCodeAt(0) % colors.length
  return colors[idx]
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isLoading: true,

  login: async (username, password) => {
    await new Promise((r) => setTimeout(r, 500))
    const users = getStoredUsers()
    const entry = users.get(username)
    if (!entry) {
      return { success: false, message: '用户不存在' }
    }
    if (entry.password !== password) {
      return { success: false, message: '密码错误' }
    }
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(entry.user))
    set({ user: entry.user })
    return { success: true, message: '登录成功' }
  },

  register: async (username, password) => {
    await new Promise((r) => setTimeout(r, 500))
    if (username.length < 2) {
      return { success: false, message: '用户名至少2个字符' }
    }
    if (password.length < 4) {
      return { success: false, message: '密码至少4个字符' }
    }
    const users = getStoredUsers()
    if (users.has(username)) {
      return { success: false, message: '用户名已存在' }
    }
    const user: User = {
      id: generateId(),
      username,
      avatar: generateAvatar(username),
      createdAt: Date.now(),
    }
    users.set(username, { password, user })
    saveUsers(users)
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
    set({ user })
    return { success: true, message: '注册成功' }
  },

  logout: () => {
    localStorage.removeItem(CURRENT_USER_KEY)
    set({ user: null })
  },

  checkAuth: () => {
    try {
      const raw = localStorage.getItem(CURRENT_USER_KEY)
      if (raw) {
        const user = JSON.parse(raw) as User
        set({ user })
      }
    } catch {
      // ignore
    }
    set({ isLoading: false })
  },
}))
