import { create } from 'zustand'
import type { PluginRegistry, PageTemplate } from '../types/plugin'
import { pluginApi, templateApi } from '../api/plugin'

interface PluginState {
  plugins: PluginRegistry[]
  templates: PageTemplate[]
  loading: boolean
  fetchPlugins: () => Promise<void>
  fetchTemplates: () => Promise<void>
  registerPlugin: (data: PluginRegistry) => Promise<PluginRegistry>
  updatePlugin: (id: number, data: PluginRegistry) => Promise<void>
  deletePlugin: (id: number) => Promise<void>
  togglePlugin: (id: number, enabled: boolean) => Promise<void>
  createTemplate: (data: PageTemplate) => Promise<PageTemplate>
  deleteTemplate: (id: number) => Promise<void>
  importTemplate: (jsonConfig: string) => Promise<PageTemplate>
  exportTemplate: (id: number) => Promise<string>
}

export const usePluginStore = create<PluginState>((set, get) => ({
  plugins: [],
  templates: [],
  loading: false,

  fetchPlugins: async () => {
    set({ loading: true })
    try {
      const res = await pluginApi.list()
      if (res.code === 200) {
        set({ plugins: res.data })
      }
    } finally {
      set({ loading: false })
    }
  },

  fetchTemplates: async () => {
    set({ loading: true })
    try {
      const res = await templateApi.list()
      if (res.code === 200) {
        set({ templates: res.data })
      }
    } finally {
      set({ loading: false })
    }
  },

  registerPlugin: async (data: PluginRegistry) => {
    const res = await pluginApi.register(data)
    if (res.code === 200) {
      set((state) => ({ plugins: [...state.plugins, res.data] }))
      return res.data
    }
    throw new Error(res.message)
  },

  updatePlugin: async (id: number, data: PluginRegistry) => {
    const res = await pluginApi.update(id, data)
    if (res.code === 200) {
      set((state) => ({
        plugins: state.plugins.map((p) => (p.id === id ? res.data : p)),
      }))
    }
  },

  deletePlugin: async (id: number) => {
    const res = await pluginApi.delete(id)
    if (res.code === 200) {
      set((state) => ({ plugins: state.plugins.filter((p) => p.id !== id) }))
    }
  },

  togglePlugin: async (id: number, enabled: boolean) => {
    const plugin = get().plugins.find((p) => p.id === id)
    if (!plugin) return
    const res = await pluginApi.update(id, { ...plugin, enabled })
    if (res.code === 200) {
      set((state) => ({
        plugins: state.plugins.map((p) => (p.id === id ? { ...p, enabled } : p)),
      }))
    }
  },

  createTemplate: async (data: PageTemplate) => {
    const res = await templateApi.create(data)
    if (res.code === 200) {
      set((state) => ({ templates: [...state.templates, res.data] }))
      return res.data
    }
    throw new Error(res.message)
  },

  deleteTemplate: async (id: number) => {
    const res = await templateApi.delete(id)
    if (res.code === 200) {
      set((state) => ({ templates: state.templates.filter((t) => t.id !== id) }))
    }
  },

  importTemplate: async (jsonConfig: string) => {
    const res = await templateApi.import(jsonConfig)
    if (res.code === 200) {
      set((state) => ({ templates: [...state.templates, res.data] }))
      return res.data
    }
    throw new Error(res.message)
  },

  exportTemplate: async (id: number) => {
    const res = await templateApi.export(id)
    if (res.code === 200) {
      return res.data
    }
    throw new Error(res.message)
  },
}))
