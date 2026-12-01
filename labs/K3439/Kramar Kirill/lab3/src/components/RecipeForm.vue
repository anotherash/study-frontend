<script setup>
import { reactive, ref } from 'vue'
import { types, levels } from '../options'
defineProps({ saving: Boolean })
const emit = defineEmits(['save'])
const form = reactive({ title: '', minutes: 20, description: '', type:types[0], level:levels[0], ingredients:'', steps:'' })

const error = ref('')
function submit() {
  const lines = value => value.split('\n').map(s => s.trim()).filter(Boolean)
  const ingredients = lines(form.ingredients), steps = lines(form.steps)
  if (!ingredients.length || !steps.length) { error.value = 'Укажите ингредиенты и шаги.'; return }
  error.value = ''
  emit('save', { ingredients, steps, type:form.type, level:form.level, title: form.title.trim(), minutes: form.minutes, description: form.description.trim() })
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
    <label>Тип блюда<select v-model="form.type" class="form-select"><option v-for="t in types" :key="t">{{ t }}</option></select></label>
    <label>Сложность<select v-model="form.level" class="form-select"><option v-for="l in levels" :key="l">{{ l }}</option></select></label>
    <label>Ингредиенты (каждый с новой строки)<textarea id="ingredients" v-model="form.ingredients" class="form-control" required></textarea></label>
    <label>Шаги приготовления (каждый с новой строки)<textarea id="steps" v-model="form.steps" class="form-control" required></textarea></label>
    <p v-if="error" role="alert" class="text-danger">{{ error }}</p>
    <button class="btn btn-success justify-self-start" :disabled="saving">{{ saving ? 'Сохранение…' : 'Сохранить рецепт' }}</button>
  </form>
</template>
