import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Percent } from '../types'

const percent = atom({ plugin: 'context-percent', key: 'percent' } as const, null as Percent)

// "42%" padded to a steady width, so the cell doesn't jump as the number grows.
const CELL_WIDTH = 4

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

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const value = await read($, percent)

    if (value === null || e.props.maxColumns < CELL_WIDTH) {
      return next(e)
    }

    const { Text } = $.ui.resolve(e)

    return <Text dimColor>{`${value}%`.padStart(CELL_WIDTH)}</Text>
  })
}
