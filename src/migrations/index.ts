import * as migration_20260504_104834 from './20260504_104834';
import * as migration_20261204_120859_remove_unused_features from './20261204_120859_remove_unused_features';
import * as migration_20261204_120918_add_contact_page from './20261204_120918_add_contact_page';
import * as migration_20261205_063441_about_image_carousel from './20261205_063441_about_image_carousel';
import * as migration_20261205_075739_home_page_sections from './20261205_075739_home_page_sections';
import * as migration_20261206_185553_appointments from './20261206_185553_appointments';
import * as migration_20261206_203045_nav_section_links from './20261206_203045_nav_section_links';
import * as migration_20261206_210000_ctas_to_booking from './20261206_210000_ctas_to_booking';
import * as migration_20261206_221729_hero_split_clips from './20261206_221729_hero_split_clips';
import * as migration_20261206_224406_video_posters from './20261206_224406_video_posters';

export const migrations = [
  {
    up: migration_20260504_104834.up,
    down: migration_20260504_104834.down,
    name: '20260504_104834',
  },
  {
    up: migration_20261204_120859_remove_unused_features.up,
    down: migration_20261204_120859_remove_unused_features.down,
    name: '20261204_120859_remove_unused_features',
  },
  {
    up: migration_20261204_120918_add_contact_page.up,
    down: migration_20261204_120918_add_contact_page.down,
    name: '20261204_120918_add_contact_page',
  },
  {
    up: migration_20261205_063441_about_image_carousel.up,
    down: migration_20261205_063441_about_image_carousel.down,
    name: '20261205_063441_about_image_carousel',
  },
  {
    up: migration_20261205_075739_home_page_sections.up,
    down: migration_20261205_075739_home_page_sections.down,
    name: '20261205_075739_home_page_sections',
  },
  {
    up: migration_20261206_185553_appointments.up,
    down: migration_20261206_185553_appointments.down,
    name: '20261206_185553_appointments',
  },
  {
    up: migration_20261206_203045_nav_section_links.up,
    down: migration_20261206_203045_nav_section_links.down,
    name: '20261206_203045_nav_section_links',
  },
  {
    up: migration_20261206_210000_ctas_to_booking.up,
    down: migration_20261206_210000_ctas_to_booking.down,
    name: '20261206_210000_ctas_to_booking',
  },
  {
    up: migration_20261206_221729_hero_split_clips.up,
    down: migration_20261206_221729_hero_split_clips.down,
    name: '20261206_221729_hero_split_clips',
  },
  {
    up: migration_20261206_224406_video_posters.up,
    down: migration_20261206_224406_video_posters.down,
    name: '20261206_224406_video_posters'
  },
];
