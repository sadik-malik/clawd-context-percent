import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Percent } from '../types'

const percent = atom({ plugin: 'context-percent', key: 'percent' } as const, null as Percent)

// Where the label sits, in character cells, from the message box's bottom-right
// corner: a little left of the box's right edge and up onto the footer row, so
// it lands just right of the model name and the context meter. Tune these two
// if it looks off on your screen.
const OFFSET_LEFT = -0.5
const OFFSET_TOP = -0.3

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

  // The room to the right of the message box. The cell itself is zero-width, so
  // it never runs out of room; the label floats from the box's right edge.
  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const value = await read($, percent)

    if (value === null) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const text = `${value}%`

    return (
      <Box width={0}>
        <Box position="absolute" left={OFFSET_LEFT} top={OFFSET_TOP} width={text.length}>
          <Text dimColor>{text}</Text>
        </Box>
      </Box>
    )
  })
}
