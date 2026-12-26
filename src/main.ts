import 'vue-sonner/style.css'
import './assets/main.css'
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'
import App from './App.vue'
import router from './router'
import { i18n } from './i18n'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(i18n)
app.use(VueQueryPlugin, {
  queryClientConfig: {
    defaultOptions: {
      queries: {
        staleTime: 30_000, // 30 ثانية — مناسب للوحة إدارة
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  },
})
app.mount('#app')
