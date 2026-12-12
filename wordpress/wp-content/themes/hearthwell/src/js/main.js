/**
 * Hearthwell theme script: mobile drawer, header scroll state, projects filter.
 * Animation libraries (Lenis, GSAP) arrive in phase W3 and load only when motion is allowed.
 */
import { initDrawer } from './drawer.js';
import { initHeader } from './header.js';
import { initProjectFilter } from './project-filter.js';

initDrawer();
initHeader();
initProjectFilter();
