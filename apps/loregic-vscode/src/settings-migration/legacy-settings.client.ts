import * as vscode from 'vscode'
import { migrateLegacySettings, type SettingsScope } from './migrate-legacy-settings.use-case'

const DONE_KEY = 'loregic.legacySettingsMigrated'

type Inspected = { globalValue?: unknown, workspaceValue?: unknown, workspaceFolderValue?: unknown } | undefined

function contributedKeys (packageJSON: { contributes?: { configuration?: unknown } }): string[] {
  const configuration = packageJSON.contributes?.configuration
  const sections = Array.isArray(configuration) ? configuration : [configuration]

  return sections.flatMap(section => Object.keys((section as { properties?: Record<string, unknown> } | undefined)?.properties ?? {}))
}

function scope (configuration: () => vscode.WorkspaceConfiguration, pick: (inspected: Inspected) => unknown, target: vscode.ConfigurationTarget): SettingsScope {
  return {
    read:  key => pick(configuration().inspect(key)),
    write: (key, value) => configuration().update(key, value, target),
  }
}

/**
 * Copies the settings LoreMaster left behind into loregic's names, once for the user settings
 * and once per workspace, and says so when anything moved (#558).
 *
 * @param context - the extension context; its state remembers that the copy ran
 * @returns how many values were copied
 */
export async function migrateLegacySettingsOnce (context: vscode.ExtensionContext): Promise<number> {
  const keys = contributedKeys(context.extension.packageJSON as { contributes?: { configuration?: unknown } })
  const scopes: SettingsScope[] = []
  const all = (): vscode.WorkspaceConfiguration => vscode.workspace.getConfiguration()
  if (!context.globalState.get<boolean>(DONE_KEY)) {
    scopes.push(scope(all, inspected => inspected?.globalValue, vscode.ConfigurationTarget.Global))
  }
  const workspaceDone = context.workspaceState.get<boolean>(DONE_KEY)
  if (!workspaceDone && vscode.workspace.workspaceFolders !== undefined) {
    scopes.push(scope(all, inspected => inspected?.workspaceValue, vscode.ConfigurationTarget.Workspace))
    for (const folder of vscode.workspace.workspaceFolders) {
      scopes.push(scope(() => vscode.workspace.getConfiguration(undefined, folder.uri), inspected => inspected?.workspaceFolderValue, vscode.ConfigurationTarget.WorkspaceFolder))
    }
  }
  if (scopes.length === 0) { return 0 }

  const copied = await migrateLegacySettings(keys, scopes)
  await context.globalState.update(DONE_KEY, true)
  if (vscode.workspace.workspaceFolders !== undefined) { await context.workspaceState.update(DONE_KEY, true) }
  if (copied > 0) {
    void vscode.window.showInformationMessage(`LoreMaster is now loregic: ${copied} setting(s) were copied from loreMaster.* to loregic.*. Sign in to your storages again, because saved tokens cannot move between extensions (unless the OS keychain was on).`)
  }

  return copied
}
