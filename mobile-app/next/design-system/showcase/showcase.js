/* Hemory 设计评审展示模板 v2：建筑级超窄边框真机比例 + 现代 iOS 18/26 状态栏与灵动岛 */
window.HemoryShowcase = (() => {
  const SIZES = { '402': [402, 874], '375': [375, 812] };
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const ICONS =
    // 现代 iOS SF 风格四格渐进圆角信号条
    '<svg class="sc-ico-cell" width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden="true">' +
      '<rect x="0.5" y="7.6" width="3" height="4.2" rx="1.15"/>' +
      '<rect x="5" y="5.4" width="3" height="6.4" rx="1.15"/>' +
      '<rect x="9.5" y="3.1" width="3" height="8.7" rx="1.15"/>' +
      '<rect x="14" y="0.8" width="3" height="11" rx="1.15"/>' +
    '</svg>' +
    // 平滑同心圆弧 Wi-Fi（零锯齿）
    '<svg class="sc-ico-wifi" width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden="true">' +
      '<path d="M1.4 4.1a9.8 9.8 0 0 1 13.2 0" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>' +
      '<path d="M3.8 6.8a6.3 6.3 0 0 1 8.4 0" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>' +
      '<circle cx="8" cy="10.1" r="1.45" fill="currentColor"/>' +
    '</svg>' +
    // 现代 iOS 18/26 药丸电池（同心内填 + 柔圆正极帽）
    '<svg class="sc-ico-bat" width="27" height="13" viewBox="0 0 27 13" aria-hidden="true">' +
      '<rect x="0.7" y="0.7" width="22.6" height="11.6" rx="3.9" fill="none" stroke="currentColor" stroke-width="1.15" opacity="0.42"/>' +
      '<rect x="2.35" y="2.35" width="19.3" height="8.3" rx="2.3" fill="currentColor"/>' +
      '<path d="M24.85 4.4v4.2c.85-.28 1.45-1.1 1.45-2.1s-.6-1.82-1.45-2.1Z" fill="currentColor" opacity="0.46"/>' +
    '</svg>';

  function device({ theme = 'light', width = '402', inner = '' } = {}) {
    const key = String(width) === '375' ? '375' : '402';
    const [w, h] = SIZES[key];
    return `
      <div class="sc-device" data-sc-w="${key}">
        <span class="sc-key l1" aria-hidden="true"></span>
        <span class="sc-key l2" aria-hidden="true"></span>
        <span class="sc-key l3" aria-hidden="true"></span>
        <span class="sc-key r1" aria-hidden="true"></span>
        <div class="sc-bezel">
          <div class="sc-screen phone" data-ds-theme="${theme}" data-sc-w="${key}" style="--sc-w:${w}px;--sc-h:${h}px">
            <div class="sc-island" aria-hidden="true"></div>
            <div class="sc-status" aria-hidden="true"><span class="sc-time">9:41</span><span class="sc-icons">${ICONS}</span></div>
            ${inner}
            <div class="sc-homebar" aria-hidden="true"></div>
          </div>
        </div>
      </div>`;
  }

  function slot({ no = 1, title = '', device: dev = '', changes = [], kept = [] } = {}) {
    return `
      <article class="sc-slot">
        <div class="sc-slot-head"><span class="sc-no">${String(no).padStart(2, '0')}</span><span class="sc-slot-title">${esc(title)}</span></div>
        ${dev}
        <div class="sc-cap">
          ${changes.length ? `<div><h4>这版改了什么</h4><ul>${changes.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div>` : ''}
          ${kept.length ? `<div><h4>原有功能保留</h4><div class="sc-kept">${kept.map(k => `<span>${esc(k)}</span>`).join('')}</div></div>` : ''}
        </div>
      </article>`;
  }

  return { device, slot };
})();
