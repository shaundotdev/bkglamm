import * as migration_20260504_104834 from './20260504_104834';
import * as migration_20261204_120859_remove_unused_features from './20261204_120859_remove_unused_features';
import * as migration_20261204_120918_add_contact_page from './20261204_120918_add_contact_page';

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
    name: '20261204_120918_add_contact_page'
  },
];
