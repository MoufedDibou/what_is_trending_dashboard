<script setup lang="ts">
import { reactive, ref, computed } from 'vue'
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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const { t } = useI18n()

// --- Query params (reactive) ---
const params = ref({ page: 1, per_page: 15, search: '' })
const { data, isLoading } = useResourceList('governorates', params)

// --- Countries for the select ---
const { data: countriesData } = useQuery({
  queryKey: ['countries-list'],
  queryFn: async () => (await api.get('/admin/countries', { params: { per_page: 100 } })).data,
})
const countries = computed(() => countriesData.value?.data ?? [])

// --- CRUD ---
const { create, update, remove } = useResourceMutations('governorates')

// --- Dialog state ---
const dialogOpen = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({
  country_id: null as number | null,
  name_ar: '',
  name_en: '',
  description_ar: '',
  description_en: '',
  is_active: true,
})
const saving = ref(false)

function openCreate() {
  editingId.value = null
  Object.assign(form, {
    country_id: countries.value[0]?.id ?? null,
    name_ar: '',
    name_en: '',
    description_ar: '',
    description_en: '',
    is_active: true,
  })
  dialogOpen.value = true
}

function openEdit(row: any) {
  editingId.value = row.id
  Object.assign(form, {
    country_id: row.country?.id ?? row.country_id,
    name_ar: row.name_ar ?? row.name ?? '',
    name_en: row.name_en ?? '',
    description_ar: row.description_ar ?? row.description ?? '',
    description_en: row.description_en ?? '',
    is_active: row.is_active ?? true,
  })
  dialogOpen.value = true
}

async function save() {
  saving.value = true
  try {
    if (editingId.value) {
      await update.mutateAsync({ id: editingId.value, payload: { ...form } })
      toast.success('تم التعديل بنجاح')
    } else {
      await create.mutateAsync({ ...form })
      toast.success('تم الإنشاء بنجاح')
    }
    dialogOpen.value = false
  } finally {
    saving.value = false
  }
}

// --- Delete ---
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

// --- Columns ---
const columns = computed(() => [
  { key: 'name', label: t('nav.governorates') },
  { key: 'country', label: t('nav.countries') },
  { key: 'cities_count', label: t('nav.cities') },
  { key: 'is_active', label: 'الحالة' },
  { key: 'actions', label: t('common.actions'), class: 'w-24 text-end' },
])
</script>

<template>
  <DataTable
    :title="t('nav.governorates')"
    subtitle="إدارة المحافظات وربطها بالدول"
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
          class="size-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-semibold"
        >
          {{ row.name?.charAt(0) }}
        </div>
        <div>
          <p class="font-medium">{{ row.name }}</p>
          <p class="text-xs text-muted-foreground">{{ row.slug }}</p>
        </div>
      </div>
    </template>

    <template #cell-country="{ row }">
      <span class="text-sm">{{ row.country?.name ?? '—' }}</span>
    </template>

    <template #cell-cities_count="{ value }">
      <Badge variant="secondary">{{ value ?? 0 }}</Badge>
    </template>

    <template #cell-is_active="{ value }">
      <Badge :variant="value ? 'default' : 'outline'">
        {{ value ? 'نشط' : 'معطل' }}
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

  <!-- Dialog: create/edit -->
  <Dialog v-model:open="dialogOpen">
    <DialogContent class="max-w-2xl">
      <DialogHeader>
        <DialogTitle>
          {{ editingId ? t('common.edit') : t('common.create') }} — {{ t('nav.governorates') }}
        </DialogTitle>
      </DialogHeader>

      <div class="grid gap-4 py-2">
        <div class="grid gap-2">
          <Label>{{ t('nav.countries') }}</Label>
          <Select v-model="form.country_id">
            <SelectTrigger>
              <SelectValue placeholder="اختر الدولة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="c in countries" :key="c.id" :value="c.id">
                {{ c.name }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <div class="grid gap-2">
            <Label>الاسم (عربي)</Label>
            <Input v-model="form.name_ar" />
          </div>
          <div class="grid gap-2">
            <Label>Name (English)</Label>
            <Input v-model="form.name_en" dir="ltr" />
          </div>
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <div class="grid gap-2">
            <Label>الوصف (عربي)</Label>
            <Textarea v-model="form.description_ar" rows="3" />
          </div>
          <div class="grid gap-2">
            <Label>Description (English)</Label>
            <Textarea v-model="form.description_en" rows="3" dir="ltr" />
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
