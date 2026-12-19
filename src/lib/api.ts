// src/lib/api.ts
import axios, { AxiosError } from 'axios'
import { useAuthStore } from '@/stores/auth'
import router from '@/router'
import { toast } from 'vue-sonner'

export const api = axios.create({
  baseURL: '/api/v1',
  headers: { Accept: 'application/json' },
})

// إرفاق التوكن + اللغة
api.interceptors.request.use((config) => {
  const auth = useAuthStore()
  if (auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`
  }
  config.headers['Accept-Language'] = localStorage.getItem('locale') ?? 'ar'
  return config
})

// معالجة موحّدة للأخطاء
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<any>) => {
    const status = error.response?.status
    const message = error.response?.data?.message ?? error.message ?? 'Unexpected error'

    if (status === 401) {
      const auth = useAuthStore()
      auth.clear()
      router.push({ name: 'login' })
    } else if (status === 403) {
      toast.error('ليس لديك صلاحية لهذا الإجراء')
    } else if (status === 422) {
      // أخطاء التحقق تُعاد للصفحة لتُعرض بجانب الحقول
      return Promise.reject(error)
    } else {
      toast.error(message)
    }

    return Promise.reject(error)
  },
)
