'use client'

import { Link, useConfig } from '@payloadcms/ui'
import { formatAdminURL } from 'payload/shared'
import React from 'react'

import { footer, header, library, pages, type SiteBlock, type SitePage } from './siteMap'
import './siteMap.scss'

const base = 'site-map'

/**
 * Dashboard laid out like the website: header bar, one column per page with its
 * sections in on-screen order, footer bar. Each section links to where it is edited.
 */
export const SiteMapDashboard: React.FC = () => {
  const {
    config: {
      routes: { admin: adminRoute },
    },
  } = useConfig()

  const editHref = (path: string) => formatAdminURL({ adminRoute, path: path as `/${string}` })

  const Block = ({ block, wide }: { block: SiteBlock; wide?: boolean }) => {
    const className = `${base}__block${wide ? ` ${base}__block--wide` : ''}`
    const body = (
      <>
        <span className={`${base}__block-label`}>{block.label}</span>
        {block.hint && <span className={`${base}__block-hint`}>{block.hint}</span>}
      </>
    )
    if (!block.edit) {
      return <div className={`${className} ${base}__block--fixed`}>{body}</div>
    }
    return (
      <Link className={className} href={editHref(block.edit)} prefetch={false}>
        {body}
      </Link>
    )
  }

  const Page = ({ page }: { page: SitePage }) => (
    <section className={`${base}__page`}>
      <header className={`${base}__page-head`}>
        <h3 className={`${base}__page-title`}>{page.label}</h3>
        {page.view && (
          <a className={`${base}__view`} href={page.view} rel="noopener" target="_blank">
            {page.view} ↗
          </a>
        )}
      </header>
      <div className={`${base}__blocks`}>
        {page.blocks.map((block) => (
          <Block block={block} key={block.label} />
        ))}
      </div>
      {page.note && <p className={`${base}__note`}>{page.note}</p>}
    </section>
  )

  return (
    <div className={base}>
      <div className={`${base}__intro`}>
        <h2>Your website</h2>
        <p>Laid out like the site itself. Click a section to edit it.</p>
      </div>

      <div className={`${base}__frame`}>
        <div className={`${base}__band`}>
          <span className={`${base}__band-label`}>{header.label}</span>
          {header.blocks.map((block) => (
            <Block block={block} key={block.label} wide />
          ))}
        </div>

        <div className={`${base}__pages`}>
          {pages.map((page) => (
            <Page key={page.id} page={page} />
          ))}
        </div>

        <div className={`${base}__band`}>
          <span className={`${base}__band-label`}>{footer.label}</span>
          {footer.blocks.map((block) => (
            <Block block={block} key={block.label} wide />
          ))}
        </div>
      </div>

      <div className={`${base}__library`}>
        <span className={`${base}__band-label`}>{library.label}</span>
        {library.nav.map((item) => (
          <Link className={`${base}__chip`} href={editHref(item.edit)} key={item.label} prefetch={false}>
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  )
}

export default SiteMapDashboard
