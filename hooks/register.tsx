import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Percent } from '../types'

const percent = atom({ plugin: 'context-percent', key: 'percent' } as const, null as Percent)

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

  // Drawn from the cell beside the message box, but floated: anchored just
  // above the message box, its right edge on the box's right edge. The cell
  // itself is zero-width, so it never runs out of room and moves nothing.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const value = await read($, percent)

    if (value === null) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const text = `${value}% context`

    return (
      <Box width={0}>
        <Box position="absolute" anchor="above" right={0} bottom={0} width={text.length}>
          <Text dimColor>{text}</Text>
        </Box>
      </Box>
    )
  })
}
