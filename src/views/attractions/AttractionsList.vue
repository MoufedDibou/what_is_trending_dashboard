<!-- src/views/attractions/AttractionsList.vue -->
<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import type { AcceptableValue } from 'reka-ui'
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Image as ImageIcon,
  Star,
  X,
  Eye,
  EyeOff,
  Loader2,
  Inbox,
  Globe,
  Map,
  Building2,
  Home,
} from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { api } from '@/lib/api'
import { useResourceList, useResourceMutations } from '@/composables/useResource'
import UploadZone from '@/components/UploadZone.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const { t } = useI18n()
const qc = useQueryClient()

// --- Filters / pagination ---
const params = ref({
  page: 1,
  per_page: 12,
  search: '',
  category_id: undefined as number | undefined,
  is_published: undefined as boolean | undefined,
})

const { data, isLoading } = useResourceList('attractions', params)
const attractions = computed(() => data.value?.data ?? [])
const total = computed(() => data.value?.meta?.total ?? 0)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / params.value.per_page)))

// --- Support data ---
const { data: categoriesData } = useQuery({
  queryKey: ['categories-list'],
  queryFn: async () => (await api.get('/admin/categories', { params: { per_page: 100 } })).data,
})
const categories = computed(() => categoriesData.value?.data ?? [])

// --- Form state ---
const dialogOpen = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)

const form = reactive({
  attractable_type: 'city' as 'country' | 'governorate' | 'city' | 'village',
  attractable_id: null as number | null,
  category_id: null as number | null,
  title_ar: '',
  title_en: '',
  description_ar: '',
  description_en: '',
  address_ar: '',
  address_en: '',
  phone: '',
  latitude: '' as string | number,
  longitude: '' as string | number,
  is_published: true,
  sort_order: 0,
})

// صور محفوظة (في التعديل)
const currentImages = ref<any[]>([])
// صور معلّقة (جديدة، ستُرفع بعد الحفظ)
const pendingFiles = ref<File[]>([])
const uploadZoneRef = ref<InstanceType<typeof UploadZone> | null>(null)

// --- Location options (depend on form type) ---
const { data: locationOptionsData, isFetching: loadingLocations } = useQuery({
  queryKey: computed(() => ['location-options', form.attractable_type]),
  queryFn: async () => {
    const endpoints: Record<string, string> = {
      country: 'countries',
      governorate: 'governorates',
      city: 'cities',
      village: 'villages',
    }
    const { data } = await api.get(`/admin/${endpoints[form.attractable_type]}`, {
      params: { per_page: 500 },
    })
    return data.data as any[]
  },
})
const locationOptions = computed(() => locationOptionsData.value ?? [])

// function onLocationTypeChange(value: string) {
//   form.attractable_type = value as typeof form.attractable_type
//   form.attractable_id = null // أعد التعيين عند تغيير النوع
// }
/// it is alternative for previous function above
function onLocationTypeChange(value: AcceptableValue) {
  if (typeof value !== 'string') return

  form.attractable_type = value as typeof form.attractable_type
  form.attractable_id = null
}

// --- Mutations ---
const { create, update, remove } = useResourceMutations('attractions')

// --- Helpers ---
function primaryImage(attraction: any): any | null {
  if (!attraction.images?.length) return null
  return attraction.images.find((i: any) => i.is_primary) ?? attraction.images[0]
}

function locationIcon(type: string) {
  return { country: Globe, governorate: Map, city: Building2, village: Home }[type] ?? MapPin
}

// --- Open create / edit ---
function openCreate() {
  editingId.value = null
  Object.assign(form, {
    attractable_type: 'city',
    attractable_id: null,
    category_id: null,
    title_ar: '',
    title_en: '',
    description_ar: '',
    description_en: '',
    address_ar: '',
    address_en: '',
    phone: '',
    latitude: '',
    longitude: '',
    is_published: true,
    sort_order: 0,
  })
  currentImages.value = []
  pendingFiles.value = []
  uploadZoneRef.value?.reset()
  dialogOpen.value = true
}

