<script setup>
import { ref, computed } from 'vue'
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
const { loading, error, load } = useLoad(() => store.load())
function reset() { query.value = type.value = level.value = ingredient.value = '' }
const filtered = computed(() => store.items.filter(recipe =>
  recipe.title.toLowerCase().includes(query.value.trim().toLowerCase()) &&
  (!type.value || recipe.type === type.value) && (!level.value || recipe.level === level.value) &&
  recipe.ingredients.some(item => item.toLowerCase().includes(ingredient.value.trim().toLowerCase()))
))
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
    <p role="status" class="meta">{{ filtered.length ? 'Найдено рецептов: ' + filtered.length : 'Ничего не найдено.' }}</p>
    <div class="row g-4">
      <div v-for="recipe in filtered" :key="recipe.id" class="col-12 col-md-6 col-lg-4">
        <RecipeCard :recipe="recipe" />
      </div>
    </div>
  </LoadStatus>
</template>
