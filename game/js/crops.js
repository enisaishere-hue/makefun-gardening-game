/* crops.js — the crop catalogue for Kebun Musim.
   One job: describe every plantable crop (name, days to harvest, seed price,
   sell price, colours, seasonal bonus) and answer stage/value questions.
   Nothing here touches the DOM, the canvas or the saved state. */

var CROPS = [
  {
    id: 'bayam',
    name: 'Bayam',
    days: 2,
    seedPrice: 4,
    sellPrice: 8,
    color: '#4c9a4c',
    leaf: '#6fbf5a',
    blurb: 'Cepat panen, untung kecil'
  },
  {
    id: 'wortel',
    name: 'Wortel',
    days: 3,
    seedPrice: 6,
    sellPrice: 13,
    color: '#e8822e',
    leaf: '#5da24a',
    blurb: 'Seimbang untuk awal musim'
  },
  {
    id: 'tomat',
    name: 'Tomat',
    days: 4,
    seedPrice: 9,
    sellPrice: 20,
    color: '#d94f3d',
    leaf: '#3f7d3a',
    blurb: 'Buah merah, harga bagus'
  },
  {
    id: 'matahari',
    name: 'Bunga Matahari',
    days: 5,
    seedPrice: 12,
    sellPrice: 26,
    seasonal: true,
    bonus: 13,
    color: '#f2c230',
    leaf: '#3f7d3a',
    blurb: 'Tanaman musim: bonus +13 koin'
  },
  {
    id: 'labu',
    name: 'Labu',
    days: 6,
    seedPrice: 14,
    sellPrice: 34,
    color: '#e8a13a',
    leaf: '#3f7d3a',
    blurb: 'Paling lambat, paling mahal'
  }
];

function cropById(id) {
  for (var i = 0; i < CROPS.length; i++) {
    if (CROPS[i].id === id) return CROPS[i];
  }
  return null;
}

/* Growth stage of a planted crop: 0 seed, 1 sprout, 2 growing, 3 ripe. */
function stageOf(crop, growth) {
  if (growth >= crop.days) return 3;
  if (growth <= 0) return 0;
  var stage = Math.floor((growth / crop.days) * 3);
  if (stage < 1) stage = 1;
  if (stage > 2) stage = 2;
  return stage;
}

function isRipe(crop, growth) {
  return growth >= crop.days;
}

/* Coins one harvested crop sells for. The seasonal crop pays its bonus only
   while the season is still running. */
function sellValue(crop, day, seasonLength) {
  var value = crop.sellPrice;
  if (crop.seasonal && day <= seasonLength) value += crop.bonus;
  return value;
}
