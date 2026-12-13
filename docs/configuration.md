# Configuration

loregic is configured in your editor's settings, under `loregic.*`. Open them from
**Settings**, filtered with `@ext:verogic.loregic`, or from the command
**loregic: loregic Config**. Every option has a description, its allowed values and a
default.

Secrets are never settings. The Confluence token is asked for once and kept in the editor's
secret store, keyed by the Confluence address, so it serves every workspace.

## Where a value can live

Settings layer the way VS Code's always do, the most specific winning:

**folder > workspace > user > default**

Set what is yours once, in **User** settings, and let a workspace override it only where it
differs:

```jsonc
// User settings.json: applies to every workspace
{
  "loregic.confluence.baseUrl": "https://acme.atlassian.net/wiki",
  "loregic.defaults.mermaidMode": "image"
}
```

```jsonc
// .vscode/settings.json of one repository
{
  "loregic.outputs": [
    { "platform": "confluence", "space": "ENG", "parentPageId": "98306", "titlePrefix": "ENG" }
  ],
  "loregic.ignore": ["internal/"]
}
```

A list (`outputs`, `ignore`, `generators`) set at a more specific level **replaces** the
less specific one; it is not appended to it.

### Where the plugin saves

When you change a storage, a generator or the ignore list from the plugin, it writes to the
**`.code-workspace` file you have open** (its `settings`), and to the folder's
`.vscode/settings.json` only when there is no workspace file, so a workspace configured in its
`.code-workspace` file never grows a competing `.vscode` folder. The exception is a folder whose
`.vscode/settings.json` already holds loregic keys: those win over the workspace file, so the
plugin keeps writing there. Comments and every other setting in the file are left as they were.

`space` is the space's key. On Confluence Cloud the address can use an alias that differs from
the key (`/wiki/spaces/LORE/...` for a space whose key is `TLM`), so loregic accepts either, and
when it finds neither it lists the spaces the signed-in user can see.

## The settings

| Setting | What it is |
|---|---|
| `loregic.outputs` | The places the lore goes: `name`, platform, space, parent page, title prefix, direction, content, Mermaid mode and, for `html-macro`, `mermaidMaxWidth` (the widest inline diagram, any CSS `max-width` such as `800px` or `50%`; default `800px`), links, repository and branch, `include` and `exclude` lists, `template` ([page templates](templates.md)), and for Confluence `prune` (default off: on a full sync, move the pages loregic made whose file was deleted to the Confluence trash; off only reports them; *Sync current file* and watch mode never trash anything). |
| `loregic.confluence.baseUrl` | The Confluence address an output uses unless it sets its own `baseUrl`. |
| `loregic.defaults.*` | The `direction`, `mermaidMode`, `linkMode`, `titleCollision` and `titlePrefix` of an output that does not set them. All of them are in the Settings UI; a prefix set here means the first sync does not ask for one. |
| `loregic.ignore` | Gitignore-style patterns every output leaves out. |
| `loregic.skipGitignored` | Leave out Markdown that `.gitignore` ignores. Default on. |
| `loregic.generators` | Generators that write Markdown from test reports and source documentation. |

The editor's own preferences (`loregic.credentials.useKeychain`, `loregic.pages.*`, `loregic.generateBeforeSync`,
`loregic.watchDebounceSeconds`, `loregic.engine.path`, `loregic.export.*`, `loregic.markdown.*`) are separate and are not part of
the configuration.

A misspelt key or field is reported with the file and the key, and a key that looks like a
secret (`token`, `password`, ...) is refused.

## Who reads it

| | Reads |
|---|---|
| The VS Code extension, the engine, the MCP server | The settings above: the user's `settings.json`, then the folder's `.vscode/settings.json`, the folder winning. |
| The command line (`loregic-engine sync`, `pages`, `generate`) | The same, plus the overrides below. Commit `.vscode/settings.json` for CI to find it. |
| The GitHub Action | The same, with its inputs (`outputs`, `ignore`, `skip-gitignored`, `generators`, `settings`) as the most specific layer. See [the action](github-action.md). |

### A multi-root workspace

A `.code-workspace` file's `settings` are the **workspace** layer, between your user settings and
the folder's. The extension hands the file's location to the engine itself. On the command line,
pass `--workspace-file team.code-workspace` (or set `LOREGIC_WORKSPACE_FILE`).

### Overrides for CI

`--settings` (or the `LOREGIC_SETTINGS` environment variable) takes the JSON of `loregic.*`
keys, or `@` and a file, and wins over every settings file:

```bash
loregic-engine sync --yes --settings '{"loregic.outputs": [{"platform": "confluence", "space": "ENG", "parentPageId": "98306", "titlePrefix": "ENG"}]}'
```

