<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { Loader2 } from 'lucide-vue-next'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

defineProps<{
  open: boolean
  title?: string
  description?: string
  loading?: boolean
}>()
const emit = defineEmits<{ 'update:open': [v: boolean]; confirm: [] }>()
const { t } = useI18n()
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-w-md">
      <DialogHeader>
        <DialogTitle>{{ title ?? t('common.confirm') }}</DialogTitle>
        <DialogDescription>{{ description ?? t('common.deleteConfirm') }}</DialogDescription>
      </DialogHeader>
      <DialogFooter class="gap-2">
        <Button variant="outline" @click="emit('update:open', false)">
          {{ t('common.cancel') }}
        </Button>
        <Button variant="destructive" :disabled="loading" @click="emit('confirm')">
          <Loader2 v-if="loading" class="size-4 me-1.5 animate-spin" />
          {{ t('common.delete') }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
