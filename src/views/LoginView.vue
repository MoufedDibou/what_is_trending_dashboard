<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Loader2, Sparkles } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import BrandLogo from '@/components/BrandLogo.vue'

const { t } = useI18n()
const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(email.value, password.value)
    router.push((route.query.redirect as string) ?? { name: 'dashboard' })
  } catch (e: any) {
    error.value = e?.response?.data?.message ?? t('auth.invalid')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen grid lg:grid-cols-2">
    <!-- Left: Brand panel with image -->
    <div class="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden">
      <!-- Background photo -->
      <div
        class="absolute inset-0 bg-cover bg-center"
        style="background-image: url('https://picsum.photos/seed/syria-heritage/1600/1400')"
      />
      <!-- Gradient overlay -->
      <div
        class="absolute inset-0 bg-gradient-to-br from-primary/95 via-primary/80 to-orange-900/90"
      />
      <!-- Geometric pattern -->
      <div
        class="absolute inset-0 opacity-10"
        style="
          background-image: url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cpath d='M40 0l40 40-40 40L0 40z' fill='none' stroke='white' stroke-width='1'/%3E%3C/svg%3E&quot;);
        "
      />

      <!-- Content -->
      <div class="relative z-10 text-white">
        <div class="flex items-center gap-3">
          <div
            class="size-10 rounded-lg bg-white/20 backdrop-blur flex items-center justify-center"
          >
            <Sparkles class="size-5" />
          </div>
          <div>
            <p class="font-bold text-xl">شو الدارج</p>
            <p class="text-xs text-white/80 tracking-widest">WHAT_IS_TRENDING</p>
          </div>
        </div>
      </div>

      <div class="relative z-10 text-white max-w-md">
        <h2 class="text-4xl font-bold leading-tight mb-4">اكتشف ما تشتهر به سوريا</h2>
        <p class="text-white/90 leading-relaxed">
          من حلاوة الجبن في حماة إلى معالم دمشق العريقة — لوحة تحكم واحدة لإدارة كل ما يبحث عنه
          الزائر.
        </p>
      </div>

      <p class="relative z-10 text-xs text-white/60">
        © {{ new Date().getFullYear() }} what_is_trending
      </p>
    </div>

    <!-- Right: Form -->
    <div class="flex items-center justify-center p-6 md:p-12 bg-background damask-pattern">
      <div class="w-full max-w-sm space-y-8">
        <!-- Brand mobile -->
        <div class="lg:hidden text-center">
          <BrandLogo :size="48" class="justify-center" />
        </div>

        <div class="space-y-2 text-center lg:text-start">
          <h1 class="text-3xl font-bold">{{ t('auth.title') }}</h1>
          <p class="text-muted-foreground">{{ t('auth.subtitle') }}</p>
        </div>

        <form class="space-y-5" @submit.prevent="submit">
          <div class="space-y-2">
            <Label for="email">{{ t('auth.email') }}</Label>
            <Input
              id="email"
              v-model="email"
              type="email"
              dir="ltr"
              autocomplete="username"
              required
            />
          </div>

          <div class="space-y-2">
            <Label for="password">{{ t('auth.password') }}</Label>
            <Input
              id="password"
              v-model="password"
              type="password"
              dir="ltr"
              autocomplete="current-password"
              required
            />
          </div>

          <p v-if="error" class="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
            {{ error }}
          </p>

          <Button type="submit" class="w-full h-11 text-base" :disabled="loading">
            <Loader2 v-if="loading" class="size-4 me-2 animate-spin" />
            {{ loading ? t('auth.loggingIn') : t('auth.login') }}
          </Button>
        </form>

        <p class="text-xs text-center text-muted-foreground">نسخة 1.0 — منصة تحكم داخلية</p>
      </div>
    </div>
  </div>
</template>
