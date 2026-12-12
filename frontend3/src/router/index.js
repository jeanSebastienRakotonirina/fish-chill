import { createRouter, createWebHistory } from 'vue-router'
import { isAuthenticated, getUser } from '../services/auth'

const routes = [
  {
    path: '/',
    name: 'landing',
    component: () => import('../views/LandingView.vue'),
    meta: { public: true }
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { public: true }
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../views/RegisterView.vue'),
    meta: { public: true }
  },
  {
    path: '/app',
    name: 'map',
    component: () => import('../views/MapView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/captures',
    name: 'catches',
    component: () => import('../views/CatchesView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/filets',
    name: 'nets',
    component: () => import('../views/NetsView.vue'),
    meta: { requiresAuth: true, roles: ['admin', 'terre', 'embarque'] }
  },
  {
    path: '/saisie',
    name: 'entry',
    component: () => import('../views/DataEntryView.vue'),
    meta: { requiresAuth: true, roles: ['admin', 'terre', 'embarque'] }
  },
  {
    path: '/stats',
    name: 'stats',
    component: () => import('../views/StatsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/navire/:id',
    name: 'vessel-detail',
    component: () => import('../views/VesselDetailView.vue'),
    props: true,
    meta: { requiresAuth: true }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to) => {
  if (to.meta.public) {
    if (isAuthenticated() && (to.name === 'login' || to.name === 'register')) {
      return { name: 'map' }
    }
    return true
  }

  if (to.meta.requiresAuth && !isAuthenticated()) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.roles?.length) {
    const user = getUser()
    if (!user || !to.meta.roles.includes(user.role)) {
      return { name: 'map' }
    }
  }

  return true
})

export default router
