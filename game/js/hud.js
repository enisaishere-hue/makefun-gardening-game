/* hud.js — the page around the canvas. One job: keep every DOM readout in
   sync with the garden state (coins, day, season calendar, seed inventory,
   harvest inventory, tool buttons, season-end panel). It never changes the
   rules; it only shows them. */

function el(id) {
  return document.getElementById(id);
}

function syncHud(state) {
  el('coins').textContent = String(state.coins);
  el('dayLabel').textContent = state.seasonOver
    ? 'Musim selesai'
    : 'Hari ' + state.day + ' / ' + state.seasonLength + ' — Musim Tanam';

  var cal = el('calendar');
  cal.textContent = '';
  for (var d = 1; d <= state.seasonLength; d++) {
    var cell = document.createElement('span');
    cell.className = 'cal-day' + (d < state.day || state.seasonOver ? ' done' : '') + (d === state.day && !state.seasonOver ? ' today' : '');
    cell.textContent = 'H' + d;
    cal.appendChild(cell);
  }
  var note = document.createElement('span');
  note.className = 'cal-note';
  note.textContent = 'Bunga Matahari: bonus +13 koin bila dipanen dalam musim ini';
  cal.appendChild(note);

  var seedList = el('seedList');
  seedList.textContent = '';
  for (var i = 0; i < CROPS.length; i++) {
    var crop = CROPS[i];
    var row = document.createElement('div');
    row.className = 'inv-row';
    var label = document.createElement('span');
    label.textContent = crop.name + ' — ' + crop.days + ' hari';
    var count = document.createElement('b');
    count.textContent = 'x' + (state.seeds[crop.id] || 0);
    var buy = document.createElement('button');
    buy.className = 'buy-btn';
    buy.setAttribute('data-buy', crop.id);
    buy.textContent = 'Beli ' + crop.seedPrice + ' koin';
    row.appendChild(label);
    row.appendChild(count);
    row.appendChild(buy);
    seedList.appendChild(row);
  }

  var harvestList = el('harvestList');
  harvestList.textContent = '';
  var anyHarvest = false;
  for (var j = 0; j < CROPS.length; j++) {
    var c = CROPS[j];
    var n = state.harvest[c.id] || 0;
    if (n > 0) anyHarvest = true;
    var hrow = document.createElement('div');
    hrow.className = 'inv-row';
    var hlabel = document.createElement('span');
    hlabel.textContent = c.name;
    var hcount = document.createElement('b');
    hcount.textContent = 'x' + n + '  (' + (n * sellValue(c, state.day, state.seasonLength)) + ' koin)';
    hrow.appendChild(hlabel);
    hrow.appendChild(hcount);
    harvestList.appendChild(hrow);
  }
  if (!anyHarvest) {
    var empty = document.createElement('div');
    empty.className = 'inv-empty';
    empty.textContent = 'Belum ada hasil panen.';
    harvestList.appendChild(empty);
  }
  el('sellValue').textContent = String(sellPreview(state));

  var tools = document.querySelectorAll('[data-tool]');
  for (var t = 0; t < tools.length; t++) {
    if (tools[t].getAttribute('data-tool') === state.tool) tools[t].classList.add('active');
    else tools[t].classList.remove('active');
  }

  var overlay = el('seasonOverlay');
  if (state.seasonOver) {
    el('seasonStats').textContent =
      'Panen musim ini: ' + state.totalHarvested + ' tanaman  •  Koin dari penjualan: ' + state.totalEarned;
    overlay.classList.remove('hidden');
  } else {
    overlay.classList.add('hidden');
  }
}

function showToast(text) {
  el('toast').textContent = text;
}
