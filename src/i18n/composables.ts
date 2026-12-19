// src/i18n/composables.ts
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RTL_LOCALES, applyDirection, i18n } from './index'

export function useDirection() {
  const { locale } = useI18n()
  const dir = computed(() => (RTL_LOCALES.has(locale.value) ? 'rtl' : 'ltr'))

  async function setLocale(next: 'ar' | 'en') {
    locale.value = next
    localStorage.setItem('locale', next)
    applyDirection(next)
  }

  return { dir, locale, setLocale }
}
