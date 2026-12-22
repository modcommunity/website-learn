import { DEFAULT_LOCALE, isLocale, LOCALES } from './config'
import { MESSAGES } from './messages'

type Tree = Record<string, unknown>

function merge(base: Tree, over: Tree): Tree {
    const out: Tree = { ...base }
    for (const [k, v] of Object.entries(over)) {
        const b = out[k]
        out[k] = v && b && typeof v === 'object' && typeof b === 'object' ? merge(b as Tree, v as Tree) : v
    }
    return out
}

/**
 * The strings one page's islands need: its own locale over English. Only the
 * 404 has an island that reads `notFound`. Server only.
 */
export function clientMessages(locale: string | undefined, notFound = false): Tree {
    const loc = isLocale(locale) ? locale : DEFAULT_LOCALE
    const all = merge(MESSAGES[DEFAULT_LOCALE], MESSAGES[loc])
    if (!notFound) delete all.notFound
    return all
}

// `<` is escaped so no string can close the script tag.
const literal = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c')

/**
 * `clientMessages` as an inline script, which Layout puts on every page for
 * `getT`. The 404 is one document served in every language, so it carries them
 * all.
 */
export function clientMessagesScript(locale: string | undefined, is404 = false): string {
    const own = `window.__I18N__=${literal(clientMessages(locale, is404))}`
    if (!is404) return own

    const all = Object.fromEntries(
        LOCALES.filter((l) => l !== DEFAULT_LOCALE).map((l) => [l, clientMessages(l, true)])
    )
    return `${own};window.__I18N_ALL__=${literal(all)}`
}
