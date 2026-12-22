/* Figura interativa do Iluminação Clara — estilo Kit Claro 2.0.0. */
(function () {
  'use strict';
  var fig = function (inner, box) {
    var el = document.getElementById('fig');
    if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 144') + '">' + inner + '</svg>';
  };
  var R = function (x, y, w, h, c, r) {
    var rw = Math.max(0, w);
    var rad = r == null ? 8 : Math.min(r, rw / 2, h / 2);
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + rad.toFixed(1) + '" class="' + c + '"/>';
  };
  var C = function (cx, cy, r, c, op) {
    return '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r.toFixed(1) + '" class="' + c + '"' + (op ? ' opacity="' + op + '"' : '') + '/>';
  };
  var X = function (x, y, s, c, a) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>';
  };
  var num = function (n, d) { return n.toLocaleString('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); };
  var brl = function (n) { return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  function drawAmbiente(r) {
    var s = R(60, 12, 360, 100, 'fs', 14);
    if (!r || !r.area) {
      for (var gx = 0; gx < 2; gx++) {
        for (var gy = 0; gy < 2; gy++) {
          var cx0 = 150 + gx * 180;
          var cy0 = 42 + gy * 40;
          s += C(cx0, cy0, 18, 'f1', '.2') + C(cx0, cy0, 7, 'f1');
        }
      }
      s += X(240, 134, 'Distribuição sugerida de pontos de luz no teto', '', 'middle');
      return fig(s, '480 144');
    }
    var ratio = Math.max(0.55, Math.min(2.8, r.comp / r.larg));
    var boxH = 92;
    var boxW = Math.min(380, Math.max(150, boxH * ratio));
    var bx = (480 - boxW) / 2;
    var by = 14;
    s = R(bx, by, boxW, boxH, 'fs', 14);
    var nShow = Math.min(r.qtd, 16);
    var cols = Math.max(1, Math.round(Math.sqrt(nShow * (boxW / boxH))));
    var rows = Math.max(1, Math.ceil(nShow / cols));
    var placed = 0;
    for (var row = 0; row < rows; row++) {
      var inRow = Math.min(cols, nShow - placed);
      for (var col = 0; col < inRow; col++) {
        var cx = bx + ((col + 0.5) / inRow) * boxW;
        var cy = by + ((row + 0.5) / rows) * boxH;
        s += C(cx, cy, 16, 'f1', '.22') + C(cx, cy, 6.5, 'f1');
        placed++;
      }
    }
    s += X(240, 132, num(r.area, 1) + ' m² · ' + r.lux + ' lux · ' + num(r.lumens, 0) + ' lm · ' + r.wattsTotal + ' W LED', '', 'middle');
    fig(s, '480 144');
  }

  function drawEconomia(r) {
    var s = R(0, 16, 480, 44, 'fs', 12) + R(0, 78, 480, 44, 'fs', 12);
    if (!r || !r.kwhAnt) {
      s += R(6, 22, 390, 32, 'f2', 8) + R(6, 84, 72, 32, 'f1', 8);
      s += X(10, 12, 'Lâmpadas atuais (maior consumo)', '', 'start') + X(10, 74, 'Com LED (até 85% menos energia)', '', 'start');
      return fig(s, '480 144');
    }
    var maxKwh = Math.max(r.kwhAnt, r.kwhLed, 1);
    var W = 468;
    var w1 = Math.max(8, (r.kwhAnt / maxKwh) * W);
    var w2 = Math.max(8, (r.kwhLed / maxKwh) * W);
    s += R(6, 22, w1, 32, 'f2', 8);
    s += X(10, 12, 'Antes: ' + num(r.kwhAnt, 1) + ' kWh/mês (' + brl(r.custoAnt) + ')', 'd', 'start');
    s += R(6, 84, w2, 32, 'f1', 8);
    s += X(10, 74, 'Com LED: ' + num(r.kwhLed, 1) + ' kWh/mês (' + brl(r.custoLed) + ')', '', 'start');
    fig(s, '480 144');
  }

  Kit.onCalc(function (d) {
    if (!d) return;
    if (d.mode === 'economia') drawEconomia(d.r);
    else drawAmbiente(d.r);
  });
})();