The order, least to most specific: defaults, user settings, the `.code-workspace` file, the
folder's `.vscode/settings.json`, the overrides. A key that looks like a secret is refused here
too; credentials come from the environment variables in [the command line guide](cli.md#credentials).

## Moving from `.lore-master.yaml`

loregic no longer reads `.lore-master.yaml` (breaking, #316). If a workspace still has one,
copy its keys into the folder's `.vscode/settings.json`, each prefixed with `loregic.`
(`outputs` becomes `loregic.outputs`, `ignore` becomes `loregic.ignore`, and so on), drop
the `version` line, and delete the file. Earlier versions import the file automatically on
first activation; upgrade through one of them first if you would rather not do it by hand.

The decision and its trade-offs are in
[architecture/configuration-in-editor-settings.md](architecture/configuration-in-editor-settings.md).

## Moving from LoreMaster

LoreMaster is now loregic (#558). The VS Code extension has a new ID, `verogic.loregic`; the
old `LoreMaster.loremaster` is deprecated. What moves on its own and what does not:

| What | After the move |
|---|---|
| `loreMaster.*` settings | Copied to `loregic.*` once, in every scope, when loregic first starts; the old keys stay. The command line also reads `loreMaster.*` when the `loregic.*` key is not set. |
| `lore-master.json` (sync state) | Still read. The first sync that changes it writes `loregic.json` and removes the old file; the generated CI pipeline commits both. |
| GitHub Pages sites and wikis | A folder or wiki LoreMaster published is still recognised as its own and replaced. |
| Generator assets | The assets LoreMaster copied are still tracked and replaced. |
| Diagrams on pages | The source LoreMaster embedded in a diagram is still read on a pull. |
| Pages already on Confluence | Still found: their label (`lore-master`) and source-path property keep the old name. |
| `<!-- lore-master` annotation blocks | Still read. A block is rewritten as `<!-- loregic` the next time its values change. |
| Agent files and `AGENTS.md` blocks | Still recognised and replaced by "loregic: Create documentation agent". The new agent is `loregic-writer`: delete the old `loremaster-writer` files in `.claude/agents` and `.github/agents`. |
| `LORE_MASTER_*` variables (CI) | Still read when the `LOREGIC_*` variable is not set. Rename them when convenient. |
| `lore-master-engine` in pipelines | The binary is now `loregic-engine`. Run "loregic: Add to your CI pipeline" again, or rename it in the pipeline. |
| Saved tokens | Remembered in the OS keychain: found again. Kept by the old extension only: sign in again, because VS Code does not share secrets between extensions. |
| JetBrains plugin | The new plugin finds the old settings and tokens. |

## What can be configured

Every editor builds its settings forms from the engine, not from a list of its own. The engine's
`config/describe` method returns:

- **platforms**: each storage (`confluence`, `github-pages`, `github-wiki`) with its label, how it
  delivers pages (`pages`: page by page, with a page tree and rollback; `site`: published as one
  unit), the name it makes up for an unnamed output, how to sign in (the credential kinds and the
  fields each one asks for) and its fields. A field has a key, label, help, type (`text`, `choice`,
  `list`, `bool`, `number`, `path`), default, choices, whether it is required or advanced, and an
  optional **lookup** that lets the user pick the value from the platform (a space, a parent page)
  and fill other fields from the choice.
- **outputFields**: the settings every storage has (`name`, `include`, `exclude`).
- **generators** and **generatorFields**: the kinds of generator and the settings of a generator.
- **sections**: the remaining settings, grouped for a settings page and marked `project` (they travel
  with the repository) or `user` (the person's own preferences): the project's ignore list and
  defaults, sync and watch behaviour, and export.

Adding a storage means describing it once in the engine (`libs/documentation-sync/configcatalog`)
next to its adapter; tests make sure every setting an output accepts is described, that the
validator accepts exactly the described platforms, and that VS Code's `package.json` has them too.

## Naming your storages

Give each output a `name` when you have more than one of a kind, such as one Confluence for
technical documentation and another for user manuals:

```jsonc
"loregic.outputs": [
  { "name": "Technical documentation", "platform": "confluence", "space": "ENG", "parentPageId": "98306" },
  { "name": "User manuals",            "platform": "confluence", "space": "MAN", "parentPageId": "55012" }
]
```

The name is what the sidebar tree, the "sync to…" picker, the rollback list and the CLI show
(`--output "User manuals"`), and it is the **Name** field of the storage form. Names are unique
(case-insensitive), at most 60 characters. A storage without one is shown with a name made from
the platform and where it goes (`Confluence · ENG`). The engine makes that name up, so every editor and the CLI show the
same one; the form leaves an unnamed storage unnamed.
