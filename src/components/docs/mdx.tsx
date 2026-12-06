import type { ReactNode } from 'react'
import {
    Badge,
    CalloutBlock,
    FeatureCard,
    type CalloutTone,
} from '@modcommunity/shared'
import { isDocsPath, mainUrl } from '../../lib/site'
import { getT } from '../../i18n/t'
import AdSlot from './AdSlot.astro'

/**
 * The component vocabulary an `.mdx` documentation page can use.
 *
 * Handed to `<Content components={MDX_COMPONENTS} />` rather than imported at
 * the top of every page, so a doc file is prose with a few tags in it and never
 * a list of imports. That matters more than it sounds: the moment a writer has
 * to remember which of eleven components to import to add a note, they stop
 * adding notes and write a bold paragraph instead.
 *
 * All of these render at build time — none carries a `client:*` directive — so
 * a page of twenty callouts and six endpoint blocks still ships zero JavaScript
 * for them.
 *
 * The set is deliberately small. Anything expressible as Markdown (tables,
 * lists, emphasis, code fences) stays Markdown; a component earns its place
 * only when it encodes something the docs need to be CONSISTENT about — the
 * shape of an endpoint, the meaning of a tone, what a required parameter looks
 * like.
 */

/* ------------------------------------------------------------------ Callout */

/**
 * An aside. `tone` is meaning, not colour: `warning` is "you can lose data or
 * get a 403 here", `danger` is "this is irreversible", `info` is context.
 */
function Callout({
    type = 'info',
    title,
    children,
}: {
    type?: CalloutTone
    title?: string
    children: ReactNode
}) {
    return (
        <CalloutBlock tone={type} title={title} className="my-6">
            {children}
        </CalloutBlock>
    )
}

/* ----------------------------------------------------------------- Endpoint */

const METHOD_TONE: Record<string, string> = {
    GET: 'bg-success/15 text-success border-success/30',
    POST: 'bg-accent/15 text-accent border-accent/30',
    PUT: 'bg-warning/15 text-warning border-warning/30',
    PATCH: 'bg-warning/15 text-warning border-warning/30',
    DELETE: 'bg-danger/15 text-danger border-danger/30',
}

/**
 * The header of one API route: method, path, and what it needs to be allowed.
 *
 * The `auth` and `scope` props are not decoration — on this API the answer to
 * "why did I get a 403" is almost always one of the two, and putting them in
 * the same place on every endpoint is what lets a reader check them without
 * reading the prose underneath.
 */
