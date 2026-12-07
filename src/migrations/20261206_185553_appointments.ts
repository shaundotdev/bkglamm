import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`services\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_order\` text,
  	\`name\` text NOT NULL,
  	\`group\` text NOT NULL,
  	\`price\` numeric NOT NULL,
  	\`duration_minutes\` numeric DEFAULT 90 NOT NULL,
  	\`description\` text,
  	\`available_from\` text,
  	\`available_until\` text,
  	\`active\` integer DEFAULT true,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`services__order_idx\` ON \`services\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`services_updated_at_idx\` ON \`services\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`services_created_at_idx\` ON \`services\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`bookings\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`status\` text DEFAULT 'pending' NOT NULL,
  	\`deposit_paid\` integer DEFAULT false,
  	\`reference\` text,
  	\`date\` text NOT NULL,
  	\`time\` text NOT NULL,
  	\`end_time\` text,
  	\`service_id\` integer NOT NULL,
  	\`service_name\` text,
  	\`price\` numeric,
  	\`duration_minutes\` numeric,
  	\`customer_name\` text NOT NULL,
  	\`phone\` text NOT NULL,
  	\`email\` text,
  	\`notes\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`service_id\`) REFERENCES \`services\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`bookings_reference_idx\` ON \`bookings\` (\`reference\`);`)
  await db.run(sql`CREATE INDEX \`bookings_date_idx\` ON \`bookings\` (\`date\`);`)
  await db.run(sql`CREATE INDEX \`bookings_service_idx\` ON \`bookings\` (\`service_id\`);`)
  await db.run(sql`CREATE INDEX \`bookings_updated_at_idx\` ON \`bookings\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`bookings_created_at_idx\` ON \`bookings\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`booking_settings_open_days\` (
  	\`order\` integer NOT NULL,
  	\`parent_id\` integer NOT NULL,
  	\`value\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`booking_settings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`booking_settings_open_days_order_idx\` ON \`booking_settings_open_days\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`booking_settings_open_days_parent_idx\` ON \`booking_settings_open_days\` (\`parent_id\`);`)
  await db.run(sql`CREATE TABLE \`booking_settings_closed_dates\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`date\` text NOT NULL,
  	\`reason\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`booking_settings\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`booking_settings_closed_dates_order_idx\` ON \`booking_settings_closed_dates\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`booking_settings_closed_dates_parent_id_idx\` ON \`booking_settings_closed_dates\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`booking_settings\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`opening_time\` text DEFAULT '08:00' NOT NULL,
  	\`closing_time\` text DEFAULT '18:00' NOT NULL,
  	\`slot_interval\` text DEFAULT '30' NOT NULL,
  	\`buffer_minutes\` numeric DEFAULT 15,
  	\`min_notice_hours\` numeric DEFAULT 12,
  	\`max_days_ahead\` numeric DEFAULT 60,
  	\`deposit_percent\` numeric DEFAULT 50,
  	\`deposit_note\` text DEFAULT 'A 50% deposit is required to secure your slot.',
  	\`eyebrow\` text DEFAULT '2026 price list',
  	\`heading\` text DEFAULT 'Book an appointment',
  	\`subtext\` text DEFAULT 'Choose your look, pick a time that suits you, and we will see you soon.',
  	\`confirmation_message\` text DEFAULT 'Your slot is held. Send us a WhatsApp message to pay the deposit and we''ll confirm your booking.',
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`services_id\` integer REFERENCES services(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`bookings_id\` integer REFERENCES bookings(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_services_id_idx\` ON \`payload_locked_documents_rels\` (\`services_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_bookings_id_idx\` ON \`payload_locked_documents_rels\` (\`bookings_id\`);`)

  // The 2026 price list. Lengths and the early-morning window are first
  // guesses: adjust them under Appointments · Services.
  const existing = await payload.count({ collection: 'services', req })
  if (existing.totalDocs === 0) {
    const services = [
      { group: 'Instudio BK babe beat', name: 'Glam without lashes', price: 400, durationMinutes: 90 },
      { group: 'Instudio BK babe beat', name: 'Glam with lashes', price: 450, durationMinutes: 105 },
      {
        group: 'Classes',
        name: 'One on one class',
        price: 700,
        durationMinutes: 180,
        description:
          'Perfect for first-time makeup learners or anyone looking to upgrade their personal makeup skills.',
      },
      {
        group: 'Graduation',
        name: 'Early morning grad glam',
        price: 500,
        durationMinutes: 90,
        availableFrom: '04:00',
        availableUntil: '07:00',
      },
      {
        group: 'Graduation',
        name: 'Early morning grad glam + lashes',
        price: 550,
        durationMinutes: 105,
        availableFrom: '04:00',
        availableUntil: '07:00',
      },
      { group: 'Bridals', name: 'Bride (touch and go)', price: 1400, durationMinutes: 150 },
      { group: 'Bridals', name: 'Bridesmaid without lashes', price: 450, durationMinutes: 90 },
      { group: 'Bridals', name: 'Bridesmaid with lashes', price: 500, durationMinutes: 105 },
    ]
    for (const data of services) {
      await payload.create({
        collection: 'services',
        data: { ...data, active: true },
        req,
        context: { disableRevalidate: true },
      })
    }
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`services\`;`)
  await db.run(sql`DROP TABLE \`bookings\`;`)
  await db.run(sql`DROP TABLE \`booking_settings_open_days\`;`)
  await db.run(sql`DROP TABLE \`booking_settings_closed_dates\`;`)
  await db.run(sql`DROP TABLE \`booking_settings\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`products_id\` integer,
  	\`categories_id\` integer,
  	\`media_id\` integer,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`products_id\`) REFERENCES \`products\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`categories_id\`) REFERENCES \`categories\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "products_id", "categories_id", "media_id", "users_id") SELECT "id", "order", "parent_id", "path", "products_id", "categories_id", "media_id", "users_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_products_id_idx\` ON \`payload_locked_documents_rels\` (\`products_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_categories_id_idx\` ON \`payload_locked_documents_rels\` (\`categories_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
}
