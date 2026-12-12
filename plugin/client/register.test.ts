import type { PluginClientContext } from "@getpaseo/plugin/client"
import { PluginTranslationRuntime } from "@getpaseo/plugin/client/host"
import { describe, expect, it, vi } from "vitest"

vi.mock("./DirectorySurface", () => ({ DirectorySurface: () => null }))
vi.mock("./SidebarItem", () => ({
  DIRECTORY_SCREEN_ID: "directory",
  DirectorySidebarItem: () => null,
}))

import { cafeLabel } from "./messages"
import { registerDirectory } from "./register"

function fakeClient() {
  const client = {
    addScreen: vi.fn(),
    addSidebarHeaderItem: vi.fn(),
    addCommandCenterItem: vi.fn(),
  }
  return {
    client: client as unknown as PluginClientContext,
    ...client,
  }
}

describe("registerDirectory", () => {
  it("registers the directory screen and a sidebar header item that can carry the badge", () => {
    const { client, addScreen, addSidebarHeaderItem } = fakeClient()
    registerDirectory(client)
    expect(addScreen).toHaveBeenCalledWith(
      expect.objectContaining({ id: "directory", title: cafeLabel("title") })
    )
    expect(addSidebarHeaderItem).toHaveBeenCalledWith(
      expect.objectContaining({ id: "directory", title: cafeLabel("title") })
    )
  })

  it("opens the directory screen from the command center", () => {
    const { client, addCommandCenterItem } = fakeClient()
    registerDirectory(client)
    const [{ title, onSelect }] = addCommandCenterItem.mock.calls[0] as [
      { title: ReturnType<typeof cafeLabel>; onSelect(context: unknown): void },
    ]
    const openScreen = vi.fn()
    onSelect({ openScreen })
    const i18n = new PluginTranslationRuntime({
      getLocale: () => "en",
      subscribe: () => () => {},
    })
    try {
      expect(i18n.resolve(title)).toBe("Browse Paseo Cafe")
      expect(i18n.resolve(title, "zh-CN")).toBe("浏览 Paseo Café")
      expect(i18n.resolve(title, "fr")).toBe("Browse Paseo Cafe")
    } finally {
      i18n.dispose()
    }
    expect(openScreen).toHaveBeenCalledWith({ screenId: "directory" })
  })
})
