import { reactive, readonly } from 'vue'
import { authApi, setUnauthorizedHandler } from '../api/apiClient'

const state = reactive({
  user: null,
  loading: false,
  initialized: false,
  error: '',
})

export function routeByRole(role) {
  if (role === 'STUDENT') return '/student'
  if (role === 'PROFESSOR') return '/professor'
  if (role === 'STAFF') return '/staff'
  return '/login'
}

function toErrorMessage(error) {
  return error?.message || 'Authentication request failed.'
}

function setUser(user) {
  state.user = user
  state.error = ''
}

function clearUser() {
  state.user = null
}

setUnauthorizedHandler(() => {
  clearUser()
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('campusflow:unauthorized'))
  }
})

async function fetchMe() {
  state.loading = true
  state.error = ''

  try {
    const user = await authApi.me()
    setUser(user)
    return user
  } catch (error) {
    clearUser()
    state.error = ''
    return null
  } finally {
    state.loading = false
  }
}

async function initializeAuth() {
  if (state.initialized) return state.user

  try {
    return await fetchMe()
  } finally {
    state.initialized = true
  }
}

async function login(loginId, password) {
  state.loading = true
  state.error = ''

  try {
    await authApi.login({ loginId, password })
    const user = await authApi.me()
    setUser(user)
    state.initialized = true
    return user
  } catch (error) {
    clearUser()
    state.error = toErrorMessage(error)
    throw error
  } finally {
    state.loading = false
  }
}

async function logout() {
  state.loading = true

  try {
    await authApi.logout()
  } catch (error) {
    state.error = toErrorMessage(error)
  } finally {
    clearUser()
    state.initialized = true
    state.loading = false
  }
}

function isAuthenticated() {
  return Boolean(state.user)
}

function hasRole(role) {
  return state.user?.role === role
}

export function useAuth() {
  return {
    state: readonly(state),
    get user() {
      return state.user
    },
    get loading() {
      return state.loading
    },
    get initialized() {
      return state.initialized
    },
    get error() {
      return state.error
    },
    initializeAuth,
    login,
    logout,
    fetchMe,
    setUser,
    clearUser,
    isAuthenticated,
    hasRole,
  }
}
