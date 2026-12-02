/* garden.js — the garden state and its rules. One job: hold the game state
   (12 plots, coins, seed and harvest inventories, day and season) and apply
   the actions plant / water / harvest / buy / sell / end day / new season.
   No DOM, no canvas, no input handling here: pure state transitions that
   return a short message describing what happened. */

var SEASON_DAYS = 10;
var PLOT_COUNT = 12;
var WATER_PER_CAN = 55;
var MOISTURE_START = 40;
var MOISTURE_NEED = 25;
var MOISTURE_DRY_PER_DAY = 30;
var START_COINS = 40;

function emptyPlot() {
  return { crop: null, growth: 0, moisture: MOISTURE_START };
}

function createGarden() {
  var plots = [];
  for (var i = 0; i < PLOT_COUNT; i++) plots.push(emptyPlot());
  return {
    day: 1,
    seasonLength: SEASON_DAYS,
    coins: START_COINS,
    seeds: { bayam: 3, wortel: 2, tomat: 1, matahari: 0, labu: 0 },
    harvest: { bayam: 0, wortel: 0, tomat: 0, matahari: 0, labu: 0 },
    plots: plots,
    tool: 'bayam',
    seasonOver: false,
    totalEarned: 0,
    totalHarvested: 0
  };
}

function plantAt(state, index) {
  var plot = state.plots[index];
  if (!plot) return 'Petak tidak ada.';
  if (state.seasonOver) return 'Musim sudah selesai — mulai musim baru.';
  if (plot.crop) return 'Petak ini sudah ditanami.';
  var crop = cropById(state.tool);
  if (!crop) return 'Pilih benih dulu.';
  if ((state.seeds[crop.id] || 0) <= 0) {
    return 'Benih ' + crop.name + ' habis — beli dulu.';
  }
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  return 'Menanam ' + crop.name + '.';
}

function waterAt(state, index) {
  var plot = state.plots[index];
  if (!plot) return 'Petak tidak ada.';
  if (state.seasonOver) return 'Musim sudah selesai — mulai musim baru.';
  var before = plot.moisture;
  plot.moisture = Math.min(100, plot.moisture + WATER_PER_CAN);
  if (plot.moisture === before) return 'Tanah sudah basah.';
  return 'Menyiram petak — tanah jadi lembap.';
}

function harvestAt(state, index) {
  var plot = state.plots[index];
  if (!plot || !plot.crop) return null;
  var crop = cropById(plot.crop);
  if (!isRipe(crop, plot.growth)) return null;
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
  state.totalHarvested += 1;
  plot.crop = null;
  plot.growth = 0;
  return 'Panen ' + crop.name + '!';
}

function ripeAt(state, index) {
  var plot = state.plots[index];
  if (!plot || !plot.crop) return false;
  return isRipe(cropById(plot.crop), plot.growth);
}

function buySeed(state, id) {
  var crop = cropById(id);
  if (!crop) return 'Benih tidak dikenal.';
  if (state.coins < crop.seedPrice) return 'Koin tidak cukup untuk ' + crop.name + '.';
  state.coins -= crop.seedPrice;
  state.seeds[id] = (state.seeds[id] || 0) + 1;
  return 'Beli 1 benih ' + crop.name + ' (' + crop.seedPrice + ' koin).';
}

function sellPreview(state) {
  var total = 0;
  for (var i = 0; i < CROPS.length; i++) {
    var crop = CROPS[i];
    total += (state.harvest[crop.id] || 0) * sellValue(crop, state.day, state.seasonLength);
  }
  return total;
}

function sellAll(state) {
  var total = sellPreview(state);
  if (total <= 0) return 'Belum ada hasil panen untuk dijual.';
  for (var i = 0; i < CROPS.length; i++) state.harvest[CROPS[i].id] = 0;
  state.coins += total;
  state.totalEarned += total;
  return 'Menjual hasil panen: +' + total + ' koin.';
}

/* End the day: watered soil grows crops, every plot dries a little, the day
   advances. Moisture carries between days, so watering today still helps
   tomorrow. Returns the list of crops that became ripe overnight. */
function endDay(state) {
  if (state.seasonOver) return [];
  var newlyRipe = [];
  for (var i = 0; i < state.plots.length; i++) {
    var plot = state.plots[i];
    if (plot.crop) {
      var crop = cropById(plot.crop);
      var wasRipe = isRipe(crop, plot.growth);
      if (plot.moisture >= MOISTURE_NEED) plot.growth += 1;
      if (!wasRipe && isRipe(crop, plot.growth)) newlyRipe.push(crop.name);
    }
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_DRY_PER_DAY);
  }
  state.day += 1;
  if (state.day > state.seasonLength) state.seasonOver = true;
  return newlyRipe;
}

function startNewSeason(state) {
  var keptCoins = state.coins;
  var keptSeeds = state.seeds;
  var fresh = createGarden();
  fresh.coins = keptCoins;
  fresh.seeds = keptSeeds;
  fresh.totalEarned = state.totalEarned;
  fresh.totalHarvested = state.totalHarvested;
  return fresh;
}
