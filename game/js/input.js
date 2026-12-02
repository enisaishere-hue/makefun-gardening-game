/* input.js — mouse and keyboard play. One job: turn clicks and keys into
   garden actions. Click a plot to plant (seed tool), water (can tool) or
   harvest (ripe crop, any tool). Keys 1–5 pick a seed, W picks the watering
   can, Space ends the day. Buttons in the toolbar and panels call the same
   actions. It owns no rules and no drawing. */

function attachInput(state, canvas, fx, onChange) {
  function afterAction(message) {
    if (message) showToast(message);
    syncHud(state);
    onChange();
  }

  function clickPlot(index) {
    if (index < 0) return;
    if (ripeAt(state, index)) {
      var picked = harvestAt(state, index);
      if (picked) {
        var r = plotRect(index);
        fx.floats.push({ text: picked, x: r.x + r.w / 2, y: r.y + 30, life: 1 });
      }
      afterAction(picked);
      return;
    }
    if (state.tool === 'water') {
      var note = waterAt(state, index);
      var rect = plotRect(index);
      for (var d = 0; d < 8; d++) {
        fx.droplets.push({
          x: rect.x + 20 + d * 20,
          y: rect.y + 10 + (d % 3) * 8,
          vy: 2 + (d % 3)
        });
      }
      afterAction(note);
      return;
    }
    afterAction(plantAt(state, index));
  }

  canvas.addEventListener('click', function (event) {
    var bounds = canvas.getBoundingClientRect();
    var scaleX = canvas.width / bounds.width;
    var scaleY = canvas.height / bounds.height;
    var x = (event.clientX - bounds.left) * scaleX;
    var y = (event.clientY - bounds.top) * scaleY;
    clickPlot(plotAt(x, y));
  });

  canvas.addEventListener('mousemove', function (event) {
    var bounds = canvas.getBoundingClientRect();
    var scaleX = canvas.width / bounds.width;
    var scaleY = canvas.height / bounds.height;
    fx.mouse.x = (event.clientX - bounds.left) * scaleX;
    fx.mouse.y = (event.clientY - bounds.top) * scaleY;
    fx.hover = plotAt(fx.mouse.x, fx.mouse.y);
  });

  canvas.addEventListener('mouseleave', function () {
    fx.mouse.x = -1;
    fx.mouse.y = -1;
    fx.hover = -1;
  });

  function selectTool(tool) {
    state.tool = tool;
    showToast(tool === 'water' ? 'Kaleng penyiram di tangan — klik petak untuk menyiram.' : 'Benih ' + cropById(tool).name + ' dipilih — klik petak kosong untuk menanam.');
    syncHud(state);
    onChange();
  }

  var toolButtons = document.querySelectorAll('[data-tool]');
  for (var i = 0; i < toolButtons.length; i++) {
    toolButtons[i].addEventListener('click', function (event) {
      selectTool(event.currentTarget.getAttribute('data-tool'));
    });
  }

  document.addEventListener('click', function (event) {
    var buy = event.target.closest('[data-buy]');
    if (buy) {
      afterAction(buySeed(state, buy.getAttribute('data-buy')));
      return;
    }
    if (event.target.id === 'sellBtn') {
      afterAction(sellAll(state));
      return;
    }
    if (event.target.id === 'endDayBtn') {
      endDayAction();
      return;
    }
    if (event.target.id === 'newSeasonBtn') {
      var fresh = startNewSeason(state);
      var keys = Object.keys(fresh);
      for (var k = 0; k < keys.length; k++) state[keys[k]] = fresh[keys[k]];
      fx.banner = 'Musim baru dimulai!';
      fx.bannerUntil = performance.now() + 1600;
      afterAction('Musim baru dimulai — koin dan benih terbawa.');
      return;
    }
  });

  function endDayAction() {
    if (state.seasonOver) {
      afterAction('Musim sudah selesai — mulai musim baru.');
      return;
    }
    var ripe = endDay(state);
    fx.banner = state.seasonOver ? 'Musim selesai!' : 'Hari ' + state.day;
    fx.bannerUntil = performance.now() + 1600;
    var message = state.seasonOver
      ? 'Musim selesai! Jual hasil panenmu, lalu mulai musim baru.'
      : 'Hari ' + state.day + ' dimulai.' + (ripe.length > 0 ? ' Siap panen: ' + ripe.join(', ') + '.' : ' Tanaman yang disiram tumbuh.');
    afterAction(message);
  }

  document.addEventListener('keydown', function (event) {
    if (event.code === 'Space') {
      event.preventDefault();
      endDayAction();
      return;
    }
    if (event.key >= '1' && event.key <= '5') {
      selectTool(CROPS[Number(event.key) - 1].id);
      return;
    }
    if (event.key === 'w' || event.key === 'W') {
      selectTool('water');
    }
  });

  return { selectTool: selectTool, endDayAction: endDayAction, clickPlot: clickPlot };
}
