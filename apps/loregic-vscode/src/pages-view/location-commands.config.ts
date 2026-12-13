import type { DisplayOptions } from './page-tree.contract'

/**
 * The commands on the rows of the Sync view's locations (Local and each storage), as contributed in package.json. Each of the
 * display ones sets one choice for the row it was invoked on; the menus offer the other choice for what the row shows now.
 */
export const DISPLAY_COMMANDS: Record<string, Partial<DisplayOptions>> = {
  'loregic.showPageTitles': { label: 'title' },
  'loregic.showFileNames':  { label: 'fileName' },
  'loregic.viewTree':       { view: 'storage' },
  'loregic.viewFlat':       { view: 'flat' },
  'loregic.viewRepository': { view: 'repo' },
  'loregic.showIgnored':    { excluded: 'faded' },
  'loregic.hideIgnored':    { excluded: 'hidden' },
}

export const REFRESH_STORAGE_COMMAND = 'loregic.refreshStorage'
export const SYNC_STORAGE_COMMAND = 'loregic.syncStorage'
export const GENERATE_AND_SYNC_STORAGE_COMMAND = 'loregic.generateAndSyncStorage'
