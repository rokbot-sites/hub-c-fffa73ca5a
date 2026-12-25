/* 方向 B：横向路线图
   数据来自 ../data.js（window.FLOW_DATA），本文件只负责渲染与交互。 */
(function () {
  'use strict';

  var D = window.FLOW_DATA;
  var TABS = ['overview'].concat(D.milestones.map(function (m) { return m.id; }));
  var VALID = {};
  TABS.forEach(function (id) { VALID[id] = true; });

  var mainEl = document.getElementById('main');
  var routeEl = document.getElementById('route-nodes');
  var roadmapEl = document.getElementById('roadmap');
  var drawerEl = document.getElementById('drawer');
  var overlayEl = document.getElementById('overlay');
  var entryLink = document.getElementById('link-entry');
  var aLink = document.getElementById('link-a');
  var currentId = 'overview';
  var lastFocus = null;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var ICONS = {
    check: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>',
    dot: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="7"></circle><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"></circle></svg>',
    ring: '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="7"></circle></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>',
    close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>'
  };

  function totalsHTML(list, cls) {
    return '<dl class="totals' + (cls ? ' ' + cls : '') + '">' + list.map(function (t) {
      return '<div><dt>' + esc(t.label) + '</dt><dd>' + esc(t.value) +
        (t.note ? '<small>' + esc(t.note) + '</small>' : '') + '</dd></div>';
    }).join('') + '</dl>';
  }

  function plainTableHTML(table) {
    return '<div class="table-wrap" tabindex="0" role="region" aria-label="' + esc(table.aria) + '">' +
      '<table><thead><tr>' + table.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      table.rows.map(function (row) {
        return '<tr>' + row.map(function (cell, i) {
          return '<td>' + (i === 0 ? esc(cell) : esc(cell)) + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody><tfoot>' +
      table.foot.map(function (row) {
        return '<tr>' + row.map(function (cell) { return '<td>' + esc(cell) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tfoot></table></div>';
  }

  function trackWidths(item) {
    var nums = [];
    String(item.minutes).replace(/\d+/g, function (m) { nums.push(Number(m)); return m; });
    var max = Math.max.apply(null, nums.concat([1]));
    return item.bars.map(function (bar, i) {
      if (!bar.short) return 100;
      var v = nums[1] || max;
      return Math.max(1, Math.round(v / max * 1000) / 10);
    });
  }

  function overviewTrackHTML(track) {
    var weights = track.items.map(function (it) {
      var nums = [];
      String(it.minutes).replace(/\d+/g, function (m) { nums.push(Number(m)); return m; });
      return Math.max.apply(null, nums.concat([1]));
    });
    return '<div class="track" role="group" aria-label="' + esc(track.aria) + '" style="grid-template-columns:' +
      weights.map(function (w) { return w + 'fr'; }).join(' ') + '">' +
      track.items.map(function (it) {
        var widths = trackWidths(it);
        var bars = it.bars.map(function (bar, i) {
          var cls = 'bar' + (bar.who === 'zhang' ? ' z' : '') + (bar.short ? ' short' : '');
          return '<i class="' + cls + '" aria-hidden="true" style="width:' + widths[i] + '%"></i>';
        }).join('');
        return '<a class="track-item" href="' + esc(it.href) + '">' +
          '<span class="track-bars" aria-hidden="true">' + bars + '</span>' +
          '<b>' + esc(it.num) + '</b>' +
          '<span class="track-name">' + esc(it.name) + '</span>' +
          '<span class="track-min">' + esc(it.minutes) + '</span>' +
          '</a>';
      }).join('') + '</div>';
  }

  function overviewKeyHTML(key) {
    return '<div class="key">' + key.map(function (k) {
      var sw = k.who ? '<i class="' + esc(k.who) + '" aria-hidden="true"></i>' : '';
      return '<span>' + sw + esc(k.text) + '</span>';
    }).join('') + '</div>';
  }

  function overviewTableHTML(t) {
    return '<div class="table-wrap" tabindex="0" role="region" aria-label="' + esc(t.aria) + '">' +
      '<table><thead><tr>' + t.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      t.rows.map(function (r) {
        return '<tr>' +
          '<td><a href="' + esc(r.href) + '">' + esc(r.name) + '</a>' + esc(r.status) + '</td>' +
          '<td>' + esc(r.who) + '</td>' +
          '<td>' + esc(r.items) + '</td>' +
          '<td>' + esc(r.time) + (r.timeActual ? '<b>' + esc(r.timeActual) + '</b>' : '') + '</td>' +
          '<td>' + esc(r.cost) + (r.costActual ? '<b>' + esc(r.costActual) + '</b>' : '') + '</td>' +
          '</tr>';
      }).join('') + '</tbody><tfoot>' +
      t.foot.map(function (row) {
        return '<tr>' + row.map(function (cell) { return '<td>' + esc(cell) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tfoot></table></div>';
  }

  function renderOverview() {
    var o = D.overview;
    return '<section class="panel" id="' + esc(o.id) + '" role="tabpanel" aria-labelledby="tab-' + esc(o.id) + '">' +
      '<div class="panel-lead"><h2>' + esc(o.title) + '</h2><p class="lead">' + esc(o.lead) + '</p></div>' +
      totalsHTML(o.totals) +
      '<h3>' + esc(o.track.title) + '</h3>' +
      overviewTrackHTML(o.track) +
      overviewKeyHTML(o.key) +
      overviewTableHTML(o.table) +
      '<p class="soft">' + esc(o.soft) + '</p>' +
      '<h3 class="gap">' + esc(o.rules.title) + '</h3>' +
      '<ul>' + o.rules.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<h3 class="gap">' + esc(o.agreed.title) + '</h3>' +
      '<ol class="agreed-list">' + o.agreed.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' +
      '</section>';
  }

  function itemCardHTML(item) {
    var who = item.who.map(function (w) {
      return '<span class="who ' + esc(w.cls) + '">' + esc(w.name) + '</span>';
    }).join('');
    var bullets = item.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('');
    var meta = item.meta.map(function (m) {
      return '<div><dt>' + esc(m.label) + '</dt><dd>' + esc(m.value) + '</dd></div>';
    }).join('');
    var detail = '<ul>' + bullets + '</ul><dl class="meta">' + meta + '</dl>' +
      (item.set ? '<p class="set">' + item.set + '</p>' : '');
    return '<article class="item-card">' +
      '<button type="button" class="item-card-btn" aria-expanded="false" aria-controls="drawer" aria-haspopup="dialog">' +
      '<span class="item-title">' + esc(item.title) + '</span>' +
      '<span class="who-row">' + who + '</span>' +
      '<span class="card-num"><b>' + esc(item.minutes) + '</b><b>' + esc(item.cost) + '</b></span>' +
      '</button>' +
      '<div class="detail-src" hidden>' + detail + '</div>' +
      '</article>';
  }

  function renderMilestone(m) {
    var h = '<section class="panel" id="' + esc(m.id) + '" role="tabpanel" aria-labelledby="tab-' + esc(m.id) + '">' +
      '<div class="panel-lead"><h2>' + esc(m.title) + '</h2><p class="lead">' + esc(m.lead) + '</p></div>' +
      totalsHTML(m.totals);
    if (m.progress) h += '<p class="done">' + m.progress + '</p>';
    if (m.extra && m.extra.length) {
      m.extra.forEach(function (x) { h += '<p class="extra">' + esc(x) + '</p>'; });
    }
    if (m.actual) {
      h += '<h3>' + esc(m.actual.title) + '</h3>' +
        totalsHTML(m.actual.totals, 'actual-totals') +
        plainTableHTML(m.actual.table) +
        '<p class="soft">' + esc(m.actual.soft) + '</p>';
    }
    var p = m.plan;
    /* 源快照只有带“实际花了多少”的 m1、m2 印了“开工前的预计”小标题；
       m3～m5 直接从进度进入泳道/卡片，按源快照不添这一行，避免比对时多出文字。 */
    if (m.actual && p.title) h += '<h3>' + esc(p.title) + '</h3>';
    var groups = p.groups || [];
    h += '<div class="lanes' + (groups.length > 1 ? ' two' : '') + '">';
    groups.forEach(function (g) {
      h += '<section class="lane-group">';
      if (g.lane) {
        h += '<div class="lane-head"><h3>' + esc(g.lane.title) + '</h3><p>' + esc(g.lane.desc) + '</p></div>';
      }
      h += '<div class="cards">' + g.items.map(itemCardHTML).join('') + '</div></section>';
    });
    h += '</div>';
    h += '<div class="sum">' + p.sum.map(function (s) {
      return '<div class="sum-row' + (s.total ? ' total' : '') + '"><span>' + esc(s.label) + '</span><span>' +
        esc(s.time) + '</span><span>' + esc(s.cost) + '</span></div>';
    }).join('') + '</div>';
    (p.softs || []).forEach(function (x) { h += '<p class="soft">' + esc(x) + '</p>'; });
    if (m.acceptance) {
      h += '<h3 class="gap">' + esc(m.acceptance.title) + '</h3>' +
        '<ol class="acc">' + m.acceptance.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    }
    h += '</section>';
    return h;
  }

  function statusLabel(raw) {
    var s = String(raw || '').replace(/[（）()]/g, '');
    return s || '未开始';
  }

  function renderRoute() {
    var rows = {};
    D.overview.table.rows.forEach(function (r) { rows[String(r.href).replace('#', '')] = r; });
    routeEl.innerHTML = D.milestones.map(function (m, i) {
      var tab = D.overview.track.items[i] || {};
      var rawStatus = rows[m.id] ? rows[m.id].status : '';
      var label = statusLabel(rawStatus);
      var cls, icon;
      if (label === '已完成') { cls = 'done'; icon = ICONS.check; }
      else if (label === '进行中') { cls = 'doing'; icon = ICONS.dot; }
      else { cls = 'todo'; icon = ICONS.ring; }
      return '<a class="route-node is-' + cls + '" id="tab-' + esc(m.id) + '" href="#' + esc(m.id) + '" role="tab" ' +
        'aria-controls="' + esc(m.id) + '" aria-selected="false" tabindex="-1">' +
        '<span class="node-top"><span class="node-num" aria-hidden="true">' + esc(tab.num || (i + 1)) + '</span>' +
        '<span class="node-name">' + esc(tab.name || m.tab.replace(/^\d+\.\s*/, '')) + '</span></span>' +
        '<span class="node-status st-' + cls + '">' + icon + '<span>' + esc(label) + '</span></span>' +
        '</a>';
    }).join('');
  }

  function mount() {
    document.getElementById('header-state').textContent = D.header.state;
    document.getElementById('header-title').textContent = D.header.title;
    document.getElementById('footer').innerHTML = '<p>' + esc(D.footer) + '</p>';
    renderRoute();
    var html = renderOverview();
    D.milestones.forEach(function (m) { html += renderMilestone(m); });
    mainEl.innerHTML = html;
  }

  function setSelected(id) {
    var tabs = roadmapEl.querySelectorAll('[role="tab"]');
    Array.prototype.forEach.call(tabs, function (t) {
      var on = t.id === 'tab-' + id;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    var panels = mainEl.querySelectorAll('.panel');
    Array.prototype.forEach.call(panels, function (p) { p.hidden = p.id !== id; });
  }

  function show(id, focusTab) {
    if (!VALID[id]) id = 'overview';
    if (!drawerEl.hidden) closeDrawer(false);
    currentId = id;
    setSelected(id);
    entryLink.setAttribute('href', '../index.html#' + id);
    aLink.setAttribute('href', '../a/index.html#' + id);
    if (focusTab) {
      var tab = document.getElementById('tab-' + id);
      if (tab) tab.focus({ preventScroll: true });
    }
  }

  function navigate(id, focusTab) {
    if (!VALID[id]) id = 'overview';
    var hash = '#' + id;
    if (location.hash !== hash) history.pushState(null, '', hash);
    show(id, focusTab);
  }

  function openDrawer(btn) {
    var card = btn.closest('.item-card');
    var detail = card ? card.querySelector('.detail-src') : null;
    if (!detail) return;
    drawerEl.innerHTML = '';
    var head = document.createElement('div');
    head.className = 'drawer-head';
    var left = document.createElement('div');
    left.className = 'drawer-head-main';
    var title = document.createElement('h2');
    title.className = 'drawer-title';
    var titleText = btn.querySelector('.item-title');
    title.textContent = titleText ? titleText.textContent : '';
    left.appendChild(title);
    var who = btn.querySelector('.who-row');
    if (who) left.appendChild(who.cloneNode(true));
    var num = btn.querySelector('.card-num');
    if (num) {
      var dn = document.createElement('div');
      dn.className = 'drawer-num';
      dn.innerHTML = num.innerHTML;
      left.appendChild(dn);
    }
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'drawer-close';
    close.setAttribute('aria-label', '关闭详情');
    close.innerHTML = ICONS.close;
    head.appendChild(left);
    head.appendChild(close);
    var body = document.createElement('div');
    body.className = 'drawer-body';
    body.innerHTML = detail.innerHTML;
    drawerEl.appendChild(head);
    drawerEl.appendChild(body);
    overlayEl.hidden = false;
    drawerEl.hidden = false;
    document.body.classList.add('drawer-open');
    btn.setAttribute('aria-expanded', 'true');
    lastFocus = btn;
    close.focus();
  }

  function closeDrawer(restoreFocus) {
    var openBtn = mainEl.querySelector('.item-card-btn[aria-expanded="true"]');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    overlayEl.hidden = true;
    drawerEl.hidden = true;
    drawerEl.innerHTML = '';
    document.body.classList.remove('drawer-open');
    if (restoreFocus && lastFocus && document.body.contains(lastFocus)) {
      lastFocus.focus({ preventScroll: true });
    }
    lastFocus = null;
  }

  function onDocClick(e) {
    var close = e.target.closest ? e.target.closest('.drawer-close') : null;
    if (close) { e.preventDefault(); closeDrawer(true); return; }
    var cardBtn = e.target.closest ? e.target.closest('.item-card-btn') : null;
    if (cardBtn) { openDrawer(cardBtn); return; }
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(a.hash.slice(1), false);
  }

  function onDocKey(e) {
    if (e.key === 'Escape' && !drawerEl.hidden) {
      e.preventDefault();
      closeDrawer(true);
      return;
    }
    if (!drawerEl.hidden) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    var keyMap = { ArrowRight: 1, ArrowLeft: -1 };
    var cur = TABS.indexOf(currentId);
    var next = null;
    if (e.key in keyMap) next = (cur + keyMap[e.key] + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next === null) return;
    e.preventDefault();
    navigate(TABS[next], true);
  }

  mount();
  document.addEventListener('click', onDocClick);
  document.addEventListener('keydown', onDocKey);
  overlayEl.addEventListener('click', function () { closeDrawer(true); });
  window.addEventListener('popstate', function () { show(location.hash.slice(1), false); });
  show(location.hash.slice(1), false);
})();
