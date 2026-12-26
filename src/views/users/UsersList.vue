<!-- src/views/users/UsersList.vue -->
<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useQueryClient } from '@tanstack/vue-query'
import { Pencil, Trash2, Shield, AlertTriangle } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { api } from '@/lib/api'
import { useResourceList } from '@/composables/useResource'
import { useAuthStore } from '@/stores/auth'
import DataTable from '@/components/DataTable.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
const auth = useAuthStore()
const qc = useQueryClient()

// --- List ---
const params = ref({ page: 1, per_page: 15, search: '' })
const { data, isLoading } = useResourceList('users', params)
const users = computed(() => data.value?.data ?? [])
const total = computed(() => data.value?.meta?.total ?? 0)

// --- Dialog ---
const dialogOpen = ref(false)
const editingId = ref<number | null>(null)
const originalRole = ref<'admin' | 'editor' | null>(null)
const saving = ref(false)

const form = reactive({
  name: '',
  email: '',
  phone: '',
  locale: 'ar' as 'ar' | 'en',
  is_active: true,
  password: '',
  password_confirmation: '',
  role: 'editor' as 'admin' | 'editor',
})

const isEdit = computed(() => editingId.value !== null)
const passwordRequired = computed(() => !isEdit.value)
const roleChanged = computed(
  () => isEdit.value && originalRole.value !== null && originalRole.value !== form.role,
)

function resetForm() {
  Object.assign(form, {
    name: '',
    email: '',
    phone: '',
    locale: 'ar',
    is_active: true,
    password: '',
    password_confirmation: '',
    role: 'editor',
  })
}

function openCreate() {
  editingId.value = null
  originalRole.value = null
  resetForm()
  dialogOpen.value = true
}

function openEdit(user: any) {
  editingId.value = user.id
  originalRole.value = user.roles?.[0] ?? 'editor'
  Object.assign(form, {
    name: user.name ?? '',
    email: user.email ?? '',
    phone: user.phone ?? '',
    locale: user.locale ?? 'ar',
    is_active: user.is_active ?? true,
    password: '', // لا نعبّئ كلمة المرور أبداً
    password_confirmation: '',
    role: user.roles?.[0] ?? 'editor',
  })
  dialogOpen.value = true
}

async function save() {
  // تحقق سريع
  if (!form.name.trim() || !form.email.trim()) {
    toast.error('الاسم والبريد إلزاميان')
    return
  }
  if (passwordRequired.value && form.password.length < 8) {
    toast.error('كلمة المرور يجب أن تكون 8 أحرف على الأقل')
    return
  }
  if (form.password && form.password !== form.password_confirmation) {
    toast.error('كلمتا المرور غير متطابقتين')
    return
  }

  saving.value = true
  try {
    if (isEdit.value) {
      // 1) تحديث البيانات الأساسية
      const payload: Record<string, unknown> = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone || null,
        locale: form.locale,
        is_active: form.is_active,
      }
      if (form.password) {
        payload.password = form.password
        payload.password_confirmation = form.password_confirmation
      }
      await api.patch(`/admin/users/${editingId.value}`, payload)

      // 2) تغيير الدور إن لزم
      if (roleChanged.value) {
        await api.patch(`/admin/users/${editingId.value}/role`, { role: form.role })
        toast.info('تم تغيير الدور — سيُسجّل خروج المستخدم من كل الأجهزة')
      }

      toast.success('تم التعديل بنجاح')
    } else {
      await api.post('/admin/users', {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone || null,
        locale: form.locale,
        is_active: form.is_active,
        password: form.password,
        password_confirmation: form.password_confirmation,
        role: form.role,
      })
      toast.success('تم الإنشاء بنجاح')
    }

    await qc.invalidateQueries({ queryKey: ['users'] })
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
const deleteTarget = ref<any>(null)
const deleting = ref(false)

function askDelete(user: any) {
  if (user.id === auth.user?.id) {
    toast.error('لا يمكنك حذف حسابك الحالي')
    return
  }
  deleteTarget.value = user
  deleteOpen.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await api.delete(`/admin/users/${deleteTarget.value.id}`)
    await qc.invalidateQueries({ queryKey: ['users'] })
    toast.success('تم الحذف')
    deleteOpen.value = false
  } catch (e: any) {
    toast.error(e?.response?.data?.message ?? 'فشل الحذف')
  } finally {
    deleting.value = false
  }
}

// --- Columns ---
const columns = computed(() => [
  { key: 'name', label: 'الاسم' },
  { key: 'email', label: 'البريد الإلكتروني' },
  { key: 'role', label: 'الدور' },
  { key: 'is_active', label: t('form.status') },
  { key: 'actions', label: t('common.actions'), class: 'w-24 text-end' },
])
</script>

