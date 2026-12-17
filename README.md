# claude-context-percent

A Claude Code mod that puts the context meter's value in words: a small dim label such as `47% context`, just above the right end of the message box.

The built-in context meter is a bar with no number. This mod shows the same figure as a percentage, so you can tell at a glance how close the conversation is to being compacted.

## What it shows

- **The same figure as the built-in meter.** It measures the tokens in use against the *auto-compact window*, the point where Claude Code compacts the conversation, the same window `/context` uses. That window is usually smaller than the model's full window (for example about 400k on a 1M-token model), so a percentage of the full window reads much lower than the meter; this one reads the same.
- **Live.** It updates after each model response.
- **Only when there is a figure.** It stays hidden until the first response of a session, and again right after a compaction, until the next response.
- **Out of the way.** It floats just above the message box, takes no room in the layout and covers none of the app's controls.

It shows in the desktop app's Code tab and in the terminal's fullscreen layout.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install claude-context-percent --marketplace sadik-malik/claude-context-percent
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```
claude plugin install claude-context-percent --marketplace sadik-malik/claude-context-percent
```

On an older `claude` that doesn't know `--marketplace`, use two steps:

```
claude plugin marketplace add sadik-malik/claude-context-percent
claude plugin install claude-context-percent@claude-context-percent
```

In the desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `sadik-malik/claude-context-percent`, then **Add plugin**.

The mod loads in new sessions; a session that was already open picks it up once it is started again.

## Update

```
claude plugin marketplace update claude-context-percent
claude plugin update claude-context-percent@claude-context-percent
```

Then start a new session.

## Adjusting the position

Two constants at the top of `hooks/register.tsx` place the label, in character cells:

- `RIGHT` (default `1.2`): how far in from the message box's right edge the label ends. Higher moves it left.
- `GAP` (default `0.6`): how far above the message box it sits. Higher moves it up.

## How it works

- On `session.start`, and on each `session.measure` where the context moved, it reads `$.session.usage({ breakdown: 'summary' })` and divides the tokens in use by the breakdown's `rawMaxTokens`, the auto-compact window. A `summary` breakdown is estimated locally and sends no requests.
- It keeps that percentage in the session's `$.state`, so the label redraws whenever it changes.
- It draws through the `BesidePrompt` slot as a zero-width cell holding a floating `Box` anchored `above` the message box.

## Files

- `hooks/register.tsx`: the hooks module
- `types/index.d.ts`: the mod's state contract
- `.claude-plugin/plugin.json`: the manifest
- `.claude-plugin/marketplace.json`: makes this repository installable
