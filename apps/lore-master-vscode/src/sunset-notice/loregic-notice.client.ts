import * as vscode from 'vscode'
import { LOREGIC_ID, offerLoregic, type NoticePort } from './offer-loregic.use-case'

/**
 * Whether loregic, LoreMaster's successor, is installed in this editor.
 *
 * @returns True when the `verogic.loregic` extension is present.
 */
export function isLoregicInstalled (): boolean {
  return vscode.extensions.getExtension(LOREGIC_ID) !== undefined
}

/**
 * Shows the "LoreMaster is now loregic" notice and carries out what the user chooses. It never
 * blocks activation; a failure is written to the output channel.
 *
 * @param context - LoreMaster's extension context, whose ID the uninstall uses.
 * @param output - Where a failure is reported.
 */
export function showLoregicNotice (context: vscode.ExtensionContext, output?: vscode.OutputChannel): void {
  const port: NoticePort = {
    isLoregicInstalled,
    ask:           (message, ...actions) => vscode.window.showInformationMessage(message, ...actions),
    install:       extensionId => vscode.commands.executeCommand('workbench.extensions.installExtension', extensionId),
    uninstallSelf: () => vscode.commands.executeCommand('workbench.extensions.uninstallExtension', context.extension.id),
  }
  void offerLoregic(port).catch((error: unknown) => {
    output?.appendLine(`The move to loregic failed: ${error instanceof Error ? error.message : String(error)}`)
  })
}
