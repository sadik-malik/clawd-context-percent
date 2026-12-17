# context-percent

A Claude Code mod that shows how full the context window is, as a small percentage (like `16% context`) just above the message box, on its right side.

- Measures against the same auto-compact window as the built-in meter and `/context`, not the model's full window.
- Updates after each model response.
- Stays hidden until the first response of a session, and right after a compaction, when there is no figure yet.
- Shows in the desktop app's Code tab and the terminal's fullscreen layout, floating just above the right end of the message box. It takes no room.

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
