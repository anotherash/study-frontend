<script setup>
import { ref, watch } from 'vue'
import { useRecipes } from '../recipes'
import RecipeCard from '../components/RecipeCard.vue'

import { useLoad } from '../composables/useLoad'
import { types, levels } from '../options'
import LoadStatus from '../components/LoadStatus.vue'

const store = useRecipes()
const query = ref('')
const type = ref('')
const level = ref('')
const ingredient = ref('')
const page = ref(1)
const pageSize = 2
const { loading, error, load } = useLoad(() => store.load({
  title: query.value, type: type.value, level: level.value, ingredient: ingredient.value
}, page.value, pageSize))
let inputTimer
watch([query, type, level, ingredient], () => {
  page.value = 1
  clearTimeout(inputTimer)
  inputTimer = setTimeout(load, 200)
})
function reset() { query.value = type.value = level.value = ingredient.value = '' }
function previous() { if (page.value > 1) { page.value--; load() } }
function next() { if (page.value * pageSize < store.total) { page.value++; load() } }
</script>

<template>
  <h1>Каталог рецептов</h1>
  <form role="search" class="card p-3 my-4" @submit.prevent>
    <label class="form-label" for="query">Найти по названию</label>
    <input id="query" v-model="query" class="form-control" type="search" placeholder="Например, пенне">
    <div class="row g-3 mt-1 align-items-end">
      <label class="col-md">Тип блюда<select v-model="type" class="form-select"><option value="">Все</option><option v-for="t in types" :key="t">{{ t }}</option></select></label>
      <label class="col-md">Сложность<select v-model="level" class="form-select"><option value="">Все</option><option v-for="l in levels" :key="l">{{ l }}</option></select></label>
      <label class="col-md">Ингредиент<input v-model="ingredient" class="form-control" type="search"></label>
      <div class="col-auto"><button type="button" class="btn btn-outline-secondary" @click="reset">Сбросить</button></div>
    </div>
  </form>
  <LoadStatus :loading="loading" :error="error" @retry="load">
    <p role="status" class="meta">{{ store.total ? 'Найдено рецептов: ' + store.total : 'Ничего не найдено.' }}</p>
    <div class="row g-4">
      <div v-for="recipe in store.items" :key="recipe.id" class="col-12 col-md-6 col-lg-4">
        <RecipeCard :recipe="recipe" />
      </div>
    </div>
    <nav v-if="store.total > pageSize" aria-label="Страницы каталога" class="d-flex align-items-center gap-3 mt-4">
      <button class="btn btn-outline-secondary" :disabled="page === 1" @click="previous">Назад</button>
      <span>Страница {{ page }} из {{ Math.ceil(store.total / pageSize) }}</span>
      <button class="btn btn-outline-secondary" :disabled="page * pageSize >= store.total" @click="next">Вперёд</button>
    </nav>
  </LoadStatus>
</template>
