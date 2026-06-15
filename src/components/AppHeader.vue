<script setup>
import { useRouter } from 'vue-router'
import { useAuth } from '../stores/authStore'
import { roleLabel } from '../utils/formatters'

const props = defineProps({
  user: { type: Object, required: true },
  title: { type: String, default: '수강신청 시스템' },
  breadcrumb: { type: String, default: '홈' },
})

const router = useRouter()
const auth = useAuth()

async function logout() {
  await auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="utility-bar">
    <div class="layout-inner utility-inner">
      <span>CampusFlow</span>
      <span>학사 수강관리 시스템</span>
      <span>{{ roleLabel(props.user.role) }}</span>
    </div>
  </div>

  <header class="brand-header">
    <div class="layout-inner brand-inner">
      <div class="system-brand">
        <span class="brand-mark" aria-hidden="true">CF</span>
        <div>
          <p>부산대학교</p>
          <h1>{{ title }}</h1>
          <span>CampusFlow</span>
        </div>
      </div>
      <div class="user-area">
        <span class="user-name">{{ props.user.name }} <small>({{ props.user.department }})</small></span>
        <span class="role-badge">{{ roleLabel(props.user.role) }}</span>
        <button class="btn btn-ghost" @click="logout">로그아웃</button>
      </div>
    </div>
  </header>

  <div class="context-bar">
    <div class="layout-inner">{{ breadcrumb }}</div>
  </div>
</template>
