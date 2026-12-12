import type { InstalledPlugin, PluginUpdate } from "../shared/directory"
import { type CafeTranslate, englishText } from "./messages"

export function getInstallationStateLabel(
  installation: InstalledPlugin,
  update: PluginUpdate | undefined,
  t: CafeTranslate = englishText
): string {
  if (installation.kind === "directory") return t("installedLocally")
  if (update?.outcome === "update") {
    return update.target
      ? t("updateAvailableForTarget", { target: update.target })
      : t("updateAvailable")
  }
  if (update?.outcome === "current") return t("upToDate")
  if (update?.outcome === "installed-newer") return t("newerThanRegistry")
  if (update?.outcome === "error") return t("updateCheckFailed")
  return t("updateStatusUnavailable")
}
