# LoreMaster is now loregic

**This extension is deprecated.** LoreMaster continues as **loregic**, the same product under a new
name, published by verogic:

**[Install loregic (`verogic.loregic`)](https://marketplace.visualstudio.com/items?itemName=verogic.loregic)**

This is the last LoreMaster release. When it starts, it offers to install loregic and then to
uninstall itself. With loregic installed, LoreMaster stays switched off, so the two never run side
by side.

## What carries over

- **Settings.** loregic copies your `loreMaster.*` settings to `loregic.*` the first time it starts.
- **Pages already synced** to Confluence, GitHub Pages or the wiki keep syncing: loregic still reads
  the state files and markers LoreMaster wrote.
- **CI.** `LORE_MASTER_*` variables keep working. Run *loregic: Add to your CI pipeline* to switch
  to the `loregic-engine` binary.
- **Tokens.** If you turned on the OS keychain, loregic finds them. Otherwise sign in again: VS Code
  does not share secrets between extensions.

Details: [Moving from LoreMaster](https://github.com/verogic/loregic/blob/main/docs/configuration.md#moving-from-loremaster).
Source and issues: **https://github.com/verogic/loregic**
