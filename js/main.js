/* =========================================================================
   The Wok — entry point. Every section is a self-contained module; this
   file only boots them in an order that respects the layout dependencies.
   ========================================================================= */

import { initNav, initTicker, initOwner, initVisit, initReveal, initPolishes } from './site.js';
import { initHero } from './hero.js';
import { initBoard } from './board.js';
import { initKitchen, initDining, initReel, initOffers, initNights, initSectionLinks } from './content-sections.js';
import { initBook } from './book.js';
import { initFireSteam, initLazyVideos } from './firesteam.js';
import { initBooking } from './booking.js';
import { initVenue } from './venue.js';
import { revealOnScroll, installImageFallback } from './util.js';

function boot() {
  installImageFallback();
  initTicker();
  initNav();
  initSectionLinks();
  initHero();
  initBoard();
  initKitchen();
  initDining();
  initReel();
  initOffers();
  initBook();
  initFireSteam();
  initNights();
  initBooking();
  initVenue();
  initOwner();
  initVisit();
  initLazyVideos();

  initReveal();
  revealOnScroll();
  initPolishes();

  document.documentElement.classList.add('is-ready');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
