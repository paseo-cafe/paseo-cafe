import { useRpc, useSettings } from "@getpaseo/plugin/client"
import { useToast } from "@getpaseo/plugin/client/react-native"
import type { SettingsInputHandle } from "@getpaseo/plugin/client/ui"
import {
  SettingsAction,
  SettingsCard,
  SettingsInput,
  SettingsRow,
  SettingsSection,
} from "@getpaseo/plugin/client/ui"
import { useRef, useState } from "react"
import {
  DEFAULT_REGISTRY_URL,
  directoryRunAutomaticUpdatesRpc,
  directorySettings,
  isTrustedRegistryUrl,
  registryBase,
} from "../shared/directory"
import { useCafeTranslation } from "./messages"
import { summarizeAutomaticUpdates } from "./update-status"

export function DirectorySettings() {
  const { t } = useCafeTranslation()
  const settings = useSettings(directorySettings)
  const runAutomaticUpdates = useRpc(directoryRunAutomaticUpdatesRpc)
  const toast = useToast()
  const [draft, setDraft] = useState<string | null>(null)
  const inputRef = useRef<SettingsInputHandle>(null)
  const [checkingUpdates, setCheckingUpdates] = useState(false)

  if (settings.status === "loading") return null

  if (settings.status === "error" || settings.status === "invalid") {
    return (
      <SettingsSection title={t("title")}>
        <SettingsRow label={t("registryUrl")} error={settings.error} />
        <SettingsAction
          label={t("tryAgain")}
          actionLabel={t("reload")}
          onPress={settings.reload}
        />
        {settings.status === "invalid" ? (
          <SettingsAction
            label={t("restoreDefaults")}
            actionLabel={t("reset")}
            onPress={settings.reset}
          />
        ) : null}
      </SettingsSection>
    )
  }

  // Destructured once, right after narrowing: TypeScript doesn't carry
  // `settings.status === "ready"` narrowing into a closure defined below, but
  // these individual bindings keep their (already-narrowed) types fine.
  const { values, revision, saving, saveError, save: saveSettings } = settings
  const currentUrl = draft ?? values.registryUrl
  const urlValid = isTrustedRegistryUrl(currentUrl)
  const dirty = registryBase(currentUrl) !== registryBase(values.registryUrl)
  const usingOfficialRegistry =
    registryBase(currentUrl) === DEFAULT_REGISTRY_URL &&
    registryBase(values.registryUrl) === DEFAULT_REGISTRY_URL

  async function apply(url: string) {
    const registryUrl = registryBase(url)
    const ok = await saveSettings({ ...values, registryUrl }, revision)
    if (ok) {
      setDraft(null)
      inputRef.current?.replaceText(registryUrl)
      toast.show(t("settingsSaved"), { variant: "success" })
    } else {
      toast.error(t("settingsSaveFailed"))
    }
  }

  function reset() {
    inputRef.current?.replaceText(DEFAULT_REGISTRY_URL)
    setDraft(DEFAULT_REGISTRY_URL)
    void apply(DEFAULT_REGISTRY_URL)
  }

  async function runUpdatesNow() {
    setCheckingUpdates(true)
    try {
      const { outcomes } = await runAutomaticUpdates({})
      const summary = summarizeAutomaticUpdates(outcomes, t)
      if (summary.failed) toast.error(summary.message)
      else toast.show(summary.message, { variant: "success" })
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("automaticUpdateRunFailed")
      )
    } finally {
      setCheckingUpdates(false)
    }
  }

  return (
    <SettingsSection title={t("title")} info={t("registryHelp")}>
      <SettingsCard>
        <SettingsInput
          ref={inputRef}
          label={t("registryUrl")}
          hint={t("registryAddressHint", { url: DEFAULT_REGISTRY_URL })}
          error={
            draft !== null && !urlValid ? t("invalidRegistryUrl") : saveError
          }
          initialValue={values.registryUrl}
          placeholder={DEFAULT_REGISTRY_URL}
          onChangeText={setDraft}
          disabled={saving}
        />
        <SettingsAction
          label={t("apply")}
          actionLabel={saving ? t("saving") : t("save")}
          disabled={saving || !dirty || !urlValid}
          onPress={() => void apply(currentUrl)}
        />
        <SettingsAction
          label={t("default")}
          actionLabel={t("resetToOfficialRegistry")}
          disabled={saving || usingOfficialRegistry}
          onPress={reset}
        />
        <SettingsAction
          label={t("runAutomaticUpdatesNow")}
          hint={t("automaticUpdateHelp")}
          actionLabel={checkingUpdates ? t("runningInProgress") : t("runNow")}
          disabled={checkingUpdates}
          onPress={() => void runUpdatesNow()}
        />
      </SettingsCard>
    </SettingsSection>
  )
}
