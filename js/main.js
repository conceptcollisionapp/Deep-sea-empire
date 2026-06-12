/* ============================================================
   DEEP SEA EMPIRE — bootstrap & game loop
   ============================================================ */
'use strict';

(function () {
  Game.load();
  FX.init();
  FX.setZone(Game.state.selectedZone);
  UI.init();

  // main loop — 10 ticks/sec
  let last = Date.now();
  setInterval(() => {
    const now = Date.now();
    const dt = Math.min(5, (now - last) / 1000); // clamp huge gaps (tab sleep handled by offline calc on load)
    last = now;
    Game.tick(dt);
    if (Game.dirty) UI.rebuild();
    else UI.update();
  }, 100);

  // autosave
  setInterval(() => Game.save(), 15000);
  window.addEventListener('beforeunload', () => Game.save());

  // greet new players
  if (Game.state.lifetimeBubbles === 0 && Game.state.totalClicks === 0) {
    setTimeout(() => UI.toast(
      '🫧 Welcome to <b>Deep Sea Empire</b>!<br>Click your habitat dome to harvest bubbles, ' +
      'then build Kelp Harvesters. The trench is 11,000 meters down — start digging.', 'zone', 10000), 800);
  }
})();
