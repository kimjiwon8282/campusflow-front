<script setup>
defineProps({
  title: { type: String, required: true },
  tabs: { type: Array, required: true },
  activeTab: { type: String, required: true },
})
const emit = defineEmits(['update:activeTab'])
</script>

<template>
  <aside class="sidebar">
    <h2>{{ title }}</h2>
    <nav class="tabbar">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab"
        :class="{ active: activeTab === tab.key }"
        @click="emit('update:activeTab', tab.key)"
      >
        {{ tab.label }}
      </button>
    </nav>
  </aside>
</template>
