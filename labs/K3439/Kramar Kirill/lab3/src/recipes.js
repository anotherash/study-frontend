import { api } from './composables/useSession'
import { defineStore } from 'pinia'

export const useRecipes = defineStore('recipes', {
  state: () => ({ items: [], total: 0 }),
  actions: {
    async load(filters = {}, page = 1, limit = 2) {
      const params = { page, limit }
      for (const [field, value] of Object.entries(filters)) {
        if (value?.trim()) params[field] = value.trim()
      }
      const response = await api.get('/recipes', { params })
      this.items = response.data
      this.total = Number(response.headers['x-total-count'])
    },
    async add(recipe) {
      const response = await api.post('/recipes', recipe)
      this.items.push(response.data)
      return response.data
    }
  }
})
