<template>
  <a class="skip-link" href="#main">К содержанию</a>
  <header class="site-nav">
    <div class="container py-3 d-flex align-items-center justify-content-between flex-wrap gap-3">
      <RouterLink class="brand text-decoration-none" to="/">Кулинарная тетрадь</RouterLink>
      <nav class="d-flex gap-3" aria-label="Основная навигация">
        <RouterLink to="/">Каталог</RouterLink>
        <RouterLink to="/add">Добавить рецепт</RouterLink>
      </nav>
    </div>
  </header>
  <main id="main" class="container py-5" tabindex="-1"><RouterView /></main>
</template>
