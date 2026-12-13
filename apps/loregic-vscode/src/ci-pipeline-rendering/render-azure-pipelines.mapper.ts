import { ENGINE_BINARY } from './engine-download.config'
import type { CiNeeds } from './ci-pipeline.contract'

const RELEASES = 'https://github.com/verogic/loregic/releases/download'

/** The pipeline file for these needs. */
export function renderAzurePipelines (needs: CiNeeds): string {
  const writes = needs.pushesToGit || needs.commitsAnnotations
  const lines: string[] = [
    '# loregic: syncs the repository documentation. Register it in Azure DevOps with',
    '# Pipelines > New pipeline > Existing Azure Pipelines YAML file.',
    'trigger:',
    '  branches:',
    '    include: [main]',
    '  paths:',
    '    include:',
    "      - '**/*.md'",
    "      - '.vscode/settings.json'",
    '',
    'pr: none',
    '',
    'pool:',
    '  vmImage: ubuntu-latest',
    '',
    'variables:',
    `  loregicVersion: '${needs.version}'`,
    '',
    'steps:',
    '  - checkout: self',
    `    persistCredentials: ${writes ? 'true' : 'false'}`,
    '    clean: true',
    '',
  ]

  if (needs.prepareCommands.length > 0) {
    lines.push("  # A generator's prepare command runs in this job: install what it needs first.")
    for (const command of needs.prepareCommands) {
      lines.push(`  #   ${command}`)
    }
    lines.push('')
  }

  lines.push(
    '  - bash: |',
    `      BASE="${RELEASES}/loregic-vscode%40$(loregicVersion)"`,
    '      curl -fsSLO "$BASE/go-app-loregic-engine-linux-amd64.zip"',
    '      curl -fsSLO "$BASE/loregic-engine-$(loregicVersion)-sha256.txt"',
    '      sha256sum --check --ignore-missing "loregic-engine-$(loregicVersion)-sha256.txt"',
    '      unzip -o go-app-loregic-engine-linux-amd64.zip',
    `      chmod +x ${ENGINE_BINARY}`,
    '    displayName: Install the loregic engine',
    '',
    '  - bash: |',
    `      ./${ENGINE_BINARY} ${needs.command}`,
    '    displayName: Sync the documentation',
  )

  if (needs.secrets.length > 0) {
    lines.push('    env:')
    for (const secret of needs.secrets) {
      lines.push(`      ${secret.name}: $(${secret.name})`)
    }
  }

  if (needs.commitsAnnotations) {
    lines.push(
      '',
      '  - bash: |',
      '      git config user.name "loregic"',
      '      git config user.email "noreply@loregic.invalid"',
      '      git add -u -- "*.md"',
      '      git add -- loregic.json || true',
      '      [ -e lore-master.json ] || git rm -q --cached --ignore-unmatch -- lore-master.json',
      '      git diff --cached --quiet || git commit -m "docs: update loregic sync state [skip ci]"',
      '      git push origin HEAD:$(Build.SourceBranchName)',
      '    displayName: Commit the sync state',
    )
  }

  return `${lines.join('\n')}\n`
}
