<script setup>
import { reactive, ref } from 'vue'
import { api, useSession } from '../composables/useSession'
import { useLoad } from '../composables/useLoad'
import LoadStatus from '../components/LoadStatus.vue'
import RecipeIcon from '../components/RecipeIcon.vue'
import RecipeActions from '../components/RecipeActions.vue'
import RecipeComments from '../components/RecipeComments.vue'
const props = defineProps({ id:String })
const { user } = useSession()
const recipe = ref(null), comments = ref([]), showVideo = ref(false)
const relations = reactive({ likes:[], saved:[], following:[] })
const { loading, error, load } = useLoad(async () => {
  const [detail, reviews, likes, saved, following] = await Promise.all([
    api.get('recipes/' + encodeURIComponent(props.id)), api.get('comments'), api.get('likes'),
    user.value ? api.get('saved') : null, user.value ? api.get('following') : null
  ])
  recipe.value = detail.data
  comments.value = reviews.data.filter(c => c.recipeId === props.id)
  Object.assign(relations, { likes:likes.data, saved:saved?.data || [], following:following?.data || [] })
})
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
      <RecipeActions :recipe="recipe" :relations="relations" @change="(key, rows) => relations[key] = rows" />
      <RecipeComments :recipe-id="id" :comments="comments" @added="comments.push($event)" />
    </article>
  </LoadStatus>
</template>
