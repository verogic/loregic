# loregic

**Your project already knows everything your team needs to read. loregic publishes it.**

Keep your docs as plain Markdown in the repository. loregic turns them into a clean page tree on
**Confluence** (Cloud, Data Center, Server), a styled **GitHub Pages** site or your **GitHub wiki**,
and keeps it in step on every run, from VS Code or unattended on CI. Add **generators** and the pages
nobody wants to write by hand write themselves: **test results, code coverage, API reference, Go,
TypeScript, Python, C# and Dart documentation, and a Storybook with real screenshots**.

![From your repository to every storage](https://raw.githubusercontent.com/verogic/loregic/main/assets/listing/how.png)

> **Preview.** The engine and its libraries are built and tested; this extension is published as a
> preview while the end-to-end sync is hardened.

> **Coming from LoreMaster?** loregic is its new name. Uninstall `LoreMaster.loremaster`: your
> `loreMaster.*` settings are copied the first time loregic starts, and pages synced before keep
> syncing. Saved tokens do not move between extensions, so sign in again unless you used the OS
> keychain. [What carries over](https://github.com/verogic/loregic/blob/main/docs/configuration.md#moving-from-loremaster)

## Highlights

- **Preview, then publish.** Every sync shows its plan first: create, update, move, rename, adopt,
  unchanged or conflict. A page someone edited on the platform since your last sync is a conflict,
  never overwritten.
- **The folder tree is the page tree.** The first `# H1` is the title; links, images and diagrams
  (Mermaid and D2) come along. Run it again and nothing changes unless a file did.
- **Generators write the pages nobody writes.** Test results, coverage, OpenAPI, Storybook, and
  code documentation for five languages, all as ordinary Markdown that syncs like any page.
- **Fresh as you type.** Watch mode regenerates and syncs only what changed.
- **Write and export Markdown.** Formatting shortcuts, list and table editing, a table of contents,
  and export to HTML, PDF, Word, ODT or Jira, with no other Markdown extension needed.
- **Every TODO in one place.** The Notes view lists the tagged comments in your code.
- **The same engine on CI.** A command line and a GitHub Action for unattended runs.
- **Your AI agent learns the rules.** An MCP server places pages, validates them and plans
  reorganisations.

## Get started

1. Install **loregic** and open a folder with Markdown. The engine is bundled; there is nothing
   else to install.
2. Run **loregic: Sync All Storages** from the Command Palette. On a fresh workspace it asks where to publish:
   - **Confluence:** run **loregic: Add Connection** first (site URL and API token for Cloud, a
     personal access token for Data Center), then Sync walks you through the space, parent page and
     title prefix.
   - **GitHub Pages / wiki:** confirm the repository (defaults to your `origin`) and the branch.
3. Review the plan and let it write.

Tokens live in VS Code's secret store, or in the OS keychain with `loregic.credentials.useKeychain`,
never in settings or in the repository.

## In the editor

![The VS Code sidebar and commands](https://raw.githubusercontent.com/verogic/loregic/main/assets/listing/editor.png)

The loregic icon in the activity bar has three views:

- **Sync**: everything about where your Markdown goes, in one tree. A **Local** row and a row per storage, with your Markdown
  under each as the tree it becomes and an icon per page (new, synced, local changes, remote changes, conflict). The view's title
  has the actions for all storages (add, config, refresh, sync, generate and sync); each row has its own (check remote, page
  titles or file names, tree or flat, show or hide ignored, refresh, sync, edit, remove).
- **Generators**: add, run, edit and remove generators, and see what each one did.
- **Notes**: the `TODO`, `FIXME`, `BUG` and other tagged comments in your code, by tag or by file.

Also: **two-way** sync for Confluence (pull remote edits back into Markdown), **Sync Current File**,
**Check remote status** (read-only), **Roll back a sync**, a sync bar on the Markdown preview, and a
**documentation agent** written for Claude Code, VS Code or `AGENTS.md` that knows your nesting rules.

**Markdown editing** is built in: shortcuts for bold, italic, code and headings, lists that continue
and renumber, tables that stay lined up, and a table of contents that updates on save. **Export
Markdown...** turns a file into HTML, PDF, PNG, Word, ODT, plain text or Jira markup.

## Generators

![The generators](https://raw.githubusercontent.com/verogic/loregic/main/assets/listing/generators.png)

A generator reads something your project already produces and writes Markdown pages. **Leave the
type out and loregic recognises the format.** If it cannot, it says *could not identify the
output, no parser available* instead of staying silent.

| Generator | Reads | Writes |
|---|---|---|
| `test-results` | JUnit XML | a page per suite, with failures and totals |
| `coverage` | Cobertura XML, LCOV | a page per folder with coverage bars |
| `openapi-docs` | OpenAPI 3 | operations by tag, parameters, schemas |
| `storybook-docs` | a Storybook build or URL | a page per component with real screenshots |
| `markdown-docs` | Markdown another tool wrote | the same pages, images included |
| `notes` | `TODO`, `FIXME` and other tagged comments | one page, a table per tag |
| `go-docs`, `ts-docs`, `python-docs`, `csharp-docs`, `dart-docs` | source code | a page per package, module or type |

```jsonc
// .vscode/settings.json
"loregic.generators": [
  { "prepare": "npm test", "input": ["reports/"], "output": "docs/tests", "title": "Test results" },
  { "source": "storybook-static", "prepare": "npm run build-storybook", "output": "docs/components" }
]
```

`prepare` is a command you choose; it runs only when you ask. The Storybook generator renders
stories in the Chrome, Chromium or Edge already on your machine.

## On CI

![The engine in CI](https://raw.githubusercontent.com/verogic/loregic/main/assets/listing/ci.png)

The engine is also a command line, shipped as a static binary for Linux, macOS and Windows on every
[release](https://github.com/verogic/loregic/releases), with a checksum file:

```bash
loregic-engine generate --prepare            # reports, coverage, API, code -> Markdown
loregic-engine sync --generate --yes         # ...and onto Confluence / the wiki
loregic-engine pages build --out dist/docs   # a Pages site, no git, no network
loregic-engine pages check --exit-code       # fail the build when the docs are stale
loregic-engine export --format pdf docs/guide.md
```

**loregic: Add to your CI pipeline** writes the job for GitHub Actions, GitLab CI, Azure Pipelines, Bitbucket
Pipelines, Jenkins or CircleCI.

A **GitHub Action** (`verogic/loregic/actions/pages`) builds the site beside your web app in
one step.

## For your AI agent

The extension registers an **MCP server** with VS Code's agent. **loregic: Copy MCP Server Config**
gives you the entry for Claude Desktop, Claude Code and other clients.

| Tool | The agent can |
|---|---|
| `loregic_nesting_rules`, `preview_tree` | learn the rules and see the page tree |
| `place_document`, `validate_document` | place a new page and check a file |
| `plan_moves` | reorganise: what must move, and where each page will nest afterwards |
| `list_generators` | know which folders are generated and must not be edited by hand |
| `site_publishing_plan`, `preview_site` | publish the docs site beside an app deploy |

## Commands

| Command | What it does |
|---|---|
| **loregic: Sync All Storages** | Sync every configured storage (the first run sets one up). |
| **loregic: Sync to…** | Pick a subset of storages to sync. |
| **loregic: Sync Current File** | Sync just the active file. |
| **loregic: Generate and Sync All** | Run the generators, then sync. |
| **loregic: Run generators** / **Add generator** | Write pages from reports, source and Storybook. |
| **loregic: Toggle watch mode** | Keep generated pages and the storage fresh as you type. |
| **loregic: Rewrite All Pages** / **Rewrite Current File's Page** | Write pages again even when nothing changed. |
| **loregic: Roll back a sync** | Undo what a sync wrote. |
| **loregic: Publish to GitHub Pages** | Publish the site to the `gh-pages` branch. |
| **loregic: Add Connection** | Sign in to a Confluence site. |
| **loregic: Add Sync Storage** / **Edit Storage** | Set up or change a destination. |
| **loregic: Check Remote Status** | Ask the platform where each page stands (read-only). |
| **loregic: Do not sync...** / **Sync this file...** | Leave a file out of a storage, or bring it back. |
| **loregic: Export Markdown...** / **Copy Markdown As...** | Convert the active file to another format. |
| **loregic: Add to your CI pipeline** | Write the CI job that generates and syncs. |
| **loregic: Create documentation agent** | Write an agent that follows your structure. |
| **loregic: Copy MCP Server Config** | The MCP entry for an external AI client. |
| **loregic: loregic Config** | Settings, with every option described. |

## Configuration

Everything lives in VS Code's settings under `loregic.*`, layered **folder > workspace > user**, so
set your Confluence address once in User settings.

```jsonc
// .vscode/settings.json
{
  "loregic.confluence.baseUrl": "https://your-site.atlassian.net/wiki",
  "loregic.outputs": [
    {
      "platform": "confluence",
      "space": "DOCS",
      "parentPageId": "123456",
      "titlePrefix": "Docs",
      "direction": "two-way",
      "content": [{ "type": "markdown", "roots": ["."] }]
    },
    {
      "platform": "github-pages",
      "direction": "to-platform",
      "content": [{ "type": "markdown", "roots": ["docs"] }]
    }
  ]
}
```

`.gitignore`d Markdown is skipped by default, and an `ignore` list takes gitignore-style patterns.

## Requirements

- VS Code **1.101** or later.
- For GitHub Pages and the wiki: `git` on your `PATH` and push access (your existing credentials).
- For `storybook-docs`: Chrome, Chromium or Edge. For `ts-docs`, `python-docs`, `csharp-docs` and
  `dart-docs`: the documentation tool each one names, which it never installs for you.

## Learn more

- [Getting started](https://github.com/verogic/loregic/blob/main/docs/getting-started.md)
- [Generators](https://github.com/verogic/loregic/blob/main/docs/generators.md) ·
  [Command line](https://github.com/verogic/loregic/blob/main/docs/cli.md) ·
  [GitHub Action](https://github.com/verogic/loregic/blob/main/docs/github-action.md) ·
  [MCP server](https://github.com/verogic/loregic/blob/main/docs/mcp-server.md)
- [Editing Markdown](https://github.com/verogic/loregic/blob/main/docs/markdown-editing.md) ·
  [Export](https://github.com/verogic/loregic/blob/main/docs/export.md) ·
  [Notes](https://github.com/verogic/loregic/blob/main/docs/notes.md) ·
  [Watch mode](https://github.com/verogic/loregic/blob/main/docs/watch.md)
- Source and issues: **https://github.com/verogic/loregic**
