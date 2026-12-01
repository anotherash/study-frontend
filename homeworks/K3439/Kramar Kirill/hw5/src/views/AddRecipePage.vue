<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useRecipes } from '../recipes'
import RecipeForm from '../components/RecipeForm.vue'

const router = useRouter()
const store = useRecipes()
const saving = ref(false)
const error = ref('')
async function save(recipe) {
  if (saving.value) return
  saving.value = true
  error.value = ''
  try {
    await store.add(recipe)
    await router.push('/')
  } catch { error.value = 'Не удалось сохранить рецепт. Попробуйте ещё раз.' }
  finally { saving.value = false }
}
</script>

<template>
  <div class="mx-auto" style="max-width: 40rem">
    <h1 class="mb-4">Новый рецепт</h1>
    <p v-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
    <RecipeForm :saving="saving" @save="save" />
  </div>
</template>
