<script setup>
import { computed, ref } from 'vue'
import { api, useSession } from '../composables/useSession'
import RecipeIcon from './RecipeIcon.vue'
const props = defineProps({ recipe: Object, relations: Object })
const emit = defineEmits(['change'])
const { user } = useSession()
const busy = ref(''), error = ref('')
const actions = computed(() => [
  { key:'saved', icon:'bookmark', label:'В избранном' },
  { key:'likes', icon:'heart', label:'Нравится' },
  { key:'following', icon:'follow', label:'Подписка на автора' }
].filter(a => a.key !== 'following' || props.recipe.userId !== user.value?.id))
function selected(key) {
  return props.relations[key].find(row => row.userId === user.value?.id &&
    (key === 'following' ? row.authorId === props.recipe.userId : row.recipeId === props.recipe.id))
}
async function toggle(key) {
  if (busy.value) return
  busy.value = key
  error.value = ''
  try {
    const row = selected(key)
    if (row) {
      await api.delete(key + '/' + row.id)
      emit('change', key, props.relations[key].filter(x => x.id !== row.id))
    } else {
      const { data } = await api.post(key, { userId:user.value.id, recipeId:props.recipe.id })
      emit('change', key, [...props.relations[key], data])
    }
  } catch { error.value = 'Не удалось сохранить изменение.' }
  finally { busy.value = '' }
}
</script>
<template>
  <p role="status">Отметок «Нравится»: {{ relations.likes.filter(x => x.recipeId === recipe.id).length }}</p>
  <div v-if="user" class="d-flex flex-wrap gap-2 mb-4">
    <button v-for="a in actions" :key="a.key" :id="a.key" class="btn btn-outline-success"
      :aria-pressed="Boolean(selected(a.key))" :aria-disabled="Boolean(busy)" @click="toggle(a.key)"><RecipeIcon :name="a.icon" />{{ a.label }}</button>
  </div>
  <p v-else><RouterLink to="/login">Войдите</RouterLink>, чтобы сохранять рецепты, ставить лайки, подписываться и оставлять комментарии.</p>
  <p v-if="error" role="alert" class="text-danger">{{ error }}</p>
</template>
