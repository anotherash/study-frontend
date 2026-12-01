<script setup>
defineProps({ recipe: { type: Object, required: true } })
</script>

<template>
  <article class="card h-100">
    <img v-if="recipe.image" class="card-img-top" :src="recipe.image" :alt="recipe.title">
    <div class="card-body d-flex flex-column">
      <h2 class="h4 card-title">{{ recipe.title }}</h2>
      <p>{{ recipe.description }}</p>
      <p class="meta mt-auto mb-0">
        <svg class="icon" aria-hidden="true"><use href="/assets/icons.svg#clock" /></svg>
        {{ recipe.minutes }} мин
      </p>
    </div>
  </article>
</template>
