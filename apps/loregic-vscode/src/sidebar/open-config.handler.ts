import * as vscode from 'vscode'

/** The command id contributed in package.json. */
export const OPEN_CONFIG_COMMAND = 'loregic.openConfig'

/** Opens VS Code's Settings editor on loregic's settings, where the configuration lives. */
export async function openConfig (): Promise<void> {
  await vscode.commands.executeCommand('workbench.action.openSettings', '@ext:verogic.loregic')
}
