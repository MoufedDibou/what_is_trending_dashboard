<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuery } from '@tanstack/vue-query'
import { Pencil, Trash2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { api } from '@/lib/api'
import { useResourceList, useResourceMutations } from '@/composables/useResource'
import DataTable from '@/components/DataTable.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const { t, locale } = useI18n()

const params = ref({ page: 1, per_page: 15, search: '' })
const { data, isLoading } = useResourceList('villages', params)

// --- Cities for select ---
const { data: citiesData } = useQuery({
  queryKey: ['cities-list'],
  queryFn: async () => (await api.get('/admin/cities', { params: { per_page: 300 } })).data,
})
const cities = computed(() => citiesData.value?.data ?? [])

const { create, update, remove } = useResourceMutations('villages')

const dialogOpen = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({
  city_id: null as number | null,
  name_ar: '',
  name_en: '',
  latitude: '' as string | number,
  longitude: '' as string | number,
  is_active: true,
})
const saving = ref(false)

function openCreate() {
  editingId.value = null
  Object.assign(form, {
    city_id: cities.value[0]?.id ?? null,
    name_ar: '',
    name_en: '',
    latitude: '',
    longitude: '',
    is_active: true,
  })
  dialogOpen.value = true
}

function openEdit(row: any) {
  editingId.value = row.id
  Object.assign(form, {
    city_id: row.city?.id ?? row.city_id,
    name_ar: row.name_ar ?? row.name ?? '',
    name_en: row.name_en ?? '',
    latitude: row.latitude ?? '',
    longitude: row.longitude ?? '',
    is_active: row.is_active ?? true,
  })
  dialogOpen.value = true
}

async function save() {
  saving.value = true
  try {
    const payload = {
      ...form,
      latitude: form.latitude !== '' && form.latitude !== null ? Number(form.latitude) : null,
      longitude: form.longitude !== '' && form.longitude !== null ? Number(form.longitude) : null,
    }
    if (editingId.value) {
      await update.mutateAsync({ id: editingId.value, payload })
      toast.success('تم التعديل بنجاح')
    } else {
      await create.mutateAsync(payload)
      toast.success('تم الإنشاء بنجاح')
    }
    dialogOpen.value = false
  } catch (e: any) {
    type ValidationErrors = Record<string, string[]>

    const errors = e.response.data.errors as ValidationErrors

    const first = Object.values(errors)[0]?.[0]
  } finally {
    saving.value = false
  }
}

const deleteOpen = ref(false)
const deleteId = ref<number | null>(null)
const deleting = ref(false)

function askDelete(row: any) {
  deleteId.value = row.id
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleteId.value) return
  deleting.value = true
  try {
    await remove.mutateAsync(deleteId.value)
    toast.success('تم الحذف')
    deleteOpen.value = false
  } finally {
    deleting.value = false
  }
}

const columns = computed(() => [
  { key: 'name', label: t('nav.villages') },
  { key: 'city', label: t('nav.cities') },
  { key: 'is_active', label: t('form.status') },
  { key: 'actions', label: t('common.actions'), class: 'w-24 text-end' },
])
</script>

<template>
  <DataTable
    :title="t('nav.villages')"
    :subtitle="'إدارة القرى وربطها بالمدن'"
    :columns="columns"
    :rows="data?.data ?? []"
    :loading="isLoading"
    :total="data?.meta?.total ?? 0"
    :page="params.page"
    :per-page="params.per_page"
    :searchable="true"
    can-create
    @update:page="params.page = $event"
    @update:search="((params.search = $event), (params.page = 1))"
    @create="openCreate"
  >
    <template #cell-name="{ row }">
      <div class="flex items-center gap-3">
        <div
          class="size-9 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-600 font-semibold"
        >
          {{ row.name?.charAt(0) }}
        </div>
        <div>
          <p class="font-medium">{{ row.name }}</p>
          <p class="text-xs text-muted-foreground">{{ row.slug }}</p>
        </div>
      </div>
    </template>

    <template #cell-city="{ row }">
      <span class="text-sm">{{ row.city?.name ?? '—' }}</span>
    </template>

    <template #cell-is_active="{ value }">
      <Badge :variant="value ? 'default' : 'outline'">
        {{ value ? t('form.active') : t('form.inactive') }}
      </Badge>
    </template>

    <template #cell-actions="{ row }">
      <div class="flex items-center justify-end gap-1">
        <Button size="icon" variant="ghost" @click="openEdit(row)">
          <Pencil class="size-4" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          class="text-destructive hover:text-destructive"
          @click="askDelete(row)"
        >
          <Trash2 class="size-4" />
        </Button>
      </div>
    </template>
  </DataTable>

  <Dialog v-model:open="dialogOpen">
    <DialogContent class="max-w-xl">
      <DialogHeader>
        <DialogTitle>
          {{ editingId ? t('common.edit') : t('common.create') }} — {{ t('nav.villages') }}
        </DialogTitle>
      </DialogHeader>

      <div class="grid gap-4 py-2">
        <div class="grid gap-2">
          <Label>{{ t('nav.cities') }}</Label>
          <Select v-model="form.city_id">
            <SelectTrigger>
              <SelectValue :placeholder="t('form.select_city')" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="c in cities" :key="c.id" :value="c.id">
                {{ locale === 'ar' ? c.name_ar : c.name_en }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <div class="grid gap-2">
            <Label>{{ t('form.name_ar') }}</Label>
            <Input v-model="form.name_ar" />
          </div>
          <div class="grid gap-2">
            <Label>{{ t('form.name_en') }}</Label>
            <Input v-model="form.name_en" dir="ltr" />
          </div>
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <div class="grid gap-2">
            <Label>{{ t('form.latitude') }}</Label>
            <Input v-model="form.latitude" type="number" step="0.0000001" dir="ltr" />
          </div>
          <div class="grid gap-2">
            <Label>{{ t('form.longitude') }}</Label>
            <Input v-model="form.longitude" type="number" step="0.0000001" dir="ltr" />
          </div>
        </div>

        <label class="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" v-model="form.is_active" class="rounded" />
          <span class="text-sm">نشط (يظهر في التطبيق)</span>
        </label>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="dialogOpen = false">{{ t('common.cancel') }}</Button>
        <Button :disabled="saving" @click="save">{{ t('common.save') }}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <ConfirmDialog v-model:open="deleteOpen" :loading="deleting" @confirm="confirmDelete" />
</template>
