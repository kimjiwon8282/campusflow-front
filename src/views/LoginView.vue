<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { routeByRole, useAuth } from '../stores/authStore'

const router = useRouter()
const auth = useAuth()

const loginId = ref('')
const password = ref('')
const message = ref('')

async function submit() {
  message.value = ''

  try {
    const user = await auth.login(loginId.value.trim(), password.value)
    router.push(routeByRole(user.role))
  } catch (error) {
    message.value = error?.message || '아이디 또는 비밀번호가 올바르지 않습니다.'
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-card">
      <div class="login-brand">
        <span class="brand-mark large">CF</span>
        <p>부산대학교</p>
        <h1>CampusFlow</h1>
        <span>학사 수강관리 시스템</span>
      </div>

      <form class="login-form" @submit.prevent="submit">
        <label>
          아이디
          <input v-model="loginId" type="text" autocomplete="username" :disabled="auth.loading" />
        </label>
        <label>
          비밀번호
          <input v-model="password" type="password" autocomplete="current-password" :disabled="auth.loading" />
        </label>
        <p v-if="message" class="form-message error">{{ message }}</p>
        <button class="btn btn-primary btn-wide" type="submit" :disabled="auth.loading">
          {{ auth.loading ? '로그인 중...' : '로그인' }}
        </button>
      </form>

      <p class="login-help">
        백엔드 DB에 등록된 STUDENT / PROFESSOR / STAFF 계정으로 로그인해 주세요.
      </p>
    </section>
  </main>
</template>
