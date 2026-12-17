/* ══════════════════════════════════════════════════════════════════
   接入教程页 · 共用框架脚本(批 745 从 claude.html 抽出)
   在 <head> 里同步引入(不加 defer):形态判定必须在样式生效前完成,否则闪版。
   职责四件:①独立/内嵌形态判定 ②宽屏注入左侧导航(仅独立态) ③配图等比缩放 + 点击看大图
   ④内嵌态主题随宿主
   ══════════════════════════════════════════════════════════════════ */
(function () {
  /* 批 756:设计宽不再写死 —— 改读 .mockwin 的实际 CSS 宽度,于是媒体查询一改宽度,
     缩放比自动跟着变(手机端把 640 收成 380,字号才不会被压到看不清)。 */
  function designW(m) { return m.offsetWidth || 640; }

  /* ① 形态判定(同步,先于 body 渲染)——顶层直开=独立网页;被 iframe 内嵌=紧凑态 */
  var standalone = (window.top === window);
  if (standalone) {
    document.documentElement.className += ' standalone';
    var night = document.querySelector('link[data-theme-name="night"]');
    if (night) night.disabled = true;   // 独立态默认浅色
  }

  function fitShots(root) {
    (root || document).querySelectorAll('.shot').forEach(function (s) {
      var m = s.firstElementChild;
      if (!m) return;
      m.style.transform = '';
      var k = s.clientWidth / designW(m);
      m.style.transformOrigin = 'top left';
      m.style.transform = 'scale(' + k + ')';
      s.style.height = (m.offsetHeight * k) + 'px';
    });
  }

  /* ② 点击看大图 —— 克隆重绘窗进遮罩层,DOM 无损放大;内嵌态按父窗口可视带定位 */
  function bindLightbox() {
    document.querySelectorAll('.tut-shot').forEach(function (fig) {
      fig.addEventListener('click', function () {
        var src = fig.querySelector('.mockwin');
        if (!src) return;
        var lb = document.createElement('div');
        lb.className = 'shot-lb';
        var box = document.createElement('div');
        box.className = 'lb-box';
        var clone = src.cloneNode(true);
        box.appendChild(clone);
        lb.appendChild(box);
        document.body.appendChild(lb);
        var target = Math.min(window.innerWidth * 0.94, 980);
        var k = target / designW(src);
        clone.style.transformOrigin = 'top left';
        clone.style.transform = 'scale(' + k + ')';
        var h = clone.offsetHeight * k;
        box.style.width = target + 'px';
        box.style.height = h + 'px';
        var bandTop = 0, bandH = window.innerHeight;
        try {
          if (window.frameElement) {   // 内嵌:iframe 视口=整页高,改按父窗口可视带居中
            var fr = window.frameElement.getBoundingClientRect();
            bandTop = Math.max(0, -fr.top);
            bandH = Math.min(document.body.scrollHeight, parent.innerHeight - Math.max(0, fr.top)) - bandTop;
          }
        } catch (e) {}
        box.style.top = Math.max(8, bandTop + (bandH - h) / 2) + 'px';
        lb.addEventListener('click', function () { lb.remove(); });
      });
    });
  }

  /* ③ 内嵌态主题随宿主(同源可读父文档);独立态保持默认链顺序 */
  function syncTheme() {
    if (standalone) return;
    try {
      var pl = [].slice.call(parent.document.querySelectorAll('link[data-theme-name]'));
      if (!pl.length) return;
      var active = pl.filter(function (l) { return !l.disabled; })
                     .map(function (l) { return l.getAttribute('data-theme-name'); });
      document.querySelectorAll('link[data-theme-name]').forEach(function (l) {
        l.disabled = active.indexOf(l.getAttribute('data-theme-name')) < 0;
      });
    } catch (e) {}
  }

  /* 批 795:侧栏名单按**专题**分表 —— 这份框架不再只服务「接入教程」。
     新增一页 = 去对应专题的 items 补一行(**单一来源**);新开一个专题 = 这里加一个 key。
     页面归属:<nav class="tut-nav" data-section="xxx">;不写就按所在目录名推断,
     所以 tutorials/ 下的老页面零改动。
     只在独立网页生效:App 内嵌态一步不做(iframe 高度 onload 只量一次,且框内视口 ~300px 塞不下侧栏)。
     语言门见下面 injectNav —— 批 798 已改成「按专题 × 语言查名单」,没有该语言名单的页面不出侧栏。 */
  var SECTIONS = {
    tutorials: {
      zh: {
        label: '接入教程',
        items: [
          ['index', '全部教程'], ['claude', 'Claude'], ['codex', 'OpenAI Codex'],
          ['cursor', 'Cursor'], ['grok', 'Grok'], ['hermes', 'Hermes'],
          ['antigravity', 'Antigravity'], ['openclaw', 'OpenClaw'],
          ['workbuddy', 'WorkBuddy'], ['deepseek', 'DeepSeek'], ['other', '其他工具']
        ]
      }
      /* 英文教程只有 claude.en 孤零零一页,没有成套目录,故不给 en 名单 —— 这类页面照旧不出侧栏。 */
    },
    help: {
      zh: { label: '聆听中断帮助', items: [['ios', 'iPhone'], ['android', 'Android 手机']] },
      en: { label: 'Listening interruptions', items: [['ios.en', 'iPhone'], ['android.en', 'Android']] }
    }
  };
  function injectNav() {
    if (!standalone) return;
    var host = document.querySelector('.tut-nav');
    if (!host || host.firstChild) return;
    var parts = location.pathname.split('/');
    var key = host.getAttribute('data-section') || parts[parts.length - 2] || 'tutorials';
    /* 批 798:语言门从「非 zh 一律不注」改成「这个专题有没有这门语言的名单」——
       中断帮助出了英文版,原来那条门会把它的侧栏一并掐掉。 */
    var sec = (SECTIONS[key] || {})[(document.documentElement.lang || 'zh').slice(0, 2)];
    if (!sec) return;
    var cur = (parts[parts.length - 1] || '').replace(/\.html$/, '') || 'index';
    var h = '<p class="tut-nav-label">' + sec.label + '</p>';
    sec.items.forEach(function (it) {
      h += '<a href="' + it[0] + '.html"' + (it[0] === cur ? ' aria-current="page"' : '') + '>' + it[1] + '</a>';
    });
    host.innerHTML = h;
  }

  /* 批 798:中断帮助页的四个图标(Lucide 原样)做成一份 <symbol>,页面里用 <use> 引 ——
     七条原因就要十四个设备图标,逐个内联整页全是 path,改一笔要改十四处。 */
  var ITH_ICONS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
    + '<symbol id="i-phone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/></symbol>'
    + '<symbol id="i-watch" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6"/><polyline points="12 10 12 12 13 13"/><path d="m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05"/><path d="m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05"/></symbol>'
    + '<symbol id="i-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></symbol>'
    + '<symbol id="i-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5 12h14"/></symbol>'
    + '</defs></svg>';
  function ensureIthIcons() {
    if (!document.querySelector('.ith-item')) return;
    if (document.getElementById('i-chev')) return;
    document.body.insertAdjacentHTML('afterbegin', ITH_ICONS);
  }

  /* 批 798:内嵌进 App 时把新高度报给宿主 —— 宿主的 iframe 高度本来是 onload 量一次的
     (教程页没有折叠,量一次就够)。中断帮助页能展开,展开后内容会被裁在框外,故加这条。
     只在内嵌态发;宿主侧会校验消息确实来自这个 iframe 再改高度。 */
  function postHeight() {
    if (standalone || window.parent === window) return;
    try {
      window.parent.postMessage({ hemoryFrameH: document.body.scrollHeight + 8 }, '*');
    } catch (e) { /* 跨域时静默:宿主还有 onload 量的那一次兜底 */ }
  }

  /* 批 798(用户:「手机上可以收起展开,以手机侧为主」):中断帮助页的手风琴。
     语义与 App 内 m-ith-cat-item 一致 —— 原因名/品牌名常显,做法点开看,**单开**。
     没用 <details>:各家浏览器自带的 marker、展开动画、summary 焦点样式都不一样,
     抹平它们的 CSS 比自己写这十几行还多。 */
  function bindIthAccordion() {
    var items = [].slice.call(document.querySelectorAll('.ith-item'));
    if (!items.length) return;
    items.forEach(function (it) {
      var row = it.querySelector('.ith-item-row');
      if (!row) return;
      row.setAttribute('role', 'button');
      row.setAttribute('tabindex', '0');
      row.setAttribute('aria-expanded', 'false');
      function toggle() {
        var wasOpen = it.classList.contains('is-open');
        items.forEach(function (o) {
          o.classList.remove('is-open');
          var r = o.querySelector('.ith-item-row');
          if (r) r.setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) { it.classList.add('is-open'); row.setAttribute('aria-expanded', 'true'); }
        postHeight();
      }
      row.addEventListener('click', toggle);
      row.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });
  }

  /* injectNav 必须排在 fitShots 之前:缩放比按 .shot 实测宽度算,
     先量后挤会留白/裁切。 */
  function boot() { syncTheme(); injectNav(); ensureIthIcons(); bindIthAccordion(); fitShots(); bindLightbox(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('resize', function () { fitShots(); });
})();
