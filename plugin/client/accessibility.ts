import { type CafeTranslate, englishText } from "./messages"

export function filterAccessibilityLabel(
  action: "filter" | "clear",
  label: string,
  count?: number,
  t: CafeTranslate = englishText
): string {
  const prefix = t(action === "clear" ? "clearFilter" : "filterBy", { label })
  return count === undefined
    ? prefix
    : t("announcement", { label: prefix, detail: t("pluginCount", { count }) })
}

export function expandableAccessibilityLabel(
  expanded: boolean,
  title: string,
  subtitle?: string,
  t: CafeTranslate = englishText
): string {
  const label = t(expanded ? "collapseSection" : "expandSection", { title })
  return subtitle ? t("announcement", { label, detail: subtitle }) : label
}
