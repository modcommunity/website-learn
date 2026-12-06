import { describe, expect, it } from 'vitest'
import { countWords, planAds, adsPlugin, MIN_PARAGRAPHS } from './remark-ads.mjs'

type N = { type: string; name?: string; value?: string; children?: N[]; attributes?: { name: string }[] }
const para = (n: number): N => ({ type: 'paragraph', children: [{ type: 'text', value: Array(40).fill(`w${n}`).join(' ') }] })
const paras = (n: number): N[] => Array.from({ length: n }, (_, i) => para(i))
const run = (children: N[]) => {
    const tree = { type: 'root', children }
    const plan = planAds(tree)
    // Slot positions as indexes into the top-level children (or a Cards' children).
    const where = plan.after.map((a: { node: N; name: string; wide: boolean }) => ({
        ...a,
        index: children.indexOf(a.node),
    }))
    return { plan, where }
}
const jsx = (name: string, children: N[] = []): N => ({ type: 'mdxJsxFlowElement', name, children, attributes: [] })

describe('countWords', () => {
    it('counts words and CJK characters', () => {
        expect(countWords('one two  three')).toBe(3)
        expect(countWords('これは日本語')).toBe(6)
    })
})

describe('planAds', () => {
    it('adds nothing to a short page but still reports its size', () => {
        const { plan } = run(paras(MIN_PARAGRAPHS - 1))
        expect(plan.after).toEqual([])
        expect(plan.words).toBe(40 * (MIN_PARAGRAPHS - 1))
    })

    it('adds nothing to a page under the word floor', () => {
        const tiny = Array.from({ length: 6 }, () => ({ type: 'paragraph', children: [{ type: 'text', value: 'a b c' }] }))
        expect(run(tiny).plan.after).toEqual([])
    })

    it('puts one in-article slot after the 3rd paragraph', () => {
        const { where } = run(paras(8))
        expect(where.map((w: { index: number }) => w.index)).toEqual([2])
        expect(where[0].name).toBe('in-article')
    })

    it('adds a second slot on a long page', () => {
        expect(run(paras(20)).plan.after).toHaveLength(2)
    })

    it('slides past a code block or heading rather than touching it', () => {
        const kids = [...paras(2), para(2), { type: 'code', value: 'x' }, para(3), ...paras(4)]
        const { where } = run(kids)
        expect(where).toHaveLength(1)
        const i = where[0].index
        expect(kids[i + 1].type).toBe('paragraph')
    })

    it('puts a wide list-row slot after every 8th card, never after the last', () => {
        const cards = Array.from({ length: 16 }, () => jsx('Card'))
        const { plan } = run([jsx('Cards', cards)])
        expect(plan.itemCount).toBe(16)
        expect(plan.after).toHaveLength(1)
        expect(plan.after[0]).toMatchObject({ node: cards[7], name: 'list-row', wide: true })
        expect(run([jsx('Cards', cards.slice(0, 8))]).plan.after).toEqual([])
    })
})

describe('adsPlugin', () => {
    it('records the page size and inserts MDX slots through the context', () => {
        const tree = { type: 'root', children: paras(8) }
        const inserted: unknown[] = []
        const data = { astro: { frontmatter: {} as Record<string, number> } }
        adsPlugin.before(tree, { data, insertAfter: (_n: N, c: unknown) => inserted.push(c) })
        expect(data.astro.frontmatter.wordCount).toBe(320)
        expect(inserted).toEqual([{ raw: '<AdSlot name="in-article" />' }])
    })
})
