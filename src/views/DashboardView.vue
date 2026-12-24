<script setup lang="ts">
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useI18n } from 'vue-i18n'
import { Map, Building2, Landmark, Users, TrendingUp, Sparkles } from 'lucide-vue-next'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const auth = useAuthStore()

// نستخدم per_page=1 لأنه لا يهمنا الصفوف — فقط meta.total
function countQuery(resource: string) {
  return useQuery({
    queryKey: ['count', resource],
    queryFn: async () => {
      const { data } = await api.get(`/admin/${resource}`, { params: { per_page: 1 } })
      return data.meta?.total ?? 0
    },
    staleTime: 60_000,
  })
}

const governorates = countQuery('governorates')
const cities = countQuery('cities')
const attractions = countQuery('attractions')
const users = countQuery('users')

const stats = computed(() => [
  {
    label: t('nav.governorates'),
    value: governorates.data.value ?? '—',
    icon: Map,
    tone: 'from-blue-500 to-blue-600',
  },
  {
    label: t('nav.cities'),
    value: cities.data.value ?? '—',
    icon: Building2,
    tone: 'from-emerald-500 to-emerald-600',
  },
  {
    label: t('nav.attractions'),
    value: attractions.data.value ?? '—',
    icon: Landmark,
    tone: 'from-primary to-orange-600',
  },
  {
    label: t('nav.users'),
    value: users.data.value ?? '—',
    icon: Users,
    tone: 'from-purple-500 to-purple-600',
  },
])
</script>

<template>
  <div class="p-6 md:p-8 space-y-8 animate-fade-in-up">
    <!-- Welcome -->
    <div class="rounded-2xl overflow-hidden relative">
      <div
        class="absolute inset-0 bg-cover bg-center"
        style="background-image: url('https://picsum.photos/seed/syria-landscape/1600/400')"
      />
      <div class="absolute inset-0 bg-gradient-to-r from-primary/95 to-orange-700/80" />

      <div class="relative p-8 md:p-10 text-white">
        <div class="flex items-center gap-2 text-white/80 text-sm mb-2">
          <Sparkles class="size-4" />
          <span>لوحة التحكم</span>
        </div>
        <h1 class="text-3xl md:text-4xl font-bold">أهلاً {{ auth.user?.name }} 👋</h1>
        <p class="text-white/90 mt-2 max-w-lg">
          نظرة سريعة على محتوى منصة "شو الدارج" — كل ما يبحث عنه زائر سوريا.
        </p>
      </div>
    </div>

    <!-- Stats grid -->
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="rounded-xl border bg-card p-5 hover:shadow-md transition-shadow"
      >
        <div class="flex items-start justify-between">
          <div>
            <p class="text-sm text-muted-foreground">{{ stat.label }}</p>
            <p class="text-3xl font-bold mt-2 tabular-nums">{{ stat.value }}</p>
          </div>
          <div
            :class="`size-11 rounded-lg bg-gradient-to-br ${stat.tone} flex items-center justify-center text-white shadow-sm`"
          >
            <component :is="stat.icon" class="size-5" />
          </div>
        </div>
      </div>
    </div>

    <!-- CTA row -->
    <div class="grid md:grid-cols-2 gap-4">
      <RouterLink
        :to="{ name: 'attractions' }"
        class="group rounded-xl border bg-card p-6 hover:border-primary hover:shadow-md transition-all"
      >
        <div class="flex items-center gap-4">
          <div
            class="size-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary"
          >
            <TrendingUp class="size-6" />
          </div>
          <div class="flex-1">
            <h3 class="font-semibold">{{ t('nav.attractions') }}</h3>
            <p class="text-sm text-muted-foreground mt-0.5">أضف ما تشتهر به كل مدينة</p>
          </div>
        </div>
      </RouterLink>

      <RouterLink
        :to="{ name: 'cities' }"
        class="group rounded-xl border bg-card p-6 hover:border-primary hover:shadow-md transition-all"
      >
        <div class="flex items-center gap-4">
          <div
            class="size-12 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600"
          >
            <Building2 class="size-6" />
          </div>
          <div class="flex-1">
            <h3 class="font-semibold">{{ t('nav.cities') }}</h3>
            <p class="text-sm text-muted-foreground mt-0.5">أدر مدن كل محافظة</p>
          </div>
        </div>
      </RouterLink>
    </div>
  </div>
</template>
