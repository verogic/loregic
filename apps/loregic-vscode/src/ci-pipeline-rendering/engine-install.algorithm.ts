import { ENGINE_BINARY } from './engine-download.config'

const RELEASES = 'https://github.com/verogic/loregic/releases/download'

/**
 * The shell lines that download the engine for a version, check it against the published checksums and unpack it. The version is
 * the shell's own variable (`$LOREGIC_VERSION`), so a pipeline pins it in one place.
 */
export function installEngineLines (versionVariable: string): string[] {
  return [
    `BASE="${RELEASES}/loregic-vscode%40${versionVariable}"`,
    'curl -fsSLO "$BASE/go-app-loregic-engine-linux-amd64.zip"',
    `curl -fsSLO "$BASE/loregic-engine-${versionVariable}-sha256.txt"`,
    `sha256sum --check --ignore-missing "loregic-engine-${versionVariable}-sha256.txt"`,
    'unzip -o go-app-loregic-engine-linux-amd64.zip',
    `chmod +x ${ENGINE_BINARY}`,
  ]
}

/**
 * The shell lines that commit the sync state the engine wrote (the page ids and hashes in `loregic.json`, and any file it
 * rewrote) and push it, with a message that tells the CI not to run again for it.
 */
export function commitSyncStateLines (pushCommand: string): string[] {
  return [
    'git config user.name "loregic"',
    'git config user.email "noreply@loregic.invalid"',
    'git add -u -- "*.md"',
    'git add -- loregic.json || true',
    // The engine removes LoreMaster's state file once loregic.json holds its state (#558).
    '[ -e lore-master.json ] || git rm -q --cached --ignore-unmatch -- lore-master.json',
    'git diff --cached --quiet || git commit -m "docs: update loregic sync state [skip ci]"',
    pushCommand,
  ]
}
