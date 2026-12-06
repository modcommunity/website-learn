#!/bin/sh
# Writes the Content-Security-Policy for the docs pages as two nginx variables,
# $learn_csp_report_only and $learn_csp_enforce, which every location in
# default.conf sends with add_header (an empty value sends no header). Run by
# the nginx image's entrypoint before nginx starts, from the container's .env:
#
#   CSP_MODE        enforce (default, and any unknown value) | report | off
#   CSP_REPORT_URI  optional report-uri
#   PUBLIC_UMAMI_SRC, PUBLIC_PA_SRC, PUBLIC_PA_API
#                   the analytics script/endpoint the pages were built with;
#                   their origins are allowed, so no host is named here.
#   PUBLIC_MAIN_URL the main site the pages were built for: the sidebar's app
#                   switcher reads its list from there, so its origin is in
#                   connect-src. Unset = https://moddingcommunity.com, the
#                   build's own default (src/lib/site.ts); set EMPTY = the
#                   docs are served from the main domain, so 'self' covers it.
#   PUBLIC_ADSENSE_CLIENT
#                   set when the pages were built with ads: the AdSense
#                   origins are then added, read from ADS_CSP_FILE (written
#                   at build time by scripts/gen-ads-csp.mjs from the shared
#                   package, because the runtime image has no node).
#
# CSP_CONF_OUT overrides the output path (the test uses it).
set -eu
set -f # the ad origins contain * and are word-split unquoted below

out="${CSP_CONF_OUT:-/etc/nginx/conf.d/00-security-headers.conf}"
mode="$(printf '%s' "${CSP_MODE:-enforce}" | tr '[:upper:]' '[:lower:]' | tr -d ' ')"
case "$mode" in
    report | enforce | off) ;;
    *)
        echo "security-headers: unknown CSP_MODE '$mode', using enforce" >&2
        mode=enforce
        ;;
esac

# The scheme://host[:port] of an absolute http(s) URL, else nothing (a
# relative URL is already 'self').
origin() {
    printf '%s' "${1:-}" | sed -nE 's#^(https?://[^/?#"]+).*#\1#p'
}

umami="$(origin "${PUBLIC_UMAMI_SRC:-}")"
pa_src="$(origin "${PUBLIC_PA_SRC:-}")"
pa_api="$(origin "${PUBLIC_PA_API:-}")"
main="$(origin "${PUBLIC_MAIN_URL-https://moddingcommunity.com}")"

# Umami posts to its script's own origin; Plausible to its API origin, which
# defaults to its hosted one when unset (PlausibleAnalytics.astro).
if [ -n "${PUBLIC_PA_SRC:-}" ] && [ -z "$pa_api" ] && [ -z "${PUBLIC_PA_API:-}" ]; then
    pa_api="https://plausible.io"
fi

uniq_words() {
    # Words may arrive as one argument each or split by the caller.
    printf '%s\n' "$@" | awk 'NF && !seen[$0]++' | tr '\n' ' ' | sed 's/ $//'
}

script="$(uniq_words "'self'" "'unsafe-inline'" "$umami" "$pa_src")"
connect="$(uniq_words "'self'" "$main" "$umami" "$pa_api")"

img="'self' https: data: blob:"
frame="'self' https:"

# Ads: one "directive origin origin ..." line per directive in the generated
# file. Only when the build had a publisher id; otherwise nothing is added.
ads_file="${ADS_CSP_FILE:-/etc/learn/ads-csp.txt}"
if [ -n "${PUBLIC_ADSENSE_CLIENT:-}" ] && [ -r "$ads_file" ]; then
    while read -r dir srcs; do
        case "$dir" in
            script-src) script="$(uniq_words $script $srcs)" ;;
            connect-src) connect="$(uniq_words $connect $srcs)" ;;
            img-src) img="$(uniq_words $img $srcs)" ;;
            frame-src) frame="$(uniq_words $frame $srcs)" ;;
        esac
    done < "$ads_file"
elif [ -n "${PUBLIC_ADSENSE_CLIENT:-}" ]; then
    echo "security-headers: PUBLIC_ADSENSE_CLIENT set but $ads_file missing; ads origins not allowed" >&2
fi

policy="default-src 'self'; script-src $script; style-src 'self' 'unsafe-inline'; img-src $img; font-src 'self' data:; connect-src $connect; media-src 'self' https:; frame-src $frame; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'"
if [ -n "${CSP_REPORT_URI:-}" ]; then
    policy="$policy; report-uri ${CSP_REPORT_URI}"
fi

case "$policy" in
    *'"'* | *'\'*)
        echo "security-headers: refusing a policy with a quote or backslash" >&2
        exit 1
        ;;
esac

report_only=""
enforce=""
[ "$mode" = report ] && report_only="$policy"
[ "$mode" = enforce ] && enforce="$policy"

cat > "$out" <<CONF
# Written by /docker-entrypoint.d/25-security-headers.sh at container start
# (CSP_MODE=$mode). Do not edit; change .env and restart.
map \$host \$learn_csp_report_only { default "$report_only"; }
map \$host \$learn_csp_enforce { default "$enforce"; }
CONF
echo "security-headers: CSP_MODE=$mode" >&2
