import {create} from 'zustand'
import {persist} from 'zustand/middleware'
import request from '@/request'
import {usePageStore} from '@/store/usePageStore'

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
  lastLoginTime: null,
}

function collectOpsPermissionPaths() {
  return Object.keys(usePageStore.getState().metas).filter((path) => path === 'ops' || path.startsWith('ops/'))
}

function normalizePath(path: string) {
  return path.replace(/^\/+/, '')
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      clearAuth() {
        set({...initialState})
      },

      async initialize() {
        let permissionPaths: string[] = []
        try {
          permissionPaths = await request.get<string[]>('/menu')
        } catch {
          permissionPaths = []
        }
        const merged = Array.from(new Set([...permissionPaths, ...collectOpsPermissionPaths()]))
        set({permissionPaths: merged})
      },

      checkPathPermission(path: string) {
        const normalized = normalizePath(path)
        return ['/404', '/login', '/main'].includes(path)
          || ['404', 'login', 'main'].includes(normalized)
          || get().permissionPaths.includes(path)
          || get().permissionPaths.includes(normalized)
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
      },

    }),
    {
      name: 'auth',
      partialize: (s) => ({
        userInfo: s.userInfo,
        permissionPaths: s.permissionPaths,
        onlineTime: s.onlineTime,
        lastLoginTime: s.lastLoginTime,
        timeZone: s.timeZone,
      }),
    }
  )
)
