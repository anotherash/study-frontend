<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSession } from '../composables/useSession'
const props = defineProps({ register: Boolean })
const route = useRoute(), router = useRouter()
const { signIn } = useSession()
const email = ref(''), password = ref(''), name = ref(''), error = ref(''), busy = ref(false)
async function submit() {
  if (busy.value) return
  busy.value = true
  error.value = ''
  try {
    const fields = { email: email.value.trim(), password: password.value }
    if (props.register) fields.name = name.value.trim()
    await signIn(props.register ? 'register' : 'login', fields)
    await router.replace(['/profile','/add'].includes(route.query.next) ? route.query.next : '/profile')
  } catch (e) {
    error.value = !e.response ? 'Нет связи с сервером.' : props.register ? 'Проверьте поля. Возможно, почта уже занята.' : 'Проверьте почту и пароль.'
  } finally { busy.value = false }
}
</script>
<template>
  <section class="auth mx-auto">
    <h1>{{ register ? 'Регистрация' : 'Вход' }}</h1>
    <p v-if="$route.query.expired" role="status">Сессия истекла. Войдите снова.</p>
    <p v-else-if="$route.query.next">Войдите для доступа к этой странице.</p>
    <form class="card p-4 d-grid gap-3" @submit.prevent="submit">
      <label v-if="register">Имя<input v-model.trim="name" class="form-control" required maxlength="60" autocomplete="nickname" pattern=".*\S.*"></label>
      <label>Электронная почта<input v-model="email" type="email" class="form-control" required autocomplete="email"></label>
      <label>Пароль<input v-model="password" type="password" class="form-control" required minlength="6" :autocomplete="register ? 'new-password' : 'current-password'" aria-describedby="hint"></label>
      <small id="hint">Для учебного профиля используйте придуманный пароль от 6 символов.</small>
      <p v-if="error" role="alert" class="text-danger">{{ error }}</p>
      <button class="btn btn-success" :disabled="busy">{{ register ? 'Создать профиль' : 'Войти' }}</button>
    </form>
    <RouterLink :to="{ path: register ? '/login' : '/register', query: { next: $route.query.next } }">{{ register ? 'Уже есть профиль? Войти' : 'Зарегистрироваться' }}</RouterLink>
  </section>
</template>
