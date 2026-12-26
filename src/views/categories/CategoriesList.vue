<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  Pencil,
  Trash2,
  Utensils,
  Coffee,
  Shirt,
  Layers,
  Tag,
  Landmark,
  Trees,
  Store,
  BookOpen,
  Gift,
  Music,
  Camera,
  Palette,
  Package,
} from 'lucide-vue-next'
import { toast } from 'vue-sonner'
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

const { t } = useI18n()

// خريطة أيقونات lucide المستخدمة
const iconMap: Record<string, any> = {
  utensils: Utensils,
  coffee: Coffee,
  shirt: Shirt,
  layers: Layers,
  tag: Tag,
  landmark: Landmark,
  trees: Trees,
  store: Store,
  'book-open': BookOpen,
  gift: Gift,
  music: Music,
  camera: Camera,
  palette: Palette,
  package: Package,
}

const params = ref({ page: 1, per_page: 15, search: '' })
const { data, isLoading } = useResourceList('categories', params)
const { create, update, remove } = useResourceMutations('categories')

const dialogOpen = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({
  name_ar: '',
  name_en: '',
  slug: '',
  icon: 'utensils',
  sort_order: 0,
  is_active: true,
})
const saving = ref(false)

function openCreate() {
  editingId.value = null
  Object.assign(form, {
    name_ar: '',
    name_en: '',
    slug: '',
    icon: 'utensils',
    sort_order: 0,
    is_active: true,
  })
  dialogOpen.value = true
}

function openEdit(row: any) {
  editingId.value = row.id
  Object.assign(form, {
    name_ar: row.name_ar ?? row.name ?? '',
    name_en: row.name_en ?? '',
    slug: row.slug ?? '',
    icon: row.icon ?? 'utensils',
    sort_order: row.sort_order ?? 0,
    is_active: row.is_active ?? true,
  })
  dialogOpen.value = true
}

async function save() {
  saving.value = true
  try {
    // لا نرسل slug إن كان فارغاً (Backend يولّده تلقائياً)
    const payload: Record<string, unknown> = { ...form }
    if (!payload.slug) delete payload.slug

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
  { key: 'name', label: t('nav.categories') },
  { key: 'icon', label: t('form.icon'), class: 'w-40' },
  { key: 'attractions_count', label: t('nav.attractions') },
  { key: 'sort_order', label: t('form.sort_order'), class: 'w-20' },
  { key: 'is_active', label: t('form.status') },
  { key: 'actions', label: t('common.actions'), class: 'w-24 text-end' },
])
</script>

<template>
  <DataTable
    :title="t('nav.categories')"
    :subtitle="'التبويبات التي تُصنّف بها المنتجات (طعام، ملابس، معالم…)'"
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
        <div class="size-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
          <component :is="iconMap[row.icon]" v-if="iconMap[row.icon]" class="size-4" />
          <Tag v-else class="size-4" />
        </div>
        <div>
          <p class="font-medium">{{ row.name }}</p>
          <p class="text-xs text-muted-foreground">{{ row.slug }}</p>
        </div>
      </div>
    </template>

    <template #cell-icon="{ value }">
      <div class="flex items-center gap-2">
        <component
          :is="iconMap[value]"
          v-if="value && iconMap[value]"
          class="size-4 text-primary"
        />
        <span class="text-xs font-mono text-muted-foreground">{{ value || '—' }}</span>
      </div>
    </template>

    <template #cell-attractions_count="{ value }">
      <Badge variant="secondary">{{ value ?? 0 }}</Badge>
    </template>

    <template #cell-sort_order="{ value }">
      <span class="text-sm tabular-nums text-muted-foreground">{{ value }}</span>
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
          {{ editingId ? t('common.edit') : t('common.create') }} — {{ t('nav.categories') }}
        </DialogTitle>
      </DialogHeader>

      <div class="grid gap-4 py-2">
        <div class="grid md:grid-cols-2 gap-4">
          <div class="grid gap-2">
            <Label>{{ t('form.name_ar') }}</Label>
            <Input v-model="form.name_ar" placeholder="طعام" />
          </div>
          <div class="grid gap-2">
            <Label>{{ t('form.name_en') }}</Label>
            <Input v-model="form.name_en" dir="ltr" placeholder="Food" />
          </div>
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <div class="grid gap-2">
            <Label>{{ t('form.slug') }}</Label>
            <Input v-model="form.slug" dir="ltr" placeholder="food" />
            <p class="text-xs text-muted-foreground">{{ t('form.slug_hint') }}</p>
          </div>
          <div class="grid gap-2">
            <Label>{{ t('form.sort_order') }}</Label>
            <Input v-model.number="form.sort_order" type="number" dir="ltr" />
          </div>
        </div>

        <div class="grid gap-2">
          <Label>{{ t('form.icon') }}</Label>
          <Select v-model="form.icon">
            <SelectTrigger>
              <SelectValue :placeholder="t('form.select_icon')" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="(comp, name) in iconMap" :key="name" :value="name">
                <div class="flex items-center gap-2">
                  <component :is="comp" class="size-4" />
                  <span class="font-mono text-xs">{{ name }}</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>

          <!-- معاينة الأيقونة المختارة -->
          <div
            v-if="form.icon"
            class="flex items-center gap-2 mt-1 px-3 py-2 rounded-md bg-muted/50 text-sm"
          >
            <component
              :is="iconMap[form.icon]"
              v-if="iconMap[form.icon]"
              class="size-5 text-primary"
            />
            <span class="text-muted-foreground">معاينة:</span>
            <span class="font-mono text-xs">{{ form.icon }}</span>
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
