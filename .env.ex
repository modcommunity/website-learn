# Copy to `.env` (`cp .env.ex .env`) before the first build.
#
# This one file does two jobs, because the deployment lives in the repo root
# and there is no second place for it:
#
#   * docker compose reads it for the host port mapping;
#   * the Dockerfile mounts it at /app/.env for `astro build`, which inlines
#     every PUBLIC_* value into the static output. A built site has no runtime
#     left to read them in, so anything not set here is baked in at its
#     default.
#
# Astro exposes PUBLIC_* to the CLIENT bundle, so nothing below may ever be a
# secret. The one secret this build needs — the GitHub Packages read token —
# lives in secrets/npmrc instead.

# ---- Where the container binds on the host ---------------------------------
# 8002 is website-city and 8003 is website-processing; this site is the third
# on the same domain.
BIND_ADDR=127.0.0.1
BIND_PORT=54242

# The port nginx listens on inside the container.
INTERNAL_PORT=3000

# ---- Build-time site configuration (src/layouts/Layout.astro) --------------
# All optional. The values shown are the defaults the pages fall back to.

# This build's OWN origin (default https://docs.moddingcommunity.com, production) — canonical, hreflang, Open Graph and the sitemap.
# On a docs-subdomain deploy that is the docs host, not the main site: it
# describes the pages this build serves, which is what a canonical URL is for.
# A /learn-on-the-main-domain deploy sets https://moddingcommunity.com here.
# PUBLIC_URL=https://docs.moddingcommunity.com

# The main domain — where website-city (/mods, /servers, /login) and
# website-processing (/tos, /community) live.
#
# The shared header, rail and footer are the SAME chrome all three sites run,
# and their nav configs hold bare paths (/mods) so the active entry can be
# highlighted by path match. A bare path resolves against whatever host served
# the page, which is exactly right when the docs sit at /learn on the main
# domain — and wrong on their own origin, where every entry in the header would
# point at a page the docs host does not have.
#
# A production build defaults to https://moddingcommunity.com when this is unset.
# Set it EMPTY (PUBLIC_MAIN_URL=) for a /learn-on-the-main-domain deploy; the
# links are already correct there and absolutizing them would only add redirects.
# PUBLIC_MAIN_URL=https://moddingcommunity.com
# PUBLIC_TITLE=The Modding Community Docs
# PUBLIC_TITLE_MAIN=Documentation - The Modding Community
# PUBLIC_DESCRIPTION=
# PUBLIC_FAV_ICON=/favicon.ico
# PUBLIC_SOCIAL_MEDIA_IMAGE=/images/banner.png

# ---- Analytics — both are off unless their script src is set ---------------

# Plausible
# PUBLIC_PA_SRC=https://plausible.example.com/js/script.js
# PUBLIC_PA_DOMAIN=moddingcommunity.com
# PUBLIC_PA_API=https://plausible.example.com/api/event

# Umami
# PUBLIC_UMAMI_SRC=https://umami.example.com/script.js
# PUBLIC_UMAMI_WEBSITE_ID=   # this site's own id; events are listed in docs/analytics.md

# Security headers (docker/25-security-headers.sh, read at container start)
# enforce (default) = blocking, report = Content-Security-Policy-Report-Only, off = none
# CSP_MODE=enforce
# CSP_REPORT_URI=

# ---- Google AdSense — off unless PUBLIC_ADSENSE_CLIENT is a ca-pub-<digits> id.
# Build-time (the static output inlines them); the same value must be in the
# container's .env so 25-security-headers.sh allows the ad origins.
# PUBLIC_ADSENSE_CLIENT=ca-pub-0000000000000000
# Slot ids by placement: in-article, end-of-content, sidebar, list-row
# PUBLIC_ADSENSE_SLOTS=in-article=0000000000,end-of-content=0000000001,sidebar=0000000002,list-row=0000000003
# PUBLIC_ADSENSE_WAIT_FOR_CONSENT=1   # no ad script until a consent choice (EEA/UK)
# PUBLIC_ADSENSE_TEST=1               # Google test ads
