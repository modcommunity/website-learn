/**
 * Sätteri mdast plugin (Astro 7's default Markdown/MDX processor, which does not
 * run remark plugins): puts ad slots into documentation pages so authors never write
 * them. It inserts `<AdSlot name="..."/>` (the Astro component, resolved
 * through `MDX_COMPONENTS`), which renders nothing when ads are off, so a build
 * without a publisher id is byte-identical to one without this plugin except
 * for the empty component calls.
 *
 * It also reports `wordCount` and `itemCount` through `ctx.data.astro
 * .frontmatter`, which Astro hands to the page as `remarkPluginFrontmatter`;
 * the layout feeds them to the shared thin-page policy.
 *
 * Placement rules (top-level nodes only, so nothing lands inside a list, a
 * callout or a table):
 *  - an in-article slot after the 3rd top-level paragraph, and a second one
 *    after the paragraph LONG_PARAGRAPHS/2 in on long pages;
 *  - never when the page is shorter than MIN_PARAGRAPHS paragraphs;
 *  - never right before or after a code block, a heading, or an Endpoint /
 *    Params / Cards block (copy buttons, anchors and download CTAs stay clear);
 *  - an in-feed slot inside a `<Cards>` grid after every LIST_EVERY cards,
 *    never after the last one.
 * Pure function of the tree, so it is unit-tested without a build.
 */
export const MIN_PARAGRAPHS = 5
export const LONG_PARAGRAPHS = 16
export const FIRST_AFTER = 3
export const LIST_EVERY = 8
/** The shared policy's thin-page floor; a page under it gets no in-article slot. */
export const MIN_WORDS = 150

const BLOCKS_TO_KEEP_CLEAR = new Set(['code', 'heading', 'thematicBreak', 'table'])
const JSX_TO_KEEP_CLEAR = new Set(['Endpoint', 'Params', 'Cards', 'Scopes', 'Details', 'Related', 'Callout'])

const slotMdx = (name, wide = false) => ({ raw: `<AdSlot name="${name}"${wide ? ' wide' : ''} />` })

function textOf(node) {
    if (!node) return ''
    if (typeof node.value === 'string' && node.type !== 'mdxjsEsm') return node.value + ' '
    return (node.children ?? []).map(textOf).join('')
}

const CJK = /[぀-ヿ㐀-鿿]/g

export function countWords(text) {
    const cjk = (text.match(CJK) ?? []).length
    const rest = text.replace(CJK, ' ')
    return cjk + rest.split(/\s+/).filter(Boolean).length
}

const isClear = (n) =>
    !n ||
    BLOCKS_TO_KEEP_CLEAR.has(n.type) ||
    (n.type === 'mdxJsxFlowElement' && JSX_TO_KEEP_CLEAR.has(n.name))

/**
 * Pure planning step: from the root's top-level nodes, the page's size and the
 * nodes to put a slot after. `after` entries are `{ node, name, wide }`.
 */
export function planAds(tree) {
    const kids = tree.children
    const paragraphs = kids.filter((n) => n.type === 'paragraph').length
    const cards = kids.filter((n) => n.type === 'mdxJsxFlowElement' && n.name === 'Cards')
    const itemCount = Math.max(0, ...cards.map((c) => c.children.filter((x) => x.name === 'Card').length))
    const words = countWords(textOf(tree))
    const after = []

    // In-feed: after every LIST_EVERY-th card of each grid, never the last.
    for (const c of cards) {
        const cardNodes = c.children.filter((x) => x.name === 'Card')
        for (let k = LIST_EVERY - 1; k < cardNodes.length - 1; k += LIST_EVERY) {
            after.push({ node: cardNodes[k], name: 'list-row', wide: true })
        }
    }

    if (paragraphs >= MIN_PARAGRAPHS && words >= MIN_WORDS) {
        const wanted = [FIRST_AFTER]
        if (paragraphs >= LONG_PARAGRAPHS) wanted.push(Math.floor(paragraphs * 0.6))

        const ordinalIndex = []
        kids.forEach((n, i) => n.type === 'paragraph' && ordinalIndex.push(i))

        const used = []
        for (const w of wanted) {
            // Slide forward to the first paragraph whose next sibling is clear.
            for (let o = w; o <= paragraphs - 1; o++) {
                const i = ordinalIndex[o - 1]
                if (kids[i + 1] && !isClear(kids[i + 1]) && !used.includes(i)) {
                    used.push(i)
                    after.push({ node: kids[i], name: 'in-article', wide: false })
                    break
                }
            }
        }
    }

    return { words, itemCount, after }
}

export const adsPlugin = {
    name: 'tmc-ads',
    before(root, ctx) {
        const { words, itemCount, after } = planAds(root)
        const fm = ctx.data?.astro?.frontmatter
        if (fm) {
            fm.wordCount = words
            fm.itemCount = itemCount
        }
        for (const a of after) ctx.insertAfter(a.node, slotMdx(a.name, a.wide))
    },
}
