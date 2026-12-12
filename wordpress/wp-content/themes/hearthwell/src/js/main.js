/**
 * Hearthwell theme script: mobile drawer and header scroll state.
 * Animation libraries (Lenis, GSAP) arrive in phase W3 and load only when motion is allowed.
 */
import { initDrawer } from './drawer.js';
import { initHeader } from './header.js';

initDrawer();
initHeader();
