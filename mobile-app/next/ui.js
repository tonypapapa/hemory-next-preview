/* 新版手机原型。业务页、演示数据和聆听点阵沿用同目录冻结的发布稿。 */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const escape = value => MH._escHtml(String(value ?? ''));
  const glyph = (name, size = 18) => '<i data-lucide="'+name+'" aria-hidden="true" width="'+size+'" height="'+size+'"></i>';
  const copy = {
    zh:{home:'首页',timeline:'Timeline',agent:'Agent',settings:'设置',today:'今日记忆',totalTime:'记忆总时长',hourly:'按小时统计',chartLabel:'每小时的记忆时长（分钟）',minutes:'分钟',hours:'小时',count:'{n} 段记忆',brief:'日报',memories:'记忆',people:'人物',peopleHint:'按人物查看相关记忆',events:'时间轴',activities:'记忆列表',noBrief:'还没有日报',back:'返回'},
    en:{home:'Home',timeline:'Timeline',agent:'Agent',settings:'Settings',today:'Today’s memories',totalTime:'Total memory time',hourly:'By hour',chartLabel:'Memory duration by hour, in minutes',minutes:'min',hours:'hr',count:'{n} memories',countOne:'1 memory',brief:'Daily brief',memories:'Memories',people:'People',peopleHint:'Browse memories by person',events:'Time view',activities:'Memory list',noBrief:'No daily briefs yet',back:'Back'},
    ja:{home:'ホーム',timeline:'Timeline',agent:'Agent',settings:'設定',today:'今日の記憶',totalTime:'記憶の合計時間',hourly:'時間帯別',chartLabel:'1時間ごとの記憶の長さ（分）',minutes:'分',hours:'時間',count:'記憶 {n} 件',brief:'日報',memories:'記憶',people:'人物',peopleHint:'人物ごとに関連する記憶を見る',events:'時間軸',activities:'記憶一覧',noBrief:'日報はまだありません',back:'戻る'}
  };
  const tr = k => copy[currentLang]?.[k] ?? copy.en[k];
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.nxMotion === 'reduce';
  const pendingCopy = {zh:'{n} 位待标记，其中 {new} 位新发现',en:'{n} to label, including {new} new',ja:'{n} 人がラベル付け待ち（新たに {new} 人）'};
  const recallMotion = new Set();
  function animateRecall(element, frames, options) {
    const animation = element.animate(frames, options);
    recallMotion.add(animation);
    animation.finished.then(() => recallMotion.delete(animation), () => recallMotion.delete(animation));
    return animation;
  }
  function clearRecallMotion() {
    recallMotion.forEach(animation => animation.cancel());
    recallMotion.clear();
    document.querySelectorAll('.nx-recall-flight').forEach(node => node.remove());
  }
  function revealRecall(viewId) {
    const button = byId(viewId)?.querySelector('.nx-recall-fab');
    if (!button) return;
    if (reducedMotion()) {
      animateRecall(button, [{opacity:.65},{opacity:1}], {duration:120});
      return;
    }
    const distance = Math.max(0, button.offsetWidth - 48);
    const timing = {duration:440,easing:'cubic-bezier(.16,1,.3,1)'};
    animateRecall(button.querySelector('.nx-recall-surface'), [
      {clipPath:'inset(0 0 0 '+distance+'px round 24px)'},
      {clipPath:'inset(0 0 0 0 round 24px)'}
    ], timing);
    animateRecall(button.querySelector('.nx-recall-icon'), [{transform:'translateX('+distance+'px)'},{transform:'translateX(0)'}], timing);
    animateRecall(button.querySelector('.nx-recall-label'), [
      {opacity:0,transform:'translateX(6px)'},{opacity:1,transform:'translateX(0)'}
    ], {duration:240,delay:100,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'});
  }
  document.querySelectorAll('#viewMTimeline .m-tl-fab,#viewMTopics .m-tl-fab').forEach(button => {
    button.classList.add('nx-recall-fab');
    button.innerHTML='<span class="nx-recall-surface" aria-hidden="true"></span><span class="nx-recall-icon" aria-hidden="true">'+glyph('message-square-plus',22)+'</span><span class="nx-recall-label" data-i18n="recall.lobby.titleGlobal">'+escape(t('recall.lobby.titleGlobal'))+'</span>';
  });
  const iconFor = {home:'house',timeline:'history',agent:'bot',settings:'settings-2',events:'clock-3',activities:'list'};
  const roots = {viewMHome:'home',viewMTimeline:'timeline',viewMTopics:'timeline',viewMAgent:'agent',viewNextSettings:'settings'};
  const home = byId('viewMHome');
  const content = document.createElement('main');
  content.id = 'nxHome';
  home.append(content);
  function syncHomeScrollFade() {
    // 直接使用滚动位置，不按滚动方向触发，避免重读上一段时顶栏弹回。
    // 新用户分支保留本轮之前的展示，待首次体验专项调整。
    const offset = Math.max(0, content.scrollTop);
    const fade = Math.min(20, offset);
    home.style.setProperty('--nx-logo-scroll', Math.min(offset, 68) + 'px');
    home.style.setProperty('--nx-logo-opacity', Math.max(0, 1 - offset / 48));
    home.style.setProperty('--nx-home-title-opacity', Math.max(0, Math.min(1, (offset - 56) / 40)));
    home.classList.toggle('nx-home-motion', !MH._shouldOnboardGuide());
    home.classList.toggle('nx-home-reduced', reducedMotion());
    content.style.setProperty('--nx-scroll-fade', fade + 'px');
    content.classList.toggle('nx-home-scrolled', fade > 0);
  }
  content.addEventListener('scroll', () => {
    syncHomeScrollFade();
    if (content.scrollHeight - content.scrollTop - content.clientHeight < 600) appendMemories();
  }, {passive:true});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', syncHomeScrollFade);
  new MutationObserver(syncHomeScrollFade).observe(document.documentElement, {attributes:true, attributeFilter:['data-nx-motion']});
  const homeListenTitle = home.querySelector('.m-home-listen-nav-title');
  function fitHomeListenTitle() {
    // 按渲染文字的实际宽度留出空间，不从文案推断业务状态。
    const title = document.querySelector('.view-m.active .m-home-listen-nav-title') || homeListenTitle;
    if (title.scrollWidth) Object.keys(roots).forEach(id => byId(id)?.style.setProperty('--nx-listen-min', (title.scrollWidth + 48) + 'px'));
  }
  new MutationObserver(fitHomeListenTitle).observe(homeListenTitle, {childList:true,characterData:true,subtree:true});
  const settings = document.createElement('section');
  settings.id = 'viewNextSettings';
  settings.className = 'view-m';
  byId('phoneScreen').append(settings);
  settings.append(byId('mAccountSheet'));
  const settingsHeader = settings.querySelector('.m-sheet-header');
  settingsHeader.classList.add('m-navbar');
  settingsHeader.append(home.querySelector('.nav-title-block').cloneNode(true));
  // 二级人物页仅保留返回与页名，不再承载一级聆听控件。
  byId('viewMPeople').querySelector('.nav-title-block').remove();

  const rootScrollers = {viewMHome:'#nxHome',viewMTimeline:'#mTlPageCur',viewMTopics:'#mTpMain',viewMAgent:'#mAgentMain',viewNextSettings:'#mAcPaneMain'};
  const rootPositions = new Map();
  const timeline = byId('viewMTimeline');
  function rootPosition(view) {
    const saved = rootPositions.get(view.id);
    if (!saved || saved.dataset !== currentDatasetId) return null;
    if (view === timeline && saved.day !== MH._briefDayKey(mTlCurrentDate)) return null;
    return saved;
  }
  function saveRootPosition(view, top, anchor) {
    rootPositions.set(view.id, {
      dataset:currentDatasetId,
      day:view === timeline ? MH._briefDayKey(mTlCurrentDate) : null,
      top, anchor
    });
  }
  function syncRootHeader(view, offset) {
    const enabled = !MH._shouldOnboardGuide() && !(view === settings && byId('mAcPaneTrack').classList.contains('detail'));
    const distance = Math.max(0, offset - (rootPosition(view)?.anchor ?? offset));
    const progress = enabled ? (reducedMotion() ? Number(distance >= 60) : Math.min(1, distance / 120)) : 0;
    view.classList.toggle('nx-root-header', enabled);
    view.style.setProperty('--nx-header-progress', progress);
    if (view.classList.contains('active')) byId('phoneScreen').style.setProperty('--nx-panel-progress', progress);
  }
  function syncRootHeaders() {
    Object.entries(rootScrollers).forEach(([id,selector]) => syncRootHeader(byId(id), byId(id).querySelector(selector)?.scrollTop || 0));
  }
  function restoreRootScroll(view) {
    const selector = rootScrollers[view?.id];
    if (!selector || MH._shouldOnboardGuide()) return;
    const scroller = view.querySelector(selector);
    if (!scroller) return;
    const saved = rootPosition(view);
    // 时间轴首次进入和翻日，等该日正文完成定位再记录基准。
    if (view === timeline && !saved) return;
    scroller.scrollTop = saved?.top ?? 0;
    saveRootPosition(view, scroller.scrollTop, saved?.anchor ?? 0);
  }
  // 时间轴按日重建节点。定位结束后建立展开基准，同日重渲保持浏览位置。
  const renderTimeline = MH._renderTimeline;
  MH._renderTimeline = function() {
    const locateLive = MH._tlScrollToLiveOnce;
    if (locateLive && timeline.classList.contains('active')) syncRootHeader(timeline, 0);
    renderTimeline.call(this);
    if (!timeline.classList.contains('active') || MH._shouldOnboardGuide()) return;
    const scroller = byId('mTlPageCur');
    const saved = locateLive ? null : rootPosition(timeline);
    if (saved) scroller.scrollTop = saved.top;
    const top = scroller.scrollTop;
    saveRootPosition(timeline, top, saved?.anchor ?? top);
    syncRootHeader(timeline, top);
  };
  // 横向翻页和日报轮播不改变折叠进度。
  document.addEventListener('scroll', event => {
    const view=event.target.closest?.('.view-m');
    const selector = rootScrollers[view?.id];
    if (!selector || !view.classList.contains('active') || !event.target.matches(selector)) return;
    const top = event.target.scrollTop;
    if (!MH._shouldOnboardGuide()) {
      const saved = rootPosition(view);
      if (saved) saved.top = top;
      else saveRootPosition(view, top, top);
    }
    syncRootHeader(view, top);
  }, {capture:true,passive:true});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', syncRootHeaders);
  new MutationObserver(syncRootHeaders).observe(document.documentElement,{attributes:true,attributeFilter:['data-nx-motion']});
  new MutationObserver(() => {syncRootHeaders();MH.closeListenPanel();MH._renderHomeListenDeck();}).observe(byId('mAcPaneTrack'),{attributes:true,attributeFilter:['class']});

  // 普通聆听在原入口内展开；额度/到期的长说明和首次体验继续走各自原有流程。
  const inlineListenViews = Object.keys(roots).map(byId);
  const listenTimers = new WeakMap();
  function animateListenWidth(view) {
    clearTimeout(listenTimers.get(view));
    view.toggleAttribute('data-nx-listen-transition', !reducedMotion());
    listenTimers.set(view, setTimeout(() => view.removeAttribute('data-nx-listen-transition'), 340));
  }
  function closeInlineListen(restoreFocus = true) {
    inlineListenViews.forEach(view => {
      if (!view.hasAttribute('data-nx-listen-open')) return;
      const controls = view.querySelector('.nx-inline-listen');
      const opener = view.querySelector('.m-home-listen-nav');
      const hadFocus = controls.contains(document.activeElement);
      animateListenWidth(view);
      view.removeAttribute('data-nx-listen-open');
      controls.inert = true;
      controls.setAttribute('aria-hidden', 'true');
      opener.inert = false;
      opener.setAttribute('aria-expanded', 'false');
      if (restoreFocus && hadFocus && view.classList.contains('active')) opener.focus({preventScroll:true});
    });
  }
  inlineListenViews.forEach(view => {
    const host = view.querySelector('.nav-title-block');
    const opener = host.querySelector('.m-home-listen-nav');
    const controls = document.createElement('div');
    controls.id = 'nxListen-' + view.id;
    controls.className = 'nx-inline-listen';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-hidden', 'true');
    controls.inert = true;
    controls.innerHTML = '<button type="button" class="nx-inline-listen-info"><span class="nx-inline-listen-title"></span><span class="nx-inline-listen-device"></span></button>' +
      '<button type="button" class="nx-inline-listen-stop"><span></span></button>';
    controls.querySelector('.nx-inline-listen-stop').onclick = () => MH.toggleListenState();
    controls.querySelector('.nx-inline-listen-info').onclick = () => MH.closeListenPanel();
    host.append(controls);
    opener.setAttribute('aria-controls', controls.id);
    opener.setAttribute('aria-expanded', 'false');
  });
  function syncInlineListen() {
    const device = listenStatusDB.primary?.name || 'iPhone';
    inlineListenViews.forEach(view => {
      const controls = view.querySelector('.nx-inline-listen');
      controls.setAttribute('aria-label', t('listen.title'));
      controls.querySelector('.nx-inline-listen-title').textContent = t('listen.state.on');
      const deviceLine = controls.querySelector('.nx-inline-listen-device');
      deviceLine.textContent = device;
      deviceLine.title = t('listen.panel.device', {device});
      controls.querySelector('.nx-inline-listen-stop span').textContent = t('listen.action.stop');
      controls.querySelector('.nx-inline-listen-stop').setAttribute('aria-label', t('listen.action.stop'));
      controls.querySelector('.nx-inline-listen-info').setAttribute('aria-label', t('listen.action.close'));
    });
    if (listenStatusDB.state !== 'listening' || MH._subLapsed() || MH._shouldOnboardGuide()) closeInlineListen();
  }
  const renderListenDeck = MH._renderHomeListenDeck;
  MH._renderHomeListenDeck = function() { renderListenDeck.call(this); syncInlineListen(); };
  const closeListenPanel = MH.closeListenPanel;
  MH.closeListenPanel = function() {
    closeInlineListen();
    closeListenPanel.call(this);
    inlineListenViews.forEach(view => view.querySelector('.m-home-listen-nav').setAttribute('aria-expanded', 'false'));
  };
  const toggleListenPanel = MH.toggleListenPanel;
  MH.toggleListenPanel = function() {
    const view = document.querySelector('.view-m.active');
    if (!view?.classList.contains('nx-root-header') || listenStatusDB.state !== 'listening' || MH._subLapsed()) {
      closeInlineListen();
      toggleListenPanel.call(this);
      const opener = view?.querySelector('.m-home-listen-nav');
      opener?.setAttribute('aria-controls', 'mListenPanel');
      opener?.setAttribute('aria-expanded', String(byId('mListenPanel').classList.contains('open')));
      return;
    }
    if (view.hasAttribute('data-nx-listen-open')) { MH.closeListenPanel(); return; }
    MH.closeListenPanel();
    syncInlineListen();
    const controls = view.querySelector('.nx-inline-listen');
    animateListenWidth(view);
    view.setAttribute('data-nx-listen-open', '');
    controls.inert = false;
    controls.setAttribute('aria-hidden', 'false');
    const opener = view.querySelector('.m-home-listen-nav');
    const keyboardFocus = opener.matches(':focus-visible');
    opener.setAttribute('aria-controls', controls.id);
    opener.setAttribute('aria-expanded', 'true');
    opener.inert = true;
    if (keyboardFocus) controls.querySelector('.nx-inline-listen-stop').focus({preventScroll:true});
  };
  document.addEventListener('pointerdown', event => {
    const view = document.querySelector('.view-m.active[data-nx-listen-open]');
    if (view && !view.querySelector('.nav-title-block').contains(event.target)) closeInlineListen(false);
  }, {capture:true});
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.querySelector('[data-nx-listen-open]')) {
      event.preventDefault();
      MH.closeListenPanel();
    }
  });

  const nav = document.createElement('nav');
  nav.id = 'nxNav';
  byId('phoneScreen').append(nav);
  let mode = 'events';
  let homeScroll = 0;
  let memoryTimeHelpOpen = false;
  let homeDataset = null;
  let briefScroll = 0;
  let memoryItems = [];
  let memoryVisible = 12;
  let memoriesRendered = 0;

  // 产出物使用独立二级视图，列表与详情仍引用原来的文档数据。
  const artifacts = document.createElement('section');
  artifacts.id = 'viewNextArtifacts';
  artifacts.className = 'view-m';
  artifacts.innerHTML = '<header class="nx-secondary-header"><button data-next="artifactsBack">'+glyph('chevron-left',22)+'</button><h1 data-i18n="activity.artifacts.tab"></h1></header><main class="m-main" id="nxArtifactsMain"></main>';
  byId('phoneScreen').append(artifacts);
  let artifactsOrigin = null;
  MH.openNextArtifacts = function() {
    const source = document.querySelector('.view-m.active');
    if (source?.id !== 'viewNextArtifacts') {
      artifactsOrigin = {
        viewId:source?.id || 'viewMTopics',
        scroll:[...(source?.querySelectorAll('.m-main,#mChatMessages') || [])].map(el => ({id:el.id,top:el.scrollTop}))
      };
    }
    byId('mChatInput')?.blur();
    MH.hideKeyboard(); MH.closeSheets();
    MH._artifactQuery = '';
    MH._switchView('viewNextArtifacts');
    MH._setActiveTab(null);
    MH._renderActivityArtifacts();
  };
  MH.nextArtifactsBack = function() {
    byId('mActivityArtifactSearch')?.blur();
    MH.hideKeyboard();
    const origin = artifactsOrigin;
    artifactsOrigin = null;
    if (!origin) { actions.activities(); return; }
    // 返回原有视图，保留对话、草稿及列表筛选，不重建来源页面。
    MH._switchView(origin.viewId);
    MH._setActiveTab(roots[origin.viewId] ? origin.viewId : null);
    origin.scroll.forEach(pos => { const el=byId(pos.id); if(el) el.scrollTop=pos.top; });
  };
  MH.openNextMemories = function() {
    byId('mActivityArtifactSearch')?.blur();
    MH.hideKeyboard();
    artifactsOrigin = null;
    actions.activities();
  };
  MH.openActivityArtifactLibrary = MH.openNextArtifacts;
  const switchTopicsMode = MH.tpSwitchMode;
  MH.tpSwitchMode = function(button, nextMode) {
    if (nextMode === 'artifacts') { MH.openNextArtifacts(); return; }
    switchTopicsMode.call(this, button, nextMode);
  };

  for (const [id,key] of Object.entries({...roots,viewMPeople:'people'})) {
    if (id==='viewNextSettings') continue;
    const bar = byId(id).querySelector('.m-navbar');
    if (!bar) continue;
    const title = document.createElement('div');
    title.className='nx-identity';
    if (key==='home') {
      title.innerHTML = '<img class="nx-logo-light" alt="Hemory" src="../email/verification-2026-11-06/assets/hemory-wordmark.svg">' +
        '<img class="nx-logo-dark" alt="Hemory" src="next/hemory-wordmark-dark.svg">';
      const compact = document.createElement('span');
      compact.className='nx-home-title';compact.dataset.nxLabel='home';compact.setAttribute('aria-hidden','true');
      bar.append(compact);
    } else if(key==='people') {
      title.innerHTML='<button data-next="home" aria-label="'+tr('back')+'">'+glyph('chevron-left')+'</button><span data-nx-label="people"></span>';
    } else title.innerHTML='<span data-nx-label="'+key+'"></span>';
    bar.prepend(title);
    if(key==='timeline'){
      const seg=document.createElement('div');
      seg.className='nx-modes';
      seg.setAttribute('role','group');
      seg.innerHTML=['events','activities'].map(k=>'<button data-next="'+k+'" aria-pressed="'+(k===(id==='viewMTimeline'?'events':'activities'))+'">'+glyph(iconFor[k],16)+'<span data-nx-label="'+k+'"></span></button>').join('');
      bar.after(seg);
    }
  }

  // 每小时按重叠区间的并集计分钟，避免并发记录重复计时。跨午夜记录裁到当天。
  function interval(event, offset=0) {
    const match=String(event.timeRange||'').match(/(\d{1,2}):(\d{2})\s*[–−—-]\s*(\d{1,2}):(\d{2})/);
    if(!match) return null;
    const start=+match[1]*60 + +match[2], end=+match[3]*60 + +match[4];
    if(start>1439 || end>1440) return null;
    const a=Math.max(0,start+offset), b=Math.min(1440,end+offset+(end<start?1440:0));
    return b>a?[a,b]:null;
  }

  function dailyData(){
    const yesterday=new Date(_MOCK_TODAY);
    yesterday.setDate(yesterday.getDate()-1);
    const previous=tlPastEventsDB[_tlPastKey(yesterday)]||[];
    const today=_tlEventsForDate(_MOCK_TODAY);
    const records=[...previous.map(ev=>({ev,range:interval(ev,-1440)})),...today.map(ev=>({ev,range:interval(ev)}))]
      .filter(({ev,range})=>range && !MH._isStateCard(ev)).sort((a,b)=>a.range[0]-b.range[0]);
    const merged=[];
    for(const {range:[start,end]} of records){
      const tail=merged[merged.length-1];
      if(tail && start<=tail[1]) tail[1]=Math.max(end,tail[1]);
      else merged.push([start,end]);
    }
    const bins=Array.from({length:24},(_,h)=>merged.reduce((sum,[a,b])=>sum+Math.max(0,Math.min(b,(h+1)*60)-Math.max(a,h*60)),0));
    return {records,bins,total:bins.reduce((a,b)=>a+b,0)};
  }

  function chart(bins) {
    const hourX = hour => 6 + hour * 282 / 24;
    const x = i => hourX(i + .5), y = v => 90-v*1.24;
    const points=bins.map((v,i)=>[x(i),y(v)]);
    // 水平切线连接真实采样点，曲线不超出相邻两个值。
    let line='M '+points[0].join(' ');
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[c,d]=points[i],mid=(a+c)/2;
      line+=' C '+mid+' '+b+' '+mid+' '+d+' '+c+' '+d;
    }
    const fill=line+' L '+x(23)+' 90 L '+x(0)+' 90 Z';
    return '<div class="nx-chart"><svg viewBox="0 0 312 110" role="img" aria-label="'+escape(tr('chartLabel')+' · '+bins.map((v,h)=>h+':00–'+(h+1)+':00 '+v+' '+tr('minutes')).join(', '))+'">'+
      [0,30,60].map(v=>'<line class="nx-grid" x1="6" x2="288" y1="'+y(v)+'" y2="'+y(v)+'"/><text x="310" y="'+(y(v)+3)+'" text-anchor="end">'+v+'</text>').join('')+
      [0,6,12,18,24].map(h=>'<line class="nx-grid" x1="'+hourX(h)+'" x2="'+hourX(h)+'" y1="15" y2="90"/><text x="'+hourX(h)+'" y="106" text-anchor="'+(h===0?'start':h===24?'end':'middle')+'">'+String(h).padStart(2,'0')+':00</text>').join('')+
      '<path d="'+fill+'" fill="var(--ds-chart-fill, rgba(93,138,20,.055))"/><path class="nx-curve" d="'+line+'"/>'+
      bins.map((v,i)=>v?'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="2.1" class="nx-point"/>':'').join('')+'</svg></div>';
  }

  function appendMemories() {
    const list = content.querySelector('.nx-memories');
    if (!list || memoriesRendered >= memoryItems.length) return;
    const end = Math.min(memoriesRendered + 12, memoryItems.length);
    list.insertAdjacentHTML('beforeend', memoryItems.slice(memoriesRendered, end).join(''));
    memoriesRendered = end;
    memoryVisible = Math.max(memoryVisible, end);
    MH.refreshIcons(list);
  }

  function homeContents() {
    if (homeDataset !== currentDatasetId) {
      homeDataset = currentDatasetId;
      homeScroll = briefScroll = 0;
      memoryTimeHelpOpen = false;
      memoryVisible = 12;
    }
    const {records,bins,total}=dailyData();
    const date=new Intl.DateTimeFormat(currentLang,{month:'long',day:'numeric',weekday:'long'}).format(_MOCK_TODAY);
    const hours=Math.floor(total/60), minutes=total%60;
    const metric=(hours?'<b>'+hours+'</b><small>'+tr('hours')+'</small>':'')+(!hours||minutes?'<b>'+minutes+'</b><small>'+tr('minutes')+'</small>':'');
    const reports=Object.values(MH._briefStore().reports).sort((a,b)=>b.issued.localeCompare(a.issued));
    memoryItems = [];
    for (const day of MH._activityDays(_MOCK_TODAY)) {
      const label = _sameDay(day.date, _MOCK_TODAY) ? '' : MH._formatDayHeader(day.date);
      for (const {ev} of day.events) {
        memoryItems.push(MH._activityListCardHtml(ev, label, 'viewMHome'));
      }
    }
    memoriesRendered = Math.min(memoryVisible, memoryItems.length);
    const memoryCards = memoryItems.slice(0, memoriesRendered).join('');
    const sectionTitle = (key, route) => '<h2><button class="nx-section-link" data-next="'+route+'">'+tr(key)+glyph('chevron-right',18)+'</button></h2>';
    const pending = MH._voiceTotal(), unread = MH._voiceUnread();
    const peopleCount = peopleAllDB.filter(p => !(p.isMe && _allEventsForPerson(p.name).length === 0)).length;
    const peopleStatus = pending ? (unread ? (pendingCopy[currentLang] || pendingCopy.en).replace('{n}',pending).replace('{new}',unread) : t('next.peoplePending',{n:pending})) : tr('peopleHint');
    // 首次体验与已清空档案继续使用原卡片，留待下一轮统一调整。
    const peopleSection = MH._shouldOnboardGuide()
      ? '<section class="nx-section"><button class="nx-people-entry" data-next="people">'+glyph('users-round',22)+'<span class="nx-people-entry-text"><strong>'+tr('people')+'</strong><span>'+tr('peopleHint')+'</span></span>'+glyph('chevron-right',16)+'</button></section>'
      : '<section class="nx-section nx-people-section">'+sectionTitle('people','people')+
        '<button class="nx-people-entry'+(pending?' nx-people-pending':'')+'" data-next="people">'+glyph('users-round',22)+'<span class="nx-people-entry-text"><strong>'+escape(t('people.tally',{n:peopleCount}))+'</strong><span>'+escape(peopleStatus)+'</span></span>'+glyph('chevron-right',16)+'</button></section>';
    const countLabel = records.length === 1 && copy[currentLang]?.countOne
      ? copy[currentLang].countOne : tr('count').replace('{n}', records.length);
    const showTimeHelp = !MH._shouldOnboardGuide() && !MH._isFirstListenUser();
    const statLabel = showTimeHelp
      ? '<button class="nx-stat-label" type="button" data-nx-time-help aria-expanded="'+memoryTimeHelpOpen+'" aria-controls="nxMemoryTimeHelp">'+tr('totalTime')+glyph('info',14)+'</button>'
      : '<div class="nx-stat-label">'+tr('totalTime')+'</div>';
    const statHelp = showTimeHelp ? '<p class="nx-stat-help" id="nxMemoryTimeHelp"'+(memoryTimeHelpOpen?'':' hidden')+'>'+escape(t('next.memoryTimeHelp'))+'</p>' : '';
    content.innerHTML='<section class="nx-day"><div class="nx-day-label"><span>'+escape(date)+'</span></div><h1>'+tr('today')+'</h1>'+
      '<div class="nx-panel"><div class="nx-stat"><div class="nx-total">'+statLabel+'<div class="nx-duration">'+metric+'</div></div><span class="nx-count">'+countLabel+'</span></div>'+statHelp+
      '<div class="nx-chart-head"><span>'+tr('hourly')+'</span><span>'+tr('minutes')+'</span></div>'+chart(bins)+'</div></section>'+
      '<section class="nx-section">'+sectionTitle('brief','briefs')+(reports.length?
      '<div class="nx-reports'+(reports.length===1?' nx-reports-single':'')+'" role="region" aria-label="'+escape(tr('brief'))+'">'+reports.map(report=>
        '<button class="nx-report" data-report="'+escape(report.issued)+'"><span class="nx-report-text"><strong>'+escape(report.customTitle||MH._briefDateText(MH._briefCoveredDay(report)))+(report.read?'':'<span class="m-brief-unread-dot" aria-hidden="true"></span><span class="m-brief-sr-only"> · '+escape(t('brief.unread'))+'</span>')+'</strong><span>'+escape(MH._briefContent(report).overview)+'</span></span></button>'
      ).join('')+'</div>':'<p class="nx-empty">'+tr('noBrief')+'</p>')+'</section>'+
      peopleSection+
      '<section class="nx-section">'+sectionTitle('memories','activities')+
      (memoryCards?'<div class="nx-memories">'+memoryCards+'</div>':'<p class="nx-empty">'+escape(t('next.memoriesEmpty'))+'</p>')+'</section>';
    const carousel = content.querySelector('.nx-reports');
    if (carousel) {
      carousel.scrollLeft = briefScroll;
      carousel.addEventListener('scroll', () => { briefScroll = carousel.scrollLeft; }, {passive:true});
    }
    MH.refreshIcons(content);
  }

  function labels() {
    byId('viewMPeople').querySelector('.nx-identity button').setAttribute('aria-label', tr('back'));
    artifacts.querySelector('button').setAttribute('aria-label', tr('back'));
    artifacts.querySelector('h1').textContent = t('activity.artifacts.tab');
    document.querySelectorAll('[data-nx-label]').forEach(n=>n.textContent=tr(n.dataset.nxLabel));
    nav.innerHTML=['home','timeline','agent','settings'].map(key=>'<button data-next="'+key+'">'+glyph(iconFor[key],21)+'<span>'+tr(key)+'</span></button>').join('');
    MH.refreshIcons(nav);
    document.querySelectorAll('.nx-identity,.nx-modes').forEach(el=>MH.refreshIcons(el));
  }
  function sync(viewId, restoreScroll = false) {
    const key=roots[viewId];
    if (key==='timeline') mode=viewId==='viewMTimeline'?'events':'activities';
    nav.hidden=!key;
    for(const b of nav.querySelectorAll('button')){
      if(b.dataset.next===key) b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    }
    if(viewId==='viewMHome'){
      homeContents();
      if (MH._shouldOnboardGuide()) content.scrollTop=homeScroll;
      else restoreRootScroll(home);
      syncHomeScrollFade();
    } else if (restoreScroll) restoreRootScroll(byId(viewId));
    syncRootHeaders();
    MH._renderHomeListenDeck();
    fitHomeListenTitle();
  }
  const originalSwitch=MH._switchView;
  MH._switchView=function(id){
    clearRecallMotion();
    const outgoing = document.querySelector('.view-m.active');
    if (outgoing === home) homeScroll=content.scrollTop;
    const saved = outgoing && rootPosition(outgoing);
    const scroller = saved && outgoing.querySelector(rootScrollers[outgoing.id]);
    if (scroller) saved.top = scroller.scrollTop;
    originalSwitch.call(this,id);
    sync(id, true);
    revealRecall(id);
  };

  const renderRecallLobby = MH._renderRecallLobby;
  MH._renderRecallLobby = function() {
    renderRecallLobby.call(this);
    if (MH._recallLobby?.kind === 'global') byId('mChatInput').placeholder=t('next.recallPrompt');
  };
  let recallOrigin = null;
  const openGlobalRecall = MH.openGlobalRecall;
  MH.openGlobalRecall = function(fromViewId) {
    const source = document.querySelector('.view-m.active');
    const button = source?.querySelector('.nx-recall-fab');
    const start = button?.getBoundingClientRect();
    recallOrigin = {view:source?.id, scroll:[...(source?.querySelectorAll('.m-main,#mTlPageCur') || [])].map(el=>({id:el.id,top:el.scrollTop}))};
    // 同步打开、聚焦，保留 iPhone 用户手势链内唤起键盘的行为。
    openGlobalRecall.call(this,fromViewId);
    const view = byId('viewMChat'), composer = view.querySelector('.m-ask-composer');
    // 本次进入由入口衔接动画接管；先落到键盘上方的最终槽位，避免叠加旧 bottom 过渡。
    const bar = view.querySelector('.m-chat-composer'), previousTransition = bar.style.transition;
    bar.style.transition='none';
    const end = composer.getBoundingClientRect(), screen = byId('phoneScreen').getBoundingClientRect();
    bar.style.transition=previousTransition;
    if (reducedMotion() || !start) {
      animateRecall(view,[{opacity:.6},{opacity:1}],{duration:120});
      return;
    }
    const flight = document.createElement('span');
    flight.className='nx-recall-flight'; flight.setAttribute('aria-hidden','true');
    Object.assign(flight.style,{left:(end.left-screen.left)+'px',top:(end.top-screen.top)+'px',width:end.width+'px',height:end.height+'px'});
    byId('phoneScreen').append(flight);
    const transform='translate('+(start.left-end.left)+'px,'+(start.top-end.top)+'px) scale('+(start.width/end.width)+','+(start.height/end.height)+')';
    const startRadius=(24*end.width/start.width)+'px / '+(24*end.height/start.height)+'px';
    animateRecall(view,[{transform:'translateX(28px)',opacity:.3},{transform:'translateX(0)',opacity:1}],{duration:340,easing:'cubic-bezier(.16,1,.3,1)'});
    animateRecall(composer,[{opacity:0},{opacity:1}],{duration:140,delay:140,fill:'backwards'});
    animateRecall(flight,[{transform,borderRadius:startRadius},{transform:'none',borderRadius:'26px'}],{duration:340,fill:'forwards',easing:'cubic-bezier(.16,1,.3,1)'});
    // 输入栏先完成接管，飞行表面最后 80ms 淡出，避免两个表面同时变淡。
    const movement=animateRecall(flight,[{opacity:1},{opacity:1,offset:300/380},{opacity:0}],{duration:380,fill:'forwards'});
    movement.finished.then(()=>flight.remove(),()=>flight.remove());
  };
  const chatBack=MH.chatBack;
  MH.chatBack=function(){
    const returning = recallOrigin && MH._chatBackTarget===recallOrigin.view;
    const origin = recallOrigin;
    chatBack.call(this);
    if (!returning) return;
    recallOrigin=null;
    origin.scroll.forEach(pos=>{const el=byId(pos.id);if(el)el.scrollTop=pos.top;});
    const view=byId(origin.view);
    animateRecall(view,reducedMotion()?[{opacity:.65},{opacity:1}]:[{transform:'translateX(-24px)',opacity:.5},{transform:'translateX(0)',opacity:1}],{duration:reducedMotion()?120:260,easing:'cubic-bezier(.16,1,.3,1)'});
  };
  MH.openHome=function(){MH._switchView('viewMHome');};
  MH.openAccountSheet=MH.openSettings=function(){
    MH.closeSheets();
    MH._switchView('viewNextSettings');
    MH._briefSettingsRoot = false;
    MH._briefSettingsReturn = null;
    MH._acPaneReturnTo = null;
    MH.acPaneReset();
    MH._renderAccountPopover();
  };
  const actions={
    home:()=>MH.openHome(),
    timeline:()=>actions[mode](),
    events:()=>{mode='events';MH.openTimeline();},
    activities:()=>{
      MH.openTopics();
      if(mTpMode!=='feed') MH.tpSwitchMode(document.querySelector('[data-activity-tabs] [data-tpmode=feed]'),'feed');
    },
    agent:()=>MH.openAgent(),
    settings:()=>MH.openSettings(),
    people:()=>MH.openPeople(),
    briefs:()=>MH.openBriefList(),
    artifactsBack:()=>MH.nextArtifactsBack()
  };
  document.addEventListener('click',e=>{
    const route=e.target.closest('[data-next]'),report=e.target.closest('[data-report]');
    if(route){
      const switchMode = route.closest('.nx-modes') && route.getAttribute('aria-pressed') === 'false';
      MH.closeSheets();
      actions[route.dataset.next]();
      if (switchMode && !MH._shouldOnboardGuide()) {
        const view = document.querySelector('.view-m.active');
        const top = view.querySelector(rootScrollers[view.id]).scrollTop;
        saveRootPosition(view, top, top);
        syncRootHeader(view, top);
      }
    }
    else if(report) MH.openMorningBrief(report.dataset.report,'viewMHome');
    else {
      const helpButton = e.target.closest('[data-nx-time-help]');
      if (!helpButton) return;
      memoryTimeHelpOpen = !memoryTimeHelpOpen;
      helpButton.setAttribute('aria-expanded', String(memoryTimeHelpOpen));
      byId('nxMemoryTimeHelp').hidden = !memoryTimeHelpOpen;
    }
  });
  const applyLang=MH.applyLang;
  MH.applyLang=function(){
    applyLang.call(this);labels();sync(document.querySelector('.view-m.active')?.id);
    if (artifacts.classList.contains('active')) MH._renderActivityArtifacts();
  };
  labels();
  MH.openHome();
})();
