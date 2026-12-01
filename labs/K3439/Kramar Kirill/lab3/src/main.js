import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import 'bootstrap/dist/css/bootstrap.min.css'
import './site.css'
import App from './App.vue'
import Catalog from './views/CatalogPage.vue'
import Detail from './views/RecipePage.vue'
import Account from './views/AccountPage.vue'
import Profile from './views/ProfilePage.vue'
import Add from './views/AddRecipePage.vue'
import NotFound from './views/NotFound.vue'
import { useSession } from './composables/useSession'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: Catalog, meta: { title: 'Каталог рецептов' } },
    { path: '/recipes/:id', name: 'recipe', component: Detail, props: true, meta: { title: 'Рецепт' } },
    { path: '/login', component: Account, meta: { title: 'Вход' } },
    { path: '/register', component: Account, props: { register: true }, meta: { title: 'Регистрация' } },
    { path: '/profile', component: Profile, meta: { title: 'Мой кабинет', private: true } },
    { path: '/add', component: Add, meta: { title: 'Новый рецепт', private: true } },
    { path: '/:pathMatch(.*)*', component: NotFound, meta: { title: 'Страница не найдена' } }
  ]
})
router.beforeEach(to => {
  if (to.meta.private && !useSession().user.value) return { path: '/login', query: { next: to.path } }
})
router.afterEach(to => { document.title = to.meta.title + ' | Кулинарная тетрадь' })
createApp(App).use(createPinia()).use(router).mount('#app')
