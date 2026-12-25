<script setup>
import { ref } from 'vue'
import { api, useSession } from '../composables/useSession'
import RecipeIcon from './RecipeIcon.vue'
const props = defineProps({ recipe: Object })
const emit = defineEmits(['change'])
const { user } = useSession()
const busy = ref(''), error = ref('')
const actions = [
  { key:'saved', icon:'bookmark', label:'В избранном' },
  { key:'likes', icon:'heart', label:'Нравится' },
  { key:'following', icon:'follow', label:'Подписка на автора' }
]
async function toggle(key) {
  if (busy.value) return
  busy.value = key
  error.value = ''
  try {
    const id = props.recipe.relations[key]
    if (id) {
      await api.delete(key + '/' + id)
      emit('change', key, null)
    } else {
      const { data } = await api.post(key, { userId:user.value.id, recipeId:props.recipe.id })
      emit('change', key, data.id)
    }
  } catch { error.value = 'Не удалось сохранить изменение.' }
  finally { busy.value = '' }
}
</script>
<template>
  <p role="status">Отметок «Нравится»: {{ recipe.likeCount }}</p>
  <div v-if="user" class="d-flex flex-wrap gap-2 mb-4">
    <template v-for="a in actions" :key="a.key">
      <button v-if="a.key !== 'following' || recipe.userId !== user.id" :id="a.key" class="btn btn-outline-success"
      :aria-pressed="Boolean(recipe.relations[a.key])" :aria-disabled="Boolean(busy)" @click="toggle(a.key)"><RecipeIcon :name="a.icon" />{{ a.label }}</button>
    </template>
  </div>
  <p v-else><RouterLink to="/login">Войдите</RouterLink>, чтобы сохранять рецепты, ставить лайки, подписываться и оставлять комментарии.</p>
  <p v-if="error" role="alert" class="text-danger">{{ error }}</p>
</template>
