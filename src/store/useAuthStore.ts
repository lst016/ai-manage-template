import {create} from 'zustand'
import {persist} from 'zustand/middleware'
import request from '@/request'

export interface UserInfo {
  userName?: string
  userId?: string
  statusTime?: string | number

  [k: string]: unknown
}

interface AuthState {
  userInfo: UserInfo
  timeZone: number
  permissionPaths: string[]
  onlineTime: string
  lastLoginTime: string | null
}

interface AuthActions {
  clearAuth: () => void
  initialize: () => Promise<void>
  checkPathPermission: (path: string) => boolean
  checkPagePermission: (path: string, currentPath: string) => boolean
  logout: () => void
  modifyUserInfo: (data: Partial<UserInfo>) => void
}

type AuthStore = AuthState & AuthActions

const initialState: AuthState = {
  userInfo: {},
  timeZone: 8,
  permissionPaths: [],
  onlineTime: 'Not connected',
  lastLoginTime: null
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      clearAuth() {
        set({...initialState})
      },

      async initialize() {
        const permissionPaths = await request.get<string[], string[]>('/menu')
        set({permissionPaths})
      },

      checkPathPermission(path: string) {
        return ['/404', '/login', '/main', ...get().permissionPaths].includes(path)
      },

      checkPagePermission(path: string, currentPath: string) {
        if (!path || path === 'noPermission') return true
        const p = path.startsWith('/') ? path : '/' + path
        return get().checkPathPermission(currentPath + p)
      },

      logout() {
        get().clearAuth()
        window.location.href = '/login'
      },

      modifyUserInfo(data) {
        if (data?.systemTimeZone != null) {
          set({timeZone: data.systemTimeZone as number})
        }
        set({userInfo: {...get().userInfo, ...data}})
      }

    }),
    {
      name: 'auth',
      partialize: (s) => ({
        userInfo: s.userInfo,
        permissionPaths: s.permissionPaths,
        onlineTime: s.onlineTime,
        lastLoginTime: s.lastLoginTime,
        timeZone: s.timeZone
      })
    }
  )
)
