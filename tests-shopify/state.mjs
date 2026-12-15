// Where the logged-in storefront cookies are kept between global setup and the tests.
import { join } from 'node:path';
import { tmpdir } from 'node:os';

export const STATE = join(tmpdir(), 'hearthwell-shopify-state.json');
