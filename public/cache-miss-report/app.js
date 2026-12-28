/* “复制”按钮：复制第 ⑧ 节的文字 */
(function () {
  'use strict';
  var btn = document.getElementById('copy');
  var box = document.getElementById('msg');
  var state = document.getElementById('copy-state');
  if (!btn || !box) { return; }

  function done(ok) {
    state.textContent = ok ? '已复制，可以直接粘贴转发。' : '没能自动复制，文字已选中，请手动复制。';
    btn.textContent = ok ? '已复制' : '复制';
  }
  function fallback() {
    var range = document.createRange();
    range.selectNodeContents(box);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    if (ok) { sel.removeAllRanges(); }
    done(ok);
  }
  btn.addEventListener('click', function () {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(box.textContent).then(function () { done(true); }, fallback);
    } else {
      fallback();
    }
  });
})();