function openEdit(attraction: any) {
  editingId.value = attraction.id
  Object.assign(form, {
    attractable_type: attraction.attractable_type,
    attractable_id: attraction.attractable_id,
    category_id: attraction.category?.id ?? null,
    title_ar: attraction.title_ar ?? '',
    title_en: attraction.title_en ?? '',
    description_ar: attraction.description_ar ?? '',
    description_en: attraction.description_en ?? '',
    address_ar: attraction.address_ar ?? '',
    address_en: attraction.address_en ?? '',
    phone: attraction.phone ?? '',
    latitude: attraction.latitude ?? '',
    longitude: attraction.longitude ?? '',
    is_published: attraction.is_published ?? true,
    sort_order: attraction.sort_order ?? 0,
  })
  currentImages.value = attraction.images ?? []
  pendingFiles.value = []
  uploadZoneRef.value?.reset()
  dialogOpen.value = true
}

// --- Save ---
async function save() {
  if (!form.attractable_id) {
    toast.error('اختر موقع المنتج')
    return
  }
  if (!form.category_id) {
    toast.error('اختر التصنيف')
    return
  }

  saving.value = true
  let attractionId = editingId.value
  let imageWarning = false

  try {
    const payload = {
      attractable_type: form.attractable_type,
      attractable_id: form.attractable_id,
      category_id: form.category_id,
      title_ar: form.title_ar,
      title_en: form.title_en,
      description_ar: form.description_ar || null,
      description_en: form.description_en || null,
      address_ar: form.address_ar || null,
      address_en: form.address_en || null,
      phone: form.phone || null,
      latitude: form.latitude === '' ? null : Number(form.latitude),
      longitude: form.longitude === '' ? null : Number(form.longitude),
      is_published: form.is_published,
      sort_order: form.sort_order || 0,
    }

    if (editingId.value) {
      await update.mutateAsync({ id: editingId.value, payload })
    } else {
      const result = await create.mutateAsync(payload)
      attractionId = result?.data?.id ?? result?.id
    }

    // رفع الصور الجديدة
    if (pendingFiles.value.length > 0 && attractionId) {
      try {
        const formData = new FormData()
        pendingFiles.value.forEach((f, i) => formData.append(`images[${i}]`, f))
        await api.post(`/admin/attractions/${attractionId}/images`, formData)
        await qc.invalidateQueries({ queryKey: ['attractions'] })
      } catch {
        imageWarning = true
      }
    }

    dialogOpen.value = false
    if (imageWarning) {
      toast.warning('تم حفظ المنتج، لكن فشل رفع بعض الصور — أعد المحاولة من التعديل')
    } else {
      toast.success(editingId.value ? 'تم التعديل بنجاح' : 'تم الإنشاء بنجاح')
    }
  } catch (e: any) {
    type ValidationErrors = Record<string, string[]>

    const errors = e.response.data.errors as ValidationErrors

    const first = Object.values(errors)[0]?.[0]
  } finally {
    saving.value = false
  }
}

// --- Images management (في التعديل) ---
async function deleteImage(img: any) {
  if (!editingId.value) return
  try {
    await api.delete(`/admin/attractions/${editingId.value}/images/${img.id}`)
    currentImages.value = currentImages.value.filter((i) => i.id !== img.id)
    await qc.invalidateQueries({ queryKey: ['attractions'] })
    toast.success('تم حذف الصورة')
  } catch {
    toast.error('فشل حذف الصورة')
  }
}

async function setPrimary(img: any) {
  if (!editingId.value) return
  try {
    await api.patch(`/admin/attractions/${editingId.value}/images/${img.id}/primary`)
    currentImages.value = currentImages.value.map((i) => ({
      ...i,
      is_primary: i.id === img.id,
    }))
    await qc.invalidateQueries({ queryKey: ['attractions'] })
    toast.success('تم تعيين الصورة الأساسية')
  } catch {
    toast.error('فشل تعيين الصورة الأساسية')
  }
}

