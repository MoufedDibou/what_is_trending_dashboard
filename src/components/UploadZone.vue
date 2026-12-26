<script setup lang="ts">
import { ref } from 'vue'
import { Upload, X } from 'lucide-vue-next'

interface FileItem {
  id: string
  file: File
  preview: string
}

const props = withDefaults(
  defineProps<{
    maxFiles?: number
    maxSize?: number // بالميجابايت
    accept?: string
  }>(),
  {
    maxFiles: 10,
    maxSize: 4,
    accept: 'image/jpeg,image/png,image/webp',
  },
)

const emit = defineEmits<{ 'update:files': [files: File[]] }>()

const items = ref<FileItem[]>([])
const dragOver = ref(false)
const error = ref('')

function addFiles(fileList: FileList | null) {
  if (!fileList) return
  error.value = ''

  const remaining = props.maxFiles - items.value.length
  if (remaining <= 0) {
    error.value = `الحد الأقصى ${props.maxFiles} صور`
    return
  }

  const files = Array.from(fileList).slice(0, remaining)

  for (const file of files) {
    if (!file.type.startsWith('image/')) {
      error.value = 'يُسمح بالصور فقط'
      continue
    }
    if (file.size > props.maxSize * 1024 * 1024) {
      error.value = `الحد الأقصى ${props.maxSize} ميجابايت لكل صورة`
      continue
    }

    items.value.push({
      id: Math.random().toString(36).slice(2),
      file,
      preview: URL.createObjectURL(file),
    })
  }

  emitUpdate()
}

function remove(id: string) {
  const item = items.value.find((i) => i.id === id)
  if (item) URL.revokeObjectURL(item.preview)
  items.value = items.value.filter((i) => i.id !== id)
  emitUpdate()
}

function emitUpdate() {
  emit(
    'update:files',
    items.value.map((i) => i.file),
  )
}

function reset() {
  items.value.forEach((i) => URL.revokeObjectURL(i.preview))
  items.value = []
  emit('update:files', [])
}

function onDrop(e: DragEvent) {
  dragOver.value = false
  addFiles(e.dataTransfer?.files ?? null)
}

function onSelect(e: Event) {
  const input = e.target as HTMLInputElement
  addFiles(input.files)
  input.value = '' // لإعادة الاختيار من نفس الملف
}

defineExpose({ reset })
</script>

<template>
  <div>
    <!-- Dropzone -->
    <div
      @dragover.prevent="dragOver = true"
      @dragleave.prevent="dragOver = false"
      @drop.prevent="onDrop"
      :class="[
        'relative rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer',
        dragOver
          ? 'border-primary bg-primary/5'
          : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30',
      ]"
    >
      <input
        type="file"
        :accept="accept"
        multiple
        class="absolute inset-0 opacity-0 cursor-pointer"
        @change="onSelect"
      />

      <div class="flex flex-col items-center gap-2 pointer-events-none">
        <div class="size-12 rounded-full bg-primary/10 flex items-center justify-center">
          <Upload class="size-5 text-primary" />
        </div>
        <p class="font-medium text-sm">اسحب الصور هنا أو اضغط للاختيار</p>
        <p class="text-xs text-muted-foreground">
          JPG, PNG, WebP — حتى {{ maxFiles }} صور، {{ maxSize }}MB لكل صورة
        </p>
      </div>
    </div>

    <p v-if="error" class="text-xs text-destructive mt-2">{{ error }}</p>

    <!-- Previews -->
    <div v-if="items.length" class="grid grid-cols-3 md:grid-cols-4 gap-2 mt-3">
      <div
        v-for="item in items"
        :key="item.id"
        class="group relative aspect-square rounded-lg overflow-hidden border bg-muted"
      >
        <img :src="item.preview" :alt="item.file.name" class="size-full object-cover" />
        <button
          type="button"
          @click="remove(item.id)"
          class="absolute top-1.5 end-1.5 size-7 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X class="size-4" />
        </button>
      </div>
    </div>
  </div>
</template>
