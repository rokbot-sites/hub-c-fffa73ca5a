/* 方向A：左侧导航的进度驾驶舱。所有内容来自 ../data.js（window.FLOW_DATA）。 */
(function () {
  'use strict';
  var D = window.FLOW_DATA;
  if (!D) { return; }

  var ICON = {
    check: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M6 10.4l2.7 2.7L14 7.4"/></svg>',
    play: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M8 6.4l6 3.6-6 3.6z" fill="currentColor" stroke="none"/></svg>',
    circle: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="8"/></svg>',
    info: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 9v5"/><circle cx="10" cy="6.2" r="1" fill="currentColor" stroke="none"/></svg>',
    chevron: '<svg class="item-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 7.5l5 5 5-5"/></svg>',
    brand: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5h12M4 10h12M4 15h8"/></svg>',
    back: '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 4L5 10l6 6"/></svg>',
    swap: '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h12l-3-3M16 13H4l3 3"/></svg>'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function rich(s) { return s == null ? '' : String(s); }

  function statusOf(id) {
    var row = D.overview.table.rows.filter(function (r) { return r.href === '#' + id; })[0];
    var s = row ? row.status : '';
    if (s.indexOf('已完成') >= 0) { return { cls: 'ok', text: '已完成', icon: ICON.check }; }
    if (s.indexOf('进行中') >= 0) { return { cls: 'doing', text: '进行中', icon: ICON.play }; }
    return { cls: 'todo', text: '未开始', icon: ICON.circle };
  }

  function totalsHtml(list) {
    return '<dl class="totals">' + list.map(function (t) {
      return '<div class="total-card"><dt>' + esc(t.label) + '</dt><dd>' + esc(t.value) +
        (t.note ? '<small>' + esc(t.note) + '</small>' : '') + '</dd></div>';
    }).join('') + '</dl>';
  }

  function tableHtml(t) {
    var head = '<thead><tr>' + t.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead>';
    var body = '<tbody>' + t.rows.map(function (r) {
      return '<tr>' + r.map(function (c) { return '<td>' + rich(c) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody>';
    var foot = '';
    if (t.foot && t.foot.length) {
      foot = '<tfoot>' + t.foot.map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td>' + rich(c) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tfoot>';
    }
    return '<div class="scroll" tabindex="0" role="region" aria-label="' + esc(t.aria || '') + '"><table>' + head + body + foot + '</table></div>';
  }

  function whoHtml(who) {
    return (who || []).map(function (w) {
      return '<span class="who ' + esc(w.cls) + '">' + esc(w.name) + '</span>';
    }).join('');
  }

  function itemHtml(it) {
    var detail = '<ul>' + it.bullets.map(function (b) { return '<li>' + rich(b) + '</li>'; }).join('') + '</ul>' +
      '<dl class="meta">' + it.meta.map(function (m) {
        return '<div><dt>' + esc(m.label) + '</dt><dd>' + esc(m.value) + '</dd></div>';
      }).join('') + '</dl>' +
      (it.set ? '<p class="set">' + rich(it.set) + '</p>' : '');
    return '<div class="item-row">' +
      '<div class="item-summary" role="button" tabindex="0" aria-expanded="false">' +
        '<span class="item-title">' + esc(it.title) + '</span>' +
        '<span class="item-who">' + whoHtml(it.who) + '</span>' +
        '<span class="item-min">' + esc(it.minutes) + '</span>' +
        '<span class="item-cost">' + esc(it.cost) + '</span>' +
        ICON.chevron +
      '</div>' +
      '<div class="item-detail" hidden>' + detail + '</div>' +
    '</div>';
  }

  function sumHtml(rows) {
    return '<div class="sum">' + rows.map(function (r) {
      return '<div class="sum-row' + (r.total ? ' tot' : '') + '"><span>' + esc(r.label) + '</span><span>' + esc(r.time) + '</span><span>' + esc(r.cost) + '</span></div>';
    }).join('') + '</div>';
  }

  function overviewHtml(o) {
    var maxMin = 0;
    o.table.rows.forEach(function (r) {
      var m = parseFloat(String(r.time).replace(/[^0-9.]/g, ''));
      if (m > maxMin) { maxMin = m; }
    });
    if (!maxMin) { maxMin = 1; }
    var rows = o.table.rows.map(function (r) {
      var est = parseFloat(String(r.time).replace(/[^0-9.]/g, '')) || 0;
      var act = parseFloat(String(r.timeActual).replace(/[^0-9.]/g, '')) || 0;
      var timeCell = '<div class="cmp">' +
        '<div class="cmp-line"><span class="cmp-bar est" style="width:' + Math.max(3, Math.round(est / maxMin * 100)) + '%"></span><span class="cmp-val">' + esc(r.time) + '</span></div>' +
        (r.timeActual ? '<div class="cmp-line"><span class="cmp-bar act" style="width:' + Math.max(3, Math.round(act / maxMin * 100)) + '%"></span><b class="cmp-val">' + esc(r.timeActual) + '</b></div>' : '') +
        '</div>';
      var costCell = esc(r.cost) + (r.costActual ? '<br><b>' + esc(r.costActual) + '</b>' : '');
      return '<tr>' +
        '<td><a href="' + esc(r.href) + '">' + esc(r.name) + '</a>' + esc(r.status) + '</td>' +
        '<td>' + esc(r.who) + '</td>' +
        '<td>' + esc(r.items) + '</td>' +
        '<td class="time-cell">' + timeCell + '</td>' +
        '<td>' + costCell + '</td>' +
      '</tr>';
    }).join('');
    var table = '<div class="scroll" tabindex="0" role="region" aria-label="' + esc(o.table.aria) + '"><table>' +
      '<thead><tr>' + o.table.head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '<tfoot>' + o.table.foot.map(function (row) {
        return '<tr>' + row.map(function (c) { return '<td>' + rich(c) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tfoot>' +
      '</table></div>';

    var track = '<nav class="track" aria-label="' + esc(o.track.aria) + '">' + o.track.items.map(function (it) {
      var bars = it.bars.map(function (b) {
        return '<div class="bar' + (b.who === 'zhang' ? ' z' : '') + (b.short ? ' short' : '') + '"></div>';
      }).join('');
      return '<a href="' + esc(it.href) + '">' + bars + '<b>' + esc(it.num) + '</b>' + esc(it.name) + '<br><span>' + esc(it.minutes) + '</span></a>';
    }).join('') + '</nav>';

    var key = '<div class="key">' + o.key.map(function (k) {
      return '<span>' + (k.who ? '<i class="' + esc(k.who) + '"></i>' : '') + esc(k.text) + '</span>';
    }).join('') + '</div>';

    return '<h2>' + esc(o.title) + '</h2>' +
      '<p class="lead">' + esc(o.lead) + '</p>' +
      totalsHtml(o.totals) +
      '<h3>' + esc(o.track.title) + '</h3>' +
      track + key + table +
      '<p class="soft">' + esc(o.soft) + '</p>' +
      '<h3 class="gap">' + esc(o.rules.title) + '</h3>' +
      '<ul>' + o.rules.items.map(function (li) { return '<li>' + rich(li) + '</li>'; }).join('') + '</ul>' +
      '<h3 class="gap">' + esc(o.agreed.title) + '</h3>' +
      '<ol>' + o.agreed.items.map(function (li) { return '<li>' + rich(li) + '</li>'; }).join('') + '</ol>';
  }

  function milestoneHtml(m) {
    var html = '<h2>' + esc(m.title) + '</h2>' +
      '<p class="lead">' + esc(m.lead) + '</p>' +
      totalsHtml(m.totals) +
      (m.progress ? '<p class="done">' + rich(m.progress) + '</p>' : '') +
      (m.extra || []).map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('');

    if (m.actual) {
      html += '<h3>' + esc(m.actual.title) + '</h3>' +
        totalsHtml(m.actual.totals) +
        tableHtml(m.actual.table) +
        '<p class="soft">' + esc(m.actual.soft) + '</p>';
    }

    var hasItems = m.plan.groups.some(function (g) { return g.items && g.items.length; });
    if (m.actual) { html += '<h3 class="gap">' + esc(m.plan.title) + '</h3>'; }
    if (hasItems) {
      html += '<div class="items-toolbar"><button class="btn-expand-all" type="button" data-ui>全部展开</button></div>';
    }
    m.plan.groups.forEach(function (g) {
      if (g.lane) {
        html += '<div class="lane"><h3>' + esc(g.lane.title) + '</h3><p>' + esc(g.lane.desc) + '</p></div>';
      }
      if (g.items && g.items.length) {
        html += '<div class="items">' + g.items.map(itemHtml).join('') + '</div>';
      }
    });
    if (m.plan.sum && m.plan.sum.length) { html += sumHtml(m.plan.sum); }
    (m.plan.softs || []).forEach(function (s) { html += '<p class="soft">' + esc(s) + '</p>'; });

    if (m.acceptance) {
      html += '<h3 class="gap">' + esc(m.acceptance.title) + '</h3>' +
        '<ol class="acc">' + m.acceptance.items.map(function (li) { return '<li>' + esc(li) + '</li>'; }).join('') + '</ol>';
    }
    return html;
  }

  // ===== 构建页面 =====
  var tabs = [{ id: 'overview', label: D.overview.tab }].concat(D.milestones.map(function (m) {
    return { id: m.id, label: m.tab };
  }));

  var navHtml = tabs.map(function (t) {
    var st = t.id === 'overview' ? null : statusOf(t.id);
    return '<a class="nav-item" href="#' + esc(t.id) + '" data-tab="' + esc(t.id) + '" data-ui>' +
      '<span class="nav-icon">' + (st ? st.icon : ICON.brand) + '</span>' +
      '<span class="nav-label">' + esc(t.label) + '</span>' +
      (st ? '<span class="nav-status ' + st.cls + '">' + esc(st.text) + '</span>' : '') +
    '</a>';
  }).join('');

  var sidebar = '<aside class="sidebar" aria-label="里程碑导航">' +
    '<div class="brand" data-ui><span class="brand-mark">' + ICON.brand + '</span><span class="brand-text">项目里程碑总览</span></div>' +
    '<div class="side-pill" data-ui><span class="nav-status doing">' + ICON.play + '进行中</span></div>' +
    '<nav class="nav" aria-label="标签页">' + navHtml + '</nav>' +
    '<div class="sidebar-foot">' +
      '<a class="side-link" id="link-entry" href="../index.html#overview" data-ui>' + ICON.back + '返回入口</a>' +
      '<a class="side-link" id="link-b" href="../b/index.html#overview" data-ui>' + ICON.swap + '切换到方向 B</a>' +
    '</div>' +
  '</aside>';

  var panels = '<section class="panel" id="panel-overview" data-tab="overview" role="tabpanel" aria-label="' + esc(D.overview.tab) + '">' + overviewHtml(D.overview) + '</section>' +
    D.milestones.map(function (m) {
      return '<section class="panel" id="panel-' + esc(m.id) + '" data-tab="' + esc(m.id) + '" role="tabpanel" aria-label="' + esc(m.tab) + '">' + milestoneHtml(m) + '</section>';
    }).join('');

  var main = '<div class="main"><div class="main-inner">' +
    '<header class="topbar"><h1>' + esc(D.header.title) + '</h1>' +
      '<div class="state-banner">' + ICON.info + '<span>' + esc(D.header.state) + '</span></div>' +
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
    var entry = document.getElementById('link-entry');
    var linkB = document.getElementById('link-b');
    if (entry) { entry.setAttribute('href', '../index.html#' + id); }
    if (linkB) { linkB.setAttribute('href', '../b/index.html#' + id); }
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

  // ===== 工作项展开 / 全部展开 =====
  function setRow(row, open) {
    var detail = row.querySelector('.item-detail');
    var btn = row.querySelector('.item-summary');
    row.classList.toggle('open', open);
    if (detail) { detail.hidden = !open; }
    if (btn) { btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
  }
  document.addEventListener('click', function (e) {
    var summary = e.target.closest ? e.target.closest('.item-summary') : null;
    if (summary) {
      var row = summary.closest('.item-row');
      setRow(row, !row.classList.contains('open'));
      return;
    }
    var allBtn = e.target.closest ? e.target.closest('.btn-expand-all') : null;
    if (allBtn) {
      var panel = allBtn.closest('.panel');
      var rows = panel ? panel.querySelectorAll('.item-row') : [];
      var anyClosed = false;
      for (var i = 0; i < rows.length; i++) { if (!rows[i].classList.contains('open')) { anyClosed = true; break; } }
      for (var k = 0; k < rows.length; k++) { setRow(rows[k], anyClosed); }
      allBtn.textContent = anyClosed ? '全部收起' : '全部展开';
    }
  });
  document.addEventListener('keydown', function (e) {
    var summary = e.target.closest ? e.target.closest('.item-summary') : null;
    if (summary && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      var row = summary.closest('.item-row');
      setRow(row, !row.classList.contains('open'));
    }
  });

  // 初始化
  show(idFromHash(), false);
})();
