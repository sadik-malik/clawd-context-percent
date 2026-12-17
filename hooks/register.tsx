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

  // The dim labels at the right of the prompt footer, beside the model and the
  // context meter. Adds "42% context" to them; passes when there's no figure yet.
  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    const value = await read($, percent)

    if (value === null) {
      return next(e)
    }

    return next({ ...e, props: { ...e.props, modes: [...e.props.modes, `${value}% context`] } })
  })
}
