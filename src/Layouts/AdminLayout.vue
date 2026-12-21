<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  LayoutDashboard,
  Globe,
  Map,
  Building2,
  Home,
  Tags,
  Landmark,
  Users,
  LogOut,
  Languages,
} from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useDirection } from '@/i18n/composables'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

const { t } = useI18n()
const { locale, setLocale } = useDirection()
const auth = useAuthStore()
const router = useRouter()

const navItems = [
  { name: 'dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
  // { name: 'countries', label: 'nav.countries', icon: Globe },
  // { name: 'governorates', label: 'nav.governorates', icon: Map },
  // { name: 'cities', label: 'nav.cities', icon: Building2 },
  // { name: 'villages', label: 'nav.villages', icon: Home },
  // { name: 'categories', label: 'nav.categories', icon: Tags },
  // { name: 'attractions', label: 'nav.attractions', icon: Landmark },
  // { name: 'users', label: 'nav.users', icon: Users },
]

async function handleLogout() {
  await auth.logout()
  router.push({ name: 'login' })
}

function toggleLocale() {
  setLocale(locale.value === 'ar' ? 'en' : 'ar')
}
</script>

<template>
  <div class="flex min-h-screen bg-muted/30">
    <!-- Sidebar -->
    <aside class="w-64 border-e bg-background flex flex-col">
      <div class="p-5 border-b">
        <h1 class="text-lg font-bold text-primary">what_is_trending</h1>
        <p class="text-xs text-muted-foreground mt-1">{{ t('auth.title') }}</p>
      </div>

      <nav class="flex-1 p-3 space-y-1">
        <RouterLink
          v-for="item in navItems"
          :key="item.name"
          :to="{ name: item.name }"
          class="flex items-center gap-3 px-3 py-2 rounded-md text-sm hover:bg-muted transition-colors [&.router-link-active]:bg-primary/10 [&.router-link-active]:text-primary [&.router-link-active]:font-medium"
        >
          <component :is="item.icon" class="size-4 shrink-0" />
          <span>{{ t(item.label) }}</span>
        </RouterLink>
      </nav>

      <div class="p-4 border-t space-y-3">
        <div class="flex items-center gap-2 text-sm">
          <div
            class="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold"
          >
            {{ auth.user?.name?.charAt(0) }}
          </div>
          <div class="min-w-0">
            <p class="font-medium truncate">{{ auth.user?.name }}</p>
            <Badge variant="secondary" class="text-[10px] mt-0.5">
              {{ auth.user?.roles?.[0] }}
            </Badge>
          </div>
        </div>

        <div class="flex gap-2">
          <Button variant="outline" size="sm" class="flex-1" @click="toggleLocale">
            <Languages class="size-3.5 me-1.5" />
            {{ locale === 'ar' ? 'EN' : 'ع' }}
          </Button>
          <Button variant="outline" size="sm" class="flex-1" @click="handleLogout">
            <LogOut class="size-3.5 me-1.5" />
            {{ t('auth.logout') }}
          </Button>
        </div>
      </div>
    </aside>

    <!-- Main -->
    <main class="flex-1 min-w-0">
      <RouterView />
    </main>
  </div>
</template>
