export type Percent = number | null

declare module 'claude-code' {
  interface PluginState {
    'clawd-context-percent': { percent: Percent }
  }
}
