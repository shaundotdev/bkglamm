'use client'

import { useRowLabel } from '@payloadcms/ui'
import React from 'react'

import { HOME_SECTION_LABELS, type HomeSection } from '@/globals/homeSections'

/** Names each row of Home page → Sections after the section it shows. */
export const HomeSectionRowLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<{ section?: HomeSection }>()
  const name = data?.section ? HOME_SECTION_LABELS[data.section] : undefined
  return <span>{`${(rowNumber ?? 0) + 1}. ${name ?? 'Choose a section'}`}</span>
}
