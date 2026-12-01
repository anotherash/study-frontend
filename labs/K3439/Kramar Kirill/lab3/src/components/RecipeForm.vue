<script setup>
import { reactive } from 'vue'
defineProps({ saving: Boolean })
const emit = defineEmits(['save'])
const form = reactive({ title: '', minutes: 20, description: '' })

function submit() {
  emit('save', { title: form.title.trim(), minutes: form.minutes, description: form.description.trim() })
}
</script>

<template>
  <form class="card p-4 d-grid gap-3" @submit.prevent="submit">
    <div>
      <label class="form-label" for="title">Название блюда</label>
      <input id="title" v-model="form.title" class="form-control" required maxlength="90" pattern=".*\S.*">
    </div>
    <div>
      <label class="form-label" for="minutes">Время приготовления, мин</label>
      <input id="minutes" v-model.number="form.minutes" class="form-control" type="number" required min="1" max="1440">
    </div>
    <div>
      <label class="form-label" for="description">Краткое описание</label>
      <textarea id="description" v-model="form.description" class="form-control" required maxlength="300" rows="3"
        @input="$event.target.setCustomValidity($event.target.value.trim() ? '' : 'Введите описание блюда.')"></textarea>
    </div>
    <button class="btn btn-success justify-self-start" :disabled="saving">{{ saving ? 'Сохранение…' : 'Сохранить рецепт' }}</button>
  </form>
</template>
