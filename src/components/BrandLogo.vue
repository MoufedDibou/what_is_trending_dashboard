<script setup lang="ts">
defineProps<{ size?: number; showText?: boolean }>()
</script>

<template>
  <div class="inline-flex items-center gap-2.5">
    <!-- أيقونة: لهب/اتجاه صاعد يرمز لـ "الرائج" -->
    <svg
      :width="size ?? 36"
      :height="size ?? 36"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      class="shrink-0"
    >
      <defs>
        <linearGradient
          id="brandGradient"
          x1="0"
          y1="0"
          x2="40"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stop-color="hsl(28 90% 55%)" />
          <stop offset="1" stop-color="hsl(15 85% 45%)" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill="url(#brandGradient)" />
      <!-- موجة صاعدة تمثل الترند -->
      <path
        d="M9 26c3-2 5-6 8-6s4 3 7 3 5-5 7-8"
        stroke="white"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        fill="none"
      />
      <circle cx="31" cy="15" r="2" fill="white" />
    </svg>

    <div v-if="showText !== false" class="flex flex-col leading-tight">
      <span class="font-bold text-lg text-foreground">شو الدارج</span>
      <span class="text-[10px] text-muted-foreground tracking-widest uppercase">
        what_is_trending
      </span>
    </div>
  </div>
</template>