<template>
  <DataTable
    title="المستخدمون"
    subtitle="إدارة حسابات الدخول والأدوار والصلاحيات"
    :columns="columns"
    :rows="users"
    :loading="isLoading"
    :total="total"
    :page="params.page"
    :per-page="params.per_page"
    can-create
    @update:page="params.page = $event"
    @update:search="((params.search = $event), (params.page = 1))"
    @create="openCreate"
  >
    <template #cell-name="{ row }">
      <div class="flex items-center gap-3">
        <div
          class="size-9 rounded-full bg-gradient-to-br from-primary to-orange-600 flex items-center justify-center text-primary-foreground font-bold text-sm"
        >
          {{ row.name?.charAt(0)?.toUpperCase() }}
        </div>
        <div>
          <p class="font-medium">{{ row.name }}</p>
          <p v-if="row.id === auth.user?.id" class="text-xs text-primary font-medium">أنت</p>
        </div>
      </div>
    </template>

    <template #cell-email="{ value }">
      <span dir="ltr" class="text-sm">{{ value }}</span>
    </template>

    <template #cell-role="{ row }">
      <Badge :variant="row.roles?.[0] === 'admin' ? 'default' : 'secondary'">
        <Shield v-if="row.roles?.[0] === 'admin'" class="size-3 me-1" />
        {{ row.roles?.[0] === 'admin' ? 'مدير' : 'محرر' }}
      </Badge>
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
          :disabled="row.id === auth.user?.id"
          :title="row.id === auth.user?.id ? 'لا يمكنك حذف حسابك' : 'حذف'"
          @click="askDelete(row)"
        >
          <Trash2 class="size-4" />
        </Button>
      </div>
    </template>
  </DataTable>

  <!-- Create/Edit Dialog -->
  <Dialog v-model:open="dialogOpen">
    <DialogContent class="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>
          {{ isEdit ? 'تعديل المستخدم' : 'إضافة مستخدم جديد' }}
        </DialogTitle>
      </DialogHeader>

      <div class="grid gap-5 py-2">
        <!-- Basic info -->
        <section class="grid gap-4">
          <div class="grid md:grid-cols-2 gap-4">
            <div class="grid gap-2">
              <Label>الاسم *</Label>
              <Input v-model="form.name" placeholder="أحمد حسن" />
            </div>
            <div class="grid gap-2">
              <Label>البريد الإلكتروني *</Label>
              <Input v-model="form.email" dir="ltr" type="email" placeholder="ahmed@example.com" />
            </div>
          </div>

          <div class="grid md:grid-cols-2 gap-4">
            <div class="grid gap-2">
              <Label>رقم الهاتف</Label>
              <Input v-model="form.phone" dir="ltr" placeholder="+963..." />
            </div>
            <div class="grid gap-2">
              <Label>اللغة المفضلة</Label>
              <Select v-model="form.locale">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ar">العربية</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        <!-- Password -->
        <section class="grid gap-4">
          <h3 class="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            كلمة المرور {{ isEdit ? '(اتركها فارغة للإبقاء على الحالية)' : '' }}
          </h3>

          <div class="grid md:grid-cols-2 gap-4">
            <div class="grid gap-2">
              <Label>كلمة المرور {{ passwordRequired ? '*' : '' }}</Label>
              <Input
                v-model="form.password"
                type="password"
                dir="ltr"
                :required="passwordRequired"
                autocomplete="new-password"
              />
            </div>
            <div class="grid gap-2">
              <Label>تأكيد كلمة المرور {{ passwordRequired ? '*' : '' }}</Label>
              <Input
                v-model="form.password_confirmation"
                type="password"
                dir="ltr"
                :required="passwordRequired"
                autocomplete="new-password"
              />
            </div>
          </div>
          <p class="text-xs text-muted-foreground">
            8 أحرف على الأقل.
            {{ isEdit ? 'اترك الحقلين فارغين للإبقاء على كلمة المرور الحالية.' : '' }}
          </p>
        </section>

        <!-- Role + status -->
        <section class="grid gap-4">
          <h3 class="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            الدور والحالة
          </h3>

          <div class="grid md:grid-cols-2 gap-4">
            <div class="grid gap-2">
              <Label>الدور *</Label>
              <Select v-model="form.role" :disabled="editingId === auth.user?.id">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">مدير — صلاحيات كاملة</SelectItem>
                  <SelectItem value="editor">محرر — إدارة المحتوى فقط</SelectItem>
                </SelectContent>
              </Select>
              <p v-if="editingId === auth.user?.id" class="text-xs text-muted-foreground">
                لا يمكنك تغيير دورك الحالي
              </p>
            </div>
            <div class="grid gap-2">
              <Label>{{ t('form.status') }}</Label>
              <label class="flex items-center gap-2 cursor-pointer h-10 px-3 rounded-md border">
                <input type="checkbox" v-model="form.is_active" class="rounded" />
                <span class="text-sm">{{ form.is_active ? 'نشط' : 'معطل' }}</span>
              </label>
            </div>
          </div>

          <!-- Role change warning -->
          <div
            v-if="roleChanged"
            class="flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200"
          >
            <AlertTriangle class="size-5 shrink-0 mt-0.5" />
            <div class="text-sm">
              <p class="font-medium">تغيير الدور سيسجّل خروج المستخدم</p>
              <p class="text-xs opacity-90 mt-1">
                سيحتاج لتسجيل الدخول مجدداً في كل الأجهزة بعد التغيير.
              </p>
            </div>
          </div>
        </section>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="dialogOpen = false">{{ t('common.cancel') }}</Button>
        <Button :disabled="saving" @click="save">{{ t('common.save') }}</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <ConfirmDialog
    v-model:open="deleteOpen"
    :loading="deleting"
    :title="`حذف المستخدم: ${deleteTarget?.name ?? ''}`"
    description="سيتم حذف الحساب وإلغاء كل جلساته. لا يمكن التراجع."
    @confirm="confirmDelete"
  />
</template>
