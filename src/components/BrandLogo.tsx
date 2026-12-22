import { Logo } from '@modcommunity/shared'
import type { ComponentProps } from 'react'
import lockupLight from '../assets/brand/logo01-light.webp'
import lockup from '../assets/brand/logo01.webp'

/**
 * The block logo for the shell's `logo` slot. It is coloured, so the shared
 * `--logo-ink` invert cannot make the light-theme version: there is one file
 * per theme, switched by the `dark:` variant.
 */
export default function BrandLogo({ linkComponent }: Pick<ComponentProps<typeof Logo>, 'linkComponent'>) {
    return (
        <>
            <span className="contents dark:hidden">
                <Logo linkComponent={linkComponent} src={lockupLight} />
            </span>
            <span className="hidden dark:contents">
                <Logo linkComponent={linkComponent} src={lockup} />
            </span>
        </>
    )
}
