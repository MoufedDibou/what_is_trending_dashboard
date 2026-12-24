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
import BrandLogo from '@/components/BrandLogo.vue'

const { t } = useI18n()
const { locale, setLocale } = useDirection()
const auth = useAuthStore()
const router = useRouter()

const navItems = [
  { name: 'dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
  { name: 'countries', label: 'nav.countries', icon: Globe },
  { name: 'governorates', label: 'nav.governorates', icon: Map },
  { name: 'cities', label: 'nav.cities', icon: Building2 },
  { name: 'villages', label: 'nav.villages', icon: Home },
  { name: 'categories', label: 'nav.categories', icon: Tags },
  { name: 'attractions', label: 'nav.attractions', icon: Landmark },
  { name: 'users', label: 'nav.users', icon: Users },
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
    <aside class="w-64 border-e bg-card flex flex-col shadow-sm">
      <!-- Brand -->
      <div class="p-5 border-b">
        <BrandLogo :size="36" />
      </div>

      <!-- Nav -->
      <nav class="flex-1 p-3 space-y-1 overflow-y-auto">
        <RouterLink
          :key="navItems[0]?.name"
          :to="{ name: navItems[0]?.name }"
          class="group flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-foreground/80 hover:bg-muted hover:text-foreground transition-all duration-150 [&.router-link-active]:bg-primary/10 [&.router-link-active]:text-primary [&.router-link-active]:font-medium [&.router-link-active]:shadow-inner"
        >
          <component :is="navItems[0]?.icon" class="size-4 shrink-0" />
          <span>{{ t(navItems[0]?.label ?? '') }}</span>
        </RouterLink>
        <p
          class="px-3 pt-2 pb-1 text-[10px] font-semibold text-muted-foreground tracking-wider uppercase"
        >
          الجغرافيا
        </p>
        <RouterLink
          v-for="item in navItems.slice(1, 5)"
          :key="item.name"
          :to="{ name: item.name }"
          class="group flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-foreground/80 hover:bg-muted hover:text-foreground transition-all duration-150 [&.router-link-active]:bg-primary/10 [&.router-link-active]:text-primary [&.router-link-active]:font-medium [&.router-link-active]:shadow-inner"
        >
          <component :is="item.icon" class="size-4 shrink-0" />
          <span>{{ t(item.label) }}</span>
        </RouterLink>

        <p
          class="px-3 pt-5 pb-1 text-[10px] font-semibold text-muted-foreground tracking-wider uppercase"
        >
          المحتوى
        </p>
        <RouterLink
          v-for="item in navItems.slice(5, 7)"
          :key="item.name"
          :to="{ name: item.name }"
          class="group flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-foreground/80 hover:bg-muted hover:text-foreground transition-all duration-150 [&.router-link-active]:bg-primary/10 [&.router-link-active]:text-primary [&.router-link-active]:font-medium"
        >
          <component :is="item.icon" class="size-4 shrink-0" />
          <span>{{ t(item.label) }}</span>
        </RouterLink>

        <p
          class="px-3 pt-5 pb-1 text-[10px] font-semibold text-muted-foreground tracking-wider uppercase"
        >
          الإدارة
        </p>
        <RouterLink
          :to="{ name: 'users' }"
          class="group flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-foreground/80 hover:bg-muted hover:text-foreground transition-all duration-150 [&.router-link-active]:bg-primary/10 [&.router-link-active]:text-primary [&.router-link-active]:font-medium"
        >
          <Users class="size-4 shrink-0" />
          <span>{{ t('nav.users') }}</span>
        </RouterLink>
      </nav>

      <!-- Footer -->
      <div class="p-3 border-t space-y-3">
        <div class="flex items-center gap-3 px-2 py-2 rounded-lg bg-muted/50">
          <div
            class="size-9 rounded-full bg-gradient-to-br from-primary to-orange-600 flex items-center justify-center text-primary-foreground font-bold text-sm shrink-0"
          >
            {{ auth.user?.name?.charAt(0) }}
          </div>
          <div class="min-w-0 flex-1">
            <p class="font-medium text-sm truncate">{{ auth.user?.name }}</p>
            <Badge variant="outline" class="text-[10px] mt-0.5 h-4 px-1.5">
              {{ auth.user?.roles?.[0] }}
            </Badge>
          </div>
        </div>

        <div class="flex gap-2">
          <Button variant="outline" size="sm" class="flex-1 h-8" @click="toggleLocale">
            <Languages class="size-3.5 me-1.5" />
            {{ locale === 'ar' ? 'EN' : 'ع' }}
          </Button>
          <Button variant="outline" size="sm" class="flex-1 h-8" @click="handleLogout">
            <LogOut class="size-3.5 me-1.5" />
            {{ t('auth.logout') }}
          </Button>
        </div>
      </div>
    </aside>

    <main class="flex-1 min-w-0 overflow-y-auto">
      <RouterView v-slot="{ Component }">
        <component :is="Component" :key="$route.fullPath" />
      </RouterView>
    </main>
  </div>
</template>
