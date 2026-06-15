<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})
</script>

<template>
  <section class="panel">
    <div class="panel-head">
      <h3>{{ title }}</h3>
      <span v-if="subtitle">{{ subtitle }}</span>
      <slot name="actions" />
    </div>
    <slot />
  </section>
</template>
