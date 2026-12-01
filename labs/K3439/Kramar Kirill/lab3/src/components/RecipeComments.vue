<script setup>
import { ref } from 'vue'
import { api, useSession } from '../composables/useSession'
import RecipeIcon from './RecipeIcon.vue'
const props = defineProps({ recipeId:String, comments:Array })
const emit = defineEmits(['added'])
const { user } = useSession()
const text = ref(''), busy = ref(false), error = ref('')
async function send() {
  if (busy.value) return
  if (!text.value.trim()) { error.value = 'Введите комментарий.'; return }
  busy.value = true
  error.value = ''
  try {
    const { data } = await api.post('comments', { recipeId:props.recipeId, userId:user.value.id, text:text.value.trim() })
    emit('added', data)
    text.value = ''
  } catch { error.value = 'Не удалось добавить комментарий.' }
  finally { busy.value = false }
}
</script>
<template>
  <h2 class="h3"><RecipeIcon name="comment" /> Комментарии</h2>
  <ul v-if="comments.length" aria-live="polite"><li v-for="c in comments" :key="c.id"><strong>{{ c.name }}</strong><p>{{ c.text }}</p></li></ul>
  <p v-else>Пока нет комментариев.</p>
  <form v-if="user" @submit.prevent="send">
    <label for="message">Ваш комментарий</label>
    <textarea id="message" v-model="text" class="form-control mb-2" required maxlength="1000"></textarea>
    <p v-if="error" role="alert" class="text-danger">{{ error }}</p>
    <button class="btn btn-success" :disabled="busy">Добавить комментарий</button>
  </form>
</template>
