import api from './api'

const TOKEN_KEY = 'fishchill-token'
const USER_KEY = 'fishchill-user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setAuth(token, user) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function isAuthenticated() {
  return !!getToken()
}

export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password })
  if (!data?.token || !data?.user) {
    throw new Error('Réponse d’authentification invalide')
  }
  setAuth(data.token, data.user)
  return data
}

export async function register(payload) {
  const { data } = await api.post('/auth/register', payload)
  if (!data?.token || !data?.user) {
    throw new Error('Réponse d’inscription invalide')
  }
  setAuth(data.token, data.user)
  return data
}

export async function fetchMe() {
  const { data } = await api.get('/auth/me')
  if (data?.user) {
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
  }
  return data?.user
}

export function logout() {
  clearAuth()
}

// JWT sur chaque requête (Axios 1.x)
api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    if (config.headers && typeof config.headers.set === 'function') {
      config.headers.set('Authorization', `Bearer ${token}`)
    } else {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// 401 → déconnexion (sauf login/register)
api.interceptors.response.use(
  (r) => r,
  (err) => {
    const status = err.response?.status
    const url = String(err.config?.url || '')
    const isAuthCall = url.includes('/auth/login') || url.includes('/auth/register')

    if (status === 401 && !isAuthCall) {
      clearAuth()
      const path = window.location.pathname || ''
      if (
        !path.startsWith('/login') &&
        !path.startsWith('/register') &&
        path !== '/'
      ) {
        if (!window.__fishchill_redirecting) {
          window.__fishchill_redirecting = true
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(err)
  }
)