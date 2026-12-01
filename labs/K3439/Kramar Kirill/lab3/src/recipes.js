import { api } from './composables/useSession'
import { defineStore } from 'pinia'

export const useRecipes = defineStore('recipes', {
  state: () => ({ items: [] }),
  actions: {
    async load() {
      const response = await api.get('/recipes')
      this.items = response.data
    },
    async add(recipe) {
      const response = await api.post('/recipes', recipe)
      this.items.push(response.data)
      return response.data
    }
  }
})
