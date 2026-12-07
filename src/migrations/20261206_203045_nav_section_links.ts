import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`navigation_links\` ADD \`section\` text;`)
  await db.run(sql`ALTER TABLE \`navigation\` ADD \`cta_section\` text DEFAULT 'booking';`)

  // Existing links to a section's own page become section links (they keep
  // their labels), then any section without a link is added at the end, so
  // the navbar reaches every section.
  const pages: [string, string][] = [
    ['catalog', '/shop'],
    ['booking', '/book'],
    ['about', '/about'],
    ['contact', '/contact'],
  ]
  for (const [section, href] of pages) {
    await db.run(
      sql`UPDATE \`navigation_links\` SET \`section\` = ${section} WHERE \`href\` IN (${href}, ${href + '/'}, ${'/#' + section});`,
    )
  }
  const labels: Record<string, string> = { catalog: 'Catalog', booking: 'Book', about: 'About', contact: 'Contact' }
  for (const [section] of pages) {
    await db.run(sql`INSERT INTO \`navigation_links\` (\`_order\`, \`_parent_id\`, \`id\`, \`section\`, \`label\`, \`href\`, \`open_in_new_tab\`)
      SELECT COALESCE((SELECT MAX(\`_order\`) FROM \`navigation_links\` l WHERE l.\`_parent_id\` = n.\`id\`), 0) + 1,
             n.\`id\`, lower(hex(randomblob(12))), ${section}, ${labels[section]}, ${'#' + section}, 0
      FROM \`navigation\` n
      WHERE NOT EXISTS (SELECT 1 FROM \`navigation_links\` l WHERE l.\`_parent_id\` = n.\`id\` AND l.\`section\` = ${section});`)
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`navigation_links\` DROP COLUMN \`section\`;`)
  await db.run(sql`ALTER TABLE \`navigation\` DROP COLUMN \`cta_section\`;`)
}
