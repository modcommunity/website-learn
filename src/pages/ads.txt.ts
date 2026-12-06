import type { APIRoute } from 'astro'
import { AdsTxtResponse } from '@modcommunity/shared/ads/core'

/**
 * `/ads.txt` for the AdSense publisher id this build was made with. It is
 * emitted at the container root (`dist/ads.txt`), which nginx's `location /`
 * serves with the security headers. The built file is a "Not found" body when
 * ads are off, so nothing here claims an id nobody configured.
 *
 * The host nginx must forward `/ads.txt` for the docs host to this container;
 * crawlers only read it at the host root.
 */
export const GET: APIRoute = () => AdsTxtResponse(import.meta.env.PUBLIC_ADSENSE_CLIENT)
