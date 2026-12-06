import { describe, expect, it } from 'vitest'
import { ADS_PRIVACY_PATH, adsConfigFor, consentBannerProps, explainPageAds, pageHasAds } from './ads'

const ON = { PUBLIC_ADSENSE_CLIENT: 'ca-pub-1234567890123456', PUBLIC_ADSENSE_SLOTS: 'in-article=111,sidebar=222' }
const long = { wordCount: 900, itemCount: 12 }

describe('adsConfigFor', () => {
    it('is null with no publisher id, and with a malformed one', () => {
        expect(adsConfigFor('en', {})).toBeNull()
        expect(adsConfigFor('en', { PUBLIC_ADSENSE_CLIENT: 'not-an-id' })).toBeNull()
    })

    it('resolves a config with the localised label', () => {
        expect(adsConfigFor('en', ON)?.client).toBe(ON.PUBLIC_ADSENSE_CLIENT)
        const en = adsConfigFor('en', ON)?.label
        expect(en).toBe('Advertisement')
        expect(adsConfigFor('de', ON)?.label).not.toBe(en)
    })

    it('is plain data (safe as an island prop)', () => {
        const c = adsConfigFor('en', ON)
        expect(JSON.parse(JSON.stringify(c))).toEqual(c)
    })
})

describe('pageHasAds', () => {
    const cfg = adsConfigFor('en', ON)

    it('shows nothing when ads are off', () => {
        expect(pageHasAds(null, { path: '/learn/guides/x', ...long })).toBe(false)
        expect(explainPageAds(null, { path: '/learn/x' }).show).toBe(false)
    })

    it('allows a substantial docs page, in any locale prefix', () => {
        expect(pageHasAds(cfg, { path: '/learn/parties/joining', status: 200, ...long })).toBe(true)
        expect(pageHasAds(cfg, { path: '/de/learn/parties/joining', status: 200, ...long })).toBe(true)
    })

    it('denies 404s, thin pages and the shared deny segments', () => {
        expect(pageHasAds(cfg, { path: '/learn/404', status: 404, ...long })).toBe(false)
        expect(pageHasAds(cfg, { path: '/learn/parties/joining', wordCount: 20, itemCount: 0 })).toBe(false)
        expect(pageHasAds(cfg, { path: '/learn/account/privacy', ...long })).toBe(false)
        expect(pageHasAds(cfg, { path: '/learn/api/content', ...long })).toBe(false)
    })

    it('honours extra deny paths', () => {
        const c = adsConfigFor('en', { ...ON, PUBLIC_ADSENSE_DENY_PATHS: '/learn/godot' })
        expect(pageHasAds(c, { path: '/learn/godot/intro', ...long })).toBe(false)
        expect(pageHasAds(c, { path: '/learn/parties/joining', ...long })).toBe(true)
    })
})

describe('consentBannerProps', () => {
    it('is plain data with a localised privacy link', () => {
        const p = consentBannerProps('de')
        expect(JSON.parse(JSON.stringify(p))).toEqual(p)
        expect(p.privacyHref).toBe('/de' + ADS_PRIVACY_PATH)
        expect(consentBannerProps('en').privacyHref).toBe(ADS_PRIVACY_PATH)
        for (const k of ['text', 'acceptLabel', 'rejectLabel', 'privacyLabel'] as const) expect(p[k]).toBeTruthy()
    })
})
