# context-percent

A Claude Code mod that shows how full the context window is, as a small percentage (like `16%`) beside the message box, next to the context meter.

- Reads the same context-fill figure the built-in meter and status line use.
- Updates after each model response.
- Stays hidden until the first response of a session, and right after a compaction, when there is no figure yet.
- Shows in the desktop app's Code tab, in the narrow space to the right of the message box, and in the terminal's fullscreen layout. Where that space is too narrow for the `%` sign (at 100%), it shows the bare number.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install context-percent --marketplace sadik-malik/claude-context-percent
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```
claude plugin install context-percent --marketplace sadik-malik/claude-context-percent
```

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `sadik-malik/claude-context-percent`, then **Add plugin**.

## Files

- `hooks/register.tsx` — the hooks module
- `types/index.d.ts` — the mod's state contract
- `.claude-plugin/plugin.json` — the manifest
- `.claude-plugin/marketplace.json` — makes this repository installable
