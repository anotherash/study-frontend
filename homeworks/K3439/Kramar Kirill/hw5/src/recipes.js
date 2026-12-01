import axios from 'axios'
import { defineStore } from 'pinia'

export const useRecipes = defineStore('recipes', {
  state: () => ({ items: [] }),
  actions: {
    async load() {
      const response = await axios.get('/api/recipes')
      this.items = response.data
    },
    async add(recipe) {
      const response = await axios.post('/api/recipes', recipe)
      this.items.push(response.data)
    }
  }
})
