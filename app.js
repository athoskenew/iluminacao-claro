/* Iluminação Clara 2.0.0 — Calculadora de lúmens, lâmpadas LED e economia. */
(function () {
  'use strict';

  var LED_INFO = {
    '560':  { w: 7,  nome: 'spot/lâmpada LED 7W', plural: 'spots/lâmpadas LED 7W' },
    '800':  { w: 9,  nome: 'lâmpada LED 9W',      plural: 'lâmpadas LED 9W' },
    '1050': { w: 12, nome: 'lâmpada LED 12W',     plural: 'lâmpadas LED 12W' },
    '1350': { w: 15, nome: 'lâmpada LED 15W',     plural: 'lâmpadas LED 15W' },
    '2400': { w: 24, nome: 'painel LED 24W',      plural: 'painéis LED 24W' }
  };

  var COR_SUG = {
    '100': '4.000–5.000 K (neutra)',
    '150': '2.700–3.000 K (quente)',
    '200': '3.000–4.000 K (quente/neutra)',
    '300': '4.000 K (branco neutro)',
    '500': '4.000–5.000 K (neutra/fria)'
  };

  var $ = function (id) { return document.getElementById(id); };
  var parse = function (el) {
    if (!el) return NaN;
    var v = String(el.value || '').trim().replace(/\./g, '').replace(',', '.');
    var n = parseFloat(v);
    return isFinite(n) ? n : NaN;
  };
  var fmt = function (n, d) {
    return n.toLocaleString('pt-BR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  };
  var brl = function (n) {
    return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  var tiles = function (arr) {
    return arr.map(function (t) {
      return '<div class="res-tile"><span>' + t[0] + '</span><strong>' + t[1] + '</strong></div>';
    }).join('');
  };

  var modoEl = $('modo');
  var pAmb = $('panel-ambiente');
  var pEco = $('panel-economia');
  var resMain = $('res-main');
  var resSub = $('res-sub');
  var resGrid = $('res-grid');
  var curMode = 'ambiente';

  function setMode(m) {
    curMode = m === 'economia' ? 'economia' : 'ambiente';
    pAmb.hidden = curMode !== 'ambiente';
    pEco.hidden = curMode !== 'economia';
    calc();
  }

  function calcAmbiente() {
    var larg = parse($('i-larg'));
    var comp = parse($('i-comp'));
    var luxStr = String($('i-amb').value || '150');
    var lux = parseInt(luxStr, 10) || 150;
    var lmKey = String($('i-led').value || '800');
    var lmUnit = parseInt(lmKey, 10) || 800;
    var info = LED_INFO[lmKey] || LED_INFO['800'];

    if (!(larg > 0) || !(comp > 0)) {
      resMain.textContent = '—';
      resSub.textContent = 'Informe a largura e o comprimento do ambiente em metros.';
      resGrid.innerHTML = '';
      Kit.show({ mode: 'ambiente', r: null });
      return;
    }

    var area = larg * comp;
    var lumens = Math.round(area * lux);
    var qtd = Math.max(1, Math.ceil(lumens / lmUnit));
    var wattsTotal = qtd * info.w;
    var lmEntregue = qtd * lmUnit;
    var cor = COR_SUG[luxStr] || '3.000–4.000 K';

    var labelQtd = qtd === 1 ? ('1 ' + info.nome) : (qtd + ' ' + info.plural);
    resMain.textContent = labelQtd;
    resSub.textContent = fmt(lumens, 0) + ' lm recomendados (' + fmt(lmEntregue, 0) + ' lm entregues) para ' + fmt(area, 1) + ' m².';
    resGrid.innerHTML = tiles([
      ['Área do ambiente', fmt(area, 1) + ' m²'],
      ['Fluxo luminoso ideal', fmt(lumens, 0) + ' lm (' + lux + ' lux)'],
      ['Potência total LED', wattsTotal + ' W (' + info.w + ' W cada)'],
      ['Cor recomendada', cor]
    ]);
    Kit.show({
      mode: 'ambiente',
      peek: labelQtd,
      r: { larg: larg, comp: comp, area: area, lux: lux, lumens: lumens, qtd: qtd, wattsTotal: wattsTotal }
    });
  }

  function calcEconomia() {
    var qtd = parse($('e-qtd'));
    var wAnt = parse($('e-ant'));
    var wLed = parse($('e-led'));
    var horas = parse($('e-horas'));
    var tarifa = parse($('e-tarifa'));

    if (!(qtd > 0) || !(wAnt > 0) || !(wLed > 0) || !(horas > 0) || !(tarifa > 0)) {
      resMain.textContent = '—';
      resSub.textContent = 'Preencha quantidade, potências, horas/dia e tarifa para ver a economia.';
      resGrid.innerHTML = '';
      Kit.show({ mode: 'economia', r: null });
      return;
    }

    var kwhAnt = (qtd * wAnt * horas * 30) / 1000;
    var kwhLed = (qtd * wLed * horas * 30) / 1000;
    var diffKwh = Math.max(0, kwhAnt - kwhLed);
    var custoAnt = kwhAnt * tarifa;
    var custoLed = kwhLed * tarifa;
    var ecoMes = Math.max(0, custoAnt - custoLed);
    var ecoAno = ecoMes * 12;
    var pct = kwhAnt > 0 ? Math.max(0, (diffKwh / kwhAnt) * 100) : 0;

    resMain.textContent = brl(ecoMes) + '/mês';
    resSub.textContent = 'Economia de ' + brl(ecoAno) + ' por ano (' + fmt(pct, 0) + '% menos energia na iluminação).';
    resGrid.innerHTML = tiles([
      ['Consumo antes', fmt(kwhAnt, 1) + ' kWh/mês'],
      ['Consumo com LED', fmt(kwhLed, 1) + ' kWh/mês'],
      ['Energia economizada', fmt(diffKwh, 1) + ' kWh/mês'],
      ['Custo mensal com LED', brl(custoLed) + '/mês']
    ]);
    Kit.show({
      mode: 'economia',
      peek: brl(ecoMes) + '/mês',
      r: { kwhAnt: kwhAnt, kwhLed: kwhLed, custoAnt: custoAnt, custoLed: custoLed, ecoMes: ecoMes }
    });
  }

  function calc() {
    if (curMode === 'economia') calcEconomia();
    else calcAmbiente();
  }

  function loadExample() {
    if (curMode === 'ambiente') {
      $('i-larg').value = '4';
      $('i-comp').value = '5';
      $('i-amb').value = '150';
      $('i-led').value = '800';
    } else {
      $('e-qtd').value = '10';
      $('e-ant').value = '60';
      $('e-led').value = '9';
      $('e-horas').value = '5';
      $('e-tarifa').value = '0,95';
    }
    calc();
  }

  function clearFields() {
    if (curMode === 'ambiente') {
      $('i-larg').value = '';
      $('i-comp').value = '';
    } else {
      $('e-qtd').value = '';
      $('e-ant').value = '';
      $('e-led').value = '';
      $('e-horas').value = '';
      $('e-tarifa').value = '';
    }
    calc();
  }

  if (modoEl) {
    modoEl.addEventListener('change', function (e) { setMode(e.target.value); });
    modoEl.addEventListener('ct-change', function (e) { setMode((e.detail && e.detail.value) || modoEl.value); });
  }
  ['i-larg', 'i-comp', 'i-amb', 'i-led', 'e-qtd', 'e-ant', 'e-led', 'e-horas', 'e-tarifa'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
    el.addEventListener('ct-change', calc);
  });
  $('btn-ex').addEventListener('click', loadExample);
  $('btn-limpar').addEventListener('click', clearFields);

  setTimeout(loadExample, 0);
})();
