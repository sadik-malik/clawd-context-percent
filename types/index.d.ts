export type Percent = number | null

declare module 'claude-code' {
  interface PluginState {
    'claude-context-percent': { percent: Percent }
  }
}
