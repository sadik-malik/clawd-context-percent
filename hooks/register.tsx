import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Percent } from '../types'

const percent = atom({ plugin: 'context-percent', key: 'percent' } as const, null as Percent)

// The desktop app's gutter beside the message box is only a few columns wide
// (3 at the time of writing), so the label drops its "%" sign when it would
// not fit: "16%" normally, "100" at a full window.
function label(value: number, maxColumns: number): string | null {
  const withSign = `${value}%`

  if (withSign.length <= maxColumns) {
    return withSign
  }

  const bare = `${value}`

  return bare.length <= maxColumns ? bare : null
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const { context } = await $.session.usage()
    await update($, percent, () => context.percent ?? null)

    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('context')) {
      await update($, percent, () => e.context.percent ?? null)
    }

    return next(e)
  })

  // The room to the right of the message box, beside the context meter.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const value = await read($, percent)
    const text = value === null ? null : label(value, e.props.maxColumns)

    if (text === null) {
      return next(e)
    }

    const { Text } = $.ui.resolve(e)

    return <Text dimColor>{text}</Text>
  })
}
