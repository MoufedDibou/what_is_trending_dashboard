<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const auth = useAuthStore()
</script>

<template>
  <div class="p-6 space-y-6">
    <div>
      <h2 class="text-2xl font-bold">{{ t('nav.dashboard') }}</h2>
      <p class="text-muted-foreground mt-1">{{ auth.user?.name }} — {{ t('auth.title') }}</p>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <div class="rounded-lg border bg-background p-5">
        <p class="text-sm text-muted-foreground">{{ t('nav.attractions') }}</p>
        <p class="text-3xl font-bold mt-2">—</p>
      </div>
      <div class="rounded-lg border bg-background p-5">
        <p class="text-sm text-muted-foreground">{{ t('nav.cities') }}</p>
        <p class="text-3xl font-bold mt-2">—</p>
      </div>
      <div class="rounded-lg border bg-background p-5">
        <p class="text-sm text-muted-foreground">{{ t('nav.users') }}</p>
        <p class="text-3xl font-bold mt-2">—</p>
      </div>
    </div>
  </div>
</template>
