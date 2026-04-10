import { create } from 'zustand'
import { userAPI } from '../services/api'

const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: !!localStorage.getItem('access_token'),
  loading: false,

  setTokens: (access, refresh) => {
    localStorage.setItem('access_token', access)
    localStorage.setItem('refresh_token', refresh)
    set({ isAuthenticated: true })
  },

  fetchUser: async () => {
    set({ loading: true })
    try {
      const { data } = await userAPI.getProfile()
      set({ user: data, loading: false })
    } catch {
      set({ loading: false })
    }
  },

  setUser: (user) => set({ user }),

  logout: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    set({ user: null, isAuthenticated: false })
  },
}))

export default useAuthStore
