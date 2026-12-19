// src/i18n/index.ts
import { createI18n } from 'vue-i18n'
import ar from './locales/ar.json'
import en from './locales/en.json'

export const RTL_LOCALES = new Set(['ar'])

const saved = localStorage.getItem('locale') ?? 'ar'

export const i18n = createI18n({
  legacy: false,
  locale: saved,
  fallbackLocale: 'en',
  messages: { ar, en },
})

/** يطبّق dir وlang على <html> */
export function applyDirection(locale: string) {
  const dir = RTL_LOCALES.has(locale) ? 'rtl' : 'ltr'
  document.documentElement.setAttribute('dir', dir)
  document.documentElement.setAttribute('lang', locale)
}

applyDirection(saved)