// --- Toggle publish (سريع من الكارت) ---
async function togglePublish(attraction: any) {
  try {
    await api.patch(`/admin/attractions/${attraction.id}`, {
      is_published: !attraction.is_published,
    })
    await qc.invalidateQueries({ queryKey: ['attractions'] })
    toast.success(attraction.is_published ? 'تم إخفاء المنتج' : 'تم نشر المنتج')
  } catch {
    toast.error('فشل تغيير حالة النشر')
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
</script>

<template>
  <div class="p-6 md:p-8 space-y-6 animate-fade-in-up">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight">{{ t('nav.attractions') }}</h1>
        <p class="text-sm text-muted-foreground mt-1">
          إدارة كل ما تشتهر به سوريا — من طعام وملابس إلى معالم
        </p>
      </div>
      <Button @click="openCreate" class="shrink-0">
        <Plus class="size-4 me-1.5" />
        {{ t('common.create') }}
      </Button>
    </div>

    <!-- Filters bar -->
    <div class="rounded-xl border bg-card p-4">
      <div class="grid gap-3 md:grid-cols-4">
        <div class="md:col-span-2 relative">
          <Search class="absolute start-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            v-model="params.search"
            :placeholder="t('common.search')"
            class="ps-9"
            @input="params.page = 1"
          />
        </div>

        <Select
          :model-value="params.category_id?.toString()"
          @update:model-value="
            (v) => {
              params.category_id = v ? Number(v) : undefined
              params.page = 1
            }
          "
        >
          <SelectTrigger>
            <SelectValue placeholder="كل التبويبات" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">كل التبويبات</SelectItem>
            <SelectItem v-for="c in categories" :key="c.id" :value="String(c.id)">
              {{ c.name }}
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          :model-value="params.is_published === undefined ? 'all' : String(params.is_published)"
          @update:model-value="
            (v) => {
              params.is_published = v === 'all' ? undefined : v === 'true'
              params.page = 1
            }
          "
        >
          <SelectTrigger>
            <SelectValue placeholder="الحالة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">الكل</SelectItem>
            <SelectItem value="true">منشور</SelectItem>
            <SelectItem value="false">مسودة</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>

    <!-- Loading skeleton -->
    <div v-if="isLoading && !attractions.length" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div v-for="i in 6" :key="i" class="rounded-xl border bg-card overflow-hidden">
        <div class="aspect-video bg-muted animate-pulse" />
        <div class="p-4 space-y-2">
          <div class="h-5 bg-muted rounded animate-pulse w-3/4" />
          <div class="h-4 bg-muted rounded animate-pulse w-full" />
          <div class="h-4 bg-muted rounded animate-pulse w-2/3" />
        </div>
      </div>
    </div>

    <!-- Grid -->
    <div v-else-if="attractions.length" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="attraction in attractions"
        :key="attraction.id"
        class="rounded-xl border bg-card overflow-hidden hover:shadow-md transition-all flex flex-col"
      >
        <!-- Image -->
        <div class="aspect-video bg-muted relative overflow-hidden">
          <img
            v-if="primaryImage(attraction)"
            :src="primaryImage(attraction).url"
            :alt="attraction.title"
            class="size-full object-cover"
          />
          <div v-else class="size-full flex items-center justify-center">
            <ImageIcon class="size-12 text-muted-foreground/50" />
          </div>

          <!-- Badges -->
          <Badge class="absolute top-2 start-2" variant="secondary">
            {{ attraction.category?.name }}
          </Badge>
          <Badge v-if="!attraction.is_published" variant="destructive" class="absolute top-2 end-2">
            مسودة
          </Badge>
          <Badge v-else class="absolute top-2 end-2"> منشور </Badge>
        </div>

        <!-- Content -->
        <div class="p-4 flex-1 flex flex-col gap-2">
          <h3 class="font-semibold truncate">{{ attraction.title }}</h3>
          <p class="text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem]">
            {{ attraction.description || '—' }}
          </p>
          <div class="flex items-center gap-1.5 text-xs text-muted-foreground mt-auto pt-1">
            <component :is="locationIcon(attraction.attractable_type)" class="size-3.5 shrink-0" />
            <span class="truncate">{{ attraction.location?.name ?? '—' }}</span>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-1 p-3 border-t bg-muted/20">
          <Button size="sm" variant="ghost" @click="openEdit(attraction)">
            <Pencil class="size-3.5 me-1.5" />
            {{ t('common.edit') }}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            @click="togglePublish(attraction)"
            :title="attraction.is_published ? 'إخفاء' : 'نشر'"
          >
            <component :is="attraction.is_published ? EyeOff : Eye" class="size-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            class="ms-auto text-destructive hover:text-destructive"
            @click="askDelete(attraction)"
          >
            <Trash2 class="size-3.5" />
          </Button>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div
      v-else-if="!isLoading"
      class="rounded-xl border bg-card p-16 flex flex-col items-center text-center"
    >
      <div class="size-16 rounded-full bg-muted flex items-center justify-center mb-4">
        <Inbox class="size-8 text-muted-foreground" />
      </div>
      <p class="font-medium">{{ t('common.noData') }}</p>
      <p class="text-sm text-muted-foreground mt-1">ابدأ بإضافة أول منتج</p>
      <Button class="mt-4" @click="openCreate">
        <Plus class="size-4 me-1.5" />
        {{ t('common.create') }}
      </Button>
    </div>

    <!-- Pagination -->
    <div
      v-if="attractions.length"
      class="flex items-center justify-between rounded-xl border bg-card px-4 py-3 text-sm"
    >
      <p class="text-muted-foreground">
        {{ (params.page - 1) * params.per_page + 1 }}–{{
          Math.min(params.page * params.per_page, total)
        }}
        / {{ total }}
      </p>
      <div class="flex items-center gap-1">
        <Button variant="outline" size="sm" :disabled="params.page <= 1" @click="params.page--">
          {{ t('common.back') }}
        </Button>
        <span class="px-3 py-1 text-xs text-muted-foreground">
          {{ params.page }} / {{ totalPages }}
        </span>
        <Button
          variant="outline"
          size="sm"
          :disabled="params.page >= totalPages"
          @click="params.page++"
        >
          {{ t('common.next') }}
        </Button>
      </div>
    </div>
  </div>

  <!-- Create/Edit Dialog -->
  <Dialog v-model:open="dialogOpen">
    <DialogContent class="max-w-4xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>
          {{ editingId ? t('common.edit') : t('common.create') }} — {{ t('nav.attractions') }}
        </DialogTitle>
      </DialogHeader>

      <div class="grid gap-6 py-2">
        <!-- Section: Basic info -->
        <section class="grid gap-4">
          <h3 class="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            المعلومات الأساسية
          </h3>

          <div class="grid md:grid-cols-2 gap-4">
            <div class="grid gap-2">
              <Label>العنوان (عربي) *</Label>
              <Input v-model="form.title_ar" placeholder="حلاوة الجبن" />
            </div>
            <div class="grid gap-2">
              <Label>Title (English) *</Label>
              <Input v-model="form.title_en" dir="ltr" placeholder="Halawet el-Jibn" />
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
        </section>

        <!-- Section: Location (polymorphic) -->
        <section class="grid gap-4">
          <h3 class="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            الموقع
          </h3>

          <div class="grid md:grid-cols-2 gap-4">
            <div class="grid gap-2">
              <Label>نوع الموقع *</Label>
              <Select
                :model-value="form.attractable_type"
                @update:model-value="onLocationTypeChange"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="country">دولة</SelectItem>
                  <SelectItem value="governorate">محافظة</SelectItem>
                  <SelectItem value="city">مدينة</SelectItem>
                  <SelectItem value="village">قرية</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div class="grid gap-2">
              <Label>الموقع المحدد *</Label>
              <Select v-model="form.attractable_id">
                <SelectTrigger>
                  <SelectValue :placeholder="loadingLocations ? 'جارٍ التحميل…' : 'اختر الموقع'" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="loc in locationOptions" :key="loc.id" :value="loc.id">
                    {{ loc.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div class="grid md:grid-cols-2 gap-4">
            <div class="grid gap-2">
              <Label>العنوان التفصيلي (عربي)</Label>
              <Input v-model="form.address_ar" placeholder="سوق الحميدية، حماة" />
            </div>
            <div class="grid gap-2">
              <Label>Address (English)</Label>
              <Input v-model="form.address_en" dir="ltr" />
            </div>
          </div>

          <div class="grid md:grid-cols-3 gap-4">
            <div class="grid gap-2">
              <Label>رقم الهاتف</Label>
              <Input v-model="form.phone" dir="ltr" placeholder="+963..." />
            </div>
            <div class="grid gap-2">
              <Label>{{ t('form.latitude') }}</Label>
              <Input v-model="form.latitude" type="number" step="0.0000001" dir="ltr" />
            </div>
            <div class="grid gap-2">
              <Label>{{ t('form.longitude') }}</Label>
              <Input v-model="form.longitude" type="number" step="0.0000001" dir="ltr" />
            </div>
          </div>
        </section>

        <!-- Section: Classification -->
        <section class="grid gap-4">
          <h3 class="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            التصنيف والنشر
          </h3>

          <div class="grid md:grid-cols-2 gap-4">
            <div class="grid gap-2">
              <Label>التبويب *</Label>
              <Select v-model="form.category_id">
                <SelectTrigger>
                  <SelectValue placeholder="اختر التبويب" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="c in categories" :key="c.id" :value="c.id">
                    {{ c.name }}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div class="grid gap-2">
              <Label>{{ t('form.sort_order') }}</Label>
              <Input v-model.number="form.sort_order" type="number" dir="ltr" />
            </div>
          </div>

          <label class="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" v-model="form.is_published" class="rounded" />
            <span class="text-sm">منشور (يظهر في التطبيق فوراً)</span>
          </label>
        </section>

        <!-- Section: Images -->
        <section class="grid gap-4">
          <h3 class="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            الصور
          </h3>

          <!-- Existing images (edit mode) -->
          <div v-if="currentImages.length" class="grid grid-cols-3 md:grid-cols-4 gap-2">
            <div
              v-for="img in currentImages"
              :key="img.id"
              class="group relative aspect-square rounded-lg overflow-hidden border bg-muted"
            >
              <img :src="img.url" :alt="'image'" class="size-full object-cover" />

              <Badge
                v-if="img.is_primary"
                class="absolute top-1.5 start-1.5 text-[10px] h-5 px-1.5"
              >
                <Star class="size-2.5 me-0.5 fill-current" />
                أساسية
              </Badge>

              <div
                class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1"
              >
                <Button
                  v-if="!img.is_primary"
                  size="icon"
                  variant="secondary"
                  class="size-8"
                  @click="setPrimary(img)"
                  title="تعيين كأساسية"
                >
                  <Star class="size-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant="destructive"
                  class="size-8"
                  @click="deleteImage(img)"
                  title="حذف"
                >
                  <X class="size-3.5" />
                </Button>
              </div>
            </div>
          </div>

          <!-- Upload zone for new images -->
          <UploadZone
            ref="uploadZoneRef"
            :max-files="Math.max(1, 10 - currentImages.length)"
            @update:files="pendingFiles = $event"
          />

          <p v-if="editingId && currentImages.length" class="text-xs text-muted-foreground">
            الصور المحفوظة يمكن حذفها أو تعيين أساسية مباشرة. الصور الجديدة تُرفع عند الحفظ.
          </p>
        </section>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="dialogOpen = false">{{ t('common.cancel') }}</Button>
        <Button :disabled="saving" @click="save">
          <Loader2 v-if="saving" class="size-4 me-1.5 animate-spin" />
          {{ t('common.save') }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <ConfirmDialog v-model:open="deleteOpen" :loading="deleting" @confirm="confirmDelete" />
</template>
