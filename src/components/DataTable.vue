<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Search, Plus, Loader2, Inbox } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface Column {
  key: string
  label: string
  class?: string
}

const props = defineProps<{
  title: string
  subtitle?: string
  columns: Column[]
  rows: Record<string, any>[]
  loading?: boolean
  total: number
  page: number
  perPage: number
  searchable?: boolean
  canCreate?: boolean
}>()

const emit = defineEmits<{
  'update:page': [value: number]
  'update:search': [value: string]
  create: []
}>()

const { t } = useI18n()
const searchInput = ref('')
let debounceTimer: ReturnType<typeof setTimeout> | null = null

watch(searchInput, (val) => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => emit('update:search', val), 350)
})

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.perPage)))
const hasRows = computed(() => props.rows.length > 0)
const showEmpty = computed(() => !props.loading && !hasRows.value)
</script>

<template>
  <div class="p-6 md:p-8 space-y-6 animate-fade-in-up">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">{{ title }}</h1>
        <p v-if="subtitle" class="text-sm text-muted-foreground mt-1">{{ subtitle }}</p>
      </div>

      <Button v-if="canCreate" @click="emit('create')" class="shrink-0">
        <Plus class="size-4 me-1.5" />
        {{ t('common.create') }}
      </Button>
    </div>

    <!-- Card -->
    <div class="rounded-xl border bg-card shadow-sm overflow-hidden">
      <!-- Toolbar -->
      <div v-if="searchable !== false" class="p-4 border-b bg-muted/30">
        <div class="relative max-w-sm">
          <Search class="absolute start-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input v-model="searchInput" :placeholder="t('common.search')" class="ps-9" />
        </div>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-muted/40 border-b">
            <tr>
              <th
                v-for="col in columns"
                :key="col.key"
                :class="[
                  'text-start font-medium text-muted-foreground px-4 py-3 whitespace-nowrap',
                  col.class,
                ]"
              >
                {{ col.label }}
              </th>
            </tr>
          </thead>

          <tbody>
            <!-- Loading skeleton -->
            <template v-if="loading && !hasRows">
              <tr v-for="i in 5" :key="i" class="border-b">
                <td v-for="col in columns" :key="col.key" class="px-4 py-3">
                  <div
                    class="h-4 bg-muted rounded animate-pulse"
                    :style="{ width: `${60 + Math.random() * 30}%` }"
                  />
                </td>
              </tr>
            </template>

            <!-- Rows -->
            <template v-else>
              <tr
                v-for="(row, idx) in rows"
                :key="row.id ?? idx"
                class="border-b hover:bg-muted/30 transition-colors"
              >
                <td
                  v-for="col in columns"
                  :key="col.key"
                  :class="['px-4 py-3 align-middle', col.class]"
                >
                  <slot :name="`cell-${col.key}`" :row="row" :value="row[col.key]">
                    {{ row[col.key] ?? '—' }}
                  </slot>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>

      <!-- Empty state -->
      <div v-if="showEmpty" class="flex flex-col items-center justify-center py-16 text-center">
        <div class="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <Inbox class="size-8 text-muted-foreground" />
        </div>
        <p class="font-medium">{{ t('common.noData') }}</p>
        <p class="text-sm text-muted-foreground mt-1">
          {{ searchInput ? t('common.search') : '' }}
        </p>
      </div>

      <!-- Pagination -->
      <div
        v-if="hasRows"
        class="flex items-center justify-between px-4 py-3 border-t bg-muted/20 text-sm"
      >
        <p class="text-muted-foreground">
          {{ (page - 1) * perPage + 1 }}–{{ Math.min(page * perPage, total) }} / {{ total }}
        </p>

        <div class="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            :disabled="page <= 1"
            @click="emit('update:page', page - 1)"
          >
            {{ t('common.back', 'السابق') }}
          </Button>
          <span class="px-3 py-1 text-xs text-muted-foreground">
            {{ page }} / {{ totalPages }}
          </span>
          <Button
            variant="outline"
            size="sm"
            :disabled="page >= totalPages"
            @click="emit('update:page', page + 1)"
          >
            {{ t('common.next', 'التالي') }}
          </Button>
        </div>
      </div>

      <!-- Loading indicator during refetch -->
      <div
        v-if="loading && hasRows"
        class="flex items-center justify-center py-2 border-t bg-primary/5 text-xs text-primary"
      >
        <Loader2 class="size-3 animate-spin me-2" />
        {{ t('common.loading') }}
      </div>
    </div>
  </div>
</template>
