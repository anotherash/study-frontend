import { onMounted, ref } from 'vue'

export function useLoad(fetchData) {
  const loading = ref(true)
  const error = ref('')
  async function load() {
    loading.value = true
    error.value = ''
    try { await fetchData() }
    catch (e) {
      error.value = e.response?.status === 404 ? 'Рецепт не найден.' : 'Не удалось загрузить данные. Попробуйте ещё раз.'
    } finally { loading.value = false }
  }
  onMounted(load)
  return { loading, error, load }
}
