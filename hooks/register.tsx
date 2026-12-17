import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Percent } from '../types'

const percent = atom({ plugin: 'claude-context-percent', key: 'percent' } as const, null as Percent)

// Placement, in character cells, from the message box's top-right corner.
// RIGHT pulls the label's right edge in to line up with the box's own edge;
// GAP lifts it clear of the box.
const RIGHT = 1.2
const GAP = 0.6

// The built-in context meter measures against the auto-compact window, which
// is smaller than the model's full window (about 400k of a 1M model), so the
// status line's `percent` reads low. Measure against the same window /context
// uses: a `summary` breakdown is estimated locally and sends no requests.
//
// `tokens` is the last model response's input side, and it's absent just
// after a compaction until the next response, so fall back to the breakdown's
// own estimate of the window then, as /context does.
async function measure($: EngineInterface): Promise<Percent> {
  const { context } = await $.session.usage({ breakdown: 'summary' })
  const breakdown = context.breakdown

  if (breakdown === undefined || breakdown.rawMaxTokens <= 0) {
    return context.percent ?? null
  }

  const tokens = context.tokens ?? breakdown.totalTokens

  return Math.round((tokens / breakdown.rawMaxTokens) * 100)
}

// Never throws: it runs inside hooks such as compaction's, which must go on
// whatever happens here.
async function refresh($: EngineInterface): Promise<void> {
  try {
    const value = await measure($)

    await update($, percent, () => value)
  } catch (error) {
    $.ui.log(`context percent not measured: ${String(error)}`)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await refresh($)

    return next(e)
  })

  // After each turn.
  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('context')) {
      await refresh($)
    }

    return next(e)
  })

  // After each model response of the main conversation, so the number moves
  // during a long turn too, not only at its end.
  on('turn.step', async function* ($, e, next) {
    const response = yield* next(e)

    if (e.agentId === undefined) {
      await refresh($)
    }

    return response
  })

  // After a compaction.
  on('session.compact', async ($, e, next) => {
    const result = await next(e)

    await refresh($)

    return result
  })

  // Whenever the session settles: after /clear, /resume or a rewind too, and
  // as a catch-all for anything above missed.
  on('session.state', async ($, e, next) => {
    if (e.status === 'idle') {
      await refresh($)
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
        <Box position="absolute" anchor="above" right={RIGHT} bottom={GAP} width={text.length}>
          <Text dimColor>{text}</Text>
        </Box>
      </Box>
    )
  })
}
