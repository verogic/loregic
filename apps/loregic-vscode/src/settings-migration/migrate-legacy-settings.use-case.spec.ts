import { migrateLegacySettings, type SettingsScope } from './migrate-legacy-settings.use-case'

function scopeOf (values: Record<string, unknown>): SettingsScope & { values: Record<string, unknown> } {
  return {
    values,
    read:  key => values[key],
    write: async (key, value) => { values[key] = value },
  }
}

describe('migrateLegacySettings', () => {
  it('copies a LoreMaster value into the loregic key of the same scope and keeps the old one', async () => {
    const user = scopeOf({ 'loreMaster.engine.path': '/bin/engine' })
    const workspace = scopeOf({ 'loreMaster.ignore': ['drafts/**'] })

    const copied = await migrateLegacySettings(['loregic.engine.path', 'loregic.ignore'], [user, workspace])

    expect(copied).toBe(2)
    expect(user.values).toEqual({ 'loreMaster.engine.path': '/bin/engine', 'loregic.engine.path': '/bin/engine' })
    expect(workspace.values).toEqual({ 'loreMaster.ignore': ['drafts/**'], 'loregic.ignore': ['drafts/**'] })
  })

  it('leaves a loregic value that is already set', async () => {
    const workspace = scopeOf({ 'loreMaster.ignore': ['old'], 'loregic.ignore': ['new'] })

    expect(await migrateLegacySettings(['loregic.ignore'], [workspace])).toBe(0)
    expect(workspace.values['loregic.ignore']).toEqual(['new'])
  })

  it('ignores keys that are not loregic settings', async () => {
    const user = scopeOf({ 'loreMaster.x': 1 })

    expect(await migrateLegacySettings(['editor.x'], [user])).toBe(0)
  })
})
