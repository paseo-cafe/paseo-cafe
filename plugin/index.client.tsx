import type { PluginClientContext } from "@getpaseo/plugin/client"
import { DirectorySettings } from "./client/DirectorySettings"
import { cafeLabel } from "./client/messages"
import { registerDirectory } from "./client/register"
import { directorySearchRpc } from "./shared/directory"

export default function contribute(client: PluginClientContext) {
  client.addAttachmentSource({
    id: "paseo-plugins",
    title: cafeLabel("attachmentTitle"),
    icon: "Blocks",
    pickerTitle: cafeLabel("attachmentPickerTitle"),
    searchPlaceholder: cafeLabel("attachmentSearch"),
    search: directorySearchRpc,
  })
  client.addSettingsScreen({
    id: "settings",
    title: cafeLabel("title"),
    icon: "Settings",
    Component: DirectorySettings,
  })
  registerDirectory(client)
  client.addCommandCenterItem({
    id: "configure-directory",
    title: cafeLabel("configureCafe"),
    icon: "Settings",
    context: "global",
    onSelect({ openSettings }) {
      openSettings("settings")
    },
  })
  return () => {}
}
