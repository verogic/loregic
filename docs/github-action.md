# GitHub Action: the docs site in one step

`verogic/loregic/actions/pages` renders the GitHub Pages output of your loregic
settings (the folder's `.vscode/settings.json`, or the inputs below; see
[configuration](configuration.md)) either into a folder, so it can be deployed **beside another
site**, or onto a branch.

## Beside a web app (the Actions source)

When the repository already deploys to Pages with `actions/deploy-pages`, each deploy replaces
the whole site, so the docs must be part of the same artifact:

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: npm ci && npm run build            # your app -> dist/
      - uses: verogic/loregic/actions/pages@main
        with:
          out: dist/docs                        # the docs appear at <site>/docs/
      - uses: actions/upload-pages-artifact@v4
        with:
          path: dist
```

Add `docs/**` and `.vscode/settings.json` to the workflow's `paths:` so a docs change redeploys.

## To a branch

```yaml
permissions:
  contents: write
steps:
  - uses: actions/checkout@v7
  - uses: verogic/loregic/actions/pages@main
    with:
      mode: publish
```

Set `path` on the output (in `loregic.outputs`) to publish into a folder of the branch and leave
the rest alone. A branch holding another site is refused without it.

## Configure it in the workflow

The inputs are the most specific layer of the configuration: they win over the repository's
`.vscode/settings.json`, so a repository can configure the action entirely here and keep no
settings file:

```yaml
- uses: verogic/loregic/actions/pages@main
  with:
    out: dist/docs
    outputs: |
      [{ "platform": "github-pages", "direction": "to-platform",
         "content": [{ "type": "markdown", "roots": ["docs"] }] }]
    ignore: |
      drafts/
      NOTES.md
```

`outputs` and `generators` are JSON arrays, `ignore` is one pattern per line, and `settings` takes
any other `loregic.*` keys as a JSON object. They need `jq`, which GitHub-hosted runners have.

## Inputs and outputs

| Input | Default | |
|---|---|---|
| `mode` | `build` | `build` writes `out`; `publish` pushes to the output's branch |
| `out` | `loregic-site` | build: the folder (created, replaced when loregic wrote it, refused otherwise) |
| `workspace` | `.` | the folder to document; its `.vscode/settings.json` is read |
| `outputs` | | the `loregic.outputs` setting, as a JSON array |
| `ignore` | | the `loregic.ignore` setting, one pattern per line |
| `skip-gitignored` | | the `loregic.skipGitignored` setting, `true` or `false` |
| `generators` | | the `loregic.generators` setting, as a JSON array |
| `settings` | | any `loregic.*` keys as a JSON object; the inputs above are merged over it |
| `output` | | position of the github-pages output; needed only when there are several |
| `generate` | `false` | run the generators first (their toolchains must already be installed) |
| `token` | `github.token` | publish: the token git pushes with |

Outputs: `path` (build: the absolute folder) and `files` (how many files the site has).

The action builds the engine from its own checkout with Go, so a run costs about half a minute
until release binaries exist (#201). Pin `@<tag>` or a commit SHA for reproducible builds.

The same can be done without the action: `loregic-engine pages build --out DIR`
([command line](cli.md)).
