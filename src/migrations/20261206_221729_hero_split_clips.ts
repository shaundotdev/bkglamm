import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`homepage_hero_split_clips\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`video_id\` integer,
  	\`poster_id\` integer,
  	FOREIGN KEY (\`video_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`poster_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`homepage_hero\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`homepage_hero_split_clips_order_idx\` ON \`homepage_hero_split_clips\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`homepage_hero_split_clips_parent_id_idx\` ON \`homepage_hero_split_clips\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_hero_split_clips_video_idx\` ON \`homepage_hero_split_clips\` (\`video_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_hero_split_clips_poster_idx\` ON \`homepage_hero_split_clips\` (\`poster_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`homepage_hero_split_clips\`;`)
}
