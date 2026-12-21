import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AdminLayout from '@/layouts/AdminLayout.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      component: AdminLayout,
      children: [
        { path: '', name: 'dashboard', component: () => import('@/views/DashboardView.vue') },
        // {
        //   path: 'countries',
        //   name: 'countries',
        //   component: () => import('@/views/countries/CountriesList.vue'),
        //   meta: { permission: 'geography.view' },
        // },
        // {
        //   path: 'governorates',
        //   name: 'governorates',
        //   component: () => import('@/views/governorates/GovernoratesList.vue'),
        //   meta: { permission: 'geography.view' },
        // },
        // {
        //   path: 'cities',
        //   name: 'cities',
        //   component: () => import('@/views/cities/CitiesList.vue'),
        //   meta: { permission: 'geography.view' },
        // },
        // {
        //   path: 'villages',
        //   name: 'villages',
        //   component: () => import('@/views/villages/VillagesList.vue'),
        //   meta: { permission: 'geography.view' },
        // },
        // {
        //   path: 'categories',
        //   name: 'categories',
        //   component: () => import('@/views/categories/CategoriesList.vue'),
        //   meta: { permission: 'categories.view' },
        // },
        // {
        //   path: 'attractions',
        //   name: 'attractions',
        //   component: () => import('@/views/attractions/AttractionsList.vue'),
        //   meta: { permission: 'attractions.view' },
        // },
        // {
        //   path: 'users',
        //   name: 'users',
        //   component: () => import('@/views/users/UsersList.vue'),
        //   meta: { permission: 'users.view' },
        // },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.public) {
    return auth.isAuthenticated ? { name: 'dashboard' } : true
  }

  if (!auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.permission && !auth.hasPermission(to.meta.permission as string)) {
    return { name: 'dashboard' }
  }

  return true
})

export default router
