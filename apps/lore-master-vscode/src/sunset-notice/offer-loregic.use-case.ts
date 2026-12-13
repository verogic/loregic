/** The extension that replaces LoreMaster. */
export const LOREGIC_ID = 'verogic.loregic'

/** What the notice needs from the editor, so the flow can be tested without it. */
export interface NoticePort {
  /** Whether loregic is installed in this editor. */
  isLoregicInstalled: () => boolean
  /** Shows a message with buttons and resolves to the one the user chose, or undefined. */
  ask:                (message: string, ...actions: string[]) => Thenable<string | undefined>
  /** Installs the extension with this ID. */
  install:            (extensionId: string) => Thenable<unknown>
  /** Uninstalls LoreMaster itself. */
  uninstallSelf:      () => Thenable<unknown>
}

export const INSTALL_ACTION = 'Install loregic'
export const UNINSTALL_ACTION = 'Uninstall LoreMaster'

/**
 * Moves the user from LoreMaster to loregic, its new name. When loregic is missing it offers to
 * install it and then to uninstall LoreMaster; when loregic is there it offers the uninstall alone.
 *
 * @param port - The editor operations the notice uses.
 * @returns What the user did: `installed`, `uninstalled` or `dismissed`.
 */
export async function offerLoregic (port: NoticePort): Promise<'installed' | 'uninstalled' | 'dismissed'> {
  if (!port.isLoregicInstalled()) {
    const install = await port.ask(
      'LoreMaster is now loregic. This is the last LoreMaster release: install loregic to keep getting updates. Your settings and synced pages carry over.',
      INSTALL_ACTION,
    )
    if (install !== INSTALL_ACTION) {
      return 'dismissed'
    }
    await port.install(LOREGIC_ID)
  }

  const uninstall = await port.ask(
    'loregic is installed. Uninstall LoreMaster so the two do not run side by side?',
    UNINSTALL_ACTION,
  )
  if (uninstall !== UNINSTALL_ACTION) {
    return port.isLoregicInstalled() ? 'installed' : 'dismissed'
  }
  await port.uninstallSelf()

  return 'uninstalled'
}
