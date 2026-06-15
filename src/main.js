import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import LoginView from './views/LoginView.vue'
import StudentView from './views/StudentView.vue'
import ProfessorView from './views/ProfessorView.vue'
import StaffView from './views/StaffView.vue'
import { routeByRole, useAuth } from './stores/authStore'
import './styles.css'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: LoginView, meta: { guestOnly: true } },
  { path: '/student', component: StudentView, meta: { requiresAuth: true, role: 'STUDENT' } },
  { path: '/professor', component: ProfessorView, meta: { requiresAuth: true, role: 'PROFESSOR' } },
  { path: '/staff', component: StaffView, meta: { requiresAuth: true, role: 'STAFF' } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

window.addEventListener('campusflow:unauthorized', () => {
  if (router.currentRoute.value.path !== '/login') {
    router.push('/login')
  }
})

router.beforeEach(async (to) => {
  const auth = useAuth()

  if (!auth.initialized) {
    await auth.initializeAuth()
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated()) {
    return '/login'
  }

  if (to.meta.guestOnly && auth.isAuthenticated()) {
    return routeByRole(auth.user.role)
  }

  if (to.meta.role && auth.isAuthenticated() && !auth.hasRole(to.meta.role)) {
    return routeByRole(auth.user.role)
  }

  return true
})

createApp(App).use(router).mount('#app')
