/* 待办日历加图片 · 可点击原型（纯前端，无网络请求，图片只在本页内存里） */
(function () {
  'use strict';

  const MAX_IMAGES = 9;
  const MAX_SIZE = 10 * 1024 * 1024;
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const TODAY = '2026-12-29';

  // ---------- 自画示例图片（SVG data URL） ----------
  const DEMO_DEFS = {
    folder: { label: '橙色文件夹', bg: '#fde7c8', draw: '<path d="M62 82h44l10 12h60v72H62z" fill="#f59e0b"/><path d="M62 100h114v6H62z" fill="#fbbf24"/><rect x="92" y="126" width="56" height="7" rx="3.5" fill="#fff7ed"/>' },
    notebook: { label: '记事本', bg: '#dbeafe', draw: '<rect x="74" y="56" width="92" height="118" rx="8" fill="#3b82f6"/><rect x="86" y="66" width="70" height="98" rx="4" fill="#fff"/><path d="M98 86h46M98 102h46M98 118h30" stroke="#93c5fd" stroke-width="5" stroke-linecap="round"/><rect x="74" y="56" width="12" height="118" fill="#1d4ed8"/>' },
    pens: { label: '彩色笔', bg: '#ede9fe', draw: '<g transform="rotate(-14 120 120)"><rect x="88" y="48" width="16" height="120" rx="7" fill="#8b5cf6"/><path d="M88 168l8 20 8-20z" fill="#ddd6fe"/></g><g transform="rotate(6 120 120)"><rect x="112" y="52" width="16" height="120" rx="7" fill="#ec4899"/><path d="M112 172l8 20 8-20z" fill="#fbcfe8"/></g><g transform="rotate(22 120 120)"><rect x="138" y="60" width="16" height="114" rx="7" fill="#10b981"/><path d="M138 174l8 20 8-20z" fill="#a7f3d0"/></g>' },
    plant: { label: '阳台花盆', bg: '#dcfce7', draw: '<path d="M120 72c-28 8-42 30-38 58 24-2 40-18 38-58z" fill="#16a34a"/><path d="M120 72c28 6 44 28 40 58-24-4-40-20-40-58z" fill="#22c55e"/><path d="M120 76v54" stroke="#15803d" stroke-width="5"/><path d="M82 130h76l-10 48H92z" fill="#d97706"/><rect x="76" y="124" width="88" height="14" rx="6" fill="#f59e0b"/>' },
    bike: { label: '自行车', bg: '#e0f2fe', draw: '<circle cx="74" cy="150" r="30" fill="none" stroke="#334155" stroke-width="7"/><circle cx="166" cy="150" r="30" fill="none" stroke="#334155" stroke-width="7"/><path d="M74 150l34-52h40l18 52M108 98l28 52M134 98h48" fill="none" stroke="#0ea5e9" stroke-width="6" stroke-linecap="round"/><path d="M142 86h22" stroke="#334155" stroke-width="7" stroke-linecap="round"/><circle cx="108" cy="150" r="7" fill="#334155"/>' },
    bulb: { label: '新灯泡', bg: '#fef9c3', draw: '<circle cx="120" cy="104" r="40" fill="#facc15"/><rect x="104" y="140" width="32" height="26" rx="4" fill="#9ca3af"/><path d="M104 150h32M104 158h32" stroke="#e5e7eb" stroke-width="4"/><path d="M120 38v-14M78 52l-10-10M162 52l10-10M62 100H48M192 100h-14" stroke="#eab308" stroke-width="6" stroke-linecap="round"/>' },
    shampoo: { label: '洗发水', bg: '#fce7f3', draw: '<rect x="98" y="66" width="44" height="26" rx="6" fill="#be185d"/><path d="M108 92h24v22c18 8 26 24 26 44v28h-76v-28c0-20 8-36 26-44z" fill="#f472b6"/><rect x="94" y="132" width="52" height="34" rx="6" fill="#fff"/><path d="M104 146h32M104 156h22" stroke="#f9a8d4" stroke-width="4" stroke-linecap="round"/>' },
    cup: { label: '茶杯', bg: '#ffedd5', draw: '<path d="M74 104h88v50a24 24 0 0 1-24 24H98a24 24 0 0 1-24-24z" fill="#fb923c"/><path d="M162 112h14a18 18 0 0 1 0 36h-14" fill="none" stroke="#fb923c" stroke-width="9"/><path d="M104 86c-6-10 6-16 0-26M124 86c-6-10 6-16 0-26" fill="none" stroke="#fdba74" stroke-width="5" stroke-linecap="round"/>' },
    lamp: { label: '台灯', bg: '#f1f5f9', draw: '<rect x="84" y="164" width="72" height="12" rx="6" fill="#475569"/><path d="M120 164V96l44-30" fill="none" stroke="#64748b" stroke-width="7" stroke-linecap="round"/><path d="M140 44h50l14 38h-78z" fill="#0ea5e9"/><circle cx="164" cy="90" r="8" fill="#fde68a"/>' },
    box: { label: '收纳盒', bg: '#ecfeff', draw: '<rect x="66" y="92" width="108" height="76" rx="8" fill="#06b6d4"/><rect x="66" y="80" width="108" height="18" rx="5" fill="#0891b2"/><rect x="110" y="80" width="20" height="88" fill="#cffafe" opacity=".7"/><rect x="94" y="120" width="52" height="20" rx="4" fill="#fff"/>' },
    towel: { label: '毛巾', bg: '#f3e8ff', draw: '<rect x="66" y="86" width="108" height="80" rx="10" fill="#a855f7"/><rect x="66" y="128" width="108" height="10" fill="#e9d5ff"/><rect x="66" y="150" width="108" height="6" fill="#e9d5ff"/><rect x="66" y="96" width="108" height="6" fill="#e9d5ff"/>' },
    soap: { label: '香皂', bg: '#ffe4e6', draw: '<rect x="72" y="112" width="96" height="54" rx="22" fill="#fb7185"/><rect x="94" y="124" width="52" height="30" rx="12" fill="#ffe4e6"/><circle cx="160" cy="84" r="11" fill="#fecdd3"/><circle cx="140" cy="66" r="7" fill="#fecdd3"/><circle cx="176" cy="62" r="5" fill="#fecdd3"/>' },
  };
  const demoCache = {};
  function demoImage(key) {
    if (!demoCache[key]) {
      const d = DEMO_DEFS[key];
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">' +
        '<rect width="240" height="240" fill="' + d.bg + '"/>' + d.draw +
        '<text x="120" y="224" text-anchor="middle" font-size="16" fill="#334155" font-family="sans-serif">' + d.label + '</text></svg>';
      demoCache[key] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    return demoCache[key];
  }
  let imgUid = 0;
  function demoEntry(key) {
    return { id: 'img' + (++imgUid), name: DEMO_DEFS[key].label, url: demoImage(key), status: 'done' };
  }

  // ---------- 示例事项（全部自编） ----------
  let seq = 0;
  function nid() { seq += 1; return 'T-' + String(seq).padStart(3, '0'); }
  function makeItem(o) {
    return Object.assign({
      id: nid(), title: '', status: '待开始', date: '', next: '', details: '', people: [], tags: [],
      images: [], events: [], updated_at: '2026-12-29 16:30', completion_note: '', completed_at: ''
    }, o);
  }

  const items = [
    makeItem({ title: '买橙色文件夹', status: '进行中', date: '2026-12-30', next: '去楼下文具店看看有没有橙色的', details: '要 A4 两个孔的，顺手看看有没有配套的标签纸。', people: ['妈妈'], tags: ['采购'],
      images: [demoEntry('folder'), demoEntry('notebook'), demoEntry('pens')],
      events: ['2026-12-28 10:12 新建', '2026-12-29 09:30 编辑：加了 3 张图片'] }),
    makeItem({ title: '整理阳台花盆', status: '待开始', date: '2027-01-02', next: '把枯叶剪掉，再浇一次水', details: '周末天好的时候弄。', tags: ['家务'],
      images: [demoEntry('plant')], events: ['2026-12-27 15:20 新建'] }),
    makeItem({ title: '给自行车打气', status: '待确认', date: '2026-12-29', next: '找一下打气筒放在哪里', details: '后轮有点软。', tags: ['家务'], people: [], images: [], events: ['2026-12-26 18:05 新建'] }),
    makeItem({ title: '换厨房灯泡', status: '已完成', date: '2026-12-27', next: '', details: '已经换好，买的是暖白色的。', completed_at: '2026-12-27 19:40', completion_note: '换好了', tags: ['家务'], images: [], events: ['2026-12-27 19:40 完成'] }),
    makeItem({ title: '买新的洗发水', status: '待开始', date: '2027-01-05', next: '看看有没有小瓶装的', details: '参考一下现在用的牌子。', tags: ['采购'],
      images: [demoEntry('shampoo'), demoEntry('towel'), demoEntry('soap'), demoEntry('box'), demoEntry('cup'), demoEntry('lamp'), demoEntry('bulb'), demoEntry('folder'), demoEntry('notebook')],
      events: ['2026-12-29 11:00 新建：加了 9 张图片'] }),
    makeItem({ title: '把阳台的旧箱子整理一下', status: '已取消', date: '', next: '', details: '暂时不弄了。', tags: [], images: [], events: ['2026-12-25 09:00 取消'] }),
  ];

  // ---------- 全局状态 ----------
  let view = 'list';
  let listTab = 'open';
  let searchText = '';
  let calendarMonth = { y: 2026, m: 11 }; // 0-based: 2026 年 12 月
  let selectedDay = '2026-12-30';
  let detailId = null;
  let editingId = null;
  let lightbox = null; // { images, index }
  let statesOpen = false;
  let galleryRetry = 'failed'; // 看各种状态里的上传失败示例状态

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { t.hidden = true; }, 2200);
  }
  function statusClass(s) {
    return { '待开始': 'st-0', '进行中': 'st-1', '待确认': 'st-2', '已完成': 'st-3', '已取消': 'st-4' }[s] || 'st-0';
  }
  function tabOf(s) { return s === '已完成' ? 'done' : s === '已取消' ? 'cancel' : 'open'; }
  function fmtDate(d) {
    if (!d) return '';
    const p = d.split('-');
    return p.length === 3 ? p[1].replace(/^0/, '') + '-' + p[2].replace(/^0/, '') : d;
  }
  function fmtFull(d) { return d || ''; }

  // ---------- 图片列表（快速新增、编辑弹窗共用） ----------
  // ctx: { list: [] , render(), errorsEl, countEl }
  function showErrors(ctx, msgs) {
    ctx.errorsEl.innerHTML = msgs.map((m) => '<div class="error" data-testid="img-error">' + esc(m) + '</div>').join('');
  }
  function clearErrors(ctx) {
    ctx.errorsEl.innerHTML = '';
  }
  function retryEntry(ctx, entry) {
    entry.status = 'uploading';
    ctx.render();
    setTimeout(() => {
      entry.status = 'done';
      ctx.render();
    }, 700);
  }
  function deleteEntry(ctx, id) {
    ctx.list = ctx.list.filter((x) => x.id !== id);
    ctx.render();
  }
  function finishUploading(entry) {
    if (/失败|fail/i.test(entry.name || '')) entry.status = 'failed';
    else entry.status = 'done';
  }
  function handleFiles(ctx, fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    clearErrors(ctx);
    const msgs = [];
    let rejectedCount = 0;
    for (const f of files) {
      if (ctx.list.length >= MAX_IMAGES) {
        msgs.push('一条事项最多放 9 张图片，已经放满了。');
        break;
      }
      const type = (f.type || '').toLowerCase();
      if (ALLOWED_TYPES.indexOf(type) === -1) {
        const ext = (f.name || '').split('.').pop().toUpperCase();
        msgs.push('不支持这种图片格式' + (f.name ? '（' + f.name + '）' : '') + '，请用 JPG、PNG、WebP 或 GIF。');
        rejectedCount++;
        continue;
      }
      if (f.size > MAX_SIZE) {
        msgs.push('这张图超过 10 MB，请换一张小一点的' + (f.name ? '（' + f.name + '）' : '') + '。');
        rejectedCount++;
        continue;
      }
      const entry = { id: 'img' + (++imgUid), name: f.name || '粘贴的截图', url: '', status: 'uploading' };
      ctx.list.push(entry);
      const reader = new FileReader();
      reader.onload = () => {
        entry.url = String(reader.result || '');
        ctx.render();
        setTimeout(() => {
          finishUploading(entry);
          ctx.render();
        }, 800);
      };
      reader.onerror = () => {
        entry.status = 'failed';
        ctx.render();
      };
      reader.readAsDataURL(f);
    }
    ctx.render();
    if (msgs.length) showErrors(ctx, msgs);
  }
  function renderThumbsHtml(list, testid) {
    return list.map((im) => {
      if (im.status === 'uploading') {
        return '<div class="thumb uploading" data-testid="thumb-uploading"><span class="spinner"></span><span>上传中…</span>' +
          '<button type="button" class="thumb-del" data-del-img="' + esc(im.id) + '" aria-label="删掉这张图片">×</button></div>';
      }
      if (im.status === 'failed') {
        return '<div class="thumb failed" data-testid="thumb-failed"><span>上传失败</span>' +
          '<button type="button" class="thumb-retry" data-retry-img="' + esc(im.id) + '" data-testid="thumb-retry">重试</button>' +
          '<button type="button" class="thumb-del" data-del-img="' + esc(im.id) + '" aria-label="删掉这张图片">×</button></div>';
      }
      return '<div class="thumb" data-testid="' + (testid || 'thumb') + '"><img src="' + esc(im.url) + '" alt="' + esc(im.name || '图片') + '">' +
        '<button type="button" class="thumb-del" data-del-img="' + esc(im.id) + '" aria-label="删掉这张图片">×</button></div>';
    }).join('');
  }
  function bindAddArea(root, ctx, opts) {
    const pickBtn = $('[data-pick-btn]', root);
    const fileInput = $('[data-file-input]', root);
    const drop = $('[data-drop]', root);
    if (pickBtn && fileInput) {
      pickBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', () => {
        handleFiles(ctx, fileInput.files);
        fileInput.value = '';
      });
    }
    if (drop) {
      ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => {
        e.preventDefault(); e.stopPropagation();
        drop.classList.add('over');
      }));
      ['dragleave', 'dragend'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over')));
      drop.addEventListener('drop', (e) => {
        e.preventDefault(); e.stopPropagation();
        drop.classList.remove('over');
        handleFiles(ctx, e.dataTransfer && e.dataTransfer.files);
      });
    }
    if (opts && opts.onPasteHint) { /* 粘贴在全局处理 */ }
  }
  function makeThumbsEvents(container, ctx, rerenderThumbs) {
    container.addEventListener('click', (e) => {
      const del = e.target.closest('[data-del-img]');
      if (del) { deleteEntry(ctx, del.getAttribute('data-del-img')); return; }
      const rt = e.target.closest('[data-retry-img]');
      if (rt) {
        const entry = ctx.list.find((x) => x.id === rt.getAttribute('data-retry-img'));
        if (entry) retryEntry(ctx, entry);
      }
    });
  }

  // ---------- 快速新增 ----------
  const qa = {
    images: [],
    date: '',
    errorsEl: null,
    moreOpen: false,
  };
  let qaPasteTarget = null;

  function qaRender() {
    const thumbs = $('#qaThumbs');
    if (!thumbs) return;
    thumbs.innerHTML = renderThumbsHtml(qa.images, 'qa-thumb');
    const c = $('#qaImgCount');
    if (c) c.textContent = qa.images.length ? '已选 ' + qa.images.length + ' / 9 张' : '';
  }
  function initQuickAdd() {
    qa.errorsEl = $('#qaImgErrors');
    const qaCtx = {
      get list() { return qa.images; },
      set list(v) { qa.images = v; },
      render: qaRender,
      errorsEl: qa.errorsEl,
    };
    qa.ctx = qaCtx;
    const form = $('#quickAdd');
    const titleInput = $('#qaTitle');
    const countEl = $('#qaCount');
    titleInput.addEventListener('input', () => {
      const n = titleInput.value.length;
      countEl.hidden = n === 0;
      countEl.textContent = n + '/100';
      countEl.classList.toggle('over', n > 100);
      if (titleInput.value.trim()) $('#qaError').hidden = true;
    });
    $$('#quickAdd [data-qa-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = btn.getAttribute('data-qa-date');
        qa.date = qa.date === d ? '' : d;
        $$('#quickAdd [data-qa-date]').forEach((b) => b.classList.toggle('on', b.getAttribute('data-qa-date') === qa.date));
      });
    });
    $('#qaMore').addEventListener('click', () => {
      qa.moreOpen = !qa.moreOpen;
      $('#qaMorePanel').hidden = !qa.moreOpen;
      $('#qaMore').classList.toggle('on', qa.moreOpen);
      $('#qaMore').setAttribute('aria-expanded', String(qa.moreOpen));
    });
    const imgRoot = $('#quickAdd .img-add');
    // 保证有两个 testid 按钮能被测试找到
    const pick = $('#qaPickBtn');
    pick.setAttribute('data-pick-btn', '');
    const fi = $('#qaFile');
    fi.setAttribute('data-file-input', '');
    const drop = $('#qaDrop');
    drop.setAttribute('data-drop', '');
    bindAddArea(imgRoot, qaCtx);
    makeThumbsEvents($('#qaThumbs'), qaCtx);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = $('#qaError');
      const title = titleInput.value.trim();
      if (!title) {
        errEl.textContent = '请先填写标题' + (qa.images.length ? '（只加图片还不够）' : '');
        errEl.hidden = false;
        return;
      }
      if (qa.images.some((x) => x.status === 'uploading')) {
        errEl.textContent = '图片还在上传，请稍等…';
        errEl.hidden = false;
        return;
      }
      if (qa.images.some((x) => x.status === 'failed')) {
        errEl.textContent = '有图片上传失败，请点重试或删掉后再保存';
        errEl.hidden = false;
        return;
      }
      errEl.hidden = true;
      const dateMap = { '今天': TODAY, '明天': '2026-12-30', '下周': '2027-01-05' };
      const tags = ($('#qaTags').value || '').split(/[\s,，]+/).filter(Boolean);
      const people = ($('#qaPeople').value || '').split(/[\s,，]+/).filter(Boolean);
      const item = makeItem({
        title,
        status: $('#qaStatus').value,
        date: dateMap[qa.date] || '',
        next: $('#qaNext').value.trim(),
        details: $('#qaDetails').value.trim(),
        people, tags,
        images: qa.images.map((im) => ({ id: im.id, name: im.name, url: im.url, status: 'done' })),
        events: ['2026-12-29 16:40 新建' + (qa.images.length ? '：加了 ' + qa.images.length + ' 张图片' : '')],
        updated_at: '2026-12-29 16:40',
      });
      items.unshift(item);
      titleInput.value = '';
      countEl.hidden = true;
      $('#qaTags').value = '';
      $('#qaPeople').value = '';
      $('#qaNext').value = '';
      $('#qaDetails').value = '';
      $('#qaStatus').value = '待开始';
      qa.date = '';
      $$('#quickAdd [data-qa-date]').forEach((b) => b.classList.remove('on'));
      qa.images = [];
      clearErrors(qaCtx);
      qaRender();
      qa.moreOpen = false;
      $('#qaMorePanel').hidden = true;
      $('#qaMore').classList.remove('on');
      $('#qaMore').setAttribute('aria-expanded', 'false');
      listTab = 'open';
      renderAll();
      toast('已添加');
    });

    // 防止拖到页面其他地方时浏览器直接打开图片
    ['dragover', 'drop'].forEach((ev) => window.addEventListener(ev, (e) => { if (e.target.closest && e.target.closest('[data-drop]')) return; e.preventDefault(); }));
  }

  // ---------- 清单渲染 ----------
  function renderCardImages(it) {
    if (!it.images || !it.images.length) return '';
    const shown = it.images.slice(0, 3);
    return '<span class="card-imgs" data-testid="card-imgs-' + esc(it.id) + '">' +
      shown.map((im) => '<img class="card-thumb" src="' + esc(im.url) + '" alt="' + esc(im.name || '图片') + '" data-testid="card-thumb-' + esc(it.id) + '">').join('') +
      '<span class="card-img-n" data-testid="card-imgn-' + esc(it.id) + '" data-n="' + it.images.length + '">' + it.images.length + ' 张图</span></span>';
  }
  function renderItemCard(it) {
    const done = it.status === '已完成';
    const cancelled = it.status === '已取消';
    const checked = done || cancelled;
    return '<div class="item-row' + (done ? ' is-done' : '') + '" data-testid="row-' + esc(it.id) + '" data-status="' + esc(it.status) + '">' +
      '<button type="button" class="check' + (checked ? ' checked' : '') + (cancelled ? ' cancelled' : '') + '" data-toggle="' + esc(it.id) + '" aria-label="' + (checked ? '重新打开' : '标记完成') + '：' + esc(it.title) + '" title="' + (checked ? '重新打开' : '标记完成') + '"><span class="ring">' + (checked ? '✓' : '') + '</span></button>' +
      '<button type="button" class="item" data-open="' + esc(it.id) + '" data-testid="item-' + esc(it.id) + '">' +
      '<div class="item-head"><span class="item-title">' + esc(it.title) + '</span><span class="item-id">' + esc(it.id) + '</span></div>' +
      '<div class="item-meta">' +
      '<span class="st ' + statusClass(it.status) + '">' + esc(it.status) + '</span>' +
      (it.date ? '<span class="meta-date">' + esc(fmtDate(it.date)) + ' 09:00</span>' : '') +
      (it.people && it.people.length ? '<span class="meta-people">' + esc(it.people.join('、')) + '</span>' : '') +
      (it.tags && it.tags.length ? '<span class="tags">' + it.tags.map((t) => '<span class="tag">#' + esc(t) + '</span>').join('') + '</span>' : '') +
      renderCardImages(it) +
      '</div>' +
      (it.next ? '<div class="item-line"><b>下一步：</b>' + esc(it.next) + '</div>' : '') +
      '</button></div>';
  }
  function renderList() {
    const counts = { open: 0, done: 0, cancel: 0 };
    items.forEach((it) => { counts[tabOf(it.status)] += 1; });
    $('#nOpen').textContent = counts.open;
    $('#nDone').textContent = counts.done;
    $('#nCancel').textContent = counts.cancel;
    $$('.stabs [data-listtab]').forEach((b) => b.classList.toggle('on', b.getAttribute('data-listtab') === listTab));
    const q = searchText.trim().toLowerCase();
    const list = items.filter((it) => tabOf(it.status) === listTab)
      .filter((it) => !q || (it.title + ' ' + it.next + ' ' + it.details + ' ' + it.id).toLowerCase().includes(q));
    const body = $('#listBody');
    if (!list.length) {
      body.innerHTML = '<div class="empty" data-testid="empty-list">' + (q ? '没有找到符合「' + esc(searchText.trim()) + '」的事项' : '这一栏里还没有事项') + '</div>';
      return;
    }
    body.innerHTML = list.map(renderItemCard).join('');
  }

  // ---------- 清单交互 ----------
  function initListEvents() {
    const body = $('#listBody');
    body.addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-open]');
      if (openBtn) { openDetail(openBtn.getAttribute('data-open')); return; }
      const tg = e.target.closest('[data-toggle]');
      if (tg) {
        const it = items.find((x) => x.id === tg.getAttribute('data-toggle'));
        if (!it) return;
        if (it.status === '已完成' || it.status === '已取消') {
          it.status = '待开始'; it.completed_at = '';
          it.events.push('2026-12-29 16:45 重新打开');
          toast('已重新打开');
        } else {
          it.status = '已完成'; it.completed_at = '2026-12-29 16:45';
          it.events.push('2026-12-29 16:45 完成');
          toast('已标记完成');
        }
        renderAll();
      }
    });
    $$('.stabs [data-listtab]').forEach((b) => {
      b.addEventListener('click', () => { listTab = b.getAttribute('data-listtab'); renderList(); });
    });
    $('#searchInput').addEventListener('input', (e) => { searchText = e.target.value; renderList(); });
  }

  // ---------- 视图切换 ----------
  function setView(v) {
    view = v;
    $('#viewList').hidden = v !== 'list';
    $('#viewCalendar').hidden = v !== 'calendar';
    $('#topTitle').textContent = v === 'calendar' ? '日历' : '清单';
    $('#tabList').classList.toggle('on', v === 'list');
    $('#tabCal').classList.toggle('on', v === 'calendar');
    $('#sideList').classList.toggle('on', v === 'list');
    $('#sideCal').classList.toggle('on', v === 'calendar');
    if (v === 'calendar') renderCalendar();
  }
  function closeSide() {
    $('#side').classList.remove('open');
    $('#sideMask').hidden = true;
    $('#sideToggle').setAttribute('aria-expanded', 'false');
  }
  function initViewEvents() {
    $$('[data-view]').forEach((b) => b.addEventListener('click', () => { setView(b.getAttribute('data-view')); closeSide(); }));
    $('#sideToggle').addEventListener('click', () => {
      const open = $('#side').classList.toggle('open');
      $('#sideMask').hidden = !open;
      $('#sideToggle').setAttribute('aria-expanded', String(open));
    });
    $('#sideMask').addEventListener('click', closeSide);
    $('#tabStates').addEventListener('click', openStates);
    $('#calPrev').addEventListener('click', () => { calendarMonth.m -= 1; if (calendarMonth.m < 0) { calendarMonth.m = 11; calendarMonth.y -= 1; } renderCalendar(); });
    $('#calNext').addEventListener('click', () => { calendarMonth.m += 1; if (calendarMonth.m > 11) { calendarMonth.m = 0; calendarMonth.y += 1; } renderCalendar(); });
    $('#calToday').addEventListener('click', () => { calendarMonth = { y: 2026, m: 11 }; selectedDay = TODAY; renderCalendar(); });
  }

  // ---------- 日历视图（不加图片） ----------
  function renderCalendar() {
    const y = calendarMonth.y, m = calendarMonth.m;
    $('#calLabel').textContent = y + '年' + (m + 1) + '月';
    const first = new Date(y, m, 1);
    const startWeekday = first.getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const prevDays = new Date(y, m, 0).getDate();
    const wds = ['日', '一', '二', '三', '四', '五', '六'];
    let html = wds.map((w) => '<div class="wd">' + w + '</div>').join('');
    const total = 42;
    for (let i = 0; i < total; i++) {
      let day, cellY = y, cellM = m, other = false;
      if (i < startWeekday) { day = prevDays - startWeekday + 1 + i; cellM = m - 1; if (cellM < 0) { cellM = 11; cellY = y - 1; } other = true; }
      else if (i >= startWeekday + daysInMonth) { day = i - startWeekday - daysInMonth + 1; cellM = m + 1; if (cellM > 11) { cellM = 0; cellY = y + 1; } other = true; }
      else { day = i - startWeekday + 1; }
      const key = cellY + '-' + String(cellM + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      const evs = items.filter((it) => it.date === key);
      const cls = ['cell', other ? 'other' : '', key === TODAY ? 'today' : '', key === selectedDay ? 'sel' : ''].filter(Boolean).join(' ');
      html += '<button type="button" class="' + cls + '" data-day="' + key + '">' +
        '<span class="dnum">' + day + '</span>' +
        evs.slice(0, 2).map((it) => '<span class="ev' + (it.status === '已完成' ? ' done' : '') + '">' + esc(it.title) + '</span>').join('') +
        (evs.length > 2 ? '<span class="more">还有 ' + (evs.length - 2) + ' 条</span>' : '') +
        '</button>';
    }
    const monthEl = $('#calMonth');
    monthEl.innerHTML = html;
    monthEl.onclick = (e) => {
      const cell = e.target.closest('[data-day]');
      if (cell) { selectedDay = cell.getAttribute('data-day'); renderCalendar(); }
    };
    const dayItems = items.filter((it) => it.date === selectedDay);
    $('#calDayList').innerHTML = '<h3>' + selectedDay + '（' + dayItems.length + ' 条）</h3>' +
      (dayItems.length ? dayItems.map((it) =>
        '<button type="button" class="entry" data-open="' + esc(it.id) + '" data-testid="cal-entry">' +
        '<span class="time">09:00</span><span class="entry-title">' + esc(it.title) + '</span>' +
        '<span class="st ' + statusClass(it.status) + '">' + esc(it.status) + '</span>' +
        (it.details ? '<span class="entry-note">' + esc(it.details) + '</span>' : '') + '</button>').join('')
        : '<div class="muted">这一天没有事项</div>');
    $('#calDayList').onclick = (e) => {
      const b = e.target.closest('[data-open]');
      if (b) openDetail(b.getAttribute('data-open'));
    };
  }

  // ---------- 通用弹窗 ----------
  function closeModal() {
    detailId = null; editingId = null;
    $('#modalRoot').innerHTML = '';
    editCtx && clearErrors(editCtx);
  }

  // ---------- 详情 ----------
  function openDetail(id) {
    detailId = id;
    editingId = null;
    renderDetail();
  }
  function renderDetail() {
    const it = items.find((x) => x.id === detailId);
    if (!it) { closeModal(); return; }
    const imgHtml = it.images && it.images.length
      ? '<div class="detail-imgs" data-testid="detail-imgs">' + it.images.map((im, i) =>
          '<button type="button" class="detail-thumb" data-open-lightbox="' + i + '" data-testid="detail-thumb" aria-label="看大图：' + esc(im.name || '图片') + '"><img src="' + esc(im.url) + '" alt="' + esc(im.name || '图片') + '"></button>').join('') + '</div>'
      : '<span class="no-img" data-testid="detail-no-img">暂无图片</span>';
    const actions =
      '<button type="button" data-detail-edit>编辑</button>' +
      (it.status === '已完成' || it.status === '已取消'
        ? '<button type="button" data-detail-action="reopen">重新打开</button>'
        : '<button type="button" class="complete-btn" data-detail-action="complete">完成</button><button type="button" data-detail-action="cancelitem">取消事项</button>');
    $('#modalRoot').innerHTML =
      '<div class="modal-bg" data-modal-bg><div class="modal" role="dialog" aria-modal="true" aria-label="事项详情" data-testid="detail">' +
      '<div class="modal-head"><span class="item-id">' + esc(it.id) + '</span><h2 data-testid="detail-title">' + esc(it.title) + '</h2>' +
      '<button type="button" class="close" data-close-modal aria-label="关闭">×</button></div>' +
      '<div class="kv"><span>状态</span><span class="st ' + statusClass(it.status) + '" data-testid="detail-status">' + esc(it.status) + '</span></div>' +
      '<div class="kv detail-actions">' + actions + '</div>' +
      (it.completed_at ? '<div class="kv done-line" data-testid="detail-completed-at">完成时间：' + esc(it.completed_at) + '</div>' : '') +
      (it.completion_note ? '<div class="kv"><span>完成备注</span><div class="details">' + esc(it.completion_note) + '</div></div>' : '') +
      (it.tags && it.tags.length ? '<div class="kv"><span>标签</span><span class="tags">' + it.tags.map((t) => '<span class="tag">#' + esc(t) + '</span>').join('') + '</span></div>' : '') +
      '<div class="kv"><span>关键人</span><span>' + (it.people && it.people.length ? esc(it.people.join('、')) : '无（我自己做）') + '</span></div>' +
      '<div class="kv"><span>下一步</span><span data-testid="detail-next">' + (it.next ? esc(it.next) : '—') + '</span></div>' +
      '<div class="kv"><span>关键日期</span><span>' + (it.date ? esc(fmtFull(it.date)) + ' 09:00' : '—') + '</span></div>' +
      '<div class="kv"><span>备注</span><div class="details" data-testid="detail-details">' + (it.details ? esc(it.details) : '—') + '</div></div>' +
      '<div class="kv"><span>图片</span><div data-testid="detail-images">' + imgHtml + '</div></div>' +
      '<div class="kv"><span>更新</span><span>' + esc(it.updated_at) + '</span></div>' +
      '<div class="history"><div class="side-title">改动记录</div>' +
      (it.events && it.events.length ? '<ul>' + it.events.map((ev) => '<li>' + esc(ev) + '</li>').join('') + '</ul>' : '<div class="muted">暂无记录</div>') +
      '</div></div></div>';

    const bg = $('[data-modal-bg]', $('#modalRoot'));
    bg.addEventListener('click', (e) => {
      if (e.target === bg) closeModal();
      if (e.target.closest('[data-close-modal]')) closeModal();
      if (e.target.closest('[data-detail-edit]')) openEdit(it.id);
      const act = e.target.closest('[data-detail-action]');
      if (act) {
        const kind = act.getAttribute('data-detail-action');
        if (kind === 'complete') { it.status = '已完成'; it.completed_at = '2026-12-29 16:45'; it.events.push('2026-12-29 16:45 完成'); toast('已标记完成'); }
        if (kind === 'cancelitem') { it.status = '已取消'; it.events.push('2026-12-29 16:45 取消事项'); toast('已取消事项'); }
        if (kind === 'reopen') { it.status = '待开始'; it.completed_at = ''; it.events.push('2026-12-29 16:45 重新打开'); toast('已重新打开'); }
        renderDetail(); renderAll();
      }
      const lb = e.target.closest('[data-open-lightbox]');
      if (lb) { openLightbox(it.images, parseInt(lb.getAttribute('data-open-lightbox'), 10) || 0); }
    });
  }

  // ---------- 编辑弹窗 ----------
  let editCtx = null;
  function openEdit(id) {
    const it = items.find((x) => x.id === id);
    if (!it) return;
    detailId = null;
    editingId = id;
    const draft = {
      title: it.title,
      status: it.status,
      date: it.date,
      people: (it.people || []).join(' '),
      tags: (it.tags || []).join(' '),
      next: it.next,
      details: it.details,
      images: (it.images || []).map((im) => ({ id: 'e' + (++imgUid), srcId: im.id, name: im.name, url: im.url, status: 'done' })),
    };
    const errEl = $('#editErrorHelper');
    $('#modalRoot').innerHTML =
      '<div class="modal-bg top-layer" data-modal-bg><form class="modal edit-dialog" role="dialog" aria-modal="true" aria-label="编辑事项" data-testid="edit-dialog" novalidate>' +
      '<div class="modal-head"><span class="item-id">' + esc(it.id) + '</span><h2>编辑事项</h2>' +
      '<button type="button" class="close" data-close-modal aria-label="关闭">×</button></div>' +
      '<fieldset class="edit-fields">' +
      '<label>标题<input id="editTitle" value="' + esc(draft.title) + '" maxlength="100" data-testid="edit-title"></label>' +
      '<label class="inline">状态<select id="editStatus" data-testid="edit-status">' +
      ['待开始', '进行中', '待确认', '已完成', '已取消'].map((s) => '<option' + (s === draft.status ? ' selected' : '') + '>' + s + '</option>').join('') +
      '</select></label>' +
      '<div class="field-row"><label>关键日期<input type="date" id="editDate" value="' + esc(draft.date) + '"></label>' +
      '<label>关键人（空格隔开）<input id="editPeople" value="' + esc(draft.people) + '"></label></div>' +
      '<label>标签（空格隔开）<input id="editTags" value="' + esc(draft.tags) + '"></label>' +
      '<label>下一步<textarea id="editNext" rows="2" data-testid="edit-next">' + esc(draft.next) + '</textarea></label>' +
      '<label>备注<textarea id="editDetails" rows="4" data-testid="edit-details">' + esc(draft.details) + '</textarea></label>' +
      '<div class="img-field"><div class="picker-label">图片（最多 9 张，每张不超过 10 MB）</div>' +
      '<div class="img-add" data-testid="edit-img-add">' +
      '<div class="img-btns"><button type="button" class="img-add-btn" id="editPickBtn" data-pick-btn data-testid="edit-pick">添加图片</button>' +
      '<span class="img-hint" id="editImgCount"></span></div>' +
      '<input type="file" id="editFile" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden data-file-input data-testid="edit-file">' +
      '<div class="dropzone" id="editDrop" data-drop data-testid="edit-drop">把图片拖到这里</div>' +
      '<div class="img-errors" id="editImgErrors" role="alert" data-testid="edit-img-errors"></div>' +
      '<div class="thumbs" id="editThumbs" data-testid="edit-thumbs"></div>' +
      '</div></div>' +
      '</fieldset>' +
      '<div class="error" id="editError" role="alert" hidden data-testid="edit-error"></div>' +
      '<div class="dialog-actions">' +
      '<button type="button" data-close-modal data-testid="edit-cancel" id="editCancel">取消</button>' +
      '<button type="submit" class="primary" data-testid="edit-save" id="editSave">保存</button>' +
      '</div></form></div>';

    const form = $('[data-testid="edit-dialog"]', $('#modalRoot'));
    const editErrorsEl = $('#editImgErrors');
    const editRender = () => {
      $('#editThumbs').innerHTML = renderThumbsHtml(draft.images, 'edit-thumb');
      $('#editImgCount').textContent = draft.images.length ? '已选 ' + draft.images.length + ' / 9 张' : '';
    };
    editCtx = {
      get list() { return draft.images; },
      set list(v) { draft.images = v; },
      render: editRender,
      errorsEl: editErrorsEl,
    };
    bindAddArea($('[data-testid="edit-img-add"]', form), editCtx);
    makeThumbsEvents($('#editThumbs'), editCtx);

    // 取消/关闭：草稿直接丢掉，图片改动不生效
    form.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-modal]') || e.target.closest('#editCancel')) {
        e.preventDefault();
        closeModal();
        renderAll();
      }
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const err = $('#editError');
      const title = $('#editTitle').value.trim();
      if (!title) { err.textContent = '请先填写标题'; err.hidden = false; return; }
      if (draft.images.some((x) => x.status === 'uploading')) { err.textContent = '图片还在上传，请稍等…'; err.hidden = false; return; }
      if (draft.images.some((x) => x.status === 'failed')) { err.textContent = '有图片上传失败，请点重试或删掉后再保存'; err.hidden = false; return; }
      err.hidden = true;
      // 对比图片改动，写进改动记录
      const beforeIds = (it.images || []).map((x) => x.id);
      const after = draft.images.map((im) => ({ id: im.srcId || im.id, name: im.name, url: im.url, status: 'done' }));
      const afterKept = after.filter((x) => beforeIds.indexOf(x.id) !== -1).length;
      const removed = beforeIds.length - afterKept;
      const added = after.length - afterKept;
      const parts = [];
      if (added > 0) parts.push('加 ' + added + ' 张');
      if (removed > 0) parts.push('删 ' + removed + ' 张');
      it.title = title;
      it.status = $('#editStatus').value;
      it.date = $('#editDate').value;
      it.people = ($('#editPeople').value || '').split(/[\s,，]+/).filter(Boolean);
      it.tags = ($('#editTags').value || '').split(/[\s,，]+/).filter(Boolean);
      it.next = $('#editNext').value.trim();
      it.details = $('#editDetails').value.trim();
      it.images = after;
      it.updated_at = '2026-12-29 16:42';
      if (parts.length) it.events.push('2026-12-29 16:42 编辑图片：' + parts.join('、'));
      else it.events.push('2026-12-29 16:42 编辑');
      closeModal();
      renderAll();
      toast('已保存');
    });
    editRender();
    setTimeout(() => { const t = $('#editTitle'); t && t.focus(); }, 0);
  }

  // ---------- 看大图 ----------
  function openLightbox(images, index) {
    lightbox = { images: images.slice(), index: Math.max(0, Math.min(index || 0, images.length - 1)) };
    renderLightbox();
  }
  function closeLightbox() { lightbox = null; $('#lightboxRoot').innerHTML = ''; }
  function renderLightbox() {
    if (!lightbox) return;
    const imgs = lightbox.images;
    const i = lightbox.index;
    const im = imgs[i];
    $('#lightboxRoot').innerHTML =
      '<div class="lightbox" role="dialog" aria-modal="true" aria-label="看大图" data-testid="lightbox">' +
      '<div class="lb-top"><span class="lb-count" data-testid="lb-count">' + (i + 1) + ' / ' + imgs.length + '</span>' +
      '<button type="button" class="lb-close" data-lb-close aria-label="关闭大图" data-testid="lb-close">×</button></div>' +
      '<img class="big" src="' + esc(im.url) + '" alt="' + esc(im.name || '大图') + '" data-testid="lb-img">' +
      '<div class="lb-strip">' + imgs.map((x, j) => '<button type="button" class="' + (j === i ? 'on' : '') + '" data-lb-idx="' + j + '" aria-label="第 ' + (j + 1) + ' 张"><img src="' + esc(x.url) + '" alt=""></button>').join('') + '</div>' +
      '<div class="lb-ctrl"><button type="button" data-lb-prev data-testid="lb-prev">‹ 上一张</button>' +
      '<button type="button" data-lb-next data-testid="lb-next">下一张 ›</button></div>' +
      '</div>';
    // 等比放大或缩小到可用区域：不超过 90% 宽、70% 高（小图也会放大到占满可用区域）
    const big = $('#lightboxRoot img.big');
    const fitBig = () => {
      if (!big || !big.naturalWidth || !big.naturalHeight) return;
      const scale = Math.min((window.innerWidth * 0.9) / big.naturalWidth, (window.innerHeight * 0.7) / big.naturalHeight);
      big.style.width = Math.round(big.naturalWidth * scale) + 'px';
      big.style.height = Math.round(big.naturalHeight * scale) + 'px';
    };
    if (big) {
      big.addEventListener('load', fitBig);
      if (big.complete && big.naturalWidth) fitBig();
    }
    $('#lightboxRoot .lightbox').addEventListener('click', (e) => {
      if (e.target.closest('[data-lb-close]')) closeLightbox();
      else if (e.target.closest('[data-lb-prev]')) { lightbox.index = (lightbox.index - 1 + imgs.length) % imgs.length; renderLightbox(); }
      else if (e.target.closest('[data-lb-next]')) { lightbox.index = (lightbox.index + 1) % imgs.length; renderLightbox(); }
      else if (e.target.closest('[data-lb-idx]')) { lightbox.index = parseInt(e.target.closest('[data-lb-idx]').getAttribute('data-lb-idx'), 10); renderLightbox(); }
      else if (e.target.classList && e.target.classList.contains('lightbox')) closeLightbox();
    });
  }

  // ---------- 看各种状态（状态入口） ----------
  function openStates() {
    statesOpen = true;
    galleryRetry = 'failed';
    renderStates();
  }
  function renderStates() {
    if (!statesOpen) { $('#modalRoot').innerHTML = ''; return; }
    const one = demoImage('plant'), three = [demoImage('folder'), demoImage('notebook'), demoImage('pens')], maxNine = ['shampoo', 'towel', 'soap', 'box', 'cup', 'lamp', 'bulb', 'folder', 'notebook'].map(demoImage);
    const demoCard = (title, imgs) =>
      '<div class="demo-card"><button type="button" class="check" aria-hidden="true"><span class="ring"></span></button><div style="min-width:0">' +
      '<div class="item-head"><span class="item-title">' + esc(title) + '</span></div>' +
      '<div class="item-meta"><span class="st st-1">进行中</span><span>12-30 09:00</span>' +
      (imgs.length ? '<span class="card-imgs">' + imgs.slice(0, 3).map((u) => '<img class="card-thumb" src="' + u + '" alt="">').join('') + '<span class="card-img-n">' + imgs.length + ' 张图</span></span>' : '') +
      '</div></div></div>';
    const failedHtml = galleryRetry === 'failed'
      ? '<div class="thumb failed" data-testid="state-failed-tile"><span>上传失败</span><button type="button" class="thumb-retry" id="stateRetryBtn" data-testid="state-retry">重试</button></div><span class="state-note">提示白话：“上传失败了，点重试再传一次。”</span>'
      : galleryRetry === 'uploading'
        ? '<div class="thumb uploading" data-testid="state-uploading-tile"><span class="spinner"></span><span>上传中…</span></div><span class="state-note">正在重新上传…</span>'
        : '<div class="thumb" data-testid="state-retried-tile"><img src="' + esc(demoImage('cup')) + '" alt="重试成功的图片"></div><span class="state-note">重试成功，这张图已经加上了。</span>';

    $('#modalRoot').innerHTML =
      '<div class="modal-bg top-layer" data-modal-bg><div class="modal states-dialog" role="dialog" aria-modal="true" aria-label="看各种状态" data-testid="states-dialog">' +
      '<div class="modal-head"><h2>看各种状态（图片功能）</h2><button type="button" class="close" data-close-modal aria-label="关闭" data-testid="states-close">×</button></div>' +
      '<div class="state-sec" data-testid="state-none"><h3>没有图</h3><div class="desc">清单卡片保持原样，不出现缩略图；详情里图片一栏显示“暂无图片”。</div>' + demoCard('给自行车打气', []) + '<div class="state-note">详情图片一栏：暂无图片</div></div>' +
      '<div class="state-sec" data-testid="state-one"><h3>1 张图</h3><div class="desc">卡片上显示 1 张小缩略图，后面写“1 张图”。</div>' + demoCard('整理阳台花盆', [one]) + '</div>' +
      '<div class="state-sec" data-testid="state-multi"><h3>多张图（3 张 / 最多 9 张）</h3><div class="desc">卡片上最多显示 3 张小缩略图，后面的张数写总数；详情里 9 张全部显示。</div>' + demoCard('买橙色文件夹', three) + '<div class="state-note">满 9 张时：</div>' + demoCard('买新的洗发水', maxNine) + '</div>' +
      '<div class="state-sec" data-testid="state-uploading"><h3>上传中</h3><div class="desc">图片放进去以后先转圈，显示“上传中…”。</div><div class="state-thumbs"><div class="thumb uploading"><span class="spinner"></span><span>上传中…</span></div><span class="state-note">（原型用 0.8 秒模拟上传）</span></div></div>' +
      '<div class="state-sec" data-testid="state-failed"><h3>上传失败可重试</h3><div class="desc">上传失败时显示红框和“重试”按钮，点一下重新上传。</div><div class="state-thumbs" id="stateFailedArea" data-testid="state-failed-area">' + failedHtml + '</div></div>' +
      '<div class="state-sec" data-testid="state-errors"><h3>超过张数 / 超过大小 / 格式不支持</h3><div class="desc">下面三条是点添加图片、拖图或粘贴图时弹出的白话提示。</div>' +
      '<div class="img-errors">' +
      '<div class="error" data-testid="state-error-max">一条事项最多放 9 张图片，已经放满了。</div>' +
      '<div class="error" data-testid="state-error-size">这张图超过 10 MB，请换一张小一点的。</div>' +
      '<div class="error" data-testid="state-error-type">不支持这种图片格式（document.pdf），请用 JPG、PNG、WebP 或 GIF。</div>' +
      '</div></div>' +
      '</div></div>';

    const bg = $('[data-modal-bg]', $('#modalRoot'));
    bg.addEventListener('click', (e) => {
      if (e.target === bg || e.target.closest('[data-close-modal]')) { statesOpen = false; $('#modalRoot').innerHTML = ''; return; }
      if (e.target.closest('#stateRetryBtn')) {
        galleryRetry = 'uploading';
        renderStates();
        setTimeout(() => { galleryRetry = 'done'; if (statesOpen) renderStates(); }, 700);
      }
    });
  }

  // ---------- 粘贴截图（全局） ----------
  function initPaste() {
    document.addEventListener('paste', (e) => {
      const cd = e.clipboardData;
      if (!cd) return;
      const files = [];
      for (const item of Array.from(cd.items || [])) {
        if (item.kind === 'file') {
          const f = item.getAsFile();
          if (f) files.push(f);
        }
      }
      if (!files.length) return;
      if (editingId) {
        e.preventDefault();
        if (editCtx) handleFiles(editCtx, files);
        return;
      }
      if (detailId || statesOpen || lightbox) return; // 弹窗或大图开着时不接收粘贴
      // 快速新增：没展开也自动展开，方便直接粘贴
      if (!qa.moreOpen) {
        qa.moreOpen = true;
        $('#qaMorePanel').hidden = false;
        $('#qaMore').classList.add('on');
        $('#qaMore').setAttribute('aria-expanded', 'true');
      }
      e.preventDefault();
      handleFiles(qa.ctx, files);
    });
  }

  // ---------- 键盘 ----------
  function initKeys() {
    document.addEventListener('keydown', (e) => {
      if (lightbox) {
        if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); lightbox.index = (lightbox.index - 1 + lightbox.images.length) % lightbox.images.length; renderLightbox(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); lightbox.index = (lightbox.index + 1) % lightbox.images.length; renderLightbox(); }
        return;
      }
      if (e.key === 'Escape') {
        if (statesOpen) { statesOpen = false; $('#modalRoot').innerHTML = ''; return; }
        if (editingId) { closeModal(); renderAll(); return; }
        if (detailId) { closeModal(); return; }
      }
    });
  }

  // ---------- 总渲染 ----------
  function renderAll() {
    renderList();
    if (view === 'calendar') renderCalendar();
    if (detailId) renderDetail();
  }

  function init() {
    initQuickAdd();
    initListEvents();
    initViewEvents();
    initPaste();
    initKeys();
    setView('list');
    renderAll();
  }
  document.addEventListener('DOMContentLoaded', init);
})();
