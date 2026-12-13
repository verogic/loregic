/** The prefix every setting had before the product was renamed from LoreMaster to loregic (#558). */
export const LEGACY_PREFIX = 'loreMaster.'

/** The prefix every setting has now. */
export const CURRENT_PREFIX = 'loregic.'

/** One settings scope the migration reads and writes: user, workspace or one workspace folder. */
export interface SettingsScope {
  /** Reads the value set in this scope itself, ignoring defaults and other scopes. */
  read:  (key: string) => unknown
  /** Writes a value into this scope. */
  write: (key: string, value: unknown) => Thenable<void>
}

/**
 * Copies every `loreMaster.*` value into the matching `loregic.*` key of the same scope, where
 * the new key is not set there yet. Old values stay, so LoreMaster keeps working while both are
 * installed.
 *
 * @param keys - the current setting names the extension contributes, each starting with `loregic.`
 * @param scopes - the scopes to migrate
 * @returns how many values were copied
 */
export async function migrateLegacySettings (keys: readonly string[], scopes: readonly SettingsScope[]): Promise<number> {
  let copied = 0
  for (const scope of scopes) {
    copied += await migrateScope(keys, scope)
  }

  return copied
}

/** Copies the LoreMaster values of one scope; returns how many were copied. */
async function migrateScope (keys: readonly string[], scope: SettingsScope): Promise<number> {
  let copied = 0
  for (const key of keys) {
    const legacy = key.startsWith(CURRENT_PREFIX) && scope.read(key) === undefined
      ? scope.read(LEGACY_PREFIX + key.slice(CURRENT_PREFIX.length))
      : undefined
    if (legacy !== undefined) {
      await scope.write(key, legacy)
      copied++
    }
  }

  return copied
}