function Endpoint({
    method,
    path,
    auth,
    scope,
    children,
}: {
    method: string
    path: string
    /** What kind of credential this route accepts. Omit for "none needed". */
    auth?: string
    /** Required scope / permission, when the credential also has to carry one. */
    scope?: string
    children?: ReactNode
}) {
    const upper = method.toUpperCase()

    return (
        <div className="my-6 overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex flex-wrap items-center gap-2 border-b border-border bg-surface-secondary px-4 py-3">
                <span
                    className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${
                        METHOD_TONE[upper] ?? METHOD_TONE.GET
                    }`}
                >
                    {upper}
                </span>
                {/*
                    `break-all`, not `truncate`: an endpoint path is the one
                    piece of an API doc a reader will retype by hand, so it has
                    to be readable in full at 320px even if it wraps ugly.
                */}
                <code className="min-w-0 break-all font-mono text-sm text-foreground">
                    {path}
                </code>

                <span className="ml-auto flex shrink-0 flex-wrap items-center gap-1.5">
                    {auth && (
                        <Badge tone="outline" size="sm">
                            {auth}
                        </Badge>
                    )}
                    {scope && (
                        <Badge tone="accent" size="sm">
                            {scope}
                        </Badge>
                    )}
                </span>
            </div>

            {children && (
                <div className="docs-endpoint-body px-4 py-3 text-sm text-muted">
                    {children}
                </div>
            )}
        </div>
    )
}

/* ------------------------------------------------------------------- Params */

/**
 * A parameter / field list.
 *
 * A definition list rather than a Markdown table because the third column is
 * always prose — often several sentences with a link and a code sample in it —
 * and a table forces that into a cell that is either 12 characters wide or the
 * width of the page. The name / type / required triple still lines up, which is
 * the only part anyone scans.
 */
type ParamLabels = { required: string; optional: string; default: string }

const PARAM_LABELS_EN: ParamLabels = {
    required: 'required',
    optional: 'optional',
    default: 'default',
}

function Params({ children }: { children: ReactNode }) {
    return (
        <dl className="my-6 divide-y divide-border overflow-hidden rounded-xl border border-border">
            {children}
        </dl>
    )
}

function Param({
    name,
    type,
    required,
    default: fallback,
    labels = PARAM_LABELS_EN,
    children,
}: {
    name: string
    type?: string
    /**
     * Tri-state on purpose. `true` renders REQUIRED, `false` renders OPTIONAL,
     * and **omitting it renders neither** — because this list is also used to
     * explain things that are not parameters at all (a usage-policy answer, a
     * visibility flag), and stamping "optional" on those says something untrue
     * about a field nobody is passing anywhere.
     */
    required?: boolean
    default?: string
    /** The three words, in the page's language (see `mdxComponents`). */
    labels?: ParamLabels
    children?: ReactNode
}) {
    /*
     * A name with a space in it is PROSE, not an identifier — this list doubles
     * as a labelled-block layout ("The party queue", "Somebody adds it"), and
     * setting those in mono makes a sentence fragment look like a symbol the
     * reader is supposed to type somewhere.
     */
    const isIdentifier = !/\s/.test(name)

    return (
        <div className="px-4 py-3">
            <dt className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span
                    className={
                        isIdentifier
                            ? 'font-mono text-sm font-semibold text-foreground'
                            : 'font-pjs text-sm font-semibold text-foreground'
                    }
                >
                    {name}
                </span>
                {type && (
                    <span className="font-mono text-xs text-accent">{type}</span>
                )}
                {required === true && (
                    <span className="text-xs font-semibold uppercase tracking-wide text-danger">
                        {labels.required}
                    </span>
                )}
                {required === false && (
                    <span className="text-xs uppercase tracking-wide text-muted">
                        {labels.optional}
                    </span>
                )}
                {fallback !== undefined && (
                    <span className="text-xs text-muted">
                        {labels.default}{' '}
                        <code className="font-mono">{fallback}</code>
                    </span>
                )}
            </dt>
            {children && (
                <dd className="docs-param-body mt-1.5 text-sm text-muted">
                    {children}
                </dd>
            )}
        </div>
    )
}

/* -------------------------------------------------------------------- Cards */

/**
 * The grid a section index uses to point at its own pages.
 *
 * `@2xl` / `@4xl`, not `md` / `lg` — this renders inside the article column,
 * which is narrower than the viewport by the docs rail plus the shared icon
 * rail. Viewport breakpoints here produce three columns in a space wide enough
 * for two, which is the exact bug website-processing's docs/layout.md documents.
 */
function Cards({ children }: { children: ReactNode }) {
    return (
        <div className="docs-cards my-6 grid gap-4 @2xl:grid-cols-2">
            {children}
        </div>
    )
}

function Card({
    title,
    href,
    children,
}: {
    title: string
    href?: string
    children?: ReactNode
}) {
    /*
     * The card grids compete with the sidebar tree for the same job, and which
     * one people use is what decides whether a per-section card grid is worth
     * maintaining by hand. `href`, never `title` — the title is translated.
     *
     * The handler goes on a wrapper rather than on `FeatureCard`, which takes
     * no `onClick`: a click anywhere in the card reaches the anchor inside it
     * by bubbling, so one listener on the container covers the whole tile
     * rather than just the text.
     */
    return (
        <div data-doc-event="docs_card_click" data-doc-href={href}>
            <FeatureCard title={title} href={href}>
                {children}
            </FeatureCard>
        </div>
    )
}

/* ------------------------------------------------------------------- Chips */

/** A row of scope / permission chips, for "this route needs one of these". */
function Scopes({ list }: { list: string }) {
    return (
        <span className="my-1 inline-flex flex-wrap gap-1.5">
            {list
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
                .map((scope) => (
                    <Badge key={scope} tone="accent" size="sm">
                        <code className="font-mono">{scope}</code>
                    </Badge>
                ))}
        </span>
    )
}

/* ------------------------------------------------------------------ Details */

/**
 * A block the reader opens: a long example, a full configuration file, a wire
 * dump.
 *
 * Native `<details>`, so it costs no JavaScript, is keyboard-operable and is
 * searchable by the browser's own find — an accordion built out of React state
 * is none of those, and a reader who presses ctrl-F for a property name in a
 * collapsed example gets nothing.
 *
 * It exists so that a page can carry a WORKING example without the example
 * becoming the page. The rule for using it: the two or three lines that show
 * the shape stay in the prose, and anything past about fifteen lines goes in
 * here with a summary that says what opening it gets you.
 *
 * `open` forces it expanded, for the one example on a page that is the point of
 * the page.
 */
function Details({
    title,
    open = false,
    children,
}: {
    title: string
    open?: boolean
    children: ReactNode
}) {
    return (
        <details
            open={open}
            /*
             * Analytics is a `data-` attribute rather than an `onToggle`, and
             * this is the rule for EVERY component in this file:
             *
             *   the MDX components render to static HTML at build time.
             *
             * Astro only ships JavaScript for an island with a `client:*`
             * directive, and MDX content has none — these run on the server,
             * their markup is serialised into the page, and a React handler
             * attached here never exists in the browser. It type-checks, it
             * renders, and it silently does nothing. (Measured: an `onToggle`
             * here fired zero times in a real browser.)
             *
             * `DocsEnhancements`'s inline script picks the attribute up by
             * delegation — see the `[data-doc-event]` block there, which also
             * explains why a `details` needs a `toggle` listener rather than
             * a click.
             */
            data-doc-event="docs_details_open"
            data-doc-title={title}
            className="docs-details group my-6 overflow-hidden rounded-xl border border-border bg-surface-secondary"
        >
            <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-pjs text-sm font-semibold text-foreground transition hover:bg-surface">
                <span
                    aria-hidden
                    className="text-xs text-muted transition-transform group-open:rotate-90"
                >
                    ▶
                </span>
                {title}
            </summary>
            <div className="docs-details-body border-t border-border px-4 pb-1 pt-2">
                {children}
            </div>
        </details>
    )
}

/* ------------------------------------------------------------------ Related */

/** "Where to go next" — a short list of links closing a page. */
function Related({
    title = 'Related',
    children,
}: {
    title?: string
    children: ReactNode
}) {
    return (
        <aside
            /*
             * Marked on the block, not on each link: the contents are authored
             * Markdown, so there is no per-link component to annotate. The
             * delegated reader takes the href off whichever anchor was hit.
             */
            data-doc-event="docs_related_click"
            className="my-8 rounded-xl border border-border bg-surface-secondary p-5"
        >
            <p className="mb-2 font-pjs text-sm font-semibold text-foreground">
                {title}
            </p>
            <div className="docs-related text-sm text-muted">{children}</div>
        </aside>
    )
}

/**
 * Plain Markdown links, `[the site](/mods)`.
 *
 * The shell's links are absolutized by `localeLink`, but prose links never go
 * near it — MDX renders them straight to `<a>`. On a docs-subdomain deploy that
 * left them resolving against the docs origin, so a link out to the app pointed
 * at a page this host does not serve.
 *
 * Docs paths stay relative (they ARE this host), as do anchors and anything
 * external. On a `/learn`-on-the-main-domain deploy `mainUrl` is a no-op and
 * this whole component is a pass-through.
 *
 * Deliberately NOT localized, matching how prose links behave today: a docs
 * link written `/learn/api` sends every reader to the English page regardless
 * of the locale they are reading in. Worth fixing, but separately — it changes
 * 291 links across the corpus and is not what this component is for.
 */
function A({ href, children, ...rest }: { href?: string; children?: ReactNode }) {
    const external = !href || !href.startsWith('/') || href.startsWith('//')
    const resolved = external || isDocsPath(href) ? href : mainUrl(href)

    return (
        <a href={resolved} {...rest}>
            {children}
        </a>
    )
}

export const MDX_COMPONENTS = {
    a: A,
    Callout,
    Endpoint,
    Params,
    Param,
    Cards,
    Card,
    Scopes,
    Details,
    Related,
    Badge,
    // Inserted by src/lib/remark-ads.mjs, never written by authors.
    AdSlot,
}

/**
 * The component set for one page, with the few words the components print
 * themselves ("required", "optional", "default", the Related heading) in the
 * language of the page BODY. Pass `'en'` for a page shown as the English
 * fallback, so the labels match the prose around them.
 */
export function mdxComponents(locale: string) {
    if (locale === 'en') return MDX_COMPONENTS

    const t = getT(locale)
    const labels: ParamLabels = {
        required: t('docs.field.required'),
        optional: t('docs.field.optional'),
        default: t('docs.field.default'),
    }
    const related = t('docs.related')

    return {
        ...MDX_COMPONENTS,
        Param: (props: Parameters<typeof Param>[0]) => (
            <Param labels={labels} {...props} />
        ),
        Related: (props: Parameters<typeof Related>[0]) => (
            <Related title={related} {...props} />
        ),
    }
}
