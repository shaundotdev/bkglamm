'use client'

import { Link, NavGroup, useConfig } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import { formatAdminURL } from 'payload/shared'
import React from 'react'

import { navSections } from './siteMap'
import './siteMap.scss'

/**
 * Replaces the default "Collections / Globals" sidebar with one ordered like the
 * website: header, each page, footer. Every collection and global sets
 * `admin.group: false` so it is not listed twice.
 */
export const SiteNav: React.FC = () => {
  const pathname = usePathname()
  const {
    config: {
      routes: { admin: adminRoute },
    },
  } = useConfig()

  return (
    <>
      {navSections.map((section) => (
        <NavGroup key={section.id} label={section.label}>
          {section.nav.map((item) => {
            const href = formatAdminURL({ adminRoute, path: item.edit as `/${string}` })
            const isActive =
              pathname.startsWith(href) && ['/', undefined].includes(pathname[href.length])
            const label = (
              <>
                {isActive && <div className="nav__link-indicator" />}
                <span className="nav__link-label">{item.label}</span>
              </>
            )
            return pathname === href ? (
              <div className="nav__link" key={item.label}>
                {label}
              </div>
            ) : (
              <Link className="nav__link" href={href} key={item.label} prefetch={false}>
                {label}
              </Link>
            )
          })}
          {section.note && <p className="site-nav__note">{section.note}</p>}
        </NavGroup>
      ))}
    </>
  )
}

export default SiteNav
