<script setup>
import { ref } from 'vue'
import { api } from '../composables/useSession'
import { useLoad } from '../composables/useLoad'
import LoadStatus from '../components/LoadStatus.vue'
import RecipeIcon from '../components/RecipeIcon.vue'
import RecipeActions from '../components/RecipeActions.vue'
import RecipeComments from '../components/RecipeComments.vue'
const props = defineProps({ id:String })
const recipe = ref(null), showVideo = ref(false)
const { loading, error, load } = useLoad(async () => {
  const { data } = await api.get('recipes/' + encodeURIComponent(props.id))
  recipe.value = data
})
function updateAction(key, id) {
  recipe.value.relations[key] = id
  if (key === 'likes') recipe.value.likeCount += id ? 1 : -1
}
</script>
<template>
  <RouterLink to="/">К каталогу</RouterLink>
  <LoadStatus :loading="loading" :error="error" @retry="load">
    <article v-if="recipe" class="mt-4">
      <h1>{{ recipe.title }}</h1><p class="meta">{{ recipe.author }} · {{ recipe.type }} · {{ recipe.level }} · <RecipeIcon name="clock" /> {{ recipe.minutes }} мин</p>
      <p class="lead">{{ recipe.description }}</p>
      <img v-if="recipe.image" class="detail-image rounded" :src="'/' + recipe.image" :alt="recipe.title">
      <div class="row g-4 my-2">
        <section class="col-md-4"><h2 class="h3">Ингредиенты</h2><ul><li v-for="(item,i) in recipe.ingredients" :key="i">{{ item }}</li></ul></section>
        <section class="col-md-8"><h2 class="h3">Приготовление</h2><ol><li v-for="(step,i) in recipe.steps" :key="i">{{ step }}</li></ol></section>
      </div>
      <details v-if="recipe.video" class="mb-4" @toggle="showVideo = $event.target.open">
        <summary>Видео приготовления</summary>
        <div v-if="showVideo" class="ratio ratio-16x9"><iframe :src="'https://www.youtube-nocookie.com/embed/' + recipe.video" :title="'Видео: ' + recipe.title" allowfullscreen></iframe></div>
        <a :href="'https://www.youtube.com/watch?v=' + recipe.video">Посмотреть на YouTube</a>
      </details>
      <RecipeActions :recipe="recipe" @change="updateAction" />
      <RecipeComments :recipe-id="id" :comments="recipe.comments" @added="recipe.comments.push($event)" />
    </article>
  </LoadStatus>
</template>
