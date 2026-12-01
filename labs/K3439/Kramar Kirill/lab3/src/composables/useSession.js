import { computed, ref } from 'vue'
import axios from 'axios'

const key = 'recipes.lab3.session'
const session = ref(JSON.parse(sessionStorage.getItem(key) || 'null'))
const user = computed(() => session.value?.user)
export const api = axios.create({ baseURL: '/api', timeout: 10000 })
api.interceptors.request.use(config => {
  if (session.value) config.headers.Authorization = 'Bearer ' + session.value.accessToken
  return config
})
function logout() {
  session.value = null
  sessionStorage.removeItem(key)
}
api.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401 && session.value) {
    logout()
    location.replace('/login?expired=1')
  }
  return Promise.reject(error)
})
async function signIn(path, fields) {
  const { data } = await api.post(path, fields)
  sessionStorage.setItem(key, JSON.stringify(data))
  session.value = data
}
export function useSession() { return { user, signIn, logout } }
