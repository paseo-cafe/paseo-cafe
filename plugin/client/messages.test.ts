import { defineTranslations } from "@getpaseo/plugin/client"
import { PluginTranslationRuntime } from "@getpaseo/plugin/client/host"
import { expect, it } from "vitest"
import en from "./locales/en.json"
import zhCN from "./locales/zh-CN.json"

it("resolves Cafe copy and plural forms in the current app language", () => {
  expect(Object.keys(zhCN).sort()).toEqual(Object.keys(en).sort())

  const messages = defineTranslations({ resources: { en, "zh-CN": zhCN } })
  let language = "en"
  const runtime = new PluginTranslationRuntime({
    getLocale: () => language,
    subscribe: () => () => {},
  })
  try {
    expect(runtime.t(messages, "pluginCount", { count: 1 })).toBe("1 plugin")
    expect(runtime.t(messages, "pluginCount", { count: 2 })).toBe("2 plugins")

    language = "zh-CN"
    expect(
      runtime.t(messages, "reviewBeforeInstalling", { name: "Example" })
    ).toBe("安装前核对 Example")
    expect(runtime.t(messages, "pluginCount", { count: 1 })).toBe("1 个插件")
    expect(runtime.t(messages, "pluginCount", { count: 2 })).toBe("2 个插件")
  } finally {
    runtime.dispose()
  }
})
