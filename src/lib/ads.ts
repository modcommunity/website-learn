import {
    ExplainAds,
    ReadAdsEnv,
    ResolveAdsConfig,
    type AdsConfig,
    type AdsDecision,
} from '@modcommunity/shared/ads/core'
import { localizeUrl, type LocaleT } from '../i18n/config'
import { getT } from '../i18n/t'

/**
 * Google AdSense, wired through `@modcommunity/shared/ads/core` (the Astro
 * recipe in tmc-global's docs/ads.md). This file is the whole of the site's
 * own logic; the policy (which pages never carry an ad), the markup, the
 * lazy activation, the consent defaults and the CSP sources are the shared
 * module's.
 *
 * DEFAULT OFF. With no valid `PUBLIC_ADSENSE_CLIENT` at build time
 * {@link adsConfigFor} returns `null`, and everything downstream (the layout's
 * config tag and script, the consent banner, every `<AdSlot>`, the `ads.txt`
 * body) renders nothing. A built site has no runtime to read the env at, so
 * turning ads on or off is a rebuild, like every other `PUBLIC_*` here.
 */

/** The `import.meta.env` fields this module reads; a parameter so tests can pass their own. */
export type AdsEnv = Record<string, string | undefined>

/** Where the cookie/advertising explanation lives (an English path; localised on use). */
export const ADS_PRIVACY_PATH = '/learn/account/advertising'

/** What a page knows about itself, for the shared allow/deny policy. */
export interface AdsPageInfo {
    /** URL path of the page, with or without the locale prefix. */
    path: string
    /** 200 for every built page except the 404. */
    status?: number
    /** Words of body text, when known. */
    wordCount?: number
    /** Rows of a listing, when known. */
    itemCount?: number
}

/** Plain, serialisable config for this build (label localised), or `null` when ads are off. */
export function adsConfigFor(
    locale: string | undefined,
    env: AdsEnv = import.meta.env as AdsEnv
): AdsConfig | null {
    const base = ReadAdsEnv({
        PUBLIC_ADSENSE_CLIENT: env.PUBLIC_ADSENSE_CLIENT,
        PUBLIC_ADSENSE_SLOTS: env.PUBLIC_ADSENSE_SLOTS,
        PUBLIC_ADSENSE_MAX_PER_PAGE: env.PUBLIC_ADSENSE_MAX_PER_PAGE,
        PUBLIC_ADSENSE_LIST_EVERY: env.PUBLIC_ADSENSE_LIST_EVERY,
        PUBLIC_ADSENSE_ROOT_MARGIN: env.PUBLIC_ADSENSE_ROOT_MARGIN,
        PUBLIC_ADSENSE_TEST: env.PUBLIC_ADSENSE_TEST,
        PUBLIC_ADSENSE_WAIT_FOR_CONSENT: env.PUBLIC_ADSENSE_WAIT_FOR_CONSENT,
        PUBLIC_ADSENSE_DENY_PATHS: env.PUBLIC_ADSENSE_DENY_PATHS,
        PUBLIC_ADSENSE_COOKIE_DOMAIN: env.PUBLIC_ADSENSE_COOKIE_DOMAIN,
    })
    if (!base) return null

    return ResolveAdsConfig({ ...base, label: getT(locale)('docs.ads.label') })
}

/** The shared policy applied to this site's page info and the config's extra deny paths. */
export function explainPageAds(
    config: AdsConfig | null,
    page: AdsPageInfo
): AdsDecision {
    if (!config) return { show: false, reason: 'off' }

    return ExplainAds({
        path: page.path,
        status: page.status,
        wordCount: page.wordCount,
        itemCount: page.itemCount,
        denyPaths: config.denyPaths,
    })
}

/** Whether `page` carries ads at all in this build. */
export function pageHasAds(config: AdsConfig | null, page: AdsPageInfo): boolean {
    return explainPageAds(config, page).show
}

/** Strings and link for the consent banner: plain data, safe as an island prop. */
export function consentBannerProps(locale: string | undefined) {
    const t = getT(locale)
    const loc = (locale ?? 'en') as LocaleT

    return {
        text: t('docs.ads.consent'),
        acceptLabel: t('docs.ads.accept'),
        rejectLabel: t('docs.ads.reject'),
        privacyLabel: t('docs.ads.privacy'),
        privacyHref: localizeUrl(ADS_PRIVACY_PATH, loc),
    }
}
