// Writes the AdSense CSP origins, one "directive origin origin ..." line per
// directive, for docker/25-security-headers.sh to merge at container start.
// The runtime image has no node, so this runs in the build stage and the
// result is copied across. Usage: node scripts/gen-ads-csp.mjs <out-file>
import { writeFileSync } from 'node:fs'
import { ADS_CSP } from '@modcommunity/shared/ads/core'

const out = process.argv[2]
if (!out) {
    console.error('usage: gen-ads-csp.mjs <out-file>')
    process.exit(1)
}
const lines = Object.entries(ADS_CSP).map(([dir, origins]) => `${dir} ${origins.join(' ')}`)
writeFileSync(out, `${lines.join('\n')}\n`)
