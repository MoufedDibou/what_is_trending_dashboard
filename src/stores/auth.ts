// src/stores/auth.ts
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api } from '@/lib/api'

interface AdminUser {
  id: number
  name: string
  email: string
  locale: 'ar' | 'en'
  roles: string[]
  permissions: string[]
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('auth_token'))
  const user = ref<AdminUser | null>(JSON.parse(localStorage.getItem('auth_user') ?? 'null'))

  const isAuthenticated = computed(() => !!token.value)
  const hasPermission = (perm: string) => user.value?.permissions?.includes(perm) ?? false

  async function login(email: string, password: string) {
    const { data } = await api.post('/admin/auth/login', {
      email,
      password,
      device_name: 'vue-dashboard',
    })
    token.value = data.token
    user.value = data.user
    localStorage.setItem('auth_token', data.token)
    localStorage.setItem('auth_user', JSON.stringify(data.user))
  }

  async function logout() {
    try {
      await api.post('/admin/auth/logout')
    } finally {
      clear()
    }
  }

  function clear() {
    token.value = null
    user.value = null
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  }

  return { token, user, isAuthenticated, hasPermission, login, logout, clear }
})
