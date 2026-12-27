/* 左侧导航的状态页。所有内容来自 data.js（window.FLOW_DATA）。 */
(function () {
  'use strict';
  var D = window.FLOW_DATA;
  if (!D) { return; }

  var ICON = {
    check: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M6 10.4l2.7 2.7L14 7.4"/></svg>',
    play: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M8 6.4l6 3.6-6 3.6z" fill="currentColor" stroke="none"/></svg>',
    circle: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="8"/></svg>',
    info: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 9v5"/><circle cx="10" cy="6.2" r="1" fill="currentColor" stroke="none"/></svg>',
    brand: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5h12M4 10h12M4 15h8"/></svg>'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function rich(s) { return s == null ? '' : String(s); }

  function tagHtml(text) {
    var k = text === '已完成' ? { cls: 'ok', icon: ICON.check }
      : text === '正在做' ? { cls: 'doing', icon: ICON.play }
      : text === '等主公' ? { cls: 'doing', icon: ICON.info }
      : { cls: 'todo', icon: ICON.circle };
    k.text = text;
    k.html = '<span class="nav-status ' + k.cls + '">' + k.icon + esc(text) + '</span>';
    return k;
  }

  function totalsHtml(list) {
    return '<dl class="totals">' + list.map(function (t) {
      return '<div class="total-card"><dt>' + esc(t.label) + '</dt><dd>' + esc(t.value) +
        (t.note ? '<small>' + esc(t.note) + '</small>' : '') + '</dd></div>';
    }).join('') + '</dl>';
  }

  function cellsHtml(head, cells) {
    return cells.map(function (c, i) {
      return '<td data-label="' + esc(head[i]) + '"' + (c === '' ? ' class="empty"' : '') + '>' + c + '</td>';
    }).join('');
  }

  function minutesOf(text) {
    var m = String(text || '').match(/([0-9.]+)\s*分钟/);
    return m ? parseFloat(m[1]) : 0;
  }

  // “到目前…”“…（不含…）”在表里分两行写
  function breakLead(text) { return esc(text).replace(/^到目前 ?/, '到目前 <br>').replace('（', '<br>（'); }

  function overviewHtml(o, steps) {
    var head = ['步骤', '谁做', '状态', '预计用时', '实际用时', '预计金额', '实际金额'];
    var maxMin = 1;
    steps.forEach(function (s) { maxMin = Math.max(maxMin, minutesOf(s.estTime), minutesOf(s.actTime)); });
    function timeCell(text, kind) {
      var min = minutesOf(text);
      return esc(text) + (min ? '<span class="cmp"><span class="cmp-bar ' + kind + '" style="width:' + Math.max(3, Math.round(min / maxMin * 100)) + '%"></span></span>' : '');
    }
    var rows = steps.map(function (s) {
      return '<tr>' + cellsHtml(head, [
        '<a href="#' + esc(s.id) + '">' + esc(s.num + '. ' + s.name) + '</a>',
        esc(s.who),
        tagHtml(s.status).html,
        timeCell(s.estTime, 'est'),
        '<b>' + timeCell(s.actTime, 'act') + '</b>',
        esc(s.estCost),
        '<b>' + esc(s.actCost) + '</b>'
      ]) + '</tr>';
    }).join('');
    var table = '<div class="scroll ov" tabindex="0" role="region" aria-label="八个步骤总览表"><table>' +
      '<thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '<tfoot><tr>' + cellsHtml(head, o.foot.map(breakLead)) + '</tr></tfoot></table></div>';

    // 色条长短按预计用时；太短的步骤保留最小宽度，好放下文字
    var trackMax = Math.max.apply(null, steps.map(function (s) { return minutesOf(s.estTime) || 1; }));
    var cols = steps.map(function (s) { return 'minmax(80px,' + (minutesOf(s.estTime) || 1) + 'fr)'; }).join(' ');
    var track = '<nav class="track" aria-label="八个步骤的时间安排" style="--cols:' + cols + '">' + steps.map(function (s) {
      var min = minutesOf(s.estTime) || 1;
      return '<a href="#' + esc(s.id) + '" style="--w:' + Math.max(3, Math.round(min / trackMax * 100)) + '%">' +
        '<div class="bar ' + esc(s.cls) + '"></div><b>' + esc(s.num) + '</b>' + esc(s.name) +
        '<span>预计 ' + esc(s.estTime.replace('约 ', '')) + '</span>' +
        (minutesOf(s.actTime) ? '<strong>实际 ' + esc(s.actTime) + '</strong>' : '') + '</a>';
    }).join('') + '</nav>';
    var key = '<div class="key"><span><i class="han"></i>韩信做</span><span><i class="zhang"></i>张良做</span>' +
      '<span><i class="xiao"></i>萧何做</span><span>色条越长，预计用时越久</span></div>';

    return '<h2>' + esc(o.title) + '</h2>' +
      '<p class="lead">' + esc(o.lead) + '</p>' +
      totalsHtml(o.totals) +
      '<div class="done todo-box"><h3>' + esc(o.todo.title) + '</h3><ol>' +
        o.todo.items.map(function (li) { return '<li>' + esc(li) + '</li>'; }).join('') + '</ol></div>' +
      '<h3 class="gap">时间怎么排</h3>' + track + key + table +
      '<p class="soft">' + esc(o.soft) + '</p>';
  }

  function stepHtml(s) {
    return '<h2>第 ' + esc(s.num) + ' 步：' + esc(s.name) + ' ' + tagHtml(s.status).html + '</h2>' +
      '<p class="lead">' + esc(s.what) + '</p>' +
      totalsHtml([
        { label: '预计用时', value: s.estTime },
        { label: '实际用时', value: s.actTime },
        { label: '预计金额', value: s.estCost },
        { label: '实际金额', value: s.actCost }
      ]) +
      '<p class="done">' + esc(s.note) + '</p>' +
      '<p>谁做：<span class="who ' + esc(s.cls) + '">' + esc(s.who) + '</span></p>' +
      '<p>拿不准问：' + esc(s.ask) + '</p>' +
      '<h3 class="gap">交了什么文件</h3>' +
      (s.files.length
        ? '<ul>' + s.files.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>'
        : '<p>' + (s.status === '已完成' ? '暂无' : '做完再填') + '</p>');
  }

  // ===== 构建页面 =====
  var tabs = [{ id: 'overview', label: D.overview.tab }].concat(D.steps.map(function (s) {
    return { id: s.id, label: s.tab, status: s.status };
  }));

  var navHtml = tabs.map(function (t) {
    var st = t.id === 'overview' ? null : tagHtml(t.status);
    return '<a class="nav-item" href="#' + esc(t.id) + '" data-tab="' + esc(t.id) + '" data-ui>' +
      '<span class="nav-icon">' + (st ? st.icon : ICON.brand) + '</span>' +
      '<span class="nav-label">' + esc(t.label) + '</span>' +
      (st ? '<span class="nav-status ' + st.cls + '">' + esc(st.text) + '</span>' : '') +
    '</a>';
  }).join('');

  var sidebar = '<aside class="sidebar" aria-label="步骤导航">' +
    '<div class="brand" data-ui><span class="brand-mark">' + ICON.brand + '</span><span class="brand-text">看板开发状态</span></div>' +
    '<div class="side-pill" data-ui>' + tagHtml(D.header.pill).html + '</div>' +
    '<nav class="nav" aria-label="标签页">' + navHtml + '</nav>' +
  '</aside>';

  function panel(id, label, html) {
    return '<section class="panel" id="panel-' + esc(id) + '" data-tab="' + esc(id) + '" role="tabpanel" aria-label="' + esc(label) + '">' + html + '</section>';
  }
  var panels = panel('overview', D.overview.tab, overviewHtml(D.overview, D.steps)) +
    D.steps.map(function (s) { return panel(s.id, s.tab, stepHtml(s)); }).join('');

  var main = '<div class="main"><div class="main-inner">' +
    '<header class="topbar"><h1>' + esc(D.header.title) + '</h1>' +
      '<div class="state-banner">' + ICON.info + '<span>' + esc(D.header.now) + esc(D.header.updated) + '</span></div>' +
    '</header>' +
    '<main>' + panels + '</main>' +
    '<footer class="footer">' + esc(D.footer) + '</footer>' +
  '</div></div>';

  document.body.innerHTML = sidebar + main;

  // ===== 标签页切换与地址栏 =====
  var validIds = tabs.map(function (t) { return t.id; });
  function idFromHash() {
    var h = (location.hash || '').replace(/^#/, '');
    return validIds.indexOf(h) >= 0 ? h : 'overview';
  }
  function show(id, push) {
    if (validIds.indexOf(id) < 0) { id = 'overview'; }
    var panelsEls = document.querySelectorAll('.panel');
    for (var i = 0; i < panelsEls.length; i++) {
      panelsEls[i].classList.toggle('on', panelsEls[i].getAttribute('data-tab') === id);
    }
    var navEls = document.querySelectorAll('.nav-item');
    for (var j = 0; j < navEls.length; j++) {
      var on = navEls[j].getAttribute('data-tab') === id;
      if (on) { navEls[j].setAttribute('aria-current', 'page'); } else { navEls[j].removeAttribute('aria-current'); }
    }
    document.body.setAttribute('data-tab', id);
    if (push && location.hash !== '#' + id) {
      try { history.pushState(null, '', '#' + id); } catch (e) { location.hash = id; }
    }
    document.title = (tabs.filter(function (t) { return t.id === id; })[0] || tabs[0]).label + ' · ' + D.header.title;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
    e.preventDefault();
    var id = a.getAttribute('href').slice(1);
    if (location.hash !== '#' + id) { show(id, true); } else { show(id, false); }
  });

  window.addEventListener('popstate', function () { show(idFromHash(), false); });

  // 键盘切换：方向键 / Home / End
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') { return; }
    if (e.metaKey || e.ctrlKey || e.altKey) { return; }
    var cur = idFromHash();
    var idx = validIds.indexOf(cur);
    var next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { next = (idx + 1) % validIds.length; }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { next = (idx + validIds.length - 1) % validIds.length; }
    else if (e.key === 'Home') { next = 0; }
    else if (e.key === 'End') { next = validIds.length - 1; }
    if (next === null) { return; }
    e.preventDefault();
    var id = validIds[next];
    show(id, true);
    var target = document.querySelector('.nav-item[data-tab="' + id + '"]');
    if (target) { target.focus({ preventScroll: true }); }
  });

  // 初始化
  show(idFromHash(), false);
})();
