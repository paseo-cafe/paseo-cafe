import { defineTranslations, useTranslation } from "@getpaseo/plugin/client"
import en from "./locales/en.json"
import zhCN from "./locales/zh-CN.json"

type EnglishKey = keyof typeof en
type BaseKey<Key> = Key extends `${infer Base}_${"one" | "other"}` ? Base : Key
export type CafeMessageKey = BaseKey<EnglishKey>
type TranslationValues = Readonly<Record<string, string | number>>
export type CafeTranslate = (
  key: CafeMessageKey,
  values?: TranslationValues
) => string

// Hosts before the translations API still run Cafe with the English catalog.
const messages =
  typeof defineTranslations === "function" &&
  typeof useTranslation === "function"
    ? defineTranslations({
        resources: { en, "zh-CN": zhCN },
      })
    : undefined

export const englishText: CafeTranslate = (key, values = {}) => {
  const plural = values.count === 1 ? "one" : "other"
  const text = en[key as EnglishKey] ?? en[`${key}_${plural}` as EnglishKey]
  return text.replace(/\{\{(\w+)\}\}/g, (original, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : original
  )
}

export const useCafeTranslation: () => {
  locale?: string
  t: CafeTranslate
} = messages
  ? function useSupportedCafeTranslation() {
      const { locale, t } = useTranslation(messages)
      return { locale, t: t as CafeTranslate }
    }
  : () => ({ t: englishText })

export function cafeLabel(
  key:
    | "title"
    | "browseCafe"
    | "configureCafe"
    | "attachmentTitle"
    | "attachmentPickerTitle"
    | "attachmentSearch"
) {
  return messages?.message(key, {}) ?? englishText(key)
}
