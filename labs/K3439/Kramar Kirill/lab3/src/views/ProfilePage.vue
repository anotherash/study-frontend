<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSession, api } from '../composables/useSession'
import { useLoad } from '../composables/useLoad'
import LoadStatus from '../components/LoadStatus.vue'
const router = useRouter()
const { user, logout } = useSession()
const saved = ref([]), posts = ref([]), following = ref([])
const { loading, error, load } = useLoad(async () => {
  const [recipes, bookmarks, authors] = await Promise.all(['recipes','saved','following'].map(path => api.get(path)))
  saved.value = recipes.data.filter(r => bookmarks.data.some(b => b.recipeId === r.id))
  posts.value = recipes.data.filter(r => r.userId === user.value.id)
  following.value = authors.data
})
function leave() { logout(); router.replace('/') }
</script>
<template>
  <h1>Мой кабинет</h1>
  <p>{{ user?.name }} · {{ user?.email }} <button class="btn btn-sm btn-outline-secondary" @click="leave">Выйти</button></p>
  <RouterLink class="btn btn-success" to="/add">Опубликовать рецепт</RouterLink>
  <LoadStatus :loading="loading" :error="error" @retry="load">
    <div class="row g-3 mt-2">
      <section v-for="group in [{ label:'Избранное', items:saved }, { label:'Мои публикации', items:posts }]" :key="group.label" class="col-md-4">
        <div class="card p-3 h-100"><h2 class="h4">{{ group.label }}</h2>
          <ul v-if="group.items.length"><li v-for="r in group.items" :key="r.id"><RouterLink :to="{ name:'recipe', params:{ id:r.id } }">{{ r.title }}</RouterLink></li></ul>
          <p v-else>Пока нет рецептов.</p>
        </div>
      </section>
      <section class="col-md-4"><div class="card p-3 h-100"><h2 class="h4">Подписки</h2>
        <ul v-if="following.length"><li v-for="f in following" :key="f.id">{{ f.author }}</li></ul><p v-else>Пока нет подписок.</p>
      </div></section>
    </div>
  </LoadStatus>
</template>
