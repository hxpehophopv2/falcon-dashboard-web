import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '../views/DashboardView.vue'
import LaneControlView from '../views/LaneControlView.vue'

/**
 * F.A.L.C.O.N. — Route Configuration
 *
 * Eagerly loaded (core routes):
 *   /dashboard     → DashboardView.vue
 *   /lane-control  → LaneControlView.vue
 *
 * Lazy loaded (secondary routes — code-split for faster initial load):
 *   /enforcement   → EnforcementView.vue
 *   /reports       → ReportsView.vue
 *   /settings      → SettingsView.vue
 */
const routes = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: DashboardView,
    meta: { title: 'ภาพรวมระบบ', icon: 'bx bx-home-alt' },
  },
  {
    path: '/lane-control',
    name: 'lane-control',
    component: LaneControlView,
    meta: { title: 'ควบคุมเลน VMS', icon: 'bx bx-traffic-barrier' },
  },
  {
    path: '/enforcement',
    name: 'enforcement',
    component: () => import('../views/EnforcementView.vue'),
    meta: { title: 'บังคับใช้กฎหมาย', icon: 'bx bx-camera' },
  },
  {
    path: '/reports',
    name: 'reports',
    component: () => import('../views/ReportsView.vue'),
    meta: { title: 'รายงานและสถิติ', icon: 'bx bx-bar-chart-alt-2' },
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('../views/SettingsView.vue'),
    meta: { title: 'ตั้งค่าระบบ', icon: 'bx bx-cog' },
  },
  // Catch-all → redirect to dashboard
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

// Update document title on route change
router.afterEach((to) => {
  document.title = to.meta.title
    ? `${to.meta.title} — F.A.L.C.O.N.`
    : 'F.A.L.C.O.N.'
})

export default router
