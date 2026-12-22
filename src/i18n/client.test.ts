import { describe, expect, it } from 'vitest'
import { clientMessages, clientMessagesScript } from './client'
import { getT } from './t'

describe('client catalogue', () => {
    it('leaves the 404 copy out of ordinary pages', () => {
        expect(Object.keys(clientMessages('de'))).not.toContain('notFound')
        expect(Object.keys(clientMessages('de', true))).toContain('notFound')
        for (const k of ['nav', 'rail', 'footer', 'docs', 'appSwitcher']) {
            expect(Object.keys(clientMessages('de'))).toContain(k)
        }
    })
    it('carries the page locale over English', () => {
        const docs = (loc: string) => clientMessages(loc).docs as { home: string }
        expect(docs('ja').home).toBe(getT('ja')('docs.home'))
        expect(docs('nope').home).toBe(getT('en')('docs.home'))
    })
    it('gives the 404 every language', () => {
        expect(clientMessagesScript('en', true)).toContain('__I18N_ALL__={"es":')
        expect(clientMessagesScript('en')).not.toContain('__I18N_ALL__')
    })
    it('cannot close its own script tag', () => {
        expect(clientMessagesScript('en', true)).not.toContain('<')
    })
})
