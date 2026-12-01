import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import 'bootstrap/dist/css/bootstrap.min.css'
import './site.css'
import App from './App.vue'
import CatalogPage from './views/CatalogPage.vue'
import AddRecipePage from './views/AddRecipePage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: CatalogPage, meta: { title: 'Каталог рецептов' } },
    { path: '/add', component: AddRecipePage, meta: { title: 'Новый рецепт' } }
  ]
})
router.afterEach(to => { document.title = to.meta.title + ' | Кулинарная тетрадь' })
createApp(App).use(createPinia()).use(router).mount('#app')
