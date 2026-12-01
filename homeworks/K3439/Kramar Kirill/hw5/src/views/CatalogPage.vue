<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRecipes } from '../recipes'
import RecipeCard from '../components/RecipeCard.vue'

const store = useRecipes()
const query = ref('')
const loading = ref(true)
const error = ref('')
const filtered = computed(() => store.items.filter(recipe =>
  recipe.title.toLowerCase().includes(query.value.trim().toLowerCase())
))
async function load() {
  loading.value = true
  error.value = ''
  try { await store.load() }
  catch { error.value = 'Не удалось загрузить рецепты.' }
  finally { loading.value = false }
}
onMounted(load)
</script>

<template>
  <h1>Каталог рецептов</h1>
  <form role="search" class="card p-3 my-4" @submit.prevent>
    <label class="form-label" for="query">Найти по названию</label>
    <input id="query" v-model="query" class="form-control" type="search" placeholder="Например, пенне">
  </form>
  <p v-if="loading" role="status">Загрузка рецептов…</p>
  <div v-else-if="error" class="alert alert-danger" role="alert">
    {{ error }} <button class="btn btn-outline-secondary" @click="load">Повторить</button>
  </div>
  <template v-else>
    <p role="status" class="meta">{{ filtered.length ? 'Найдено рецептов: ' + filtered.length : 'Ничего не найдено.' }}</p>
    <div class="row g-4">
      <div v-for="recipe in filtered" :key="recipe.id" class="col-12 col-md-6 col-lg-4">
        <RecipeCard :recipe="recipe" />
      </div>
    </div>
  </template>
</template>
