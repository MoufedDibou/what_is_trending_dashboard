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
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const { t, locale } = useI18n()

// --- List ---
const params = ref({ page: 1, per_page: 15, search: '' })
const { data, isLoading } = useResourceList('cities', params)

// --- Governorates for select ---
const { data: govsData } = useQuery({
  queryKey: ['governorates-list'],
  queryFn: async () => (await api.get('/admin/governorates', { params: { per_page: 200 } })).data,
})
const governorates = computed(() => govsData.value?.data ?? [])

// --- Mutations ---
const { create, update, remove } = useResourceMutations('cities')

// --- Create/Edit dialog ---
const dialogOpen = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({
  governorate_id: null as number | null,
  name_ar: '',
  name_en: '',
  description_ar: '',
  description_en: '',
  latitude: '' as string | number,
  longitude: '' as string | number,
  sort_order: 0,
  is_active: true,
})
const saving = ref(false)

function openCreate() {
  editingId.value = null
  Object.assign(form, {
    governorate_id: governorates.value[0]?.id ?? null,
    name_ar: '',
    name_en: '',
    description_ar: '',
    description_en: '',
    latitude: '',
    longitude: '',
    sort_order: 0,
    is_active: true,
  })
  dialogOpen.value = true
}

function openEdit(row: any) {
  editingId.value = row.id
  Object.assign(form, {
    governorate_id: row.governorate?.id ?? row.governorate_id,
    name_ar: row.name_ar ?? row.name ?? '',
    name_en: row.name_en ?? '',
    description_ar: row.description_ar ?? row.description ?? '',
    description_en: row.description_en ?? '',
    latitude: row.latitude ?? '',
    longitude: row.longitude ?? '',
    sort_order: row.sort_order ?? 0,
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
  { key: 'name', label: t('nav.cities') },
  { key: 'governorate', label: t('nav.governorates') },
  { key: 'villages_count', label: t('nav.villages') },
  { key: 'is_active', label: t('form.status') },
  { key: 'actions', label: t('common.actions'), class: 'w-24 text-end' },
])
</script>

<template>
  <DataTable
    :title="t('nav.cities')"
    :subtitle="'إدارة المدن وربطها بالمحافظات'"
    :columns="columns"
    :rows="data?.data ?? []"
    :loading="isLoading"
    :total="data?.meta?.total ?? 0"
    :page="params.page"
    :searchable="true"
    :per-page="params.per_page"
    can-create
    @update:page="params.page = $event"
    @update:search="((params.search = $event), (params.page = 1))"
    @create="openCreate"
  >
    <template #cell-name="{ row }">
      <div class="flex items-center gap-3">
        <div
          class="size-9 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 font-semibold"
        >
          {{ row.name?.charAt(0) }}
        </div>
        <div>
          <p class="font-medium">{{ row.name }}</p>
          <p class="text-xs text-muted-foreground">{{ row.slug }}</p>
        </div>
      </div>
    </template>

    <template #cell-governorate="{ row }">
      <span class="text-sm">{{ row.governorate?.name ?? '—' }}</span>
    </template>

    <template #cell-villages_count="{ value }">
      <Badge variant="secondary">{{ value ?? 0 }}</Badge>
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
    <DialogContent class="max-w-2xl">
      <DialogHeader>
        <DialogTitle>
          {{ editingId ? t('common.edit') : t('common.create') }} — {{ t('nav.cities') }}
        </DialogTitle>
      </DialogHeader>

      <div class="grey gap-4 py-2 max-h-[70vh] overflow-y-auto pe-1">
        <div class="grid gap-2">
          <Label>{{ t('nav.governorates') }}</Label>
          <Select v-model="form.governorate_id">
            <SelectTrigger>
              <SelectValue :placeholder="t('form.select_governorate')" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="g in governorates" :key="g.id" :value="g.id">
                {{ locale === 'ar' ? g.name_ar : g.name_en }}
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
            <Label>{{ t('form.description_ar') }}</Label>
            <Textarea v-model="form.description_ar" rows="3" />
          </div>
          <div class="grid gap-2">
            <Label>{{ t('form.description_en') }}</Label>
            <Textarea v-model="form.description_en" rows="3" dir="ltr" />
          </div>
        </div>

        <div class="grid md:grid-cols-3 gap-4">
          <div class="grid gap-2">
            <Label>{{ t('form.latitude') }}</Label>
            <Input
              v-model="form.latitude"
              type="number"
              step="0.0000001"
              dir="ltr"
              placeholder="34.7308"
            />
          </div>
          <div class="grid gap-2">
            <Label>{{ t('form.longitude') }}</Label>
            <Input
              v-model="form.longitude"
              type="number"
              step="0.0000001"
              dir="ltr"
              placeholder="36.7090"
            />
          </div>
          <div class="grid gap-2">
            <Label>{{ t('form.sort_order') }}</Label>
            <Input v-model.number="form.sort_order" type="number" dir="ltr" />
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
