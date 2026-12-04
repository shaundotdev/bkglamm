import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`contact_page_details_socials\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`platform\` text NOT NULL,
  	\`url\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`contact_page\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`contact_page_details_socials_order_idx\` ON \`contact_page_details_socials\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`contact_page_details_socials_parent_id_idx\` ON \`contact_page_details_socials\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`contact_page\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`header_heading\` text DEFAULT 'Get in Touch',
  	\`details_title\` text DEFAULT 'Contact Information',
  	\`details_intro\` text DEFAULT 'Feel free to reach out to us through any of the channels below. We''re here to help!',
  	\`details_email\` text,
  	\`details_phone\` text,
  	\`map_location\` text DEFAULT 'Gaborone, Botswana',
  	\`form_title\` text DEFAULT 'Send us a Message',
  	\`form_web3forms_access_key\` text,
  	\`form_email_subject\` text DEFAULT 'New message from the bkglamm website',
  	\`form_success_message\` text DEFAULT 'Thank you! Your message has been sent successfully. We''ll get back to you soon.',
  	\`form_error_message\` text DEFAULT 'Oops! Something went wrong. Please try again later or contact us directly via email.',
  	\`form_whatsapp_prompt\` text DEFAULT 'Message us on WhatsApp',
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)

  // Hand-edited after generation (keep this if you regenerate): copy any contact
  // email/phone that the previous migration kept from Site Settings into the new
  // Contact page. If there was nothing to keep, the page shows its defaults.
  const carryTable = await db.all<{ name: string }>(
    sql`SELECT \`name\` FROM \`sqlite_master\` WHERE \`type\` = 'table' AND \`name\` = '_contact_carry';`,
  )
  if (carryTable.length > 0) {
    const carried = await db.all<{ email: string | null; phone: string | null }>(
      sql`SELECT \`email\`, \`phone\` FROM \`_contact_carry\` LIMIT 1;`,
    )
    if (carried.length > 0) {
      const now = new Date().toISOString()
      await db.run(
        sql`INSERT INTO \`contact_page\` (\`id\`, \`details_email\`, \`details_phone\`, \`updated_at\`, \`created_at\`) VALUES (1, ${carried[0].email}, ${carried[0].phone}, ${now}, ${now});`,
      )
      // A saved Contact page shows exactly what is stored, so store the default socials too.
      await db.run(
        sql`INSERT INTO \`contact_page_details_socials\` (\`_order\`, \`_parent_id\`, \`id\`, \`platform\`, \`url\`) VALUES (1, 1, 'carried-instagram', 'instagram', 'https://www.instagram.com/bkglamm/'), (2, 1, 'carried-tiktok', 'tiktok', 'https://www.tiktok.com/@bkglamm');`,
      )
    }
    await db.run(sql`DROP TABLE \`_contact_carry\`;`)
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`contact_page_details_socials\`;`)
  await db.run(sql`DROP TABLE \`contact_page\`;`)
}
