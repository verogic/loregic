import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import * as vscode from 'vscode'
import { activate } from './main'

interface Manifest {
  contributes: { commands: { command: string }[] }
}

function fakeContext (): vscode.ExtensionContext {
  return {
    subscriptions: [],
    extensionPath: '/ext',
    extensionUri:  { fsPath: '/ext' },
    secrets:       { get: async () => undefined, store: async () => {}, delete: async () => {} },
    globalState:   { get: (_key: string, value: unknown) => value, update: async () => {} },
  } as unknown as vscode.ExtensionContext
}

describe('activate', () => {
  it('registers every command package.json contributes', async () => {
    const context = fakeContext()
    const manifest = JSON.parse(readFileSync(join(__dirname, '../package.json'), 'utf8')) as Manifest
    const contributed = manifest.contributes.commands.map(command => command.command)

    activate(context)

    expect(contributed).toEqual(['loregic.sync', 'loregic.syncTo', 'loregic.syncCurrentFile', 'loregic.rewriteAll', 'loregic.rewriteCurrentFile', 'loregic.publishPages', 'loregic.exportMarkdown', 'loregic.copyMarkdownAs', 'loregic.markdown.toggleBold', 'loregic.markdown.toggleItalic', 'loregic.markdown.toggleStrikethrough', 'loregic.markdown.toggleInlineCode', 'loregic.markdown.toggleCodeBlock', 'loregic.markdown.toggleQuote', 'loregic.markdown.toggleTask', 'loregic.markdown.increaseHeading', 'loregic.markdown.decreaseHeading', 'loregic.markdown.listEnter', 'loregic.markdown.listIndent', 'loregic.markdown.listOutdent', 'loregic.markdown.formatTable', 'loregic.markdown.tableNextCell', 'loregic.markdown.tablePreviousCell', 'loregic.markdown.tableInsertRowAbove', 'loregic.markdown.tableInsertRowBelow', 'loregic.markdown.tableDeleteRow', 'loregic.markdown.tableInsertColumnLeft', 'loregic.markdown.tableInsertColumnRight', 'loregic.markdown.tableDeleteColumn', 'loregic.markdown.insertToc', 'loregic.markdown.updateToc', 'loregic.markdown.addSectionNumbers', 'loregic.markdown.removeSectionNumbers', 'loregic.addConnection', 'loregic.addStorage', 'loregic.openConfig', 'loregic.removeStorage', 'loregic.copyMcpConfig', 'loregic.refreshPages', 'loregic.checkRemote', 'loregic.syncPage', 'loregic.editStorage', 'loregic.runGenerators', 'loregic.createAgent', 'loregic.setUpCi', 'loregic.rollbackSync', 'loregic.addGenerator', 'loregic.runGenerator', 'loregic.editGenerator', 'loregic.removeGenerator', 'loregic.refreshGenerators', 'loregic.refreshNotes', 'loregic.notesByFile', 'loregic.notesByTag', 'loregic.generateAndSync', 'loregic.toggleWatch', 'loregic.excludeFromSync', 'loregic.includeInSync', 'loregic.showPageTitles', 'loregic.showFileNames', 'loregic.viewTree', 'loregic.viewFlat', 'loregic.viewRepository', 'loregic.showIgnored', 'loregic.hideIgnored', 'loregic.refreshStorage', 'loregic.syncStorage', 'loregic.generateAndSyncStorage'])
    expect(await vscode.commands.getCommands()).toEqual(expect.arrayContaining(contributed))
    // The commands plus the engine client, output channel, diagram renderer, its
    // host/renderDiagram subscription, the Confluence authentication provider, the MCP
    // server provider, the file-move handler and the two sidebar views (Sync, Storages) — all
    // disposed on deactivate. The Sync view and its commands are one disposable, and so are the
    // Generators view and its six commands (the five it contributes and Run generators).
    const pagesViewCommands = 15
    const generatorsViewCommands = 6
    // Export and Copy As are one disposable too.
    const exportCommands = 2
    // The Markdown editing commands are four disposables: formatting, lists, tables and the table of contents. The diagrams for the built-in preview are a fifth its action bar a sixth and the server of the preview's action links a seventh the diagram diagnostics an eighth and the Notes view a ninth.
    const markdownEditingCommands = 25
    // The Notes view and its three commands (refresh and the two groupings) are one disposable.
    const notesViewCommands = 3
    expect(context.subscriptions).toHaveLength(contributed.length - pagesViewCommands - generatorsViewCommands - exportCommands - markdownEditingCommands - notesViewCommands + 12 + 9)
  })
})
