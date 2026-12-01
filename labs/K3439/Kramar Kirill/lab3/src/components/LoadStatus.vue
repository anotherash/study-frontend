<script setup>
defineProps({ loading: Boolean, error: String })
defineEmits(['retry'])
</script>
<template>
  <p v-if="loading" role="status">Загрузка…</p>
  <div v-else-if="error" class="alert alert-danger" role="alert">
    {{ error }} <button class="btn btn-outline-secondary" @click="$emit('retry')">Повторить</button>
  </div>
  <slot v-else />
</template>
