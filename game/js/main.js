/* main.js — boot and the render loop. One job: create the garden, wire
   input and HUD together, and repaint the canvas every frame (droplets fall,
   floating texts fade, the day banner times out). Also exposes a small
   read-only handle, window.GARDEN, so an automated playtest can read the
   state and find plot centres without guessing pixels. */

var state = createGarden();
var fx = {
  hover: -1,
  mouse: { x: -1, y: -1 },
  droplets: [],
  floats: [],
  banner: null,
  bannerUntil: 0
};

var canvas = document.getElementById('gardenCanvas');
var ctx = canvas.getContext('2d');
var controls = attachInput(state, canvas, fx, function () { /* HUD syncs inside input */ });
syncHud(state);
showToast('Pilih benih, klik petak untuk menanam, lalu siram dengan kaleng.');

function frame(now) {
  for (var d = fx.droplets.length - 1; d >= 0; d--) {
    fx.droplets[d].y += fx.droplets[d].vy;
    if (fx.droplets[d].y > LAYOUT.height) fx.droplets.splice(d, 1);
  }
  for (var f = fx.floats.length - 1; f >= 0; f--) {
    fx.floats[f].y -= 0.6;
    fx.floats[f].life -= 0.015;
    if (fx.floats[f].life <= 0) fx.floats.splice(f, 1);
  }
  if (fx.banner && now > fx.bannerUntil) fx.banner = null;
  drawGarden(ctx, state, fx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* Playtest handle: state is live, plot centres are exact, actions are the
   same functions the mouse and keyboard call. */
window.GARDEN = {
  version: 'kebun-musim-1.0.0',
  state: state,
  plotCenter: function (index) {
    var r = plotRect(index);
    var bounds = canvas.getBoundingClientRect();
    return {
      x: bounds.left + (r.x + r.w / 2) * (bounds.width / canvas.width),
      y: bounds.top + (r.y + r.h / 2) * (bounds.height / canvas.height)
    };
  },
  selectTool: controls.selectTool,
  endDay: controls.endDayAction,
  clickPlot: controls.clickPlot
};
