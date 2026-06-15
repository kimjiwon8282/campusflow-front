<script setup>
import { badgeClass, statusLabel } from '../utils/formatters'

defineProps({
  status: { type: String, default: '' },
  label: { type: String, default: '' },
})
</script>

<template>
  <span :class="badgeClass(status)">{{ label || statusLabel(status) }}</span>
</template>
