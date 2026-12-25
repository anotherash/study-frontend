<script setup>
import { useSession } from './composables/useSession'
const { user } = useSession()
</script>
<template>
  <a class="skip-link visually-hidden-focusable" href="#main">К содержанию</a>
  <header class="site-nav">
    <div class="container py-3 d-flex align-items-center justify-content-between flex-wrap gap-3">
      <RouterLink class="brand text-decoration-none" to="/">Кулинарная тетрадь</RouterLink>
      <nav class="d-flex gap-3" aria-label="Основная навигация">
        <RouterLink to="/">Каталог</RouterLink>
        <RouterLink to="/profile">Мой кабинет</RouterLink>
        <RouterLink v-if="!user" to="/login">Вход</RouterLink>
      </nav>
    </div>
  </header>
  <main id="main" class="container py-5" tabindex="-1"><RouterView :key="$route.path" /></main>
</template>
