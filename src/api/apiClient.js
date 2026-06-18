export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

const CSRF_COOKIE_NAME = 'XSRF-TOKEN'
const CSRF_HEADER_NAME = 'X-XSRF-TOKEN'
const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])
const NO_REISSUE_PATHS = new Set(['/csrf', '/auth/login', '/auth/reissue', '/auth/logout'])
const CSRF_COOKIE_ERROR_MESSAGE = 'CSRF token cookie was not found after /csrf request. Check XSRF-TOKEN cookie Path and HttpOnly settings.'

let csrfPromise = null
let reissuePromise = null
let onUnauthorized = null

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

export function getCookie(name) {
  if (typeof document === 'undefined' || !document.cookie) return null

  const cookies = document.cookie.split('; ')

  for (const cookie of cookies) {
    const [key, ...valueParts] = cookie.split('=')
    if (key === name) {
      return decodeURIComponent(valueParts.join('='))
    }
  }

  return null
}

function isJsonResponse(response) {
  return response.headers.get('content-type')?.includes('application/json')
}

async function readResponseBody(response) {
  if (response.status === 204) return null
  if (isJsonResponse(response)) return response.json()
  const text = await response.text()
  return text || null
}

function createApiError(response, body) {
  const error = new Error(body?.message || `API request failed: ${response.status}`)
  error.status = response.status
  error.code = body?.code
  error.body = body
  return error
}

function normalizeHeaders(headers = {}) {
  return headers instanceof Headers ? Object.fromEntries(headers.entries()) : { ...headers }
}

function hasRequestBody(options) {
  return options.body !== undefined && options.body !== null
}

function shouldUseJsonContentType(options, headers) {
  return hasRequestBody(options) && !(options.body instanceof FormData) && !headers['Content-Type']
}

function createClientError(message, body = null) {
  const error = new Error(message)
  error.status = 0
  error.code = 'CLIENT_ERROR'
  error.body = body
  return error
}

export async function ensureCsrfToken({ force = false } = {}) {
  const currentToken = getCookie(CSRF_COOKIE_NAME)
  if (!force && currentToken) return currentToken

  if (!csrfPromise) {
    csrfPromise = rawRequest('/csrf', { method: 'GET' }, { skipCsrf: true, skipReissue: true })
      .finally(() => {
        csrfPromise = null
      })
  }

  await csrfPromise
  const token = getCookie(CSRF_COOKIE_NAME)

  if (!token) {
    throw createClientError(CSRF_COOKIE_ERROR_MESSAGE, {
      cookieName: CSRF_COOKIE_NAME,
      expectedPath: '/',
      expectedHttpOnly: false,
    })
  }

  return token
}

async function prepareRequest(path, options = {}, meta = {}) {
  const method = (options.method || 'GET').toUpperCase()
  const headers = normalizeHeaders(options.headers)

  if (shouldUseJsonContentType(options, headers)) {
    headers['Content-Type'] = 'application/json'
  }

  if (!meta.skipCsrf && UNSAFE_METHODS.has(method)) {
    const csrfToken = await ensureCsrfToken({ force: Boolean(meta.forceCsrf) })
    headers[CSRF_HEADER_NAME] = csrfToken
  }

  return {
    ...options,
    method,
    credentials: 'include',
    headers,
  }
}

async function rawRequest(path, options = {}, meta = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, await prepareRequest(path, options, meta))
  const body = await readResponseBody(response)

  if (!response.ok) {
    throw createApiError(response, body)
  }

  return body
}

async function reissueAccessToken() {
  if (!reissuePromise) {
    reissuePromise = rawRequest('/auth/reissue', { method: 'POST' }, { skipReissue: true })
      .finally(() => {
        reissuePromise = null
      })
  }

  return reissuePromise
}

function canTryReissue(path, meta) {
  return !meta.skipReissue && !NO_REISSUE_PATHS.has(path)
}

export async function request(path, options = {}, meta = {}) {
  try {
    return await rawRequest(path, options, meta)
  } catch (error) {
    if (error.status !== 401 || !canTryReissue(path, meta)) {
      throw error
    }

    try {
      await reissueAccessToken()
      return await rawRequest(path, options, { ...meta, skipReissue: true })
    } catch (retryError) {
      onUnauthorized?.()
      throw retryError
    }
  }
}

export const authApi = {
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }, { skipReissue: true, forceCsrf: true }),
  me: () => request('/members/me'),
  reissue: () => request('/auth/reissue', { method: 'POST' }, { skipReissue: true }),
  logout: () => request('/auth/logout', { method: 'POST' }, { skipReissue: true }),
}

export const studentEnrollmentApi = {
  context: () => request('/student/enrollments/context'),
  list: (query) => request(`/student/enrollments?${new URLSearchParams(query)}`),
  manualRequired: (query) => request(`/student/enrollments/manual-required?${new URLSearchParams(query)}`),
  courses: (query) => request(`/student/enrollments/courses?${new URLSearchParams(query)}`),
  apply: (courseOfferingId) => request('/student/enrollments', {
    method: 'POST',
    body: JSON.stringify({ courseOfferingId }),
  }),
  cancel: (enrollmentId) => request(`/student/enrollments/${enrollmentId}`, { method: 'DELETE' }),
}

export const studentCatalogApi = {
  courses: (query) => request(`/student/catalog/courses?${new URLSearchParams(query)}`),
}

export const studentWishCourseApi = {
  candidates: (query) => request(`/student/wish-courses/candidates?${new URLSearchParams(query)}`),
  list: (query) => request(`/student/wish-courses?${new URLSearchParams(query)}`),
  create: (courseOfferingId) => request('/student/wish-courses', {
    method: 'POST',
    body: JSON.stringify({ courseOfferingId }),
  }),
  remove: (wishCourseId) => request(`/student/wish-courses/${wishCourseId}`, { method: 'DELETE' }),
  updateAutoApply: (wishCourseId, autoApply) => request(`/student/wish-courses/${wishCourseId}/auto-apply`, {
    method: 'PATCH',
    body: JSON.stringify({ autoApply }),
  }),
  checkAutoApply: (year, term) => request('/student/wish-courses/auto-apply/check', {
    method: 'POST',
    body: JSON.stringify({ year, term }),
  }),
}
