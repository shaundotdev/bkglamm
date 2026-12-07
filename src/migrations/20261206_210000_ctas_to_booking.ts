import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

// Content only, no schema change: buttons that still send people to browse
// the catalog now point to the appointment booking page. Anything set to
// another link is left as it is.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`UPDATE \`homepage_hero\`
    SET \`primary_cta_label\` = 'Book an appointment', \`primary_cta_href\` = '/book'
    WHERE \`primary_cta_href\` IN ('/shop', '/shop/');`)
  await db.run(sql`UPDATE \`about_page\`
    SET \`cta_button_href\` = '/book'
    WHERE \`cta_button_href\` IN ('/shop', '/shop/');`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`UPDATE \`homepage_hero\`
    SET \`primary_cta_label\` = 'Browse the catalog', \`primary_cta_href\` = '/shop'
    WHERE \`primary_cta_href\` = '/book' AND \`primary_cta_label\` = 'Book an appointment';`)
}
