<script setup>
import RecipeIcon from './RecipeIcon.vue'
defineProps({ recipe: { type: Object, required: true } })
</script>

<template>
  <article class="card h-100">
    <img v-if="recipe.image" class="card-img-top" :src="'/' + recipe.image" :alt="recipe.title">
    <div class="card-body d-flex flex-column">
      <p class="meta">{{ recipe.type }} · {{ recipe.level }}</p>
      <h2 class="h4 card-title"><RouterLink :to="{ name: 'recipe', params: { id: recipe.id } }">{{ recipe.title }}</RouterLink></h2>
      <p>{{ recipe.description }}</p>
      <p class="meta mt-auto mb-0">
        {{ recipe.author }} · <RecipeIcon name="clock" />
        {{ recipe.minutes }} мин
      </p>
    </div>
  </article>
</template>
