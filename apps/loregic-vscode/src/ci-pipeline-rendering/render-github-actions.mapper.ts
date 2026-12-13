import { ENGINE_BINARY } from './engine-download.config'
import type { CiNeeds } from './ci-pipeline.contract'

const RELEASES = 'https://github.com/verogic/loregic/releases/download'

/** The workflow file for these needs. */
export function renderGitHubActions (needs: CiNeeds): string {
  const writes = needs.pushesToGit || needs.commitsAnnotations
  const lines: string[] = [
    'name: loregic',
    '',
    'on:',
    '  push:',
    '    branches: [main]',
    "    paths: ['**/*.md', '.vscode/settings.json']",
    '  workflow_dispatch:',
    '',
    'concurrency:',
    '  group: loregic',
    '  cancel-in-progress: false',
    '',
    'permissions:',
    `  contents: ${writes ? 'write' : 'read'}`,
    '',
    'jobs:',
    '  docs:',
    '    runs-on: ubuntu-latest',
    '    steps:',
    '      - uses: actions/checkout@v7',
    '',
  ]

  if (needs.prepareCommands.length > 0) {
    lines.push("      # A generator's prepare command runs in this job: install what it needs first.")
    for (const command of needs.prepareCommands) {
      lines.push(`      #   ${command}`)
    }
    lines.push('')
  }

  lines.push(
    '      - name: Install the loregic engine',
    '        env:',
    `          VERSION: ${needs.version}`,
    '        run: |',
    `          BASE="${RELEASES}/loregic-vscode%40$VERSION"`,
    '          curl -fsSLO "$BASE/go-app-loregic-engine-linux-amd64.zip"',
    '          curl -fsSLO "$BASE/loregic-engine-$VERSION-sha256.txt"',
    '          sha256sum --check --ignore-missing "loregic-engine-$VERSION-sha256.txt"',
    '          unzip -o go-app-loregic-engine-linux-amd64.zip',
    `          chmod +x ${ENGINE_BINARY}`,
    '',
    '      - name: Sync the documentation',
  )

  if (needs.secrets.length > 0) {
    lines.push('        env:')
    for (const secret of needs.secrets) {
      lines.push(`          ${secret.name}: \${{ secrets.${secret.name} }}`)
    }
  }
  lines.push(`        run: ./${ENGINE_BINARY} ${needs.command}`)

  if (needs.commitsAnnotations) {
    lines.push(
      '',
      '      - name: Commit the sync state',
      '        run: |',
      '          git config user.name "loregic[bot]"',
      '          git config user.email "noreply@users.noreply.github.com"',
      '          git add -u -- "*.md"',
      '          git add -- loregic.json || true',
      '          [ -e lore-master.json ] || git rm -q --cached --ignore-unmatch -- lore-master.json',
      '          git diff --cached --quiet || git commit -m "docs: update loregic sync state [skip ci]"',
      '          git push',
    )
  }

  return `${lines.join('\n')}\n`
}
