/* ==========================================================================
   Hemory Next · L1 纯净结构增强引擎 v1.2
   - 1:1 实装终稿「正在聆听」胶囊（V3-A 圆点声场 + 深润档 SDF 苔青绿底光 + 方案 1 反向内凹，0px 黑边）
   - 1:1 实装首页「今日记忆时长」看板（暂定演化 A2 内凹声腔 + 声能余温场 + 00:00~24:00 准确刻度
     + 「记忆总时长 (i)」折叠说明 + 点击小时列看时段摘要）
   - 实装 Agent 深炭动态点阵传输条；切回「原版对照」即刻无损还原原版 DOM。
   ========================================================================== */
(() => {
  if (window.__hmL1Loaded) return;
  window.__hmL1Loaded = true;

  let rafId = 0;
  let homeBackup = null;
  let helpOpen = false;
  let selectedHour = null;
  let recentShown = 5;
  let recentLoading = false;
  let recentCache = [];

  const BINS_24 = [42, 18, 6, 0, 0, 0, 0, 22, 34, 38, 56, 32, 36, 34, 6, 6, 34, 8, 38, 28, 0, 0, 0, 0];
  const CURRENT_HOUR = 19;
  const HERO_VIZ = new URLSearchParams(location.search).get('heroViz') || 'slots';
  const RECALL_VIZ = new URLSearchParams(location.search).get('recallViz') || 'default';
  const TL_HEAD = new URLSearchParams(location.search).get('tlHead') || 'default';
  const TL_COLOR = new URLSearchParams(location.search).get('tlColor') || 'default';
  const PLAN_ORIG = new URLSearchParams(location.search).get('planOrig') === '1';
  const SET_HERO = new URLSearchParams(location.search).get('settingsHero') || 'final';
  let selectedSlot48 = null;
  let tapeEntered = false;
  let planStripOpen = false;
  let planCapsOpen = false;
  let planDefaultApplied = false;
  let paywallDefaultApplied = false;

  // 24 小时槽位真实语义（Task 2 · Session Tape v2：同会话跨小时合并，零散与静默独立留白）
  const HOURS_24 = [
    { h: 0, kind: 'session', sid: 'l-0', cat: 'learning', min: 42, range: '00:00 – 01:00', label: '深夜项目复盘', en: 'Late-night project retro', ja: '深夜プロジェクト振り返り' },
    { h: 1, kind: 'frag', sid: null, cat: 'none', min: 8, range: '01:00 – 02:00', label: '睡前备忘', en: 'Bedtime memo', ja: '就寝前のメモ' },
    { h: 2, kind: 'silent', sid: null, cat: 'none', min: 0, range: '02:00 – 03:00', label: '静默未计额', en: 'Silence excluded', ja: '無音（対象外）' },
    { h: 3, kind: 'silent', sid: null, cat: 'none', min: 0, range: '03:00 – 04:00', label: '静默未计额', en: 'Silence excluded', ja: '無音（対象外）' },
    { h: 4, kind: 'silent', sid: null, cat: 'none', min: 0, range: '04:00 – 05:00', label: '静默未计额', en: 'Silence excluded', ja: '無音（対象外）' },
    { h: 5, kind: 'silent', sid: null, cat: 'none', min: 0, range: '05:00 – 06:00', label: '静默未计额', en: 'Silence excluded', ja: '無音（対象外）' },
    { h: 6, kind: 'silent', sid: null, cat: 'none', min: 0, range: '06:00 – 07:00', label: '静默未计额', en: 'Silence excluded', ja: '無音（対象外）' },
    { h: 7, kind: 'silent', sid: null, cat: 'none', min: 0, range: '07:00 – 08:00', label: '静默未计额', en: 'Silence excluded', ja: '無音（対象外）' },
    { h: 8, kind: 'session', sid: 'l-8', cat: 'learning', min: 24, range: '08:00 – 09:00', label: '通勤路上语音备忘', en: 'Commute voice memo', ja: '通勤中の音声メモ' },
    { h: 9, kind: 'session', sid: 'w-9', cat: 'work', min: 34, range: '09:00 – 10:00', label: '和 David 同步供应商报价与开模费分摊方案', en: 'Supplier quote & tooling split sync with David', ja: 'David と仕入先見積もり・金型費分担の同期' },
    { h: 10, kind: 'session', sid: 'm-sdk', cat: 'meeting', min: 56, range: '10:00 – 12:00', label: '硬件 SDK 评估会：麦克风阵列与声纹延迟排查', en: 'Hardware SDK review: mic array & voiceprint latency', ja: 'ハードウェア SDK 評価会：マイク配列と遅延調査' },
    { h: 11, kind: 'session', sid: 'm-sdk', cat: 'meeting', min: 36, range: '10:00 – 12:00', label: '硬件 SDK 评估会：麦克风阵列与声纹延迟排查', en: 'Hardware SDK review: mic array & voiceprint latency', ja: 'ハードウェア SDK 評価会：マイク配列と遅延調査' },
    { h: 12, kind: 'session', sid: 'me-12', cat: 'meal', min: 38, range: '12:00 – 13:00', label: '午餐讨论 delay 方案', en: 'Lunch discussion on latency plan', ja: '昼食で遅延対策を議論' },
    { h: 13, kind: 'silent', sid: null, cat: 'none', min: 0, range: '13:00 – 14:00', label: '静默未计额', en: 'Silence excluded', ja: '無音（対象外）' },
    { h: 14, kind: 'session', sid: 'w-jp', cat: 'work', min: 44, range: '14:00 – 16:00', label: '日本代理商谈 S-03 落地与定价复核', en: 'S-03 rollout & pricing review with Japan distributor', ja: '日本代理店との S-03 展開・価格再確認' },
    { h: 15, kind: 'session', sid: 'w-jp', cat: 'work', min: 28, range: '14:00 – 16:00', label: '日本代理商谈 S-03 落地与定价复核', en: 'S-03 rollout & pricing review with Japan distributor', ja: '日本代理店との S-03 展開・価格再確認' },
    { h: 16, kind: 'frag', sid: null, cat: 'none', min: 6, range: '16:00 – 17:00', label: '茶水间寒暄', en: 'Pantry small talk', ja: '給湯室での雑談' },
    { h: 17, kind: 'session', sid: 's-17', cat: 'social', min: 32, range: '17:00 – 18:00', label: '王总线上拉齐定价', en: 'Online pricing alignment with Mr. Wang', ja: '王さんとオンライン価格すり合わせ' },
    { h: 18, kind: 'frag', sid: null, cat: 'none', min: 5, range: '18:00 – 19:00', label: '傍晚路口备忘', en: 'Evening crosswalk memo', ja: '夕方のメモ' },
    { h: 19, kind: 'live', sid: 'now-19', cat: 'chitchat', min: 30, range: '19:00 – 20:00', label: '聆听中', en: 'Listening now', ja: 'リスニング中' },
    { h: 20, kind: 'future', sid: null, cat: 'none', min: 0, range: '20:00 – 21:00', label: '尚未到达', en: 'Not yet reached', ja: '未到達' },
    { h: 21, kind: 'future', sid: null, cat: 'none', min: 0, range: '21:00 – 22:00', label: '尚未到达', en: 'Not yet reached', ja: '未到達' },
    { h: 22, kind: 'future', sid: null, cat: 'none', min: 0, range: '22:00 – 23:00', label: '尚未到达', en: 'Not yet reached', ja: '未到達' },
    { h: 23, kind: 'future', sid: null, cat: 'none', min: 0, range: '23:00 – 24:00', label: '尚未到达', en: 'Not yet reached', ja: '未到達' }
  ];

  // 48 个半小时节拍真实拓扑数据（同会话合并 / 相邻异会话切分 / 零散对话 / 会话密集度）
  const SLOTS_48 = (() => {
    const arr = Array.from({ length: 48 }, (_, i) => ({ slot: i, kind: 'empty', sid: 0, cat: 'meeting', density: 0, title: '' }));
    const put = (slots, kind, sid, cat, densities, title) => {
      slots.forEach((s, idx) => { arr[s] = { slot: s, kind, sid, cat, density: densities[idx], title }; });
    };
    put([0, 1], 'session', 1, 'learning', [0.70, 0.44], '00:00–01:00 · 合并 2 拍 · 深夜复盘');
    put([17], 'session', 2, 'learning', [0.56], '08:30–09:00 · 学习 · 通勤语音备忘');
    put([18], 'frag', 0, 'none', [0.20], '08:58 · 零散对话 · 等电梯嘀咕');
    put([19], 'session', 3, 'work', [0.76], '09:30–10:00 · 工作 · David 同步报价');
    put([20], 'frag', 0, 'none', [0.18], '10:08 · 零散对话 · 倒咖啡自言自语');
    put([21, 22, 23], 'session', 4, 'meeting', [0.74, 0.98, 0.84], '10:30–12:00 · 合并 3 拍 · SDK 评估会');
    put([24, 25], 'session', 5, 'meal', [0.64, 0.48], '12:00–13:00 · 切分新会话 · 午餐聊延迟');
    put([29, 30], 'session', 6, 'work', [0.66, 0.84], '14:30–15:30 · 合并 2 拍 · 日本代理落地');
    put([32], 'frag', 0, 'none', [0.20], '16:10 · 零散对话 · 茶水间寒暄');
    put([34], 'session', 7, 'social', [0.72], '17:00–17:30 · 社交 · 王总拉齐定价');
    put([36], 'frag', 0, 'none', [0.16], '18:12 · 零散对话 · 傍晚路口备忘');
    put([38, 39], 'session', 8, 'chitchat', [0.88, 0.68], '19:00–现在 · 合并 2 拍 · 和田中聊上线');
    return arr;
  })();
  const NOW_SLOT_48 = 39;

  function extractSegments48() {
    const segs = [];
    let i = 0;
    while (i < 48) {
      const s = SLOTS_48[i];
      if (s.kind === 'session') {
        let j = i + 1;
        while (j < 48 && SLOTS_48[j].kind === 'session' && SLOTS_48[j].sid === s.sid) j++;
        segs.push({ kind: 'session', sid: s.sid, cat: s.cat, start: i, end: j - 1, items: SLOTS_48.slice(i, j) });
        i = j;
      } else {
        if (s.kind === 'frag') segs.push({ kind: 'frag', start: i, end: i, items: [s] });
        i++;
      }
    }
    return segs;
  }
  const SEGS_48 = extractSegments48();

  const COPY = {
    zh: {
      date: '4月30日 · 星期四', today: '今日记忆', totalLbl: '记忆总时长', savedTag: '今日已留存',
      silentMeta: '8 段对话 · 静默 13h 55m 不计额',
      emptySilentMeta: '0 段对话 · 静默 19h 00m 不计额',
      recentTitle: '最近',
      totalHelp: '按所有已连接设备的有效聆听时段合并去重计算，静默时段自动过滤不计入套餐额度。',
      hr: 'h', min: 'm', seg: '8 段记忆',
      slotSummary: (h, item) => {
        const range = `${String(h).padStart(2,'0')}:00 – ${String(h+1).padStart(2,'0')}:00`;
        return item.min > 0 ? `${range} · ${item.label} · ${item.min} 分钟` : `${range} · ${item.label}`;
      },
      hourSummary: (h, m) => `${String(h).padStart(2,'0')}:00–${String(h+1).padStart(2,'0')}:00 · ${m} 分钟`,
      hi: '刚刚聊到的重点', all: '全部', artifactsLbl: '产出物',
      loadMore: '上划载入更多', loadingMore: '正在载入更多…', loadedAll: n => `已显示全部 ${n} 段记忆`,
      quote: '樱花季前上线最好，赶得上就冲一版，渠道定价先锁死。', quoteTitle: '和田中聊日本上线时机',
      brief: '日报', briefDate: '4月29日', briefDateFull: '4月29日 · 周三', briefBody: '产品继续聚焦聆听、检索与召回；记忆宫殿倾向分形界面。',
      briefProse: '上午继续围绕聆听、检索与召回几条主线推进，声纹延迟目标压到 80ms 内还需真机复测；下午看了记忆宫殿的分形界面思路，下一轮方案和 MVP 边界待进一步确认。',
      people: '人物', peopleCount: '22', peopleUnit: '位人物', peopleTodo: '7 位待标记',
      agentShort: 'Agent', agentBentoPill: '连接 Agent',
      briefDay: '29', briefMeta: '4月 · 周三', manage: '管理', monthFmt: (y, m) => `${y}年${m}月`,
      modeTimeline: '时间轴', modeList: '列表', recallWord: '回忆',
      connectAgent: '连接 Agent', gptTitle: '在 ChatGPT 中使用 Hemory',
      gptBody: '授权后在 ChatGPT 里直接查找、整理和追问你的记忆，支持多账号授权。', gptCta: '连接 ChatGPT'
    },
    en: {
      date: 'Thursday, Apr 30', today: 'Today’s memories', totalLbl: 'Total memory time', savedTag: 'Saved today',
      silentMeta: '8 conversations · 13h 55m silence excluded',
      emptySilentMeta: '0 conversations · 19h 00m silence excluded',
      recentTitle: 'Recent',
      totalHelp: 'Merged across connected devices; silent periods are excluded from your quota.',
      hr: 'h', min: 'm', seg: '8 memories',
      slotSummary: (h, item) => {
        const range = `${String(h).padStart(2,'0')}:00 – ${String(h+1).padStart(2,'0')}:00`;
        const lbl = item.kind === 'future' ? 'Not yet reached' : item.kind === 'silent' ? 'Silence excluded' : item.kind === 'live' ? 'Listening now' : item.kind === 'frag' ? 'Brief murmur' : `${item.cat[0].toUpperCase() + item.cat.slice(1)}`;
        return item.min > 0 ? `${range} · ${lbl} · ${item.min} min` : `${range} · ${lbl}`;
      },
      hourSummary: (h, m) => `${String(h).padStart(2,'0')}:00–${String(h+1).padStart(2,'0')}:00 · ${m} min`,
      hi: 'Latest highlight', all: 'All', artifactsLbl: 'Artifacts',
      loadMore: 'Scroll to load more', loadingMore: 'Loading more…', loadedAll: n => `All ${n} memories shown`,
      quote: 'Launching before cherry blossom season is ideal — lock channel pricing first.', quoteTitle: 'Japan launch timing with Tanaka',
      brief: 'Daily brief', briefDate: 'Apr 29', briefDateFull: 'Apr 29 · Wed', briefBody: 'Focused on listening, retrieval, and recall; memory palace leaning toward fractal layout.',
      briefProse: 'Morning focused on listening, retrieval, and recall, with voiceprint latency targeted under 80ms pending device validation. Afternoon reviewed the fractal layout direction for Memory Palace before locking MVP scope.',
      people: 'People', peopleCount: '22', peopleUnit: 'people', peopleTodo: '7 to label',
      agentShort: 'Agent', agentBentoPill: 'Connect Agent',
      briefDay: '29', briefMeta: 'Apr · Wed', manage: 'Manage', monthFmt: (y, m) => `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m - 1]} ${y}`,
      modeTimeline: 'Timeline', modeList: 'List', recallWord: 'Recall',
      connectAgent: 'Connect Agent', gptTitle: 'Use Hemory in ChatGPT',
      gptBody: 'Search and recall your conversations directly in ChatGPT. Multi-account ready.', gptCta: 'Connect ChatGPT'
    },
    ja: {
      date: '4月30日・木曜日', today: '今日の記憶', totalLbl: '記憶の合計時間', savedTag: '本日の記録',
      silentMeta: '8 件の会話 · 無音 13h 55m 対象外',
      emptySilentMeta: '0 件の会話 · 無音 19h 00m 対象外',
      recentTitle: '最近',
      totalHelp: '複数デバイスの重複と無音区間を除いた実質会話時間を集計しています。',
      hr: 'h', min: 'm', seg: '記憶 8 件',
      slotSummary: (h, item) => {
        const range = `${String(h).padStart(2,'0')}:00 – ${String(h+1).padStart(2,'0')}:00`;
        const lbl = item.kind === 'future' ? '未到達' : item.kind === 'silent' ? '無音（対象外）' : item.kind === 'live' ? 'リスニング中' : item.kind === 'frag' ? '短いメモ' : item.cat;
        return item.min > 0 ? `${range} · ${lbl} · ${item.min} 分` : `${range} · ${lbl}`;
      },
      hourSummary: (h, m) => `${String(h).padStart(2,'0')}:00–${String(h+1).padStart(2,'0')}:00 · ${m} 分`,
      hi: '直近のハイライト', all: 'すべて', artifactsLbl: '成果物',
      loadMore: 'スクロールでさらに読み込む', loadingMore: '読み込み中…', loadedAll: n => `全 ${n} 件の記憶を表示済み`,
      quote: '桜の季節前にリリースできればベスト。まず代理店の価格帯を固めよう。', quoteTitle: '田中さんと日本リリースの時期を相談',
      brief: '日報', briefDate: '4月29日', briefDateFull: '4月29日・水', briefBody: 'リスニング・検索・リコール体験に注力。記憶の宮殿はフラクタル構成を検討中。',
      briefProse: '午前はリスニング・検索・リコール体験を中心に議論し、声紋遅延 80ms 以内の目標は実機で再検証予定。午後は記憶の宮殿のフラクタル UI 構成と MVP 範囲の整理を進めました。',
      people: '人物', peopleCount: '22', peopleUnit: '人', peopleTodo: '7 人未ラベル',
      agentShort: 'Agent', agentBentoPill: 'Agent を接続',
      briefDay: '29', briefMeta: '4月・水', manage: '管理', monthFmt: (y, m) => `${y}年${m}月`,
      modeTimeline: '時間軸', modeList: '一覧', recallWord: '記憶',
      connectAgent: 'Agent を接続', gptTitle: 'ChatGPT で Hemory を使う',
      gptBody: '認証すると ChatGPT から過去の記憶を直接検索・整理できます。複数アカウント対応。', gptCta: 'ChatGPT に接続'
    }
  };

  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

  function lang() {
    // DYN-05：优先读取运行态语言（window.currentLang / documentElement.lang），确保设置页实时切换语言即刻生效
    const l = (typeof window.currentLang === 'string' && window.currentLang)
      || document.documentElement.lang
      || new URLSearchParams(location.search).get('lang')
      || 'zh';
    return l.startsWith('ja') ? 'ja' : l.startsWith('en') ? 'en' : 'zh';
  }
  const tr = k => (COPY[lang()] || COPY.zh)[k];
  const ic = (name, size = 16) => `<i data-lucide="${name}" width="${size}" height="${size}" aria-hidden="true"></i>`;

  /* ── V3-A 聆听胶囊 SDF 几何 + 物理引擎（1:1 对齐 listen-lab.html 深润档 + 方案 1 反向内凹） ── */
  const GEO = { W: 154, H: 52, rows: 11, cols: 34, cell: 2.35, step: 4.15, padY: 4.1, padRight: 6.2 };
  const DEEP_UG = { depth: 25, reach: 0.86, strength: 0.64, cavity: 0.40 };
  const N = GEO.rows * GEO.cols;
  const pIdx = (c, r) => r * GEO.cols + c;

  const SDF = (() => {
    const { W, H } = GEO, r = H * 0.5, xL = r, xR = W - r;
    const inward = new Float32Array(W * H), xNorm = new Float32Array(W * H), rightCap = new Float32Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const cx = x < xL ? xL : (x > xR ? xR : x);
        const dist = r - Math.hypot(x - cx, y - r);
        inward[i] = Math.max(0, dist);
        xNorm[i] = x / (W - 1);
        const dCap = Math.hypot((x - (W - 10)) / 36, (y - r) / (r * 0.96));
        rightCap[i] = Math.max(0, 1 - dCap);
      }
    }
    return { inward, xNorm, rightCap };
  })();

  const V3A = (() => {
    const a = new Float32Array(N), v = new Float32Array(N), T = new Float32Array(N), stiff = new Float32Array(N);
    for (let c = 0; c < GEO.cols; c++) for (let r = 0; r < GEO.rows; r++) stiff[pIdx(c, r)] = 140 + 175 * hash(c + 7, r + 3);
    const histLen = 90, histLv = new Float32Array(histLen);
    let histHead = 0, flow = 0, energyHold = 0.42, level = 0.45, lastTs = performance.now();

    function update(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const t = now * 0.001;
      // 柔和自然对话语音包络
      const phrase = 0.5 + 0.5 * Math.sin(t * 1.35) * Math.cos(t * 0.57);
      const syl = 0.5 + 0.5 * Math.sin(t * 6.8 + Math.sin(t * 2.1));
      const targetLv = clamp01(0.18 + 0.62 * phrase * (0.45 + 0.55 * syl));
      level += (targetLv - level) * (1 - Math.exp(-dt / (targetLv > level ? 0.04 : 0.18)));
      energyHold += (level - energyHold) * (1 - Math.exp(-dt / (level > energyHold ? 0.08 : 0.65)));
      histHead = (histHead + 1) % histLen;
      histLv[histHead] = level;

      flow += dt * (1.0 + 5.8 * level);
      const dynPow = lerp(1.85, 0.95, clamp01(energyHold * 1.25));
      for (let r = 0; r < GEO.rows; r++) {
        const rowSpeed = 0.42 + 0.78 * hash(r + 5, 3), rowPhase = hash(r, 11) * 6.2832;
        const rowReach = 26 * (0.80 + 0.20 * hash(r + 3, 19));
        const pf = 0.52 + 0.48 * Math.sin((r / (GEO.rows - 1)) * Math.PI);
        for (let c = 0; c < GEO.cols; c++) {
          const id = pIdx(c, r);
          if (c >= rowReach) { T[id] = 0; continue; }
          const h1 = hash(c, r), h2 = hash(c + 31, r + 17), normX = 1 - c / rowReach;
          const tail = Math.pow(Math.max(0, normX), dynPow);
          const w1 = Math.sin(c * 0.48 - flow * rowSpeed + rowPhase + h2 * 2.4);
          const w2 = Math.sin(c * 1.18 - flow * rowSpeed * 0.45 + rowPhase * 1.7);
          const wave = Math.max(0, 0.6 * w1 + 0.4 * w2);
          const lv = histLv[(histHead - Math.min(histLen - 1, Math.round(c * 1.4)) + histLen) % histLen];
          const srcEdge = 0.54 * Math.exp(-c / 2.6) * (0.42 + 0.82 * level) * (0.55 + 0.45 * pf);
          const listenT = 0.14 + wave * (0.16 + 1.02 * lv * (0.45 + 0.55 * pf)) + 0.58 * lv * pf * (0.7 + 0.3 * h1);
          const cellX = GEO.W - GEO.padRight - c * GEO.step - GEO.cell * 0.5;
          const textShield = lerp(0.22, 1.0, smoothstep(58, 96, cellX));
          T[id] = (tail * listenT * (0.78 + 0.44 * h1) + srcEdge) * textShield;
        }
      }
      const sub = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / sub;
      for (let s = 0; s < sub; s++) for (let i = 0; i < N; i++) {
        const k = stiff[i], cd = 2 * 0.62 * Math.sqrt(k);
        v[i] += (k * (T[i] - a[i]) - cd * v[i]) * h;
        a[i] += v[i] * h;
      }
      return { level, energyHold };
    }

    const bufCv = document.createElement('canvas');
    bufCv.width = GEO.W; bufCv.height = GEO.H;
    const bufCtx = bufCv.getContext('2d');
    const bufImg = bufCtx.createImageData(GEO.W, GEO.H);

    function paint(cv, isDark, isLive = true) {
      const dpr = window.devicePixelRatio || 1;
      const cw = Math.max(120, Math.round(cv.clientWidth || GEO.W));
      const ch = Math.max(44, Math.round(cv.clientHeight || GEO.H));
      if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) {
        cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
      }
      cv.dataset.hmLive = isLive ? '1' : '0';
      const ctx = cv.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);

      // AUDIT-07：停听/待机态（「开始聆听」）严格归零绿色底光与动态绿点，呈沉静哑光深炭物理胶囊
      if (!isLive) {
        const sx = cv.width / GEO.W, sy = cv.height / GEO.H;
        const rRad = cv.height * 0.5;
        ctx.fillStyle = isDark ? '#14171C' : '#1C2023';
        ctx.beginPath();
        ctx.roundRect(0, 0, cv.width, cv.height, rRad);
        ctx.fill();
        ctx.strokeStyle = isDark ? 'rgba(235,240,245,0.14)' : 'rgba(255,255,255,0.08)';
        ctx.lineWidth = dpr;
        ctx.beginPath();
        ctx.roundRect(0.5 * dpr, 0.5 * dpr, cv.width - dpr, cv.height - dpr, (cv.height - dpr) * 0.5);
        ctx.stroke();

        // 右侧极轻静止中性微点阵（0% 绿意、0% 动画，仅作同源硬件声腔纹理呼应）
        const halfY = GEO.H * 0.5, capR = halfY - 1.4, rightCenterX = GEO.W - halfY;
        const idleCols = 14;
        ctx.fillStyle = isDark ? 'rgb(198,206,216)' : 'rgb(212,218,226)';
        for (let r = 0; r < GEO.rows; r++) {
          const pf = 0.45 + 0.55 * Math.sin((r / (GEO.rows - 1)) * Math.PI);
          for (let c = 0; c < idleCols; c++) {
            const cx = GEO.W - GEO.padRight - c * GEO.step - GEO.cell * 0.5;
            const cy = GEO.padY + r * GEO.step + GEO.cell * 0.5;
            if (cx > rightCenterX && Math.hypot(cx - rightCenterX, cy - halfY) + GEO.cell * 0.38 > capR) continue;
            const fadeX = Math.pow(Math.max(0, 1 - c / idleCols), 1.6);
            const alpha = 0.17 * fadeX * pf;
            if (alpha <= 0.015) continue;
            ctx.globalAlpha = alpha;
            const rad = (GEO.cell * 0.36) * ((sx + sy) * 0.5);
            ctx.beginPath();
            ctx.arc(cx * sx, cy * sy, rad, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
        return;
      }

      // 方案 1 反向内凹：浅色柔炭 #1C2023 · 深色黑曜石暗腔 #0B0D0F
      const bgRGB = isDark ? [11, 13, 15] : [28, 32, 35];
      const ugRGB = isDark ? [124, 182, 52] : [122, 178, 52];
      const dotBase = isDark ? [198, 234, 122] : [207, 243, 137];
      const coreRGB = [246, 255, 224];

      const live = 0.56 + 0.44 * clamp01(level * 1.15);
      const reach = clamp01(DEEP_UG.reach + 0.08 * clamp01(energyHold * 1.25));
      const startX = 1 - reach, invDepth = 1 / DEEP_UG.depth;
      const data = bufImg.data;
      for (let i = 0, p = 0; i < GEO.W * GEO.H; i++, p += 4) {
        let g = 0;
        const xn = SDF.xNorm[i];
        if (xn > startX) {
          const ux = (xn - startX) / reach;
          const wx = Math.pow(ux, 1.45);
          const wWall = Math.pow(Math.max(0, 1 - SDF.inward[i] * invDepth), 1.85);
          const wCap = Math.pow(SDF.rightCap[i], 1.6) * DEEP_UG.cavity;
          g = Math.min(1, (wWall * wx + wCap) * DEEP_UG.strength * live);
        }
        data[p] = bgRGB[0] + (ugRGB[0] - bgRGB[0]) * g;
        data[p + 1] = bgRGB[1] + (ugRGB[1] - bgRGB[1]) * g;
        data[p + 2] = bgRGB[2] + (ugRGB[2] - bgRGB[2]) * g;
        data[p + 3] = 255;
      }
      bufCtx.putImageData(bufImg, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(bufCv, 0, 0, cv.width, cv.height);

      const sx = cv.width / GEO.W, sy = cv.height / GEO.H;
      // 深色主题左半暗区 12%→0% 渐隐细微光，右侧发光区零描边
      if (isDark) {
        const leftRim = ctx.createLinearGradient(0, 0, cv.width, 0);
        leftRim.addColorStop(0.00, 'rgba(235,240,245,0.12)');
        leftRim.addColorStop(0.35, 'rgba(235,240,245,0.054)');
        leftRim.addColorStop(0.60, 'rgba(235,240,245,0)');
        leftRim.addColorStop(1.00, 'rgba(235,240,245,0)');
        ctx.strokeStyle = leftRim;
        ctx.lineWidth = dpr;
        ctx.beginPath();
        ctx.roundRect(0.5 * dpr, 0.5 * dpr, cv.width - dpr, cv.height - dpr, (cv.height - dpr) * 0.5);
        ctx.stroke();
      }

      // 纯圆点声场（0.64×~1.08× 粒径呼吸）
      const halfY = GEO.H * 0.5, capR = halfY - 1.2, rightCenterX = GEO.W - halfY;
      for (let r = 0; r < GEO.rows; r++) {
        for (let c = 0; c < GEO.cols; c++) {
          const rawA = a[pIdx(c, r)];
          if (rawA <= 0.016) continue;
          const alpha = rawA > 1 ? 1 : rawA;
          const cx = GEO.W - GEO.padRight - c * GEO.step - GEO.cell * 0.5;
          const cy = GEO.padY + r * GEO.step + GEO.cell * 0.5;
          if (cx > rightCenterX && Math.hypot(cx - rightCenterX, cy - halfY) + GEO.cell * 0.38 > capR) continue;
          const hot = smoothstep(0.68, 1.18, rawA) * 0.58;
          ctx.fillStyle = `rgb(${Math.round(lerp(dotBase[0], coreRGB[0], hot))},${Math.round(lerp(dotBase[1], coreRGB[1], hot))},${Math.round(lerp(dotBase[2], coreRGB[2], hot))})`;
          ctx.globalAlpha = alpha;
          const rad = (GEO.cell * 0.5 * (0.64 + 0.44 * alpha)) * ((sx + sy) * 0.5);
          ctx.beginPath();
          ctx.arc(cx * sx, cy * sy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    return { update, paint };
  })();

  /* ── 暂定演化 A2：内凹声腔 + 声能余温场（1:1 对齐 trace-board-lab.html） ── */
  function paintTraceA2(cv, ts, isDark) {
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(200, cv.clientWidth || 306), h = 56;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const t = ts * 0.0018, pulse = 0.5 + 0.5 * Math.sin(t * 1.7);
    const accent = isDark ? [150, 204, 71] : [93, 138, 20];
    const bright = isDark ? [206, 242, 134] : [75, 115, 21];
    const core = [244, 255, 222];
    const under = isDark ? [124, 182, 52] : [93, 138, 20];
    const ink = isDark ? [229, 232, 235] : [22, 28, 31];

    const padX = 6, topY = 7, botY = h - 7, colStep = (w - padX * 2) / 23, rows = 6, rowStep = (botY - topY) / (rows - 1);

    // 1. 底层苔青绿声能余温漫射光
    for (let hr = 0; hr < 24; hr++) {
      const mins = BINS_24[hr];
      if (mins <= 0) continue;
      const cx = padX + hr * colStep, energy = mins / 60, isNow = hr === CURRENT_HOUR;
      const radius = 16 + 12 * energy;
      const alpha = (isDark ? 0.24 : 0.15) * (0.35 + 0.65 * energy) * (isNow ? (0.85 + 0.25 * pulse) : 1);
      const g = ctx.createRadialGradient(cx, botY - 6 * energy, 1, cx, botY - 6 * energy, radius);
      g.addColorStop(0, `rgba(${under[0]},${under[1]},${under[2]},${alpha.toFixed(3)})`);
      g.addColorStop(0.55, `rgba(${under[0]},${under[1]},${under[2]},${(alpha * 0.42).toFixed(3)})`);
      g.addColorStop(1, `rgba(${under[0]},${under[1]},${under[2]},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(cx - radius, 0, radius * 2, h);
    }

    if (selectedHour !== null) {
      const sx = padX + selectedHour * colStep;
      ctx.fillStyle = isDark ? 'rgba(150,204,71,0.13)' : 'rgba(93,138,20,0.09)';
      ctx.beginPath(); ctx.roundRect(sx - 6.5, topY - 4, 13, botY - topY + 8, 6.5); ctx.fill();
    }

    let peakHr = -1, peakVal = 0;
    for (let hr = 0; hr < 24; hr++) if (BINS_24[hr] > peakVal) { peakVal = BINS_24[hr]; peakHr = hr; }

    // 2. 纯圆珠列（去掉满铺灰底点纱窗，无记忆小时仅在基线留 1 颗极轻微点）
    for (let hr = 0; hr < 24; hr++) {
      const cx = padX + hr * colStep, mins = BINS_24[hr];
      const isFuture = hr > CURRENT_HOUR, isNow = hr === CURRENT_HOUR, isPeak = hr === peakHr && peakVal > 0, isSel = selectedHour === hr;
      if (mins <= 0) {
        ctx.fillStyle = `rgba(${ink[0]},${ink[1]},${ink[2]},${isFuture ? (isDark ? 0.07 : 0.06) : (isDark ? 0.19 : 0.15)})`;
        ctx.beginPath(); ctx.arc(cx, botY, isFuture ? 1.1 : 1.5, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      const exactBeads = Math.max(0.55, (mins / 60) * rows), fullCount = Math.ceil(exactBeads);
      for (let b = 0; b < fullCount; b++) {
        const cy = botY - b * rowStep, fillFrac = clamp01(exactBeads - b), isTop = b === fullCount - 1;
        const wave = 0.5 + 0.5 * Math.sin(t * (isNow ? 2.2 : 1.1) - b * 0.55 + hr * 0.7);
        let rad = 2.9 * (0.62 + 0.38 * fillFrac) * (isNow && isTop ? (0.94 + 0.16 * pulse) : 1.0);
        if (isSel || (isPeak && isTop)) rad *= 1.10;
        let alpha = (0.40 + 0.58 * fillFrac) * (0.85 + 0.15 * wave);
        if ((isNow && isTop) || (isPeak && isTop)) alpha = 1.0;
        let rC, gC, bC;
        if (isDark && isTop && (isPeak || isNow)) { rC = core[0]; gC = core[1]; bC = core[2]; }
        else {
          const hot = (isNow && isTop) || isSel ? 0.65 : (b / rows) * 0.45;
          rC = Math.round(lerp(accent[0], bright[0], hot));
          gC = Math.round(lerp(accent[1], bright[1], hot));
          bC = Math.round(lerp(accent[2], bright[2], hot));
        }
        ctx.fillStyle = `rgba(${rC},${gC},${bC},${clamp01(alpha).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  /* ── R1 / R2 / R3：面向全屏整体观感的 3 款 48 拍极简多彩会话聚散引擎 ── */
  const CAT_PALETTE = {
    light: {
      learning: [40, 168, 184],
      work:     [91, 143, 240],
      meeting:  [127, 102, 214],
      social:   [223, 107, 159],
      chitchat: [229, 115, 92],
      meal:     [224, 180, 52],
    },
    dark: {
      learning: [63, 196, 211],
      work:     [141, 181, 250],
      meeting:  [138, 108, 232],
      social:   [247, 160, 208],
      chitchat: [238, 110, 94],
      meal:     [245, 220, 128],
    }
  };
  function auroraColor(slot, density, isDark) {
    // 昼夜自然光谱（清晨清冰青 → 正午苔青绿 → 高密暖琥珀 → 暮光柔珊瑚）
    const dayPos = slot / 47;
    const stops = isDark
      ? [[104, 188, 212], [150, 208, 74], [228, 186, 84], [228, 136, 98]]
      : [[56, 146, 176], [96, 146, 28], [198, 146, 38], [202, 108, 72]];
    const mixPos = clamp01(dayPos * 0.72 + density * 0.36) * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(mixPos));
    const f = mixPos - i;
    return [
      Math.round(lerp(stops[i][0], stops[i + 1][0], f)),
      Math.round(lerp(stops[i][1], stops[i + 1][1], f)),
      Math.round(lerp(stops[i][2], stops[i + 1][2], f)),
    ];
  }

  function paintHero48(cv, mode, ts, isDark) {
    const dpr = Math.min(window.devicePixelRatio || 2, 2);
    const w = Math.max(200, cv.clientWidth || 336);
    const h = mode === 'r1' ? 36 : mode === 'r2' ? 40 : 42;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const pulse = 0.5 + 0.5 * Math.sin(ts * 0.003);
    const padX = mode === 'r1' ? 8 : 2;
    const trackW = w - padX * 2;
    const step = trackW / 48;
    const selSid = (selectedSlot48 !== null && SLOTS_48[selectedSlot48]?.kind === 'session') ? SLOTS_48[selectedSlot48].sid : -1;
    const ink = isDark ? [229, 232, 235] : [22, 28, 31];

    if (mode === 'r1') {
      /* ── R1：黑曜石光学棱镜窗（与右上聆听胶囊 + 右下回忆印章形成三点黑曜石硬件材质呼应！） ── */
      const pal = CAT_PALETTE.dark; // 在黑曜石暗玻璃窗内，亮/暗双主题统一用通透光学色！
      const barY = 7, barH = 14, fragY = 28;

      // 1. 腔内底层柔和彩色光学漫射光（与聆听胶囊深润档 SDF 底光师出同门）
      SEGS_48.filter(s => s.kind === 'session').forEach(sg => {
        const x0 = padX + sg.start * step, x1 = padX + (sg.end + 1) * step;
        const cx = (x0 + x1) / 2, rx = Math.max(16, (x1 - x0) * 0.95);
        const rgb = pal[sg.cat] || pal.meeting;
        const avgD = sg.items.reduce((a, b) => a + b.density, 0) / sg.items.length;
        const g = ctx.createRadialGradient(cx, barY + barH * 0.7, 1, cx, barY + barH * 0.7, rx);
        g.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(0.28 * avgD).toFixed(3)})`);
        g.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(cx - rx, 0, rx * 2, h);
      });

      // 2. 暗玻璃微轨底
      ctx.fillStyle = 'rgba(255,255,255,0.055)';
      ctx.beginPath(); ctx.roundRect(padX, barY, trackW, barH, barH / 2); ctx.fill();

      // 3. 光学分类合并彩带（相邻异会话切出锐利暗黑玻璃缝）
      SEGS_48.filter(s => s.kind === 'session').forEach(sg => {
        const x0 = padX + sg.start * step + 1.2, x1 = padX + (sg.end + 1) * step - 1.2;
        const cw = Math.max(4, x1 - x0), rad = Math.min(5.5, cw / 2, barH / 2);
        const rgb = pal[sg.cat] || pal.meeting;
        const isSel = selSid === sg.sid;
        const hasNow = sg.start <= NOW_SLOT_48 && NOW_SLOT_48 <= sg.end;

        const lg = ctx.createLinearGradient(x0, 0, x1, 0);
        sg.items.forEach((it, idx) => {
          const stop = sg.items.length === 1 ? 0.5 : idx / (sg.items.length - 1);
          const al = 0.56 + 0.42 * it.density;
          if (sg.items.length === 1) {
            lg.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${al.toFixed(3)})`);
            lg.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${al.toFixed(3)})`);
          } else {
            lg.addColorStop(stop, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${al.toFixed(3)})`);
          }
        });
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.roundRect(x0, barY, cw, barH, rad); ctx.fill();

        // 顶部 1px 玻璃折射高光线
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath(); ctx.roundRect(x0 + 1, barY + 0.8, Math.max(2, cw - 2), 1.2, 1); ctx.fill();

        if (hasNow) {
          ctx.fillStyle = `rgba(255,255,255,${(0.38 + 0.44 * pulse).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(x1 - Math.min(4, cw / 2), barY + barH / 2, 1.9, 0, Math.PI * 2); ctx.fill();
        }
        if (isSel) {
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.roundRect(x0 - 1, barY - 1, cw + 2, barH + 2, rad + 1); ctx.stroke();
        }
      });

      // 4. 零散对话：暗窗底部星尘银白微点（极克制不争色）
      SEGS_48.filter(s => s.kind === 'frag').forEach(sg => {
        const cx = padX + (sg.start + 0.5) * step;
        const isSel = selectedSlot48 === sg.start;
        ctx.fillStyle = isSel ? '#FFFFFF' : 'rgba(229,232,235,0.44)';
        ctx.beginPath(); ctx.arc(cx, fragY, isSel ? 2.8 : 1.8, 0, Math.PI * 2); ctx.fill();
      });

    } else if (mode === 'r2') {
      /* ── 新 R2：陶瓷细釉彩带（零外盒、零描边、零光斑：10px 瓷釉胶囊彩带 + 精密 48 拍微尺刻 + 零散微点） ── */
      const pal = isDark ? CAT_PALETTE.dark : CAT_PALETTE.light;
      const barY = 7, barH = 11, fragY = 25, tickY = 36;

      // 1. 极淡 10px 主轨隐底（不加盒框，保持净画布通透）
      ctx.fillStyle = `rgba(${ink[0]},${ink[1]},${ink[2]},${isDark ? 0.055 : 0.045})`;
      ctx.beginPath(); ctx.roundRect(padX, barY, trackW, barH, barH / 2); ctx.fill();

      // 2. 合并会话瓷釉彩带（柔和建筑分类色 + 内部半小时明度梯度，零描边、零竖线）
      SEGS_48.filter(s => s.kind === 'session').forEach(sg => {
        const x0 = padX + sg.start * step + 1.3, x1 = padX + (sg.end + 1) * step - 1.3;
        const cw = Math.max(4.5, x1 - x0), rad = Math.min(barH / 2, cw / 2);
        const rgb = pal[sg.cat] || pal.meeting;
        const isSel = selSid === sg.sid;
        const hasNow = sg.start <= NOW_SLOT_48 && NOW_SLOT_48 <= sg.end;

        const lg = ctx.createLinearGradient(x0, 0, x1, 0);
        sg.items.forEach((it, idx) => {
          const stop = sg.items.length === 1 ? 0.5 : idx / (sg.items.length - 1);
          const al = isDark ? (0.56 + 0.42 * it.density) : (0.58 + 0.40 * it.density);
          if (sg.items.length === 1) {
            lg.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${al.toFixed(3)})`);
            lg.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${al.toFixed(3)})`);
          } else {
            lg.addColorStop(stop, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${al.toFixed(3)})`);
          }
        });
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.roundRect(x0, barY, cw, barH, rad); ctx.fill();

        if (hasNow) {
          ctx.fillStyle = `rgba(255,255,255,${(0.35 + 0.45 * pulse).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(x1 - Math.min(3.5, cw / 2), barY + barH / 2, 1.8, 0, Math.PI * 2); ctx.fill();
        }
        if (isSel) {
          ctx.strokeStyle = isDark ? '#F2F4F6' : '#161C1F'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.roundRect(x0 - 1.2, barY - 1.2, cw + 2.4, barH + 2.4, rad + 1.2); ctx.stroke();
        }
      });

      // 3. 零散对话：轨下极简悬浮柔灰圆点（不画多余横线）
      SEGS_48.filter(s => s.kind === 'frag').forEach(sg => {
        const cx = padX + (sg.start + 0.5) * step;
        const isSel = selectedSlot48 === sg.start;
        ctx.fillStyle = isSel ? (isDark ? '#F2F4F6' : '#161C1F') : `rgba(${ink[0]},${ink[1]},${ink[2]},${isDark ? 0.44 : 0.36})`;
        ctx.beginPath(); ctx.arc(cx, fragY, isSel ? 2.8 : 1.9, 0, Math.PI * 2); ctx.fill();
      });

      // 4. 瑞士腕表级 48 拍极微底尺刻（仅 1.5px~3.5px 高，安静暗示每半小时总结节拍）
      for (let i = 0; i <= 48; i++) {
        const x = padX + i * step;
        const isMajor = i % 12 === 0;
        const isHour = i % 2 === 0;
        const th = isMajor ? 4 : isHour ? 2.2 : 1.2;
        const al = isMajor ? (isDark ? 0.24 : 0.20) : isHour ? (isDark ? 0.12 : 0.10) : (isDark ? 0.055 : 0.05);
        ctx.fillStyle = `rgba(${ink[0]},${ink[1]},${ink[2]},${al})`;
        ctx.fillRect(x - 0.5, tickY - th, 1, th);
      }

    } else if (mode === 'r3') {
      /* ── 新 R3：多彩声织点阵带（Chromatic Dot Weave — 与右上 V3-A 圆点声场 100% 同源，零模糊 AI 发光！） ── */
      const pal = isDark ? CAT_PALETTE.dark : CAT_PALETTE.light;
      const bandY = 5, bandH = 22, midY = bandY + bandH / 2, fragY = 34;

      // 1. 极淡时间底丝（不套盒子，直落净画布）
      ctx.fillStyle = `rgba(${ink[0]},${ink[1]},${ink[2]},${isDark ? 0.07 : 0.06})`;
      ctx.fillRect(padX, midY - 0.5, trackW, 1);

      // 2. 合并会话：极浅同色柔雾底胶囊（无描边，仅 13% 极淡底托把同会话抱成一体）+ 内部 3 排精密微圆点声场！
      SEGS_48.filter(s => s.kind === 'session').forEach(sg => {
        const x0 = padX + sg.start * step + 1.2, x1 = padX + (sg.end + 1) * step - 1.2;
        const cw = Math.max(5, x1 - x0);
        const rgb = pal[sg.cat] || pal.meeting;
        const isSel = selSid === sg.sid;

        // 极轻合并包络底色（明确合并边界与切分缝，绝不厚重）
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${isDark ? 0.16 : 0.13})`;
        ctx.beginPath(); ctx.roundRect(x0, bandY, cw, bandH, 7); ctx.fill();

        // 内部按每半小时密集度编织精密微圆点（每半小时 2 列 × 1~3 行，与 V3-A 聆听胶囊圆点语言一脉相承！）
        sg.items.forEach((it, idx) => {
          const slotIdx = sg.start + idx;
          const isNow = slotIdx === NOW_SLOT_48;
          const sx = padX + slotIdx * step;
          const rows = it.density > 0.72 ? 3 : it.density > 0.44 ? 2 : 1;
          const cols = 2;
          const rowGap = 5.4;
          for (let c = 0; c < cols; c++) {
            const dx = sx + (c === 0 ? step * 0.34 : step * 0.68);
            if (dx < x0 + 2 || dx > x1 - 2) continue;
            for (let r = 0; r < rows; r++) {
              const dy = midY + (r - (rows - 1) / 2) * rowGap;
              const wave = 0.5 + 0.5 * Math.sin(ts * 0.0026 - slotIdx * 0.7 + r * 0.9 + c * 0.6);
              const rad = (1.35 + 0.42 * it.density) * (isNow ? (0.9 + 0.22 * pulse) : (0.92 + 0.12 * wave));
              const al = (isDark ? 0.72 : 0.76) + (isDark ? 0.28 : 0.24) * it.density * (0.85 + 0.15 * wave);
              ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${clamp01(al).toFixed(3)})`;
              ctx.beginPath(); ctx.arc(dx, dy, rad, 0, Math.PI * 2); ctx.fill();
            }
          }
        });

        if (isSel) {
          ctx.strokeStyle = isDark ? '#F2F4F6' : '#161C1F'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.roundRect(x0 - 0.8, bandY - 0.8, cw + 1.6, bandH + 1.6, 7.6); ctx.stroke();
        }
      });

      // 3. 零散对话：无底胶囊，安静单颗中性灰微点落在下方
      SEGS_48.filter(s => s.kind === 'frag').forEach(sg => {
        const cx = padX + (sg.start + 0.5) * step;
        const isSel = selectedSlot48 === sg.start;
        ctx.fillStyle = isSel ? (isDark ? '#F2F4F6' : '#161C1F') : `rgba(${ink[0]},${ink[1]},${ink[2]},${isDark ? 0.46 : 0.36})`;
        ctx.beginPath(); ctx.arc(cx, fragY, isSel ? 2.9 : 1.9, 0, Math.PI * 2); ctx.fill();
      });
    }
  }

  // 纯净无壳 24 槽位条（对话类型区分官方分类色 + 已过静默实槽 + 零散微核 + 当前绿光 + 尚未到达空心框）
  function paintHeroSlots(cv, ts, isDark) {
    const rect = cv.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 2, 2);
    const w = Math.round(rect.width), h = Math.round(rect.height);
    if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const n = 24;
    const gap = 3.5;
    const padY = 4;
    const slotW = (w - gap * (n - 1)) / n;
    const slotH = h - padY * 2;
    const rad = Math.min(4.2, slotW * 0.38);
    const pulse = 0.5 + 0.5 * Math.sin(ts * 0.0026);
    const pal = isDark ? CAT_PALETTE.dark : CAT_PALETTE.light;
    const liveNow = document.getElementById('viewMHome')?.getAttribute('data-listen-state') === 'listening';

    for (let i = 0; i < n; i++) {
      const item = HOURS_24[i];
      const x = i * (slotW + gap);
      const y = padY;
      const isSel = selectedHour === i;

      if (item.kind === 'future') {
        // 尚未到达：极净空心细框，与已过静默拉开明显材质对比
        ctx.strokeStyle = isSel
          ? (isDark ? 'rgba(247, 248, 250, 0.55)' : 'rgba(14, 17, 20, 0.48)')
          : (isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(14, 17, 20, 0.13)');
        ctx.lineWidth = isSel ? 1.25 : 1;
        ctx.beginPath();
        ctx.roundRect(x + 0.5, y + 0.5, slotW - 1, slotH - 1, rad);
        ctx.stroke();
      } else if (item.kind === 'silent') {
        // 已过静默：纯净低对比实心哑光槽
        ctx.fillStyle = isSel
          ? (isDark ? '#2A2E35' : '#CFD4DC')
          : (isDark ? '#181A1E' : '#E2E5EB');
        ctx.beginPath();
        ctx.roundRect(x, y, slotW, slotH, rad);
        ctx.fill();
      } else if (item.kind === 'frag') {
        // 零散对话：静默底槽 + 居中低饱和微圆点核（明显弱于主对话，绝不抢戏）
        ctx.fillStyle = isDark ? '#181A1E' : '#E2E5EB';
        ctx.beginPath();
        ctx.roundRect(x, y, slotW, slotH, rad);
        ctx.fill();
        ctx.fillStyle = isDark ? 'rgba(247, 248, 250, 0.42)' : 'rgba(14, 17, 20, 0.34)';
        ctx.beginPath();
        ctx.arc(x + slotW / 2, y + slotH / 2, isSel ? 2.4 : 1.75, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === 'live' && liveNow) {
        // 当前小时（正在聆听）：唯一活跃苔青亮绿槽 + 克制呼吸辉光
        ctx.save();
        ctx.shadowColor = isDark ? 'rgba(150, 204, 71, 0.52)' : 'rgba(93, 138, 20, 0.28)';
        ctx.shadowBlur = isDark ? (9 + 4 * pulse) : 6;
        ctx.fillStyle = isDark ? '#96CC47' : '#5D8A14';
        ctx.beginPath();
        ctx.roundRect(x, y, slotW, slotH, rad);
        ctx.fill();
        ctx.restore();
      } else {
        // 有效对话：用 Hemory 官方对话分类色区分类型，明度/不透明度表达时长密度
        const rgb = pal[item.cat] || pal.meeting;
        const density = Math.min(1, Math.max(0.32, item.min / 52));
        const alpha = isDark ? (0.48 + 0.48 * density) : (0.50 + 0.46 * density);
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.roundRect(x, y, slotW, slotH, rad);
        ctx.fill();
      }

      if (isSel && item.kind !== 'future') {
        ctx.strokeStyle = isDark ? 'rgba(247, 248, 250, 0.78)' : 'rgba(14, 17, 20, 0.65)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(x - 0.5, y - 0.5, slotW + 1, slotH + 1, rad + 0.5);
        ctx.stroke();
      }
    }
  }

  function hasUnreadBrief() {
    try {
      const store = window.MH?._briefStore?.();
      if (store && store.reports) return Object.values(store.reports).some(r => !r.read);
    } catch (_) {}
    return true;
  }

  function isEmptyHome() {
    try {
      const dsId = (typeof currentDatasetId !== 'undefined') ? String(currentDatasetId) : (new URLSearchParams(location.search).get('dataset') || '');
      if (['0-day-user', 'cleared-user', 'empty'].includes(dsId)) return true;
      if (typeof tlEventsDB !== 'undefined' && Array.isArray(tlEventsDB) && tlEventsDB.length === 0) return true;
    } catch (_) {}
    return false;
  }

  function isAgentConnected() {
    try {
      if (window.MH?._hasChatgptConnection?.()) return true;
      if (typeof mcpKeysDB !== 'undefined' && Array.isArray(mcpKeysDB) && mcpKeysDB.length > 0) return true;
      if (document.getElementById('nxNav')?.classList.contains('has-mcp-key')) return true;
    } catch (_) {}
    return false;
  }

  function buildTapeSegments(isEmpty, liveNow) {
    if (isEmpty) {
      return Array.from({ length: 24 }, (_, h) => {
        const range = `${String(h).padStart(2, '0')}:00 – ${String(h + 1).padStart(2, '0')}:00`;
        if (h === CURRENT_HOUR && liveNow) {
          return { start: h, span: 1, kind: 'now', cat: 'none', range, label: '聆听中', en: 'Listening now', ja: 'リスニング中' };
        }
        if (h > CURRENT_HOUR) {
          return { start: h, span: 1, kind: 'future', cat: 'none', range, label: '尚未到达', en: 'Not yet reached', ja: '未到達' };
        }
        return { start: h, span: 1, kind: 'idle', cat: 'none', range, label: '静默未计额', en: 'Silence excluded', ja: '無音（対象外）' };
      });
    }
    const segs = [];
    let i = 0;
    while (i < HOURS_24.length) {
      const item = HOURS_24[i];
      if (item.kind === 'session' && item.sid) {
        let j = i + 1;
        while (j < HOURS_24.length && HOURS_24[j].kind === 'session' && HOURS_24[j].sid === item.sid) j++;
        segs.push({
          start: item.h,
          span: j - i,
          kind: 'session',
          cat: item.cat,
          range: item.range || `${String(item.h).padStart(2, '0')}:00 – ${String(item.h + (j - i)).padStart(2, '0')}:00`,
          label: item.label,
          en: item.en,
          ja: item.ja
        });
        i = j;
      } else if (item.kind === 'live') {
        if (liveNow) {
          segs.push({
            start: item.h,
            span: 1,
            kind: 'now',
            cat: 'none',
            range: '19:00 – 20:00',
            label: item.label,
            en: item.en,
            ja: item.ja
          });
        } else {
          segs.push({
            start: item.h,
            span: 1,
            kind: 'session',
            cat: 'chitchat',
            range: '19:00 – 19:30',
            label: COPY.zh.quoteTitle,
            en: COPY.en.quoteTitle,
            ja: COPY.ja.quoteTitle
          });
        }
        i++;
      } else {
        segs.push({
          start: item.h,
          span: 1,
          kind: item.kind === 'silent' ? 'idle' : item.kind,
          cat: 'none',
          range: item.range || `${String(item.h).padStart(2, '0')}:00 – ${String(item.h + 1).padStart(2, '0')}:00`,
          label: item.label,
          en: item.en,
          ja: item.ja
        });
        i++;
      }
    }
    return segs;
  }

  function getRecentMemories(L) {
    if (isEmptyHome()) return [];
    const fmtDur = mins => {
      const m = Number(mins) || 30;
      const h = Math.floor(m / 60), r = m % 60;
      if (L === 'en') return h ? (r ? `${h}h ${r}m` : `${h}h`) : `${m} min`;
      if (L === 'ja') return h ? (r ? `${h}時間${r}分` : `${h}時間`) : `${m}分`;
      return h ? (r ? `${h} 小时 ${r} 分钟` : `${h} 小时`) : `${m} 分钟`;
    };
    const parseMin = s => {
      const m = String(s || '').match(/(\d{1,2}):(\d{2})/);
      return m ? Number(m[1]) * 60 + Number(m[2]) : -1;
    };
    const mapEv = (ev, dayLabel) => {
      const timeRange = String(ev.time || ev.timeRange || '12:30 – 13:00');
      const rawTitle = (L === 'en' && ev.title_en) ? ev.title_en
        : (L === 'ja' && ev.title_ja) ? ev.title_ja
        : (ev.title || '');
      const rawQuote = (L === 'en' && ev.quote_en) ? ev.quote_en
        : (L === 'ja' && ev.quote_ja) ? ev.quote_ja
        : (ev.quote || '');
      const spk = (L === 'en' && ev.speaker_en) ? ev.speaker_en
        : (ev.speaker || ev.mainSpeaker || '');
      const parts = [];
      if (dayLabel) parts.push(dayLabel);
      parts.push(timeRange);
      if (ev.durMin || ev.dur) parts.push(fmtDur(ev.durMin || ev.dur));
      if (spk && spk !== 'Sarah') parts.push(spk);
      const cleanQuote = rawQuote ? formatCjkSpacing(String(rawQuote).replace(/^[\s“"「『]+|[\s”"」』]+$/g, '')) : '';
      return {
        id: ev.id,
        cat: ev.type || ev.cat || 'work',
        mins: parseMin(timeRange),
        title: formatCjkSpacing(rawTitle),
        quote: cleanQuote,
        meta: parts.join(' · ')
      };
    };
    const out = [];
    try {
      if (typeof tlEventsDB !== 'undefined' && Array.isArray(tlEventsDB) && tlEventsDB.length > 0) {
        const todayEvs = tlEventsDB
          .filter(ev => ev && ev.id && ev.id !== 'e-d1-8' && !ev.isFragment && ev.kind !== 'fragment' && !ev.analyzing && !ev.failed)
          .map(ev => mapEv(ev, ''))
          .filter(ev => ev.title && (ev.mins < 0 || ev.mins < 20 * 60))
          .sort((a, b) => b.mins - a.mins);
        out.push(...todayEvs);
      }
      if (typeof tlPastEventsDB !== 'undefined' && tlPastEventsDB && typeof tlPastEventsDB === 'object') {
        const keys = Object.keys(tlPastEventsDB).sort((a, b) => {
          const [am, ad] = a.split('-').map(Number);
          const [bm, bd] = b.split('-').map(Number);
          return (bm * 100 + bd) - (am * 100 + ad);
        });
        keys.forEach((k, idx) => {
          const arr = Array.isArray(tlPastEventsDB[k]) ? tlPastEventsDB[k] : [];
          const [mo, da] = k.split('-').map(Number);
          const dayLbl = idx === 0
            ? (L === 'en' ? 'Yesterday' : L === 'ja' ? '昨日' : '昨天')
            : (L === 'en' ? `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][(mo || 4) - 1]} ${da}` : `${mo}月${da}日`);
          const mapped = arr
            .filter(ev => ev && ev.id && !ev.isFragment && !ev.fragment && ev.kind !== 'fragment' && !ev.analyzing && !ev.failed)
            .map(ev => mapEv(ev, dayLbl))
            .filter(ev => ev.title)
            .sort((a, b) => b.mins - a.mins);
          out.push(...mapped);
        });
      }
    } catch (_) {}
    if (out.length) return out;
    const fallback = [
      { id: 'e-d1-5', cat: 'work', time: '17:00 – 17:30 · 30 分钟 · 王总', enMeta: '17:00 – 17:30 · 30 min · Mr. Wang', jaMeta: '17:00 – 17:30 · 30分 · 王さん',
        zh: '王总线上拉齐定价', en: 'Online pricing alignment with Mr. Wang', ja: '王さんとオンラインで価格すり合わせ',
        qZh: '9.99 心智更柔，但 LTV 算不过来。', qEn: '9.99 feels softer, but the LTV does not pencil out.', qJa: '9.99 は印象が柔らかいけど、LTV が合わない。' },
      { id: 'e-d1-7', cat: 'work', time: '14:30 – 15:00 · 30 分钟 · 田中', enMeta: '14:30 – 15:00 · 30 min · Tanaka', jaMeta: '14:30 – 15:00 · 30分 · 田中',
        zh: '日本代理商谈 S-03 落地', en: 'S-03 rollout talk with Japan distributor', ja: '日本代理店との S-03 展開の商談',
        qZh: '日本首发走代理，定价锚 19,800 日元。', qEn: 'Japan launch goes through distributors, anchored at ¥19,800.', qJa: '日本の初回展開は代理店経由、価格は 19,800 円で設定。' },
      { id: 'e-d1-4', cat: 'meal', time: '12:30 – 13:30 · 1 小时 · Mike', enMeta: '12:30 – 13:30 · 1h · Mike', jaMeta: '12:30 – 13:30 · 1時間 · Mike',
        zh: '午餐讨论 delay 方案', en: 'Lunch discussion on latency plan', ja: '昼食で遅延対策を議論',
        qZh: '我担心的不是这一次延迟，是后面三年都改不动。', qEn: 'What worries me is not this delay, but being locked in for three years.', qJa: '心配なのは今回の遅延じゃなく、この先三年動かせないこと。' }
    ];
    return fallback.map(f => ({
      id: f.id,
      cat: f.cat,
      title: L === 'en' ? f.en : L === 'ja' ? f.ja : f.zh,
      quote: L === 'en' ? f.qEn : L === 'ja' ? f.qJa : f.qZh,
      meta: L === 'en' ? f.enMeta : L === 'ja' ? f.jaMeta : f.time
    }));
  }

  function buildL1HomeHtml() {
    const is48 = ['r1', 'r2', 'r3'].includes(HERO_VIZ);
    const isSlots = HERO_VIZ === 'slots';
    const gptUrl = window.MH?._chatgptPluginUrl || 'https://chatgpt.com/plugins/plugin_asdk_app_6aabbcb82a7c8191804e0a0eaa3f6176?open_in_app';
    const briefUnread = hasUnreadBrief();
    const speakerChip = lang() === 'en' ? 'Tanaka · Sarah' : '田中 · Sarah';
    if (isSlots) {
      const L = lang();
      const emptyNow = isEmptyHome();
      const liveNow = document.getElementById('viewMHome')?.getAttribute('data-listen-state') === 'listening';
      const segs = buildTapeSegments(emptyNow, liveNow);
      const targetHour = selectedHour !== null ? selectedHour : CURRENT_HOUR;
      const inspectSeg = segs.find(s => targetHour >= s.start && targetHour < s.start + s.span) || segs[segs.length - 1];
      const slotTxt = L === 'en' ? inspectSeg.en : L === 'ja' ? inspectSeg.ja : inspectSeg.label;
      let dotCls = 'hm-slot-dot';
      let dotStyle = '';
      if (inspectSeg.kind === 'future') {
        dotCls += ' is-future';
      } else if (inspectSeg.kind === 'now') {
        dotStyle = 'background:var(--ds-brand)';
      } else if (inspectSeg.kind === 'idle' || inspectSeg.kind === 'frag') {
        dotCls += ' is-muted';
      } else {
        dotStyle = `background:var(--ds-cat-${inspectSeg.cat || 'work'})`;
      }
      const enterCls = !tapeEntered ? ' is-entering' : '';
      tapeEntered = true;
      const tapeHtml = segs.map((seg, idx) => {
        const isSel = selectedHour !== null && selectedHour >= seg.start && selectedHour < seg.start + seg.span;
        const kindCls = seg.kind === 'session' ? `is-session cat-${seg.cat}` : `is-${seg.kind}`;
        const ariaTitle = L === 'en' ? seg.en : L === 'ja' ? seg.ja : seg.label;
        return `<button type="button" class="hm-tape-seg ${kindCls}${isSel ? ' is-sel' : ''}" data-hour="${seg.start}" style="--s:${seg.start};--n:${seg.span};--i:${idx}" aria-label="${seg.range} ${ariaTitle}" aria-pressed="${isSel ? 'true' : 'false'}"></button>`;
      }).join('');

      const allRecent = getRecentMemories(L);
      recentCache = allRecent;
      const visibleRecent = allRecent.slice(0, Math.max(5, recentShown));
      const hasMoreRecent = visibleRecent.length < allRecent.length;
      const renderRecentCard = item => `
        <button type="button" class="hm-list-card" data-hm-rec-id="${item.id}">
          <span class="hm-list-title">${item.title}</span>
          ${item.quote ? `<span class="hm-list-quote">${item.quote}</span>` : ''}
          <span class="hm-list-meta">${item.meta}</span>
        </button>`;
      const recentStatusHtml = hasMoreRecent
        ? `<div class="hm-recent-status${recentLoading ? ' is-loading' : ''}" id="hmRecentStatus"><span class="hm-load-dots" aria-hidden="true"><span></span><span></span><span></span></span><span class="hm-load-lbl">${recentLoading ? tr('loadingMore') : tr('loadMore')}</span></div>`
        : `<div class="hm-recent-status is-end" id="hmRecentStatus"><span class="hm-load-lbl">${tr('loadedAll')(allRecent.length)}</span></div>`;
      const recentHtml = visibleRecent.length ? `
        <section class="hm-recent-sec">
          <div class="hm-sec-head">
            <h2 class="hm-sec-title">${tr('recentTitle')}</h2>
            <button type="button" class="hm-sec-more" data-hm-go="memories">${tr('all')}${ic('chevron-right', 14)}</button>
          </div>
          <div class="hm-recent-feed" id="hmRecentFeed">
            ${visibleRecent.map(renderRecentCard).join('')}
          </div>
          ${recentStatusHtml}
        </section>` : '';

      const agentConnected = isAgentConnected();

      const heroNumHtml = emptyNow
        ? `0<small>${tr('hr')}</small>00<small>${tr('min')}</small>`
        : `6<small>${tr('hr')}</small>05<small>${tr('min')}</small>`;
      const heroSubTxt = emptyNow ? tr('emptySilentMeta') : tr('silentMeta');
      const hiMeta = L === 'en' ? '19:00 – 19:30 · 30 min · Tanaka' : L === 'ja' ? '19:00 – 19:30 · 30分 · 田中' : '19:00 – 19:30 · 30 分钟 · 田中';

      return `
      <div class="nx-home-l1">
        <!-- 极净无壳主角读数区：大数字 + 人话副标 + Session Tape v2（等高同圆角会话录音带直落画布） -->
        <section class="hm-hero-stage hm-hero-pure">
          <div class="hm-hero-row hm-hero-row-pure">
            <h1 class="hm-hero-num">${heroNumHtml}</h1>
            <span class="hm-hero-saved">${tr('savedTag')}</span>
          </div>
          <button type="button" class="hm-hero-sub-btn" data-hm-toggle-help aria-expanded="${helpOpen}">
            <span>${heroSubTxt}</span>
          </button>
          ${helpOpen ? `<p class="hm-hero-help">${tr('totalHelp')}</p>` : ''}
          <div class="hm-slots-wrap">
            <div class="hm-tape-v2${enterCls}" role="group" aria-label="${tr('today')}">${tapeHtml}</div>
            <div class="hm-l1-rhythm-axis hm-slots-axis"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
          </div>
          <div class="hm-slot-readout ${selectedHour !== null ? 'active' : ''}">
            <span class="hm-slot-time">${inspectSeg.range}</span>
            <span class="${dotCls}"${dotStyle ? ` style="${dotStyle}"` : ''} aria-hidden="true"></span>
            <span class="hm-slot-txt">${slotTxt}</span>
          </div>
        </section>

        <!-- 1+2+1 轻质感 Bento 集群：去浮卡右上冗余箭头，卡片本身即完整可点容器 -->
        <section class="hm-bento-cluster">
          <button type="button" class="hm-quote-card" data-hm-go="firstRec">
            <div class="hm-bento-head">
              <span class="hm-bento-kicker">${ic('bookmark', 14)}<span>${tr('hi')}</span></span>
            </div>
            <span class="hm-list-title">${tr('quoteTitle')}</span>
            <span class="hm-list-quote">${tr('quote')}</span>
            <span class="hm-list-meta">${hiMeta}</span>
          </button>
          <div class="hm-bento-pair${agentConnected ? ' is-single' : ''}">
            <button type="button" class="hm-bento-card hm-bento-people" data-hm-go="people">
              <div class="hm-bento-head">
                <span class="hm-bento-kicker">${ic('users', 14)}<span>${tr('people')}</span></span>
              </div>
              <div class="hm-bento-people-body">
                <div class="hm-bento-stat"><strong>${tr('peopleCount')}</strong><span>${tr('peopleUnit')}</span></div>
                <div class="hm-bento-pill"><span class="hm-dot-signal"></span><span>${tr('peopleTodo')}</span></div>
              </div>
            </button>
            ${agentConnected ? '' : `
            <button type="button" class="hm-bento-card hm-bento-agent" data-hm-go="agent">
              <div class="hm-bento-head">
                <span class="hm-bento-kicker">${ic('bot', 14)}<span>${tr('agentShort')}</span></span>
              </div>
              <div class="hm-bento-bridge" aria-hidden="true">
                <span class="hm-mini-tile is-hemory">${HEMORY_MARK_SVG}</span>
                <span class="hm-mini-dots"><span></span><span></span><span></span></span>
                <span class="hm-bento-targets">
                  <span class="hm-bento-logo is-openai">${OPENAI_MARK_SVG}</span>
                  <span class="hm-bento-logo is-claude">${CLAUDE_MARK_SVG}</span>
                  <span class="hm-bento-logo is-antigravity">${ANTIGRAVITY_MARK_SVG}</span>
                </span>
              </div>
              <div class="hm-bento-pill hm-bento-agent-pill"><span>${tr('agentBentoPill')}</span></div>
            </button>`}
          </div>
          <button type="button" class="hm-brief-full" data-hm-go="briefs">
            <div class="hm-bento-head">
              <span class="hm-bento-kicker">${ic('file-text', 14)}<span>${tr('brief')}</span>${briefUnread ? '<span class="hm-dot-danger" aria-hidden="true"></span>' : ''}</span>
              <span class="hm-brief-date-inline">${tr('briefDateFull')}</span>
            </div>
            <p class="hm-brief-prose">${tr('briefProse')}</p>
          </button>
        </section>

        <!-- 最近：100% 对齐线上列表卡片三字段（标题 + 摘要 + 时间时长，零水印、零外引号），右上「全部 ›」直达列表页 -->
        ${recentHtml}
      </div>
      `;
    }
    const countText = is48
      ? (selectedSlot48 !== null ? SLOTS_48[selectedSlot48].title : tr('seg'))
      : (selectedHour !== null ? tr('hourSummary')(selectedHour, BINS_24[selectedHour]) : tr('seg'));
    const isInspect = is48 ? selectedSlot48 !== null : selectedHour !== null;
    const vizBlock = HERO_VIZ === 'r1'
      ? `<div class="hm-viz-r1-wrap">
           <div class="hm-obsidian-bar"><canvas data-hm-dither="heroR1" style="display:block;width:100%;height:36px;cursor:pointer"></canvas></div>
           <div class="hm-l1-rhythm-axis"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
         </div>`
      : HERO_VIZ === 'r2'
      ? `<div class="hm-viz-bare">
           <canvas data-hm-dither="heroR2" style="display:block;width:100%;height:40px;cursor:pointer"></canvas>
           <div class="hm-l1-rhythm-axis"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
         </div>`
      : HERO_VIZ === 'r3'
      ? `<div class="hm-viz-bare">
           <canvas data-hm-dither="heroR3" style="display:block;width:100%;height:42px;cursor:pointer"></canvas>
           <div class="hm-l1-rhythm-axis"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
         </div>`
      : `<div class="hm-well-stage">
           <canvas data-hm-dither="traceA2" style="display:block;width:100%;height:56px;cursor:pointer"></canvas>
           <div class="hm-l1-rhythm-axis"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>
         </div>`;
    return `
      <div class="nx-home-l1">
        <!-- 唯一视觉主角舞台：44px 大读数 + 48 拍会话聚散轨直落画布 -->
        <section class="hm-hero-stage">
          <div class="hm-hero-kicker-row">
            <button type="button" class="hm-hero-kicker" data-hm-toggle-help aria-expanded="${helpOpen}">
              <span>${tr('date')} · ${tr('totalLbl')}</span>${ic('info', 14)}
            </button>
          </div>
          ${helpOpen ? `<p class="hm-hero-help">${tr('totalHelp')}</p>` : ''}
          <div class="hm-hero-row">
            <h1 class="hm-hero-num">6<small>${tr('hr')}</small>05<small>${tr('min')}</small></h1>
            <span class="hm-hero-count ${isInspect ? 'inspect' : ''}">${countText}</span>
          </div>
          ${vizBlock}
        </section>

        <!-- 首屏唯一轻抬升编辑引文卡 -->
        <section>
          <div class="hm-sec-head">
            <h2 class="hm-sec-title">${tr('hi')}</h2>
            <button type="button" class="hm-sec-more" data-hm-go="memories">${tr('all')}${ic('chevron-right', 14)}</button>
          </div>
          <button type="button" class="hm-quote-card" data-hm-go="firstRec">
            <div class="hm-quote-who"><span class="hm-chip">田中 · Sarah</span><span>19:00 – 19:30</span></div>
            <div class="hm-quote-txt">${tr('quote')}</div>
            <div class="hm-quote-sub"><span>${tr('quoteTitle')}</span>${ic('chevron-right', 15)}</div>
          </button>
        </section>

        <!-- 双列 1:1 轻质感 Bento 对卡（左：日报简报 / 右：人物与待标记声纹，形成 1-1-2-1 黄金编排节奏） -->
        <section class="hm-bento-pair">
          <button type="button" class="hm-bento-card" data-hm-go="briefs">
            <div class="hm-bento-head">
              <span class="hm-bento-kicker">${ic('file-text', 14)}<span>${tr('brief')}</span><span class="hm-dot-danger" aria-hidden="true"></span></span>
              <span class="hm-bento-chev">${ic('chevron-right', 14)}</span>
            </div>
            <div class="hm-bento-lead">${tr('briefBody')}</div>
            <div class="hm-bento-date">${tr('briefDateFull')}</div>
          </button>
          <button type="button" class="hm-bento-card" data-hm-go="people">
            <div class="hm-bento-head">
              <span class="hm-bento-kicker">${ic('users', 14)}<span>${tr('people')}</span></span>
              <span class="hm-bento-chev">${ic('chevron-right', 14)}</span>
            </div>
            <div class="hm-bento-stat"><strong>${tr('peopleCount')}</strong><span>${tr('peopleUnit')}</span></div>
            <div class="hm-bento-pill"><span class="hm-dot-signal"></span><span>${tr('peopleTodo')}</span></div>
          </button>
        </section>

        <!-- 首屏之下「连接 Agent」：高对比黑白中性主按钮，绿色 100% 留给流动点阵 -->
        <section>
          <div class="hm-sec-head">
            <h2 class="hm-sec-title">${tr('connectAgent')}</h2>
            <button type="button" class="hm-sec-more" data-hm-go="agent">${tr('manage')}${ic('chevron-right', 14)}</button>
          </div>
          <div class="hm-agent-entry">
            <div class="hm-agent-top">
              <span class="hm-agent-title">${tr('gptTitle')}</span>
              <canvas data-hm-dither="mini" width="34" height="16" style="display:block;width:34px;height:16px"></canvas>
            </div>
            <p class="hm-agent-desc">${tr('gptBody')}</p>
            <a class="hm-mono-cta" href="${gptUrl}" target="_blank" rel="noopener noreferrer">${tr('gptCta')} ${ic('arrow-up-right', 15)}</a>
          </div>
        </section>
      </div>
    `;
    syncPlanCtaLabel(document.getElementById('mPwCta'), sel, curGroup, curPeriod, curGroup !== 'free', /expired/.test(tierStr), L);
  }

  function applyListenCapsules() {
    const on = document.documentElement.classList.contains('hm-redesign');
    document.querySelectorAll('.m-home-listen-nav').forEach(btn => {
      const existing = btn.querySelector('.hm-v3a-cv');
      if (on && !existing) {
        const cv = document.createElement('canvas');
        cv.className = 'hm-v3a-cv';
        btn.prepend(cv);
      } else if (!on && existing) {
        existing.remove();
      }
    });
  }

  // 自定义回忆入口 SVG（F1 声波回溯圆点标 — 零 AI 四角星、零聊天气泡）
  const RECALL_ECHO_SVG = `<svg class="hm-recall-echo-svg" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 4.2A7.8 7.8 0 1 0 19.8 12" stroke="currentColor" stroke-width="1.85" stroke-linecap="round"/>
    <path d="M12 7.8A4.2 4.2 0 1 0 16.2 12" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" opacity="0.68"/>
    <circle cx="12" cy="12" r="2.2" fill="var(--ds-brand)"/>
    <circle cx="17.8" cy="6.2" r="1.35" fill="var(--ds-brand)" opacity="0.82"/>
  </svg>`;

  function decorateRecallButton(btn) {
    if (!btn || RECALL_VIZ === 'default') return;
    btn.dataset.hmRecallViz = RECALL_VIZ;
    if (RECALL_VIZ === 'f1') {
      if (!btn.querySelector('.hm-recall-echo-svg')) {
        btn.innerHTML = `<span class="nx-recall-surface" aria-hidden="true"></span><span class="nx-recall-icon" aria-hidden="true">${RECALL_ECHO_SVG}</span>`;
      }
    } else if (RECALL_VIZ === 'f2') {
      if (!btn.querySelector('.hm-f2-pill')) {
        btn.innerHTML = `<span class="hm-f2-pill"><canvas class="hm-f2-cv" data-hm-dither="recallF2" width="18" height="18" style="width:18px;height:18px;display:block"></canvas><span class="hm-f2-txt">${tr('recallWord')}</span></span>`;
      }
    } else if (RECALL_VIZ === 'f3') {
      if (!btn.querySelector('.hm-f3-cv')) {
        btn.innerHTML = `<span class="nx-recall-surface" aria-hidden="true"></span><canvas class="hm-f3-cv" data-hm-dither="recallF3" width="48" height="48" style="width:48px;height:48px;display:block;position:relative;z-index:2"></canvas>`;
      }
    }
  }

  function applyRecallVariant() {
    if (RECALL_VIZ === 'default') return;
    document.documentElement.dataset.hmRecallViz = RECALL_VIZ;
    document.querySelectorAll('.nx-recall-fab').forEach(decorateRecallButton);
  }

  let lastHomeLiveKey = null;

  function applyHome(forceRebuild = false) {
    const home = document.getElementById('nxHome');
    const screen = document.getElementById('phoneScreen');
    if (!home) return;
    const on = document.documentElement.classList.contains('hm-redesign');
    const liveKey = `${document.getElementById('viewMHome')?.getAttribute('data-listen-state') || ''}|${document.documentElement.dataset.theme || ''}|${lang()}|${hasUnreadBrief() ? 1 : 0}|${isAgentConnected() ? 1 : 0}|${isEmptyHome() ? 1 : 0}`;
    if (on) {
      if (forceRebuild || !home.querySelector('.nx-home-l1') || lastHomeLiveKey !== liveKey) {
        if (!homeBackup) homeBackup = home.innerHTML;
        if (lastHomeLiveKey !== liveKey) { recentShown = 5; recentLoading = false; }
        lastHomeLiveKey = liveKey;
        home.innerHTML = buildL1HomeHtml();
        if (window.MH?.refreshIcons) window.MH.refreshIcons(home);
      }
      // 上划触底自动分页载入更多「最近」记忆（去底部查看全部按钮后的自然连续刷流体验）
      if (!home.dataset.hmInfiniteBound) {
        home.dataset.hmInfiniteBound = '1';
        home.addEventListener('scroll', () => {
          if (!document.documentElement.classList.contains('hm-redesign')) return;
          if (recentLoading || recentShown >= recentCache.length) return;
          const distToBottom = home.scrollHeight - home.scrollTop - home.clientHeight;
          if (distToBottom > 180) return;
          recentLoading = true;
          const stEl = document.getElementById('hmRecentStatus');
          if (stEl) {
            stEl.classList.add('is-loading');
            const lbl = stEl.querySelector('.hm-load-lbl');
            if (lbl) lbl.textContent = tr('loadingMore');
          }
          setTimeout(() => {
            recentLoading = false;
            const feed = document.getElementById('hmRecentFeed');
            const status = document.getElementById('hmRecentStatus');
            if (!feed || !recentCache.length) return;
            const prev = recentShown;
            recentShown = Math.min(recentCache.length, recentShown + 6);
            const slice = recentCache.slice(prev, recentShown);
            if (slice.length) {
              const frag = document.createElement('div');
              frag.innerHTML = slice.map(item => `
                <button type="button" class="hm-list-card is-appended" data-hm-rec-id="${item.id}">
                  <span class="hm-list-title">${item.title}</span>
                  ${item.quote ? `<span class="hm-list-quote">${item.quote}</span>` : ''}
                  <span class="hm-list-meta">${item.meta}</span>
                </button>`).join('');
              while (frag.firstElementChild) feed.appendChild(frag.firstElementChild);
            }
            if (status) {
              status.classList.remove('is-loading');
              if (recentShown >= recentCache.length) {
                status.classList.add('is-end');
                status.innerHTML = `<span class="hm-load-lbl">${tr('loadedAll')(recentCache.length)}</span>`;
              } else {
                const lbl = status.querySelector('.hm-load-lbl');
                if (lbl) lbl.textContent = tr('loadMore');
              }
            }
          }, 260);
        }, { passive: true });
      }
      if (screen && !screen.querySelector('.hm-home-recall')) {
        const fab = document.createElement('button');
        fab.type = 'button';
        fab.className = 'm-tl-fab nx-recall-fab hm-home-recall';
        fab.setAttribute('aria-label', tr('recallWord'));
        fab.innerHTML = `<span class="nx-recall-surface" aria-hidden="true"></span><span class="nx-recall-icon" aria-hidden="true"><i data-lucide="message-square-plus"></i></span><span class="nx-recall-label">${tr('recallWord')}</span>`;
        fab.onclick = () => {
          const curId = document.querySelector('.view-m.active')?.id || 'viewMHome';
          window.MH?.openGlobalRecall?.(curId);
        };
        screen.appendChild(fab);
        if (window.MH?.refreshIcons) window.MH.refreshIcons(fab);
      }
      // 同步首页 / 时间轴 / 列表三处圆形回忆钮的多语言文字标签（回忆 / Recall / 記憶）
      document.querySelectorAll('.nx-recall-fab').forEach(fab => {
        let lbl = fab.querySelector('.nx-recall-label');
        if (!lbl) {
          lbl = document.createElement('span');
          lbl.className = 'nx-recall-label';
          fab.appendChild(lbl);
        }
        const word = tr('recallWord');
        if (lbl.textContent !== word) lbl.textContent = word;
        fab.setAttribute('aria-label', word);
      });
      applyRecallVariant();
    } else {
      screen?.querySelector('.hm-home-recall')?.remove();
      if (homeBackup && home.querySelector('.nx-home-l1')) {
        home.innerHTML = homeBackup;
        homeBackup = null;
        if (window.MH?.refreshIcons) window.MH.refreshIcons(home);
      }
    }
  }

  function formatCjkSpacing(str) {
    return str
      .replace(/(?<![@./\-A-Za-z0-9])hemory(?![.\-A-Za-z0-9])/gi, 'Hemory')
      .replace(/([\u4e00-\u9fa5])([A-Za-z0-9])/g, '$1 $2')
      .replace(/([A-Za-z0-9])([\u4e00-\u9fa5])/g, '$1 $2');
  }

  const AGENT_PLUG_SVG = `<svg class="hm-plug-svg" width="28" height="16" viewBox="0 0 28 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M1 8h4"/>
    <path d="M5 5h4.5a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 9.5 11H5V5Z"/>
    <path d="M11 6.5h2.2M11 9.5h2.2"/>
    <path d="M16.8 5H21.5v6h-4.7a1.5 1.5 0 0 1-1.5-1.5v-3A1.5 1.5 0 0 1 16.8 5Z"/>
    <path d="M21.5 8H27"/>
  </svg>`;

  const HEMORY_MARK_SVG = `<svg class="hm-ag-hmark" viewBox="0 0 247.76 252.71" fill="currentColor" aria-hidden="true">
    <path d="M57.34,39.14c0-8.66,1.2-16.98,3.38-24.77h0c2.48-7.02-2.72-14.37-10.15-14.37H8.11C3.63,0,0,3.63,0,8.11v236.49c0,4.48,3.63,8.11,8.11,8.11h42.52c7.39,0,12.54-7.33,10.05-14.28h0c-2.15-7.75-3.33-16.02-3.33-24.62,0-34.48,27.87-63.79,50.47-74.46,2.8-1.32,5.07-3.54,6.47-6.3l.16-.32c2.03-4.01,2.03-8.74,0-12.75h0c-1.41-2.77-3.69-5-6.5-6.32-22.62-10.62-50.6-39.97-50.6-74.52h0ZM187.03,14.36h0c2.18,7.79,3.38,16.11,3.38,24.77,0,34.55-27.98,63.9-50.6,74.52-2.81,1.32-5.09,3.54-6.5,6.32h0c-2.03,4.01-2.03,8.74,0,12.75l.16.32c1.4,2.76,3.67,4.98,6.47,6.3,22.6,10.67,50.47,39.98,50.47,74.46,0,8.6-1.18,16.87-3.33,24.62h0c-2.5,6.96,2.66,14.28,10.05,14.28h42.52c4.48,0,8.11-3.63,8.11-8.11V8.11c0-4.48-3.63-8.11-8.11-8.11h-42.45c-7.43,0-12.64,7.35-10.16,14.36h0Z"/>
  </svg>`;

  const OPENAI_MARK_SVG = `<svg class="hm-ag-gptmark" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true">
    <path d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"/>
  </svg>`;

  const CLAUDE_MARK_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z" fill="#D97757" fill-rule="nonzero"/></svg>`;

  const ANTIGRAVITY_MARK_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><mask height="23" id="hm-ag-m0" maskUnits="userSpaceOnUse" width="24" x="0" y="1"><path d="M21.751 22.607c1.34 1.005 3.35.335 1.508-1.508C17.73 15.74 18.904 1 12.037 1 5.17 1 6.342 15.74.815 21.1c-2.01 2.009.167 2.511 1.507 1.506 5.192-3.517 4.857-9.714 9.715-9.714 4.857 0 4.522 6.197 9.714 9.715z" fill="#fff"/></mask><g mask="url(#hm-ag-m0)"><g filter="url(#hm-ag-f1)"><path d="M-1.018-3.992c-.408 3.591 2.686 6.89 6.91 7.37 4.225.48 7.98-2.043 8.387-5.633.408-3.59-2.686-6.89-6.91-7.37-4.225-.479-7.98 2.043-8.387 5.633z" fill="#FFE432"/></g><g filter="url(#hm-ag-f2)"><path d="M15.269 7.747c1.058 4.557 5.691 7.374 10.348 6.293 4.657-1.082 7.575-5.653 6.516-10.21-1.058-4.556-5.691-7.374-10.348-6.292-4.657 1.082-7.575 5.653-6.516 10.21z" fill="#FC413D"/></g><g filter="url(#hm-ag-f3)"><path d="M-12.443 10.804c1.338 4.703 7.36 7.11 13.453 5.378 6.092-1.733 9.947-6.95 8.61-11.652C8.282-.173 2.26-2.58-3.833-.848-9.925.884-13.78 6.1-12.443 10.804z" fill="#00B95C"/></g><g filter="url(#hm-ag-f4)"><path d="M-7.608 14.703c3.352 3.424 9.126 3.208 12.896-.483 3.77-3.69 4.108-9.459.756-12.883C2.69-2.087-3.083-1.871-6.853 1.82c-3.77 3.69-4.108 9.458-.755 12.883z" fill="#00B95C"/></g><g filter="url(#hm-ag-f5)"><path d="M9.932 27.617c1.04 4.482 5.384 7.303 9.7 6.3 4.316-1.002 6.971-5.448 5.93-9.93-1.04-4.483-5.384-7.304-9.7-6.301-4.316 1.002-6.971 5.448-5.93 9.93z" fill="#3186FF"/></g><g filter="url(#hm-ag-f6)"><path d="M2.572-8.185C.392-3.329 2.778 2.472 7.9 4.771c5.122 2.3 11.042.227 13.222-4.63 2.18-4.855-.205-10.656-5.327-12.955-5.122-2.3-11.042-.227-13.222 4.63z" fill="#FBBC04"/></g><g filter="url(#hm-ag-f7)"><path d="M-3.267 38.686c-5.277-2.072 3.742-19.117 5.984-24.83 2.243-5.712 8.34-8.664 13.616-6.592 5.278 2.071 11.533 13.482 9.29 19.195-2.242 5.713-23.613 14.298-28.89 12.227z" fill="#3186FF"/></g><g filter="url(#hm-ag-f8)"><path d="M28.71 17.471c-1.413 1.649-5.1.808-8.236-1.878-3.135-2.687-4.531-6.201-3.118-7.85 1.412-1.649 5.1-.808 8.235 1.878s4.532 6.2 3.119 7.85z" fill="#749BFF"/></g><g filter="url(#hm-ag-f9)"><path d="M18.163 9.077c5.81 3.93 12.502 4.19 14.946.577 2.443-3.612-.287-9.727-6.098-13.658-5.81-3.931-12.502-4.19-14.946-.577-2.443 3.612.287 9.727 6.098 13.658z" fill="#FC413D"/></g></g><defs><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="17.587" id="hm-ag-f1" width="19.838" x="-3.288" y="-11.917"><feGaussianBlur stdDeviation="1.117"/></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="38.565" id="hm-ag-f2" width="38.9" x="4.251" y="-13.493"><feGaussianBlur stdDeviation="5.4"/></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="36.517" id="hm-ag-f3" width="40.955" x="-21.889" y="-10.592"><feGaussianBlur stdDeviation="4.591"/></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="36.595" id="hm-ag-f4" width="36.632" x="-19.099" y="-10.278"><feGaussianBlur stdDeviation="4.591"/></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="34.087" id="hm-ag-f5" width="33.533" x=".981" y="8.758"><feGaussianBlur stdDeviation="4.363"/></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="35.276" id="hm-ag-f6" width="35.978" x="-6.143" y="-21.659"><feGaussianBlur stdDeviation="3.954"/></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="46.523" id="hm-ag-f7" width="45.114" x="-11.96" y="-.46"><feGaussianBlur stdDeviation="3.531"/></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="24.054" id="hm-ag-f8" width="25.094" x="10.485" y=".58"><feGaussianBlur stdDeviation="3.159"/></filter><filter color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" height="30.007" id="hm-ag-f9" width="33.508" x="5.833" y="-12.467"><feGaussianBlur stdDeviation="2.669"/></filter></defs></svg>`;

  const AGENT_COUPLER_SVG = `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M6.4 9.6 9.6 6.4"/>
    <path d="M8.8 10.8 7.5 12.1a2.6 2.6 0 0 1-3.6-3.6l1.3-1.3"/>
    <path d="M7.2 5.2 8.5 3.9a2.6 2.6 0 0 1 3.6 3.6l-1.3 1.3"/>
  </svg>`;

  const HELP_ICON_SVG = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10"/>
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
    <path d="M12 17h.01"/>
  </svg>`;

  const ME_NAV_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" data-lucide="user-round" aria-hidden="true" class="lucide lucide-user-round"><circle cx="12" cy="8" r="5"></circle><path d="M20 21a8 8 0 0 0-16 0"></path></svg>`;

  function applyAgentBridge() {
    const view = document.getElementById('viewMAgent');
    if (!view) return;
    const on = document.documentElement.classList.contains('hm-redesign');
    const L = lang();

    // 1. ChatGPT 主卡 / 已连接状态顶卡：三态绑定传输桥舞台（none/revoked=静态中性灰，connected=绿流光脉冲，expired=静态琥珀）
    const card = view.querySelector('.m-agent-chatgpt-card') || view.querySelector('.m-agent-mcp-intro');
    if (card) {
      card.querySelector('.hm-agent-bridge')?.remove();
      card.querySelector('.hm-agent-plug-row')?.remove();
      const existingStage = card.querySelector('.hm-agent-stage');
      const gptState = window.MH?._chatgptState?.() || 'none';
      if (on && !existingStage) {
        const stage = document.createElement('div');
        stage.className = 'hm-agent-stage';
        stage.dataset.gptState = gptState;
        stage.innerHTML = `
          <div class="hm-agent-stage-dots" aria-hidden="true"></div>
          <div class="hm-agent-pair">
            <div class="hm-ag-node">
              <div class="hm-ag-tile is-hemory">${HEMORY_MARK_SVG}</div>
              <span class="hm-ag-name">Hemory</span>
            </div>
            <div class="hm-ag-conduit" aria-hidden="true">
              <span class="hm-ag-dot" style="--d:0"></span>
              <span class="hm-ag-dot" style="--d:1"></span>
              <span class="hm-ag-dot" style="--d:2"></span>
              <span class="hm-ag-coupler">${AGENT_COUPLER_SVG}</span>
              <span class="hm-ag-dot" style="--d:3"></span>
              <span class="hm-ag-dot" style="--d:4"></span>
              <span class="hm-ag-dot" style="--d:5"></span>
            </div>
            <div class="hm-ag-node">
              <div class="hm-ag-tile is-chatgpt">${OPENAI_MARK_SVG}</div>
              <span class="hm-ag-name">ChatGPT</span>
            </div>
          </div>
        `;
        card.prepend(stage);
      } else if (on && existingStage) {
        if (existingStage.dataset.gptState !== gptState) {
          existingStage.dataset.gptState = gptState;
        }
      } else if (!on && existingStage) {
        existingStage.remove();
      }
      const bodyEl = card.querySelector('.m-agent-chatgpt-body');
      if (bodyEl) {
        if (on) {
          if (!bodyEl.dataset.hmOrig) bodyEl.dataset.hmOrig = bodyEl.textContent;
          const nextBody = L === 'en'
            ? 'Once connected, search conversations, distill notes, or pick up where you left off in ChatGPT.'
            : L === 'ja'
            ? '接続すると、ChatGPT で会話の検索や要点整理、前回の続きからの質問ができます。'
            : '连接后，在 ChatGPT 里查找对话、整理要点，或接着上次的话题问下去。';
          if (bodyEl.textContent !== nextBody) bodyEl.textContent = nextBody;
        } else if (bodyEl.dataset.hmOrig) {
          bodyEl.textContent = bodyEl.dataset.hmOrig;
          delete bodyEl.dataset.hmOrig;
        }
      }
      card.querySelectorAll('.m-agent-chatgpt-title, .m-agent-chatgpt-cta span').forEach(node => {
        if (on) {
          const nextTxt = formatCjkSpacing(node.textContent);
          if (node.textContent !== nextTxt) {
            if (!node.dataset.hmOrig) node.dataset.hmOrig = node.textContent;
            node.textContent = nextTxt;
          }
        } else if (node.dataset.hmOrig) {
          node.textContent = node.dataset.hmOrig;
          delete node.dataset.hmOrig;
        }
      });
    }

    // 2. 将原右下悬空「?」帮助钮移至「用 MCP 连接其他 Agent」标题同行右轨（语义归位 + 释放底部呼吸感）
    const mcpSec = view.querySelector('.m-agent-sec:has(.m-agent-agents)');
    const mcpLabel = mcpSec?.querySelector(':scope > .m-sub-block-label');
    if (mcpLabel) {
      const existingBtn = mcpLabel.querySelector('.hm-agent-help-inline');
      if (on) {
        mcpLabel.classList.add('hm-agent-sec-head');
        if (!existingBtn) {
          const rawText = mcpLabel.textContent.trim();
          mcpLabel.dataset.hmOrig = rawText;
          mcpLabel.innerHTML = `<span class="hm-agent-sec-title">${rawText}</span><button type="button" class="hm-agent-help-inline" onclick="MH.openAgentHelp()" aria-label="${L === 'en' ? 'MCP Help' : L === 'ja' ? 'MCP ヘルプ' : '了解 MCP'}">${HELP_ICON_SVG}</button>`;
        } else {
          existingBtn.setAttribute('aria-label', L === 'en' ? 'MCP Help' : L === 'ja' ? 'MCP ヘルプ' : '了解 MCP');
        }
      } else if (existingBtn) {
        mcpLabel.classList.remove('hm-agent-sec-head');
        mcpLabel.textContent = mcpLabel.dataset.hmOrig || mcpLabel.querySelector('.hm-agent-sec-title')?.textContent || '';
        delete mcpLabel.dataset.hmOrig;
      }
    }

    // 3. MCP 工具表：将末尾「更多」孤卡升级为卡片底部发丝线整行入口「接入其他 MCP 工具 ›」
    const otherBtn = view.querySelector('.m-agent-agents .m-agent-pick:last-child');
    if (otherBtn) {
      const nameEl = otherBtn.querySelector('.m-agent-pick-name');
      if (nameEl) {
        if (on) {
          if (!nameEl.dataset.hmOrig) nameEl.dataset.hmOrig = nameEl.textContent;
          const lbl = L === 'en' ? 'Connect other MCP tools' : L === 'ja' ? 'その他の MCP ツールを接続' : '接入其他 MCP 工具';
          if (nameEl.textContent !== lbl) nameEl.textContent = lbl;
        } else if (nameEl.dataset.hmOrig) {
          nameEl.textContent = nameEl.dataset.hmOrig;
          delete nameEl.dataset.hmOrig;
        }
      }
    }
  }

  function startDither() {
    cancelAnimationFrame(rafId);
    function tick(ts) {
      const on = document.documentElement.classList.contains('hm-redesign');
      const isDark = document.documentElement.dataset.theme === 'night';
      if (on) {
        V3A.update(ts);
        document.querySelectorAll('.view-m.active .hm-v3a-cv').forEach(cv => {
          const st = cv.closest('.view-m')?.getAttribute('data-listen-state') || '';
          V3A.paint(cv, isDark, st === 'listening');
        });
      }
      const acc = isDark ? [150, 204, 71] : [93, 138, 20];
      const t = ts * 0.0016;
      document.querySelectorAll('canvas[data-hm-dither]').forEach(cv => {
        const kind = cv.dataset.hmDither;
        if (kind === 'traceA2') {
          paintTraceA2(cv, ts, isDark);
        } else if (kind === 'heroSlots') {
          paintHeroSlots(cv, ts, isDark);
        } else if (kind === 'heroR1' || kind === 'heroR2' || kind === 'heroR3') {
          paintHero48(cv, kind.slice(4).toLowerCase(), ts, isDark);
        } else if (kind === 'recallF2') {
          // F2 右下黑曜石微胶囊内：5 颗向心圆点声核（彻底告别「...」打字态，与 V3-A 点阵同源）
          const dpr = Math.min(window.devicePixelRatio || 2, 2);
          const w = 18, h = 18;
          if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
          const ctx = cv.getContext('2d');
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);
          const cx = 9, cy = 9;
          const p0 = 0.5 + 0.5 * Math.sin(ts * 0.0028);
          ctx.fillStyle = '#E8FFAE';
          ctx.beginPath(); ctx.arc(cx, cy, 2.0 + 0.35 * p0, 0, Math.PI * 2); ctx.fill();
          const pts = [[0, -5.2], [5.2, 0], [0, 5.2], [-5.2, 0]];
          pts.forEach(([ox, oy], idx) => {
            const p = 0.5 + 0.5 * Math.sin(ts * 0.003 - idx * 1.15);
            ctx.fillStyle = `rgba(166, 219, 78, ${(0.48 + 0.50 * p).toFixed(3)})`;
            ctx.beginPath(); ctx.arc(cx + ox, cy + oy, 1.25 + 0.35 * p, 0, Math.PI * 2); ctx.fill();
          });
        } else if (kind === 'recallF3') {
          // F3 右下黑曜石纯圆印章内：1+8 向心汇聚微圆点星核（高锐度圆点 + 深润档苔青微晕，与右上 V3-A 成对角双生）
          const dpr = Math.min(window.devicePixelRatio || 2, 2);
          const w = 48, h = 48;
          if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
          const ctx = cv.getContext('2d');
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);
          const cx = 24, cy = 24;
          const pulse = 0.5 + 0.5 * Math.sin(ts * 0.0026);
          // 腔内深润苔青绿内光（直呼应 V3-A 深润档底光）
          const rg = ctx.createRadialGradient(cx, cy, 1, cx, cy, 21);
          rg.addColorStop(0, `rgba(122, 178, 52, ${(0.34 + 0.10 * pulse).toFixed(3)})`);
          rg.addColorStop(0.65, `rgba(122, 178, 52, ${(0.10 + 0.04 * pulse).toFixed(3)})`);
          rg.addColorStop(1, 'rgba(122, 178, 52, 0)');
          ctx.fillStyle = rg;
          ctx.fillRect(0, 0, w, h);
          // 中心主晶核 + 外环 8 颗旋韵呼吸圆点（清晰光圈感）
          ctx.fillStyle = '#EEFFBF';
          ctx.beginPath(); ctx.arc(cx, cy, 2.75 + 0.35 * pulse, 0, Math.PI * 2); ctx.fill();
          for (let i = 0; i < 8; i++) {
            const ang = (i / 8) * Math.PI * 2 + ts * 0.00032;
            const wave = 0.5 + 0.5 * Math.sin(ts * 0.0028 - i * 0.78);
            const dist = (i % 2 === 0 ? 9.4 : 7.0) + wave * 0.9;
            const dx = cx + Math.cos(ang) * dist;
            const dy = cy + Math.sin(ang) * dist;
            const rad = (i % 2 === 0 ? 1.85 : 1.35) * (0.86 + 0.22 * wave);
            ctx.fillStyle = `rgba(166, 219, 78, ${(0.46 + 0.52 * wave).toFixed(3)})`;
            ctx.beginPath(); ctx.arc(dx, dy, rad, 0, Math.PI * 2); ctx.fill();
          }
        } else if (kind === 'bridge') {
          const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
          ctx.clearRect(0, 0, w, h);
          for (let x = 2; x < w; x += 6) {
            for (let y = 3; y < h; y += 6) {
              const flow = 0.5 + 0.5 * Math.sin(t * 2.4 - x * 0.09 + Math.abs(y - h / 2) * 0.25);
              const edge = Math.sin((x / w) * Math.PI);
              ctx.fillStyle = `rgba(166,219,78,${((0.12 + 0.82 * Math.pow(flow, 1.8)) * (0.28 + 0.72 * edge)).toFixed(3)})`;
              ctx.fillRect(x, y, 2.2, 2.2);
            }
          }
        } else if (kind === 'settingsRibbon' || kind === 'planRibbon') {
          paintSettingsDither(cv, Number(cv.dataset.pct || 80), cv.dataset.alert === '1', cv.dataset.unl === '1', ts, isDark, kind === 'planRibbon');
        } else if (kind === 'mini') {
          const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
          ctx.clearRect(0, 0, w, h);
          for (let x = 1; x < w; x += 4.5) {
            for (let y = 2; y < h; y += 4.5) {
              const wave = 0.5 + 0.5 * Math.sin(t * 1.8 - x * 0.25 + y * 0.3);
              ctx.fillStyle = `rgba(${acc[0]},${acc[1]},${acc[2]},${(0.16 + 0.72 * wave).toFixed(3)})`;
              ctx.fillRect(x, y, 2, 2);
            }
          }
        }
      });
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[data-hm-toggle-help]')) {
      helpOpen = !helpOpen;
      applyHome(true);
      return;
    }
    const traceCv = e.target.closest('canvas[data-hm-dither="traceA2"]');
    if (traceCv) {
      const rect = traceCv.getBoundingClientRect();
      const hr = Math.max(0, Math.min(23, Math.round(((e.clientX - rect.left - 6) / Math.max(1, rect.width - 12)) * 23)));
      selectedHour = (selectedHour === hr || BINS_24[hr] <= 0) ? null : hr;
      applyHome(true);
      return;
    }
    const tapeSeg = e.target.closest('.hm-tape-seg[data-hour]');
    if (tapeSeg) {
      const hr = Number(tapeSeg.dataset.hour);
      if (Number.isFinite(hr)) {
        selectedHour = selectedHour === hr ? null : hr;
        applyHome(true);
      }
      return;
    }
    const recRow = e.target.closest('[data-hm-rec-id]');
    if (recRow) {
      const recId = recRow.dataset.hmRecId;
      if (recId && window.MH?.openRecording) {
        window.MH.openRecording(recId, 'viewMHome');
      }
      return;
    }
    const slotsCv = e.target.closest('canvas[data-hm-dither="heroSlots"]');
    if (slotsCv) {
      const rect = slotsCv.getBoundingClientRect();
      const hr = Math.max(0, Math.min(23, Math.floor(((e.clientX - rect.left) / Math.max(1, rect.width)) * 24)));
      selectedHour = selectedHour === hr ? null : hr;
      applyHome(true);
      return;
    }
    const hero48Cv = e.target.closest('canvas[data-hm-dither="heroR1"], canvas[data-hm-dither="heroR2"], canvas[data-hm-dither="heroR3"]');
    if (hero48Cv) {
      const rect = hero48Cv.getBoundingClientRect();
      const pad = hero48Cv.dataset.hmDither === 'heroR1' ? 8 : 2;
      const idx = Math.max(0, Math.min(47, Math.floor(((e.clientX - rect.left - pad) / Math.max(1, rect.width - pad * 2)) * 48)));
      selectedSlot48 = (selectedSlot48 === idx || SLOTS_48[idx].kind === 'empty') ? null : idx;
      applyHome(true);
      return;
    }
    const go = e.target.closest('[data-hm-go]');
    if (!go) {
      if (e.target.closest('[data-hm-p2-strip]')) {
        planStripOpen = !planStripOpen;
        applyPlanP2(true);
        return;
      }
      if (e.target.closest('[data-hm-p2-caps]')) {
        planCapsOpen = !planCapsOpen;
        applyPlanP2(true);
        return;
      }
      return;
    }
    const target = go.dataset.hmGo;
    if (target === 'memories') {
      const actBtn = document.querySelector('#viewMTimeline .nx-modes [data-next="activities"]');
      if (actBtn) actBtn.click();
      else window.MH?.openTopics?.();
    } else if (target === 'firstRec') {
      const hasTanaka = window.MH?._findEvById?.('e-d1-8');
      const curTodayEvs = [...document.querySelectorAll('#mTlPageCur .m-tl-event[data-activity-id]:not(.is-fragment)')];
      const latestToday = curTodayEvs.length ? curTodayEvs[curTodayEvs.length - 1].dataset.activityId : null;
      const listFirst = document.querySelector('#mTpMain .m-activity-list-card[data-activity-id]')?.dataset?.activityId;
      const firstId = hasTanaka ? 'e-d1-8' : (latestToday || listFirst || 'e-d1-8');
      if (window.MH?.openRecording) window.MH.openRecording(firstId, 'viewMHome');
    } else if (target === 'briefs') {
      window.MH?.openBriefList?.();
    } else if (target === 'people') {
      window.MH?.openPeople?.();
    } else if (target === 'agent') {
      document.querySelector('#nxNav button[data-next="agent"]')?.click();
    }
  });

  function applyTimelinePolish() {
    const on = document.documentElement.classList.contains('hm-redesign');
    if (TL_HEAD !== 'default') {
      document.documentElement.dataset.hmTlHead = TL_HEAD;
    }
    if (TL_COLOR !== 'default') {
      document.documentElement.dataset.hmTlColor = TL_COLOR;
    }

    // 紧凑视图切换器文案（时间轴 / 列表）与原版无损切换；卡片内容严格与原版对齐（不外加摘要）
    document.querySelectorAll('.nx-modes [data-nx-label]').forEach(span => {
      const key = span.getAttribute('data-nx-label');
      if (on) {
        const shortTxt = key === 'events' ? tr('modeTimeline') : key === 'activities' ? tr('modeList') : '';
        if (shortTxt && span.textContent !== shortTxt) {
          if (!span.dataset.hmOrig) span.dataset.hmOrig = span.textContent;
          span.textContent = shortTxt;
        }
      } else if (span.dataset.hmOrig) {
        span.textContent = span.dataset.hmOrig;
        delete span.dataset.hmOrig;
      }
    });
    document.querySelectorAll('#mTlMain .hm-tl-excerpt').forEach(el => el.remove());
    // 统一时间轴卡片标题与状态说明的中西文呼吸空格及大写 Hemory（切回原版无损还原）
    document.querySelectorAll('#mTlMain .m-tl-event-title, #mTlMain .m-tl-analyzing-eta, #viewMTopics .m-td-convo-title').forEach(node => {
      if (on) {
        const nextTxt = formatCjkSpacing(node.textContent);
        if (node.textContent !== nextTxt) {
          if (!node.dataset.hmOrig) node.dataset.hmOrig = node.textContent;
          node.textContent = nextTxt;
        }
      } else if (node.dataset.hmOrig) {
        node.textContent = node.dataset.hmOrig;
        delete node.dataset.hmOrig;
      }
    });

    // Task 4：仅当 #mTlMain 真实向下滚动时激活周日历底部 10px 柔渐变过渡，静止态 0px 分割线
    const tlView = document.getElementById('viewMTimeline');
    const tlMain = document.getElementById('mTlMain');
    if (tlView && tlMain) {
      if (!tlMain.dataset.hmScrollBound) {
        tlMain.dataset.hmScrollBound = '1';
        tlMain.addEventListener('scroll', () => {
          if (tlMain.scrollTop > 4) tlView.dataset.tlScrolled = '1';
          else delete tlView.dataset.tlScrolled;
        }, { passive: true });
      }
      if (tlMain.scrollTop > 4) tlView.dataset.tlScrolled = '1';
      else delete tlView.dataset.tlScrolled;
    }
  }

  let lastPickedYm = null;

  function applyMonthLabel() {
    const el = document.getElementById('mTlMonthYear');
    if (!el) return;
    const on = document.documentElement.classList.contains('hm-redesign');
    const txt = el.textContent.trim();
    const m = txt.match(/^(\d{4})\s*\/\s*(\d{1,2})$/);
    if (on && m) {
      el.dataset.hmRaw = txt;
      el.textContent = tr('monthFmt')(m[1], Number(m[2]));
    } else if (!on && el.dataset.hmRaw) {
      el.textContent = el.dataset.hmRaw;
      delete el.dataset.hmRaw;
    }

    // P0-8：统一月历弹层头部日期格式（2026 / 4 → 2026年4月 / Apr 2026），与顶栏 100% 同源
    if (on) {
      document.querySelectorAll('#mDatePickerSheet .m-cal-picker-month').forEach(node => {
        const raw = node.textContent.trim();
        const pm = raw.match(/^(\d{4})\s*\/\s*(\d{1,2})$/);
        if (pm) node.textContent = tr('monthFmt')(pm[1], Number(pm[2]));
      });
    }

    // 方案 2A + P0-5：时间轴与列表左上角 .nx-identity 统一为可点月份锚点（2026年4月 ⌄）
    // 绝不从隐藏态 #viewMTimeline 的 #mTlMonthYear（scrollLeft=0 停在 3 月底）误读月份！
    const topicsActive = !!document.getElementById('viewMTopics')?.classList.contains('active');
    const curDate = (typeof mTlCurrentDate !== 'undefined' && mTlCurrentDate instanceof Date) ? mTlCurrentDate : null;
    let monthTxt = '';
    if (topicsActive) {
      if (lastPickedYm) monthTxt = tr('monthFmt')(lastPickedYm.y, lastPickedYm.m);
      else if (curDate) monthTxt = tr('monthFmt')(curDate.getFullYear(), curDate.getMonth() + 1);
      else monthTxt = tr('monthFmt')(2026, 4);
    } else {
      monthTxt = el.textContent.trim();
      if (!monthTxt || (curDate && !/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{4})/.test(monthTxt))) {
        monthTxt = curDate ? tr('monthFmt')(curDate.getFullYear(), curDate.getMonth() + 1) : tr('monthFmt')(2026, 4);
      }
    }
    const origToday = document.querySelector('#viewMTimeline .m-tl-month-row .m-tl-today-btn');
    const activeDay = document.querySelector('#mTlDateTabs .m-tl-day.active, #mTlDateTabs .m-tl-date-tab.active');
    const isOnToday = activeDay ? (activeDay.classList.contains('is-today') || activeDay.classList.contains('today')) : true;
    const showTodayChip = on && !isOnToday && origToday && !origToday.hidden && origToday.style.display !== 'none';
    const rawTodayTxt = (origToday?.textContent || '').trim();
    const todayTxt = lang() === 'ja' ? '今日' : (rawTodayTxt || (lang() === 'en' ? 'Today' : '回今天'));
    const chevDown = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

    ['viewMTimeline', 'viewMTopics'].forEach(vid => {
      const idEl = document.querySelector(`#${vid} > .m-navbar .nx-identity`);
      if (!idEl) return;
      if (on) {
        if (!idEl.dataset.hmOrigTitle) idEl.dataset.hmOrigTitle = idEl.textContent.trim() || 'Timeline';
        const wantToday = showTodayChip;
        const sig = `${monthTxt}|${wantToday ? todayTxt : ''}`;
        if (idEl.dataset.hmMonthSig === sig && idEl.querySelector('.hm-tl-month-trigger')) return;
        idEl.dataset.hmMonthSig = sig;
        idEl.innerHTML = `<button type="button" class="hm-tl-month-trigger" aria-haspopup="dialog"><span>${monthTxt}</span>${chevDown}</button>${wantToday ? `<button type="button" class="hm-tl-today-chip">${todayTxt}</button>` : ''}`;
        idEl.querySelector('.hm-tl-month-trigger')?.addEventListener('click', e => {
          e.stopPropagation();
          window.MH?.openTlDatePicker?.();
        });
        idEl.querySelector('.hm-tl-today-chip')?.addEventListener('click', e => {
          e.stopPropagation();
          if (typeof window.MH?.tlPickToday === 'function') window.MH.tlPickToday();
          else window.MH?.tlToday?.();
        });
      } else if (idEl.dataset.hmOrigTitle) {
        idEl.textContent = idEl.dataset.hmOrigTitle;
        delete idEl.dataset.hmOrigTitle;
        delete idEl.dataset.hmMonthSig;
      }
    });
  }

  const P2_CHECK_SVG = '<svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.2 6.3L4.8 8.9L9.8 3.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function syncPlanCtaLabel(btn, sel, curGroup, curPeriod, isPaid, isExpired, L) {
    if (!btn || !sel) return;
    const rank = { free: 0, starter: 1, pro20: 2, pro100: 3 };
    const nameMap = { pro100: 'Max', pro20: 'Pro', starter: 'Starter' };
    const planName = nameMap[sel.group] || 'Max';
    const isYr = sel.period === 'yearly';
    const priceMap = { pro100: isYr ? '$365' : '$50', pro20: '$20', starter: '$10' };
    const price = priceMap[sel.group] || '$365';
    const sameCur = isPaid && !isExpired && sel.group === curGroup && sel.period === curPeriod;
    let txt = '';
    if (L === 'en') {
      const unit = isYr ? '/yr' : '/mo';
      if (sameCur) txt = `Current plan · ${price}${unit}`;
      else if (isExpired && sel.group === curGroup) txt = `Resubscribe ${planName} · ${price}${unit}`;
      else if (isPaid && (rank[sel.group] || 0) < (rank[curGroup] || 0)) txt = `Switch to ${planName} · ${price}${unit}`;
      else txt = `Upgrade to ${planName} · ${price}${unit}`;
    } else if (L === 'ja') {
      const unit = isYr ? '/年' : '/月';
      if (sameCur) txt = `現在のプラン · ${price}${unit}`;
      else if (isExpired && sel.group === curGroup) txt = `${planName}を再購読 · ${price}${unit}`;
      else if (isPaid && (rank[sel.group] || 0) < (rank[curGroup] || 0)) txt = `${planName}に切替 · ${price}${unit}`;
      else txt = `${planName}にアップグレード · ${price}${unit}`;
    } else {
      const unit = isYr ? '/年' : '/月';
      if (sameCur) txt = `当前方案 · ${price}${unit}`;
      else if (isExpired && sel.group === curGroup) txt = `重新订阅 ${planName} · ${price}${unit}`;
      else if (isPaid && (rank[sel.group] || 0) < (rank[curGroup] || 0)) txt = `切换到 ${planName} · ${price}${unit}`;
      else txt = `升级到 ${planName} · ${price}${unit}`;
    }
    if (btn.textContent.trim() !== txt) btn.textContent = txt;
  }

  function applyPlanP2(force = false) {
    if (PLAN_ORIG) return;
    const detail = document.getElementById('mAcPaneDetail');
    const track = document.getElementById('mAcPaneTrack');
    const mh = window.MH;
    if (!detail || !mh || mh._currentAcPane !== 'plan' || (track && !track.classList.contains('detail'))) {
      planDefaultApplied = false;
      return;
    }
    const on = document.documentElement.classList.contains('hm-redesign');
    const content = detail.querySelector('.m-sub-content');
    if (!content) return;

    if (!on) {
      if (content.querySelector('.hm-p2-wrap') && typeof mh._renderAccountSubSheet === 'function') {
        mh._renderAccountSubSheet('plan');
      }
      return;
    }

    const tierStr = String(window.currentTier || 'pro20-2weeks');
    const isPaid = !tierStr.startsWith('free');
    const isExpired = /expired/.test(tierStr);
    const curGroup = mh._pwCurrentGroup ? mh._pwCurrentGroup() : (tierStr.startsWith('pro100') ? 'pro100' : tierStr.startsWith('pro20') ? 'pro20' : tierStr.startsWith('starter') ? 'starter' : 'free');
    const curPeriod = mh._pwCurrentPeriod ? mh._pwCurrentPeriod() : 'monthly';

    // 默认选中 Max 年付（每次进入订阅页严格只触发 1 次，绝不重复回调）
    if (!planDefaultApplied && !(curGroup === 'pro100' && curPeriod === 'yearly') && typeof mh.pwPickTier === 'function') {
      planDefaultApplied = true;
      mh.pwPickTier('pro100', 'yearly');
      return;
    }

    const sel = mh._pwSelected ? mh._pwSelected() : { group: 'pro100', period: 'yearly' };
    const sig = `${tierStr}|${sel.group}|${sel.period}|${lang()}|${planCapsOpen}|${mh._devFreeLeftDemo ? 1 : 0}|v270`;
    if (!force && content.dataset.hmP2Sig === sig && content.querySelector('.hm-p2-wrap')) {
      syncPlanCtaLabel(detail.querySelector('.m-ac-ctabar .m-cta'), sel, curGroup, curPeriod, isPaid, isExpired, lang());
      return;
    }
    content.dataset.hmP2Sig = sig;

    const L = lang();
    const tt = (k, vars) => (typeof window.t === 'function' ? window.t(k, vars) : k);
    const us = mh._usageStats ? mh._usageStats() : { subUsedMin: 2882, subUsedPct: 80, subLeftText: '11h 58m', freeUsedMin: 420, freeUsedPct: 70, freeLeftText: '3h 0m', unlimited: false, depleted: false };
    const isDepleted = mh._quotaDepleted ? mh._quotaDepleted() : !!us.depleted;
    const isAlert = isDepleted || isExpired;
    const isUnl = !!us.unlimited && !isExpired;
    const curTierObj = (mh._PW_TIERS || []).find(x => x.group === curGroup);
    const ss = mh._subState || { autoRenew: true };
    const endStr = (mh._fmtDateLocal && ss.periodEnds) ? mh._fmtDateLocal(ss.periodEnds, isExpired || curPeriod === 'yearly' || L === 'en') : (L === 'en' ? 'May 14' : '5 月 14 日');

    const usedMin = isPaid ? us.subUsedMin : us.freeUsedMin;
    const usedH = Math.floor(usedMin / 60);
    const usedM = String(Math.round(usedMin % 60)).padStart(2, '0');
    const totalH = curTierObj?.hours || 10;
    const pct = isAlert ? 100 : (isUnl ? 100 : (isPaid ? us.subUsedPct : us.freeUsedPct));
    const slotCls = isAlert ? 'full' : (pct >= 80 && !isUnl ? 'hot' : 'on');
    const leftText = isPaid ? us.subLeftText : us.freeLeftText;
    const leftParts = leftText.match(/(\d+)\s*h\s*(\d+)\s*m/i);
    const leftH = leftParts ? leftParts[1] : '0';
    const leftM = leftParts ? leftParts[2].padStart(2, '0') : '00';

    const copy = L === 'en' ? {
      maxSec: 'Max · Unlimited',
      yrName: 'Annual', yrSave: 'Save $235', yrMeta: '$30.4 / mo',
      moName: 'Monthly', moMeta: 'Flexible monthly',
      meterSec: 'Monthly plans',
      vadLine: 'Silence excluded on all plans',
      capsMore: '6 features ▾', capsLess: 'Hide',
      ledgerLead: d => `Saved over ${d}`,
      statH: 'Talk time', statW: 'Transcribed', statA: 'Summaries', statS: 'People',
      remUnit: 'left', usedOf: `Used ${usedH}h / ${totalH}h`,
      exhausted: 'Quota used', expiredTag: 'Expired', depletedTag: 'Quota used',
      freeOnce: 'Free quota', unlNum: 'Unlimited', unlRight: '24h / day',
      curBadge: 'Current', hourUnit: 'h', actUnit: '', spkUnit: '',
      caps: ['100+ languages', 'Smart summaries', 'Global recall', 'Voiceprints', 'Apple Watch', 'External Agent / MCP']
    } : L === 'ja' ? {
      maxSec: 'Max · 無制限',
      yrName: '年額', yrSave: '$235 お得', yrMeta: '月あたり $30.4',
      moName: '月額', moMeta: '月ごとの柔軟更新',
      meterSec: '時間制プラン',
      vadLine: '全プラン無音除外',
      capsMore: '6 機能 ▾', capsLess: '閉じる',
      ledgerLead: d => `過去 ${d} の記録`,
      statH: '会話時間', statW: '文字起こし', statA: '要約件数', statS: '話者識別',
      remUnit: '残り', usedOf: `使用 ${usedH}h / ${totalH}h`,
      exhausted: '上限到達', expiredTag: '期限切れ', depletedTag: '上限到達',
      freeOnce: '無料枠', unlNum: '無制限', unlRight: '1日 24h 上限',
      curBadge: '現在', hourUnit: '時間', actUnit: '件', spkUnit: '名',
      caps: ['100+ 言語対応', 'スマート要約・日報', '記憶リコール検索', '話者声紋識別', 'Apple Watch 連携', '外部 Agent / MCP']
    } : {
      maxSec: 'Max · 无限聆听',
      yrName: '年付', yrSave: '省 $235', yrMeta: '折合 $30.4 / 月',
      moName: '月付', moMeta: '按月灵活续订',
      meterSec: '按量月付',
      vadLine: '全系静默不计额',
      capsMore: '查看 6 项权益 ▾', capsLess: '收起',
      ledgerLead: d => `过去 ${d.replace(/^过去\s*/, '')}已留存`,
      statH: '对话时长', statW: '转写字数', statA: '会话总结', statS: '识别人物',
      remUnit: '剩余', usedOf: `已用 ${usedH}h / ${totalH}h`,
      exhausted: '额度已用完', expiredTag: '订阅已过期', depletedTag: '额度已用完',
      freeOnce: '免费试用', unlNum: '无限聆听', unlRight: '每日 24h 上限',
      curBadge: '当前', hourUnit: '小时', actUnit: '段', spkUnit: '位',
      caps: ['100+ 语言识别', '智能摘要与日报', '全局记忆追问', '人物声纹识别', 'Apple Watch 伴侣', '外部 Agent / MCP']
    };

    const planShort = !isPaid
      ? copy.freeOnce
      : (curPeriod === 'yearly' ? tt('pw.max.yearly') : tt(curTierObj ? curTierObj.label : 'sub.plan.pro.label'));

    const renewCompact = isExpired ? copy.expiredTag
      : isDepleted ? copy.depletedTag
      : !isPaid ? copy.freeOnce
      : (L === 'en' ? `${planShort} · Renews ${endStr}` : L === 'ja' ? `${planShort} · ${endStr} 更新` : `${planShort} · ${endStr}续订`);

    const heroNum = isUnl
      ? `<h1 class="hm-p2-num is-unl">${copy.unlNum}</h1>`
      : `<div class="hm-p2-num-inline"><h1 class="hm-p2-num ${isAlert ? 'is-alert' : ''}">${isAlert ? '0<small>h</small>00<small>m</small>' : `${leftH}<small>h</small>${leftM}<small>m</small>`}</h1><span class="hm-p2-rem-unit">${copy.remUnit}</span></div>`;

    const heroOf = isUnl ? copy.unlRight
      : isAlert ? copy.exhausted
      : renewCompact;

    // 与设置页 100% 同源的 1:1 等距 6px 活性点阵用量带
    const ribbonHtml = `<div class="hm-p2-ribbon"><canvas data-hm-dither="planRibbon" data-pct="${pct}" data-alert="${isAlert ? 1 : 0}" data-unl="${isUnl ? 1 : 0}" style="display:block;width:100%;height:22px"></canvas></div>`;

    const alertGuide = isAlert ? `<p class="hm-p2-guide"><strong>${
      isExpired ? tt('sub.note.expired.state', { plan: curPeriod === 'yearly' ? tt('pw.max.yearly') : tt(curTierObj?.label || 'sub.plan.pro.label'), d: endStr })
      : isPaid ? tt('sub.note.depleted.state', { plan: tt(curTierObj?.label || 'sub.plan.pro.label') })
      : tt('sub.depleted.free.title')
    }</strong> ${isExpired ? tt('sub.note.expired.guide') : isPaid ? tt('sub.note.depleted.guide', { d: endStr }) : tt('sub.depleted.free.sub')}</p>` : '';

    // 极简无框 4 列留存区（去多余横线与重复 VAD 标，留足上下呼吸）
    const ledger = mh._pwLedger ? mh._pwLedger() : null;
    const wordsClean = ledger ? String(ledger.wordsN || '').replace(/^≈\s*/, '') : '';
    const ledgerCardHtml = ledger ? `
      <section class="hm-p2-ledger">
        <div class="hm-p2-ledger-head">
          <span class="hm-p2-ledger-title">${copy.ledgerLead(ledger.daysTxt || (L === 'en' ? '10 days' : '10 天'))}</span>
        </div>
        <div class="hm-p2-grid">
          <div class="hm-p2-stat"><b>${ledger.listenN}${copy.hourUnit}</b><span>${copy.statH}</span></div>
          <div class="hm-p2-stat"><b>${wordsClean}</b><span>${copy.statW}</span></div>
          <div class="hm-p2-stat"><b>${ledger.actsN}${copy.actUnit}</b><span>${copy.statA}</span></div>
          <div class="hm-p2-stat"><b>${ledger.spkN}${copy.spkUnit}</b><span>${copy.statS}</span></div>
        </div>
      </section>` : '';

    const isSel = (g, p) => sel.group === g && sel.period === p;
    const isCur = (g, p) => mh._pwIsCurrent ? mh._pwIsCurrent(g, p) : false;
    const proTier = (mh._PW_TIERS || []).find(x => x.group === 'pro20') || { group: 'pro20', price: '$20', hours: 60 };
    const starterTier = (mh._PW_TIERS || []).find(x => x.group === 'starter') || { group: 'starter', price: '$10', hours: 20 };
    const maxTier = (mh._PW_TIERS || []).find(x => x.group === 'pro100') || { group: 'pro100', price: '$50', hours: null };

    content.innerHTML = `
      <div class="hm-p2-wrap">
        <section class="hm-p2-hero">
          <div class="hm-p2-num-row">${heroNum}<span class="hm-p2-of ${isAlert ? 'danger' : ''}">${heroOf}</span></div>
          ${ribbonHtml}
          ${alertGuide}
          ${ledgerCardHtml}
        </section>

        <section>
          <div class="hm-p2-sec-head">
            <h2 class="hm-p2-sec-title">${copy.maxSec}</h2>
          </div>
          <div class="hm-p2-max-pair">
            <button type="button" class="hm-p2-tile ${isSel('pro100', 'yearly') ? 'selected' : ''}" onclick="MH.pwPickTier('pro100', 'yearly')">
              <div class="hm-p2-tile-top">
                <span class="hm-p2-tile-name">${copy.yrName}${isCur('pro100', 'yearly') ? ` <span class="hm-p2-cur">${copy.curBadge}</span>` : ''}</span>
                <span class="hm-p2-tile-r"><span class="hm-p2-save">${copy.yrSave}</span><span class="hm-p2-check">${P2_CHECK_SVG}</span></span>
              </div>
              <div class="hm-p2-tile-price">$365<small>${tt('sub.plan.cadence.year')}</small></div>
              <div class="hm-p2-tile-meta">${copy.yrMeta}</div>
            </button>
            <button type="button" class="hm-p2-tile ${isSel('pro100', 'monthly') ? 'selected' : ''}" onclick="MH.pwPickTier('pro100', 'monthly')">
              <div class="hm-p2-tile-top">
                <span class="hm-p2-tile-name">${copy.moName}${isCur('pro100', 'monthly') ? ` <span class="hm-p2-cur">${copy.curBadge}</span>` : ''}</span>
                <span class="hm-p2-check">${P2_CHECK_SVG}</span>
              </div>
              <div class="hm-p2-tile-price">${maxTier.price}<small>${tt('sub.plan.cadence.month')}</small></div>
              <div class="hm-p2-tile-meta">${copy.moMeta}</div>
            </button>
          </div>
        </section>

        <section>
          <div class="hm-p2-sec-head">
            <h2 class="hm-p2-sec-title">${copy.meterSec}</h2>
          </div>
          <div class="hm-p2-compact">
            ${[proTier, starterTier].map(tier => {
              const cur = isCur(tier.group, 'monthly');
              const active = isSel(tier.group, 'monthly');
              return `<button type="button" class="hm-p2-row ${active ? 'selected' : ''}" onclick="MH.pwPickTier('${tier.group}', 'monthly')">
                <div class="hm-p2-rl">
                  <div class="hm-p2-rhead"><span>${tt(tier.label)}</span>${cur ? `<span class="hm-p2-cur">${copy.curBadge}</span>` : ''}</div>
                  <span class="hm-p2-rsub">${tt('pw.val.hoursMo', { n: tier.hours })}</span>
                </div>
                <div class="hm-p2-rr">
                  <span class="hm-p2-rprice">${tier.price}<small>${tt('sub.plan.cadence.month')}</small></span>
                  <span class="hm-p2-check">${P2_CHECK_SVG}</span>
                </div>
              </button>`;
            }).join('')}
          </div>
        </section>

        <div>
          <button type="button" class="hm-p2-cap-btn" data-hm-p2-caps aria-expanded="${planCapsOpen}">
            <span>${copy.vadLine}</span>
            <span>${planCapsOpen ? copy.capsLess : copy.capsMore}</span>
          </button>
          ${planCapsOpen ? `<ul class="hm-p2-cap-list">${copy.caps.map(c => `<li><span class="hm-p2-cap-dot"></span><span>${c}</span></li>`).join('')}</ul>` : ''}
        </div>

        <div class="hm-p2-foot">
          <button type="button" onclick="MH.toast(t('iap.toast.restore'))">${tt('sub.plan.action.restore')}</button>
          ${isPaid ? `<span>·</span><button type="button" onclick="MH.toast(t('sub.detail.manageHint'))">${tt('sub.manage.link')}</button>` : ''}
        </div>
      </div>
    `;
    const planCtaBtn = detail.querySelector('.m-ac-ctabar .m-cta');
    syncPlanCtaLabel(planCtaBtn, sel, curGroup, curPeriod, isPaid, isExpired, L);
  }

  // 独立付费墙 #viewMPaywall 与设置→订阅 P2 共享 100% 同一套展开留存明细卡 + Max 双列锚定 + 默认选 Max 年付（QA-03）
  function applyPaywallP2() {
    if (PLAN_ORIG) return;
    const vw = document.getElementById('viewMPaywall');
    const main = document.getElementById('mPaywallMain');
    const mh = window.MH;
    if (!vw || !main || !mh || !vw.classList.contains('active')) {
      paywallDefaultApplied = false;
      return;
    }
    const on = document.documentElement.classList.contains('hm-redesign');
    if (!on) return;

    const tierStr = String(window.currentTier || 'pro20-2weeks');
    const curGroup = mh._pwCurrentGroup ? mh._pwCurrentGroup() : 'pro20';
    const curPeriod = mh._pwCurrentPeriod ? mh._pwCurrentPeriod() : 'monthly';
    if (!paywallDefaultApplied && !(curGroup === 'pro100' && curPeriod === 'yearly') && typeof mh.pwPickTier === 'function') {
      paywallDefaultApplied = true;
      mh.pwPickTier('pro100', 'yearly');
      return;
    }

    const sel = mh._pwSelected ? mh._pwSelected() : { group: 'pro100', period: 'yearly' };
    const sig = `pw|${tierStr}|${sel.group}|${sel.period}|${lang()}|${planCapsOpen}|v270`;
    if (main.dataset.hmPwSig === sig && main.querySelector('.hm-p2-wrap')) {
      syncPlanCtaLabel(document.getElementById('mPwCta'), sel, curGroup, curPeriod, curGroup !== 'free', false, lang());
      return;
    }
    main.dataset.hmPwSig = sig;

    const L = lang();
    const tt = (k, vars) => (typeof window.t === 'function' ? window.t(k, vars) : k);
    const ledger = mh._pwLedger ? mh._pwLedger() : null;
    const wordsClean = ledger ? String(ledger.wordsN || '').replace(/^≈\s*/, '') : '';
    const isSel = (g, p) => sel.group === g && sel.period === p;
    const isCur = (g, p) => mh._pwIsCurrent ? mh._pwIsCurrent(g, p) : false;
    const proTier = (mh._PW_TIERS || []).find(x => x.group === 'pro20') || { group: 'pro20', price: '$20', hours: 60 };
    const starterTier = (mh._PW_TIERS || []).find(x => x.group === 'starter') || { group: 'starter', price: '$10', hours: 20 };
    const maxTier = (mh._PW_TIERS || []).find(x => x.group === 'pro100') || { group: 'pro100', price: '$50', hours: null };

    const copy = L === 'en' ? {
      title: 'Upgrade plan', maxSec: 'Max · Unlimited', maxSub: 'Always on, no quota anxiety',
      yrName: 'Annual', yrSave: 'Save $235', yrMeta: '$30.4 / mo · Unlimited',
      moName: 'Monthly', moMeta: 'Flexible billing · Unlimited',
      meterSec: 'Monthly plans', meterSub: 'Silence excluded',
      ledgerLead: d => `Saved for you in ${d}`, vadPill: s => `VAD saved ${s}`,
      statH: 'Talk time', statW: 'Transcribed', statA: 'Summaries', statS: 'Speakers',
      curBadge: 'Current', hourUnit: 'h', actUnit: '', spkUnit: ''
    } : L === 'ja' ? {
      title: 'プランをアップグレード', maxSec: 'Max · 無制限', maxSub: '残量を気にせず一日中リスニング',
      yrName: '年額', yrSave: '$235 お得', yrMeta: '月あたり $30.4 · 無制限',
      moName: '月額', moMeta: '月ごとの柔軟更新 · 無制限',
      meterSec: '時間制プラン', meterSub: '無音は対象外',
      ledgerLead: d => `${d}で記録した資産`, vadPill: s => `VAD で ${s} 節約`,
      statH: '会話時間', statW: '文字起こし', statA: '要約件数', statS: '話者識別',
      curBadge: '現在', hourUnit: '時間', actUnit: '件', spkUnit: '名'
    } : {
      title: '升级订阅', maxSec: 'Max · 无限聆听', maxSub: '全天在场，不再顾虑额度',
      yrName: '年付', yrSave: '省 $235', yrMeta: '折合 $30.4 / 月 · 无限聆听',
      moName: '月付', moMeta: '按月灵活续订 · 无限聆听',
      meterSec: '按量月付', meterSub: '静默不计额',
      ledgerLead: d => `过去 ${d.replace(/^过去\s*/, '')}已为你留存`, vadPill: s => `VAD 已省 ${s}`,
      statH: '对话时长', statW: '转写字数', statA: '会话总结', statS: '识别人物',
      curBadge: '当前', hourUnit: '小时', actUnit: '段', spkUnit: '位'
    };

    const ledgerHtml = ledger ? `
      <section class="hm-p2-ledger">
        <div class="hm-p2-ledger-head">
          <span class="hm-p2-ledger-title">${copy.ledgerLead(ledger.daysTxt || (L === 'en' ? '10 days' : '10 天'))}</span>
          <span class="hm-p2-vad-pill">${copy.vadPill(ledger.savedTxt)}</span>
        </div>
        <div class="hm-p2-grid">
          <div class="hm-p2-stat"><b>${ledger.listenN}${copy.hourUnit}</b><span>${copy.statH}</span></div>
          <div class="hm-p2-stat"><b>${wordsClean}</b><span>${copy.statW}</span></div>
          <div class="hm-p2-stat"><b>${ledger.actsN}${copy.actUnit}</b><span>${copy.statA}</span></div>
          <div class="hm-p2-stat"><b>${ledger.spkN}${copy.spkUnit}</b><span>${copy.statS}</span></div>
        </div>
      </section>` : '';

    main.innerHTML = `
      <div class="hm-p2-wrap" style="padding:4px 0 28px">
        <h1 style="margin:0;font-size:28px;font-weight:600;letter-spacing:-0.025em;color:var(--ds-ink)">${copy.title}</h1>
        ${ledgerHtml}
        <section>
          <div class="hm-p2-sec-head">
            <h2 class="hm-p2-sec-title">${copy.maxSec}</h2>
            <span class="hm-p2-sec-sub">${copy.maxSub}</span>
          </div>
          <div class="hm-p2-max-pair">
            <button type="button" class="hm-p2-tile ${isSel('pro100', 'yearly') ? 'selected' : ''}" onclick="MH.pwPickTier('pro100', 'yearly')">
              <div class="hm-p2-tile-top">
                <span class="hm-p2-tile-name">${copy.yrName}${isCur('pro100', 'yearly') ? ` <span class="hm-p2-cur">${copy.curBadge}</span>` : ''}</span>
                <span class="hm-p2-tile-r"><span class="hm-p2-save">${copy.yrSave}</span><span class="hm-p2-check">${P2_CHECK_SVG}</span></span>
              </div>
              <div class="hm-p2-tile-price">$365<small>${tt('sub.plan.cadence.year')}</small></div>
              <div class="hm-p2-tile-meta">${copy.yrMeta}</div>
            </button>
            <button type="button" class="hm-p2-tile ${isSel('pro100', 'monthly') ? 'selected' : ''}" onclick="MH.pwPickTier('pro100', 'monthly')">
              <div class="hm-p2-tile-top">
                <span class="hm-p2-tile-name">${copy.moName}${isCur('pro100', 'monthly') ? ` <span class="hm-p2-cur">${copy.curBadge}</span>` : ''}</span>
                <span class="hm-p2-check">${P2_CHECK_SVG}</span>
              </div>
              <div class="hm-p2-tile-price">${maxTier.price}<small>${tt('sub.plan.cadence.month')}</small></div>
              <div class="hm-p2-tile-meta">${copy.moMeta}</div>
            </button>
          </div>
        </section>
        <section>
          <div class="hm-p2-sec-head">
            <h2 class="hm-p2-sec-title">${copy.meterSec}</h2>
          </div>
          <div class="hm-p2-compact">
            ${[proTier, starterTier].map(tier => {
              const cur = isCur(tier.group, 'monthly');
              const active = isSel(tier.group, 'monthly');
              return `<button type="button" class="hm-p2-row ${active ? 'selected' : ''}" onclick="MH.pwPickTier('${tier.group}', 'monthly')">
                <div class="hm-p2-rl">
                  <div class="hm-p2-rhead"><span>${tt(tier.label)}</span>${cur ? `<span class="hm-p2-cur">${copy.curBadge}</span>` : ''}</div>
                  <span class="hm-p2-rsub">${tt('pw.val.hoursMo', { n: tier.hours })}</span>
                </div>
                <div class="hm-p2-rr">
                  <span class="hm-p2-rprice">${tier.price}<small>${tt('sub.plan.cadence.month')}</small></span>
                  <span class="hm-p2-check">${P2_CHECK_SVG}</span>
                </div>
              </button>`;
            }).join('')}
          </div>
        </section>
      </div>
    `;
    syncPlanCtaLabel(document.getElementById('mPwCta'), sel, curGroup, curPeriod, curGroup !== 'free', /expired/.test(tierStr), L);
  }

  function applyL2CopyPolish() {
    const on = document.documentElement.classList.contains('hm-redesign');
    if (!on) return;
    // 统一 L2 品牌大写 Hemory（绝不误伤邮箱/URL/区域编码）+ 中文全角逗号 + 中西文呼吸空格 + 回忆历史本地化
    const recallTitle = document.querySelector('#viewMRecallAll .nav-title');
    if (recallTitle && lang() === 'zh' && recallTitle.textContent.trim() === 'Recall 历史') {
      recallTitle.textContent = '回忆历史';
    }
    const roots = [
      '#mAcPaneDetail',
      '#viewMTimeline',
      '#viewMRecordingList',
      '#viewMPendingVoices',
      '#viewMPersonDetail',
      '#viewMFragGroup',
      '#viewMRecallAll',
      '#viewMAllChats',
      '#viewMRecording',
      '#viewMBriefs',
      '#viewNextArtifacts',
      '#viewMArtifactDetail',
      '#viewMChat',
      '#viewMMcpKeyEditor',
      '#viewMMcpDetail',
      '#viewMMcpManual',
      '#viewMMcpServerEditor',
      '#viewMAgentHelp',
      '#viewMInterruptHelp',
      '#viewMPaywall',
      '#mLogoutConfirm',
      '#mDiscardEditConfirm',
      '#mGenericConfirm',
      '#mMarkPersonSheet',
      '#mProfileRenameSheet'
    ];
    // 全局同步修正所有输入框 placeholder 中的小写 hemory（AUDIT-06）
    document.querySelectorAll('#phoneScreen input[placeholder], #phoneScreen textarea[placeholder]').forEach(el => {
      const ph = el.getAttribute('placeholder');
      if (ph && /\bhemory\b/.test(ph)) {
        el.setAttribute('placeholder', formatCjkSpacing(ph));
      }
    });
    const polishDocTree = (root) => {
      if (!root) return;
      const walker = (root.ownerDocument || document).createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let tn;
      while ((tn = walker.nextNode())) {
        const raw = tn.nodeValue;
        if (!raw || !raw.trim()) continue;
        const pEl = tn.parentElement;
        const pTag = pEl?.tagName;
        if (pTag === 'SCRIPT' || pTag === 'STYLE' || pTag === 'CODE' || pTag === 'PRE' || pEl?.classList?.contains('m-kv-val') || pEl?.classList?.contains('m-sub-row-code')) continue;
        const fixed = formatCjkSpacing(raw)
          .replace(/([A-Za-z0-9\u4e00-\u9fa5」》）]),(?=[\u4e00-\u9fa5「《（]|$)/g, '$1，')
          .replace(/^,(?=[\u4e00-\u9fa5「《（])/g, '，')
          .replace(/([\u4e00-\u9fa5]);(?=[\u4e00-\u9fa5])/g, '$1；')
          .replace(/([\u4e00-\u9fa5])\?(?=[\u4e00-\u9fa5\s]|$)/g, '$1？');
        if (fixed !== raw) tn.nodeValue = fixed;
      }
    };
    roots.forEach(sel => polishDocTree(document.querySelector(sel)));
    // DYN-06：同步自适配教程 iframe 高度 + 清洗教程页内部中英文排版与标点
    document.querySelectorAll('.view-m.active iframe.m-mcp-tut-frame').forEach(frame => {
      try {
        const doc = frame.contentDocument;
        if (!doc || !doc.body) return;
        polishDocTree(doc.body);
        const h = Math.max(doc.documentElement?.scrollHeight || 0, doc.body.scrollHeight || 0);
        if (h > 340 && Math.abs((parseInt(frame.style.height, 10) || 0) - (h + 16)) > 6) {
          frame.style.height = (h + 16) + 'px';
        }
      } catch (_) {}
    });
  }

  function paintSettingsDither(cv, pct, isAlert, isUnl, ts, isDark, fullWidth = false) {
    const rect = cv.getBoundingClientRect();
    const w = Math.max(fullWidth ? 260 : 120, Math.round(rect.width || (fullWidth ? 362 : 168)));
    const h = 22;
    const dpr = Math.min(window.devicePixelRatio || 2, 2);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // 等距正方形点阵（X/Y 间距严格 1:1 = 6px，设置页与订阅页 100% 同一视觉语言）
    const pitch = 6;
    const rows = 3;
    const padX = 2.5;
    const cols = Math.max(16, Math.floor((w - padX * 2) / pitch) + 1);
    const totalW = (cols - 1) * pitch;
    const startX = fullWidth ? (w - totalW) / 2 : (w - padX - totalW);
    const ys = [5, 11, 17];
    const remRatio = isUnl ? 1 : (isAlert ? 0 : Math.max(0, (100 - pct) / 100));
    const liveCols = isUnl ? cols : (isAlert ? 0 : Math.max(2, Math.round(remRatio * cols)));

    // Task 5：额度点阵严守静态三态语义——常规/无限=静态中性墨色（严禁用绿、严禁闪烁）；80%-99%=静态琥珀预警；用尽/过期=静态警示红
    const isWarn = !isUnl && !isAlert && pct >= 80;
    const liveRgb = isAlert
      ? (isDark ? [238, 125, 116] : [208, 68, 55])
      : (isWarn
        ? (isDark ? [224, 168, 66] : [181, 125, 24])
        : (isDark ? [247, 248, 250] : [14, 17, 20]));
    const liveAlpha = isAlert ? 0.92 : (isWarn ? (isDark ? 0.92 : 0.90) : (isDark ? 0.86 : 0.84));
    const liveRad = isAlert ? 1.75 : (isWarn ? 1.72 : 1.70);
    const spentRgb = isDark ? [255, 255, 255] : [14, 17, 20];
    const spentAlpha = isDark ? 0.20 : 0.16;

    for (let c = 0; c < cols; c++) {
      const x = startX + c * pitch;
      const isLive = c < liveCols;
      for (let r = 0; r < rows; r++) {
        const y = ys[r];
        if (isAlert) {
          if (c < 2) {
            ctx.fillStyle = `rgba(${liveRgb[0]},${liveRgb[1]},${liveRgb[2]},${liveAlpha})`;
            ctx.beginPath();
            ctx.arc(x, y, liveRad, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = `rgba(${spentRgb[0]},${spentRgb[1]},${spentRgb[2]},${(spentAlpha * 0.85).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.45, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (isLive) {
          ctx.fillStyle = `rgba(${liveRgb[0]},${liveRgb[1]},${liveRgb[2]},${liveAlpha})`;
          ctx.beginPath();
          ctx.arc(x, y, liveRad, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${spentRgb[0]},${spentRgb[1]},${spentRgb[2]},${spentAlpha})`;
          ctx.beginPath();
          ctx.arc(x, y, 1.45, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  function applySettingsHero() {
    if (SET_HERO === 'orig') return;
    const pane = document.getElementById('mAcPaneMain');
    const mh = window.MH;
    if (!pane || !mh) return;
    const on = document.documentElement.classList.contains('hm-redesign');
    document.documentElement.dataset.hmSetHero = on ? SET_HERO : '';
    const existing = pane.querySelector('.hm-set-hero');
    const header = document.querySelector('#viewNextSettings .m-sheet-header');
    const existingMeBtn = header?.querySelector('.hm-me-header-btn');
    if (!on) {
      if (existing) existing.remove();
      if (existingMeBtn) existingMeBtn.remove();
      return;
    }

    const tierStr = String(window.currentTier || 'pro20-2weeks');
    const isPaid = !tierStr.startsWith('free');
    const isExpired = /expired/.test(tierStr);
    const us = mh._usageStats ? mh._usageStats() : { subUsedMin: 2882, subUsedPct: 80, subLeftText: '11h 58m', freeUsedMin: 420, freeUsedPct: 70, freeLeftText: '3h 0m', unlimited: false, depleted: false };
    const isDepleted = mh._quotaDepleted ? mh._quotaDepleted() : !!us.depleted;
    const isAlert = isDepleted || isExpired;
    const isUnl = !!us.unlimited && !isExpired;
    const curGroup = mh._pwCurrentGroup ? mh._pwCurrentGroup() : (tierStr.startsWith('pro100') ? 'pro100' : tierStr.startsWith('pro20') ? 'pro20' : tierStr.startsWith('starter') ? 'starter' : 'free');
    const L = lang();
    const name = mh._profileName || 'Sarah';
    const initial = (name.trim().charAt(0) || 'S').toUpperCase();
    const badge = curGroup === 'pro100' ? 'MAX' : curGroup === 'pro20' ? 'PRO' : curGroup === 'starter' ? 'STARTER' : 'FREE';

    // 个人页顶栏左轨：用「头像 + 用户名 + 等级徽章 ›」取代旧「设置」大字，一触直达账户详情，与右上 V3-A 聆听胶囊视觉等高平衡
    if (header) {
      const meSig = `${name}|${badge}|${L}`;
      let meBtn = existingMeBtn;
      if (!meBtn) {
        meBtn = document.createElement('button');
        meBtn.type = 'button';
        meBtn.className = 'nx-identity hm-me-header-btn';
        meBtn.setAttribute('onclick', "MH.acPaneOpen('profile')");
        const titleEl = header.querySelector('#mAccountSheetTitle');
        if (titleEl) header.insertBefore(meBtn, titleEl);
        else header.prepend(meBtn);
      }
      if (meBtn.dataset.hmSig !== meSig) {
        meBtn.dataset.hmSig = meSig;
        meBtn.setAttribute('aria-label', L === 'en' ? `${name}, Account` : L === 'ja' ? `${name} · アカウント` : `${name} · 账户详情`);
        meBtn.innerHTML = `
          <span class="hm-me-avatar" aria-hidden="true">${initial}</span>
          <span class="hm-me-identity">
            <span class="hm-me-name">${name}</span>
            <span class="hm-sh-badge">${badge}</span>
            <span class="hm-me-chev" aria-hidden="true">${ic('chevron-right', 14)}</span>
          </span>
        `;
        if (window.MH?.refreshIcons) window.MH.refreshIcons(meBtn);
      }
    }

    const usedMin = isPaid ? us.subUsedMin : us.freeUsedMin;
    const usedH = Math.floor(usedMin / 60);
    const usedM = Math.round(usedMin % 60);
    const usedStr = usedM > 0 ? `${usedH}h ${String(usedM).padStart(2, '0')}m` : `${usedH}h`;
    const pct = isAlert ? 100 : (isUnl ? 100 : (isPaid ? us.subUsedPct : us.freeUsedPct));
    const leftText = isPaid ? us.subLeftText : us.freeLeftText;
    const leftParts = leftText.match(/(\d+)\s*h\s*(\d+)\s*m/i);
    const leftH = leftParts ? leftParts[1] : '0';
    const leftM = leftParts ? leftParts[2].padStart(2, '0') : '00';
    const totalH = curGroup === 'pro20' ? 60 : curGroup === 'starter' ? 20 : 10;
    const ss = mh._subState || { autoRenew: true };
    const endRaw = (mh._fmtDateLocal && ss.periodEnds) ? mh._fmtDateLocal(ss.periodEnds, L === 'en') : (L === 'en' ? 'May 14' : '5月14日');
    const endStr = L === 'en' ? endRaw.replace(/,\s*\d{4}$/, '') : endRaw;

    const sig = `${SET_HERO}|${tierStr}|${L}|${name}|${usedMin}|${pct}|v2130`;
    if (existing && existing.dataset.hmSig === sig) return;

    const copy = L === 'en' ? {
      plan: 'Manage', upgrade: 'Upgrade Max', resub: 'Resubscribe',
      remUnit: 'left', unlTitle: 'Unlimited', expiredTitle: 'Expired',
      detailTxt: isUnl ? `Unlimited · Renews ${endStr}` : isExpired ? 'Subscription expired' : isDepleted ? 'Quota depleted' : `${usedStr}/${totalH}h · Resets ${endStr}`,
      detailLink: 'Details'
    } : L === 'ja' ? {
      plan: '管理', upgrade: 'Max へ', resub: '再購読',
      remUnit: '残り', unlTitle: '無制限', expiredTitle: '期限切れ',
      detailTxt: isUnl ? `無制限 · ${endStr} 更新` : isExpired ? '期限切れ' : isDepleted ? '上限到達' : `使用 ${usedStr}/${totalH}h · ${endStr}リセット`,
      detailLink: '詳細'
    } : {
      plan: '管理订阅', upgrade: '升级 Max', resub: '重新订阅',
      remUnit: '剩余', unlTitle: '无限聆听', expiredTitle: '已过期',
      detailTxt: isUnl ? `不计额度 · ${endStr} 续订` : isExpired ? '订阅已过期' : isDepleted ? '本期额度已用完' : `已用 ${usedStr}/${totalH}h · ${endStr}重置`,
      detailLink: '详情'
    };

    const ctaText = isExpired ? copy.resub : (!isUnl && (pct >= 75 || !isPaid || isAlert)) ? copy.upgrade : copy.plan;
    const metricHtml = isUnl
      ? `<div class="hm-sh3-num-wrap"><span class="hm-sh3-val is-text">${copy.unlTitle}</span></div>`
      : isExpired
        ? `<div class="hm-sh3-num-wrap"><span class="hm-sh3-val is-text is-alert">${copy.expiredTitle}</span></div>`
        : `<div class="hm-sh3-num-wrap"><span class="hm-sh3-val ${isAlert ? 'is-alert' : ''}">${leftH}<small>h</small>${leftM}<small>m</small></span><span class="hm-sh3-unit">${copy.remUnit}</span></div>`;

    let inner = '';
    if (SET_HERO === 'tightB') {
      inner = `
        <button type="button" class="hm-sh3-row2 is-tight" onclick="MH.acPaneOpen('plan')">
          ${metricHtml}
          <div class="hm-sh3-meter">
            <canvas data-hm-dither="settingsRibbon" data-pct="${pct}" data-alert="${isAlert ? 1 : 0}" data-unl="${isUnl ? 1 : 0}" style="display:block;width:100%;height:22px"></canvas>
          </div>
        </button>

        <button type="button" class="hm-sh3-row3 is-tight" onclick="MH.acPaneOpen('plan')">
          <span class="hm-sh3-detail-txt">${copy.detailTxt}</span>
          <span class="hm-sh3-detail-link">${ctaText} ${ic('arrow-up-right', 13)}</span>
        </button>
      `;
    } else {
      // 个人页主体首行直出无壳剩余时长 + 活性点阵 + 底部一体化锚定条（顶栏已承载头像+用户名，消除双层标题冗余）
      inner = `
        <div class="hm-sh3-stack">
          <button type="button" class="hm-sh3-row2 is-tight" onclick="MH.acPaneOpen('plan')">
            ${metricHtml}
            <div class="hm-sh3-meter">
              <canvas data-hm-dither="settingsRibbon" data-pct="${pct}" data-alert="${isAlert ? 1 : 0}" data-unl="${isUnl ? 1 : 0}" style="display:block;width:100%;height:22px"></canvas>
            </div>
          </button>
        </div>

        <button type="button" class="hm-sh3-bar" onclick="MH.acPaneOpen('plan')">
          <span class="hm-sh3-detail-txt">${copy.detailTxt}</span>
          <span class="hm-sh3-bar-cta">${ctaText} ${ic('arrow-up-right', 14)}</span>
        </button>
      `;
    }

    const sec = existing || document.createElement('section');
    sec.className = `hm-set-hero hm-set-hero-${SET_HERO}`;
    sec.dataset.hmSig = sig;
    sec.innerHTML = inner;
    if (!existing) pane.prepend(sec);
    if (window.MH?.refreshIcons) window.MH.refreshIcons(sec);
  }

  function applyBriefsPolish() {
    const host = document.getElementById('mBriefListResults');
    if (!host || !document.documentElement.classList.contains('hm-redesign')) return;
    const cards = [...host.querySelectorAll('.m-brief-list-card')];
    if (!cards.length) return;
    const L = lang();
    const dowsZh = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const dowsEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dowsJa = ['日', '月', '火', '水', '木', '金', '土'];
    const monsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const unreadTxt = L === 'en' ? 'Unread' : L === 'ja' ? '未読' : '未读';

    cards.forEach(card => {
      if (card.dataset.hmBriefUpgraded === L) return;
      const dateStr = card.dataset.briefDate || '';
      const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return;
      const dt = new Date(+m[1], +m[2] - 1, +m[3]);
      const monNum = +m[2];
      const dayNum = +m[3];
      const dowIdx = dt.getDay();
      const monOnly = L === 'en'
        ? monsEn[monNum - 1]
        : `${monNum}月`;
      const isUnread = !!(card.querySelector('.m-brief-unread-dot') || card.dataset.hmUnread === '1');
      if (isUnread) card.dataset.hmUnread = '1';
      const prevEl = card.querySelector('.m-brief-list-preview, .hm-br-preview');
      const prevHtml = prevEl ? prevEl.innerHTML : '';
      const metaEl = card.querySelector('.m-brief-entry-meta');
      const customTitle = metaEl ? (card.querySelector('.m-td-convo-title')?.textContent?.trim() || '') : '';

      card.innerHTML = `
        <span class="hm-br-cal" aria-hidden="true">
          <span class="hm-br-md">${monOnly}</span>
          <span class="hm-br-day">${dayNum}</span>
        </span>
        <span class="hm-br-body">
          ${customTitle ? `<span class="hm-br-custom">${customTitle}</span>` : ''}
          <span class="hm-br-preview">${prevHtml}</span>
          ${isUnread ? '<span class="hm-br-dot" aria-hidden="true"></span>' : ''}
        </span>
      `;
      const srDate = L === 'en' ? `${monsEn[monNum - 1]} ${dayNum}` : `${monNum}月${dayNum}日`;
      const srPrev = prevEl ? prevEl.textContent.trim() : '';
      card.setAttribute('aria-label', `${srDate}${isUnread ? `，${unreadTxt}` : ''}，${srPrev}`);
      card.dataset.hmBriefUpgraded = L;
    });
  }

  function applyPeoplePolish() {
    const grid = document.querySelector('#viewMPeople .m-pp-grid');
    if (!grid || !document.documentElement.classList.contains('hm-redesign')) return;
    const L = lang();
    if (grid.dataset.hmPeopleUpgraded === L && !grid.querySelector('div.m-pp-row')) return;
    const rows = [...grid.querySelectorAll('.m-pp-row, .hm-pp-row')];
    if (!rows.length) return;
    const meTxt = L === 'en' ? 'Me' : L === 'ja' ? '自分' : '我';
    const fmtSessions = n => L === 'en' ? `${n} ${+n === 1 ? 'session' : 'sessions'}` : L === 'ja' ? `${n} 件の会話` : `${n} 条会话`;

    rows.forEach(row => {
      const isSelf = row.classList.contains('is-self');
      const count = row.dataset.voiceMark || row.dataset.hmCount || '0';
      const onclickAttr = row.getAttribute('onclick') || '';
      let rawName = row.dataset.hmName;
      if (!rawName) {
        const nameEl = row.querySelector('.name, .hm-pp-name');
        if (nameEl) {
          const clone = nameEl.cloneNode(true);
          clone.querySelectorAll('.me-mark, .hm-pp-me').forEach(x => x.remove());
          rawName = clone.textContent.trim();
        } else {
          rawName = '';
        }
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `hm-pp-row${isSelf ? ' is-self' : ''}`;
      btn.dataset.hmName = rawName;
      btn.dataset.hmCount = count;
      if (onclickAttr) btn.setAttribute('onclick', onclickAttr);
      btn.innerHTML = `
        <span class="hm-pp-left">
          <span class="hm-pp-name">${rawName}</span>
          ${isSelf ? `<span class="hm-pp-me">${meTxt}</span>` : ''}
        </span>
        <span class="hm-pp-right">
          <span class="hm-pp-count">${fmtSessions(count)}</span>
          ${ic('chevron-right', 15)}
        </span>
      `;
      row.replaceWith(btn);
    });
    grid.dataset.hmPeopleUpgraded = L;
  }

  function applyRecallLobbyPolish() {
    if (!document.documentElement.classList.contains('hm-redesign')) return;
    const chatView = document.getElementById('viewMChat');
    if (!chatView || !chatView.classList.contains('active')) return;
    const lobby = window.MH?._recallLobby;
    if (!lobby) return;
    const L = lang();

    // 1. 底部输入框区分「新问题」与上方「继续旧对话」
    const inp = document.getElementById('mChatInput');
    if (inp) {
      const ph = L === 'en' ? 'Ask a new question...' : L === 'ja' ? '新しい質問を入力...' : '输入新问题...';
      if (inp.placeholder !== ph) inp.placeholder = ph;
    }

    // 2. 将历史芯片收成「标题 + 全部 N 条 ›」+ 统一无描边分组大卡（48px 行高 + 日报/对话图标区分）
    const box = document.getElementById('mChatSuggest');
    if (!box) return;
    const cards = [...box.querySelectorAll('.m-ask-suggest-card')];
    if (!cards.length) return;
    const moreBtn = cards.find(c => c.classList.contains('is-more'));
    const itemBtns = cards.filter(c => !c.classList.contains('is-more'));
    if (!itemBtns.length) return;
    const headTxt = L === 'en' ? 'Recent' : L === 'ja' ? '最近の会話' : '最近聊过';

    const wrap = document.createElement('div');
    wrap.className = 'hm-rc-wrap';
    const head = document.createElement('div');
    head.className = 'hm-rc-head';
    head.innerHTML = `<span class="hm-rc-title">${headTxt}</span>`;
    if (moreBtn) {
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'hm-rc-all';
      const oc = moreBtn.getAttribute('onclick');
      if (oc) allBtn.setAttribute('onclick', oc);
      allBtn.innerHTML = `<span>${moreBtn.textContent.trim()}</span>${ic('chevron-right', 14)}`;
      head.appendChild(allBtn);
    }
    wrap.appendChild(head);

    const listCard = document.createElement('div');
    listCard.className = 'hm-rc-card';
    const backTarget = lobby?.backTarget || window.MH?._chatBackTarget || '';
    itemBtns.forEach(orig => {
      const title = orig.textContent.trim();
      let oc = orig.getAttribute('onclick') || '';
      if (backTarget === 'viewMHome' && oc.includes("'viewMTimeline'")) {
        oc = oc.replace(/'viewMTimeline'/g, "'viewMHome'");
      }
      const isBrief = /日报|日報|Daily brief|Brief|brief/i.test(title) || /brief/i.test(oc);
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'hm-rc-row';
      if (oc) row.setAttribute('onclick', oc);
      row.innerHTML = `<span class="hm-rc-ico" aria-hidden="true">${ic(isBrief ? 'file-text' : 'message-circle', 16)}</span><span class="hm-rc-txt">${title}</span>`;
      listCard.appendChild(row);
    });
    wrap.appendChild(listCard);
    box.innerHTML = '';
    box.appendChild(wrap);
  }

  function applyPersonDetailPolish() {
    if (!document.documentElement.classList.contains('hm-redesign')) return;
    const view = document.getElementById('viewMPersonDetail');
    if (!view) return;
    const L = lang();

    // AUDIT-03：将「活动 N」统一为「会话 N」，与人物列表「N 条会话」术语 100% 闭环
    const firstTab = view.querySelector('.m-pd-tabs .m-rec-tab:first-child');
    if (firstTab) {
      const txt = firstTab.textContent.trim();
      const num = (txt.match(/\d+/) || [''])[0];
      const nextLbl = L === 'en'
        ? `Sessions${num ? ' ' + num : ''}`
        : L === 'ja'
        ? `会話${num ? ' ' + num : ''}`
        : `会话${num ? ' ' + num : ''}`;
      if (txt !== nextLbl) firstTab.textContent = nextLbl;
    }

    // 统一自我徽标「ME」→「我 / 自分」
    const meMark = view.querySelector('.m-pd-me-mark');
    if (meMark) {
      const meTxt = L === 'en' ? 'Me' : L === 'ja' ? '自分' : '我';
      if (meMark.textContent.trim() !== meTxt) meMark.textContent = meTxt;
    }

    // 精准同步 --pd-card-h，彻底消除人物详情头部与首卡之间的多余空腔
    const fc = document.getElementById('mPdFixedCard');
    const wrap = document.getElementById('mPdMain');
    if (fc && wrap) {
      const h = fc.offsetHeight;
      if (h > 40) wrap.style.setProperty('--pd-card-h', h + 'px');
    }
  }

  const ARTIFACTS_ICO_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg>';

  function applyTopicsPolish() {
    const on = document.documentElement.classList.contains('hm-redesign');
    // 清理历史版本挂载在「今天」分组头内的行内链接（v2.19.0 起独立提拔至分段器右侧胶囊，时间轴与列表双可达）
    document.querySelectorAll('#mTpMain .hm-tp-artifacts-link').forEach(el => el.remove());

    const label = tr('artifactsLbl');
    ['viewMTimeline', 'viewMTopics'].forEach(vid => {
      const vw = document.getElementById(vid);
      if (!vw) return;
      let pill = vw.querySelector(':scope > .hm-artifacts-pill');
      if (on) {
        if (!pill) {
          pill = document.createElement('button');
          pill.type = 'button';
          pill.className = 'hm-artifacts-pill';
          pill.setAttribute('onclick', 'MH.openNextArtifacts()');
          pill.innerHTML = `${ARTIFACTS_ICO_SVG}<span class="hm-art-lbl">${label}</span>`;
          vw.appendChild(pill);
        } else {
          const sp = pill.querySelector('.hm-art-lbl');
          if (sp && sp.textContent !== label) sp.textContent = label;
        }
      } else if (pill) {
        pill.remove();
      }
    });

    // P0-6：绑定列表与记忆详情滚动状态，仅滚动后激活顶缘 12–14px 柔和淡出遮罩，告别一刀切
    const tpView = document.getElementById('viewMTopics');
    const tpMain = document.getElementById('mTpMain');
    if (tpView && tpMain) {
      // 1:1 对齐线上列表：保留完整标题/摘要/时间时长三字段、零水印，去掉摘要外层多余假引号并做中西文呼吸空格
      if (on) {
        tpMain.querySelectorAll('.m-activity-list-card .m-td-convo-quote').forEach(q => {
          const raw = q.textContent || '';
          const cleaned = formatCjkSpacing(raw.replace(/^[\s“"「『]+|[\s”"」』]+$/g, ''));
          if (cleaned && raw !== cleaned) {
            if (!q.dataset.hmOrig) q.dataset.hmOrig = raw;
            q.textContent = cleaned;
          }
        });
      }
      if (!tpMain.dataset.hmScrollBound) {
        tpMain.dataset.hmScrollBound = '1';
        tpMain.addEventListener('scroll', () => {
          if (tpMain.scrollTop > 4) tpView.dataset.tpScrolled = '1';
          else delete tpView.dataset.tpScrolled;
        }, { passive: true });
      }
      if (tpMain.scrollTop > 4) tpView.dataset.tpScrolled = '1';
      else delete tpView.dataset.tpScrolled;
    }
    const recView = document.getElementById('viewMRecording');
    const recMain = recView?.querySelector('.m-main');
    if (recView && recMain) {
      const syncRecScroll = () => {
        const st = recMain.scrollTop;
        if (st > 4) recView.dataset.recScrolled = '1';
        else delete recView.dataset.recScrolled;
        const h1 = document.getElementById('mRecTitleText');
        const navBlock = recView.querySelector(':scope > .m-navbar .nav-title-block');
        if (h1 && navBlock) {
          const titleTxt = (h1.textContent || '').trim();
          let navEl = navBlock.querySelector('.hm-rec-nav-title');
          if (!navEl && titleTxt) {
            navEl = document.createElement('span');
            navEl.className = 'hm-rec-nav-title';
            navBlock.appendChild(navEl);
          }
          if (navEl && navEl.textContent !== titleTxt) navEl.textContent = titleTxt;
          const navBottom = recView.querySelector(':scope > .m-navbar')?.getBoundingClientRect().bottom || 56;
          const h1Rect = h1.getBoundingClientRect();
          const collapsed = st > 36 && h1Rect.bottom <= navBottom + 6;
          if (collapsed) recView.dataset.recTitleCollapsed = '1';
          else delete recView.dataset.recTitleCollapsed;
        }
      };
      if (!recMain.dataset.hmScrollBound) {
        recMain.dataset.hmScrollBound = '1';
        recMain.addEventListener('scroll', syncRecScroll, { passive: true });
      }
      syncRecScroll();
    }
  }

  /* ── Floating Tab Bar 弹簧滑动液态指示胶囊 + 拖动搓选（1:1 对应 Flutter SpringSimulation + HorizontalDragGesture） ── */
  let navResizeObs = null;
  let lastActiveNavKey = null;
  let navSlideUntil = 0;

  function syncFloatingTabBar(instant = false) {
    const nav = document.getElementById('nxNav');
    if (!nav) return;
    const on = document.documentElement.classList.contains('hm-redesign');

    // 第四 Tab 语义升级：「设置」→ 个人页「我的 / Me / マイ」（切回原版对照时 100% 无损还原）
    const meTab = nav.querySelector(':scope > button[data-next="settings"]');
    if (meTab) {
      const span = meTab.querySelector('span');
      const svg = meTab.querySelector('svg');
      if (on) {
        if (!meTab.dataset.hmOrigHtml) meTab.dataset.hmOrigHtml = meTab.innerHTML;
        const L = lang();
        const meLabel = L === 'en' ? 'Me' : L === 'ja' ? 'マイ' : '我的';
        if (svg && !svg.classList.contains('lucide-user-round')) {
          svg.outerHTML = ME_NAV_SVG;
        }
        if (span && span.textContent !== meLabel) span.textContent = meLabel;
      } else if (meTab.dataset.hmOrigHtml) {
        meTab.innerHTML = meTab.dataset.hmOrigHtml;
        delete meTab.dataset.hmOrigHtml;
      }
    }

    if (!on) return;

    let ind = nav.querySelector('.hm-nav-indicator');
    if (!ind) {
      ind = document.createElement('span');
      ind.className = 'hm-nav-indicator is-instant';
      ind.setAttribute('aria-hidden', 'true');
      nav.prepend(ind);
    }

    if (!nav.dataset.hmScrubBound) {
      nav.dataset.hmScrubBound = '1';
      let dragging = false;
      let startX = 0;
      let hoverBtn = null;
      let swallowClick = false;

      const btns = () => [...nav.querySelectorAll(':scope > button')];
      const pickAt = (clientX) => {
        const nr = nav.getBoundingClientRect();
        const pad = 4;
        const innerW = Math.max(1, nr.width - pad * 2);
        const list = btns();
        if (!list.length) return { btn: null, x: pad, w: 0 };
        const cellW = innerW / list.length;
        const rel = Math.max(0, Math.min(innerW - 1, clientX - nr.left - pad));
        const idx = Math.min(list.length - 1, Math.floor(rel / cellW));
        const clampedX = Math.max(pad, Math.min(nr.width - pad - cellW, clientX - nr.left - cellW / 2));
        return { btn: list[idx], x: clampedX, w: cellW };
      };

      // 点击优先！绝不在 pointerdown 时提前 setPointerCapture（会劫持普通点击 target），仅当横向真实拖动 ≥ 10px 时才切入搓选态
      let capturedId = null;
      nav.addEventListener('pointerdown', e => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        dragging = true;
        startX = e.clientX;
        hoverBtn = null;
        swallowClick = false;
        capturedId = null;
      });

      nav.addEventListener('pointermove', e => {
        if (!dragging) return;
        if (!swallowClick) {
          if (Math.abs(e.clientX - startX) < 10) return;
          swallowClick = true;
          try { nav.setPointerCapture(e.pointerId); capturedId = e.pointerId; } catch (_) {}
        }
        const curInd = nav.querySelector('.hm-nav-indicator');
        if (!curInd) return;
        curInd.classList.add('is-scrubbing', 'is-ready');
        curInd.classList.remove('is-instant');
        const { btn, x, w } = pickAt(e.clientX);
        curInd.style.width = `${w}px`;
        curInd.style.transform = `translate3d(${x}px, 0, 0)`;
        if (btn !== hoverBtn) {
          btns().forEach(b => b.classList.remove('is-scrub-hover'));
          if (btn) btn.classList.add('is-scrub-hover');
          hoverBtn = btn;
        }
      });

      const finishScrub = () => {
        if (!dragging) return;
        dragging = false;
        if (capturedId !== null) {
          try { nav.releasePointerCapture(capturedId); } catch (_) {}
          capturedId = null;
        }
        const curInd = nav.querySelector('.hm-nav-indicator');
        if (curInd) curInd.classList.remove('is-scrubbing');
        btns().forEach(b => b.classList.remove('is-scrub-hover'));
        if (swallowClick && hoverBtn) {
          const target = hoverBtn;
          hoverBtn = null;
          target.click();
          setTimeout(() => { swallowClick = false; }, 120);
        } else {
          hoverBtn = null;
          swallowClick = false;
        }
      };
      nav.addEventListener('pointerup', finishScrub);
      nav.addEventListener('pointercancel', finishScrub);
      nav.addEventListener('click', e => {
        if (e.isTrusted && swallowClick) {
          swallowClick = false;
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);
    }

    if (!navResizeObs && typeof ResizeObserver !== 'undefined') {
      navResizeObs = new ResizeObserver(() => {
        const slidingNow = Date.now() < navSlideUntil;
        syncFloatingTabBar(!slidingNow);
      });
      navResizeObs.observe(nav);
      nav.addEventListener('transitionend', e => {
        if (e.target === nav && (e.propertyName === 'right' || e.propertyName === 'width')) {
          syncFloatingTabBar(true);
        }
      });
    }

    const activeBtn = nav.querySelector(':scope > button[aria-current="page"]');
    if (!activeBtn || nav.hidden) {
      ind.classList.remove('is-ready');
      return;
    }

    const nr = nav.getBoundingClientRect();
    const br = activeBtn.getBoundingClientRect();
    const layoutW = nav.offsetWidth || nr.width;
    const scaleX = layoutW > 0 ? (nr.width / layoutW) : 1;
    const pad = 4;
    const rawX = (br.left - nr.left) / scaleX;
    const rawW = br.width / scaleX;
    const x = Math.max(pad, Math.min(layoutW - pad - 10, rawX));
    const w = Math.max(0, Math.min(rawW, layoutW - pad - x));
    if (w < 10) return;

    const curKey = activeBtn.dataset.next || '';
    const changed = lastActiveNavKey !== null && lastActiveNavKey !== curKey;
    if (changed) {
      navSlideUntil = Date.now() + 380;
      activeBtn.classList.remove('is-just-activated');
      void activeBtn.offsetWidth;
      activeBtn.classList.add('is-just-activated');
      setTimeout(() => activeBtn.classList.remove('is-just-activated'), 380);
    }
    const useInstant = instant || lastActiveNavKey === null;
    lastActiveNavKey = curKey;

    if (useInstant) {
      ind.classList.add('is-instant');
      ind.style.width = `${w.toFixed(2)}px`;
      ind.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      ind.classList.add('is-ready');
      requestAnimationFrame(() => ind.classList.remove('is-instant'));
    } else {
      ind.classList.remove('is-instant');
      ind.style.width = `${w.toFixed(2)}px`;
      ind.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      ind.classList.add('is-ready');
    }
  }

  window.__hmSyncL1 = () => {
    applyListenCapsules();
    applyHome();
    applyRecallVariant();
    applyAgentBridge();
    applyMonthLabel();
    applyTimelinePolish();
    applyTopicsPolish();
    applyPlanP2();
    applyPaywallP2();
    applySettingsHero();
    applyBriefsPolish();
    applyPeoplePolish();
    applyPersonDetailPolish();
    applyRecallLobbyPolish();
    applyL2CopyPolish();
    syncFloatingTabBar();
  };

  const obs = new MutationObserver(() => {
    applyListenCapsules();
    applyHome();
    applyRecallVariant();
    applyAgentBridge();
    applyMonthLabel();
    applyTimelinePolish();
    applyTopicsPolish();
    applyPlanP2();
    applyPaywallP2();
    applySettingsHero();
    applyBriefsPolish();
    applyPeoplePolish();
    applyPersonDetailPolish();
    applyRecallLobbyPolish();
    applyL2CopyPolish();
    syncFloatingTabBar();
  });
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'lang'] });
  const screen = document.getElementById('phoneScreen');
  if (screen) obs.observe(screen, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-listen-state', 'aria-current', 'hidden'] });

  // 同步挂钩原版渲染与跳转：消除切 Tab 1 帧闪烁/滚动漂移、修复首页进回忆返回错跳（含最近记录）、修复首页开始聆听误跳 Timeline、同步教程 iframe 高度与日报未读点
  if (window.MH && !window.MH._hmJumpFixesInstalled) {
    window.MH._hmJumpFixesInstalled = true;

    if (typeof window.MH.openGlobalRecall === 'function') {
      const origRecall = window.MH.openGlobalRecall;
      window.MH.openGlobalRecall = function (fromViewId) {
        const activeId = document.querySelector('.view-m.active')?.id;
        const src = fromViewId || activeId;
        // DYN-02：首页进入时直接走 _enterRecallLobby('viewMHome')，确保内部每一条最近对话 onclick 也绑定 viewMHome
        if (src === 'viewMHome' && typeof window.MH._enterRecallLobby === 'function') {
          window.MH._chatBackTarget = 'viewMHome';
          const r = window.MH._enterRecallLobby('viewMHome');
          if (window.MH._recallLobby) window.MH._recallLobby.backTarget = 'viewMHome';
          applyRecallLobbyPolish();
          return r;
        }
        const r = origRecall.apply(this, arguments);
        applyRecallLobbyPolish();
        return r;
      };
    }

    // P0-7：停听态胶囊写着动词「开始聆听」，点击一步直接恢复聆听；仅「正在聆听」态点击展开横条防误触停止
    if (typeof window.MH.toggleListenPanel === 'function') {
      const origTogglePanel = window.MH.toggleListenPanel;
      window.MH.toggleListenPanel = function () {
        const on = document.documentElement.classList.contains('hm-redesign');
        const isIdle = typeof window.listenStatusDB !== 'undefined' && window.listenStatusDB?.state !== 'listening';
        const isLapsed = typeof window.MH._subLapsed === 'function' && window.MH._subLapsed();
        if (on && isIdle && !isLapsed && typeof window.MH.toggleListenState === 'function') {
          return window.MH.toggleListenState();
        }
        return origTogglePanel.apply(this, arguments);
      };
    }

    // DYN-03：在一级页面（尤其首页）停听后点「开始聆听」，原地恢复聆听，绝不强制把用户瞬移到 Timeline
    if (typeof window.MH.toggleListenState === 'function') {
      const origToggle = window.MH.toggleListenState;
      window.MH.toggleListenState = function () {
        const prevView = document.querySelector('.view-m.active')?.id;
        const wasIdle = window.listenStatusDB?.state !== 'listening';
        const r = origToggle.apply(this, arguments);
        if (wasIdle && prevView && ['viewMHome', 'viewMTopics', 'viewMAgent', 'viewNextSettings'].includes(prevView)) {
          const nowView = document.querySelector('.view-m.active')?.id;
          if (nowView !== prevView) {
            if (prevView === 'viewMHome') window.MH.openHome?.();
            else if (prevView === 'viewMAgent') window.MH.openAgent?.();
            else if (prevView === 'viewNextSettings') window.MH.openSettings?.();
            else window.MH._switchView?.(prevView);
          }
        }
        applyHome(true);
        return r;
      };
    }

    // DYN-06：增强教程 iframe 自适应高度（含图片/CSS 异步加载二次测量 + 内部标点清洗）
    if (typeof window.MH.fitNextTutorial === 'function') {
      const origFit = window.MH.fitNextTutorial;
      window.MH.fitNextTutorial = function (frame) {
        const r = origFit.apply(this, arguments);
        const remeasure = () => {
          try {
            const doc = frame?.contentDocument;
            if (!doc || !doc.body) return;
            const h = Math.max(doc.documentElement?.scrollHeight || 0, doc.body.scrollHeight || 0);
            if (h > 340) frame.style.height = (h + 16) + 'px';
            applyL2CopyPolish();
          } catch (_) {}
        };
        [60, 220, 600].forEach(ms => setTimeout(remeasure, ms));
        return r;
      };
    }

    // DYN-08：阅读日报后同步刷新首页日报 Bento 未读红点
    if (typeof window.MH._renderBriefUnread === 'function') {
      const origUnread = window.MH._renderBriefUnread;
      window.MH._renderBriefUnread = function () {
        const r = origUnread.apply(this, arguments);
        applyHome();
        return r;
      };
    }

    if (typeof window.MH._renderAccountPopover === 'function') {
      const origAc = window.MH._renderAccountPopover;
      window.MH._renderAccountPopover = function () {
        const r = origAc.apply(this, arguments);
        applySettingsHero();
        return r;
      };
    }

    if (typeof window.MH._renderAgentMcp === 'function') {
      const origAg = window.MH._renderAgentMcp;
      window.MH._renderAgentMcp = function () {
        const r = origAg.apply(this, arguments);
        applyAgentBridge();
        return r;
      };
    }

    if (typeof window.MH._renderBriefList === 'function') {
      const origBr = window.MH._renderBriefList;
      window.MH._renderBriefList = function () {
        const r = origBr.apply(this, arguments);
        applyBriefsPolish();
        return r;
      };
    }

    if (typeof window.MH._renderPeople === 'function') {
      const origPp = window.MH._renderPeople;
      window.MH._renderPeople = function () {
        const r = origPp.apply(this, arguments);
        applyPeoplePolish();
        return r;
      };
    }

    if (typeof window.MH._renderPersonDetail === 'function') {
      const origPd = window.MH._renderPersonDetail;
      window.MH._renderPersonDetail = function () {
        const r = origPd.apply(this, arguments);
        applyPersonDetailPolish();
        requestAnimationFrame(applyPersonDetailPolish);
        return r;
      };
    }

    if (typeof window.MH._renderRecording === 'function') {
      const origRec = window.MH._renderRecording;
      window.MH._renderRecording = function () {
        const r = origRec.apply(this, arguments);
        applyTopicsPolish();
        return r;
      };
    }

    if (typeof window.MH.openTopics === 'function') {
      const origOpenTp = window.MH.openTopics;
      window.MH.openTopics = function () {
        const r = origOpenTp.apply(this, arguments);
        const curDate = (typeof mTlCurrentDate !== 'undefined' && mTlCurrentDate instanceof Date) ? mTlCurrentDate : null;
        const todayRef = (typeof _MOCK_TODAY !== 'undefined' && _MOCK_TODAY instanceof Date) ? _MOCK_TODAY : new Date(2026, 3, 30);
        const sameToday = !curDate || (curDate.getFullYear() === todayRef.getFullYear() && curDate.getMonth() === todayRef.getMonth() && curDate.getDate() === todayRef.getDate());
        if (curDate && !sameToday) {
          requestAnimationFrame(() => {
            applyMonthLabel();
            jumpTopicsToDate(curDate, false, { silent: true });
          });
        }
        return r;
      };
    }

    if (typeof window.MH._renderTopics === 'function') {
      const origTp = window.MH._renderTopics;
      window.MH._renderTopics = function () {
        const r = origTp.apply(this, arguments);
        applyTopicsPolish();
        applyMonthLabel();
        const curDate = (typeof mTlCurrentDate !== 'undefined' && mTlCurrentDate instanceof Date) ? mTlCurrentDate : null;
        const todayRef = (typeof _MOCK_TODAY !== 'undefined' && _MOCK_TODAY instanceof Date) ? _MOCK_TODAY : new Date(2026, 3, 30);
        const sameToday = !curDate || (curDate.getFullYear() === todayRef.getFullYear() && curDate.getMonth() === todayRef.getMonth() && curDate.getDate() === todayRef.getDate());
        if (curDate && !sameToday) {
          requestAnimationFrame(() => jumpTopicsToDate(curDate, false, { silent: true }));
        }
        return r;
      };
    }

    if (typeof window.MH._renderChatSuggest === 'function') {
      const origCs = window.MH._renderChatSuggest;
      window.MH._renderChatSuggest = function () {
        const r = origCs.apply(this, arguments);
        applyRecallLobbyPolish();
        return r;
      };
    }

    // 列表模式（#viewMTopics）联动左上角月份选择器：选定日期后立即定位到对应日期分组，点「回今天」回到顶部
    function jumpTopicsToDate(dateObj, isToday = false, opts = {}) {
      const topics = document.getElementById('viewMTopics');
      const main = document.getElementById('mTpMain');
      if (!topics || !topics.classList.contains('active') || !main) return;
      if (isToday) {
        main.scrollTop = 0;
        return;
      }
      const fmt = window.MH?._formatDayHeader;
      if (typeof fmt !== 'function' || !dateObj) return;
      const days = Array.from(main.querySelectorAll('.m-activity-day'));
      const headerLabel = dayEl => {
        const h = dayEl.querySelector('.m-activity-day-header');
        if (!h) return '';
        const clone = h.cloneNode(true);
        clone.querySelectorAll('.hm-tp-artifacts-link').forEach(el => el.remove());
        return clone.textContent.trim();
      };
      const exactTxt = fmt(dateObj);
      let target = days.find(d => headerLabel(d) === exactTxt);
      let exactHit = !!target;
      if (!target && days.length) {
        for (let delta = 1; delta <= 14 && !target; delta++) {
          const prevTxt = fmt(new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate() - delta));
          const nextTxt = fmt(new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate() + delta));
          target = days.find(d => headerLabel(d) === prevTxt) || days.find(d => headerLabel(d) === nextTxt);
        }
      }
      if (target) {
        main.scrollTop = Math.max(0, target.offsetTop);
        const hdr = target.querySelector('.m-activity-day-header');
        if (hdr) {
          hdr.classList.remove('hm-day-flash');
          void hdr.offsetWidth;
          hdr.classList.add('hm-day-flash');
          setTimeout(() => hdr.classList.remove('hm-day-flash'), 900);
        }
        if (!exactHit && !opts.silent && typeof window.MH?.toast === 'function') {
          const L = lang();
          window.MH.toast(L === 'en' ? 'No memories on that day — jumped to nearest' : L === 'ja' ? '該当日の記録なし・最寄り日へ移動' : '该日期暂无记录，已定位至最近日期');
        }
      }
    }

    if (typeof window.MH.tlPickDate === 'function') {
      const origPick = window.MH.tlPickDate;
      window.MH.tlPickDate = function (yyyy, mm, dd) {
        lastPickedYm = { y: +yyyy, m: +mm };
        const r = origPick.apply(this, arguments);
        applyMonthLabel();
        jumpTopicsToDate(new Date(+yyyy, +mm - 1, +dd), false);
        return r;
      };
    }
    if (typeof window.MH.tlPickToday === 'function') {
      const origPickToday = window.MH.tlPickToday;
      window.MH.tlPickToday = function () {
        lastPickedYm = { y: 2026, m: 4 };
        const r = origPickToday.apply(this, arguments);
        applyMonthLabel();
        jumpTopicsToDate(null, true);
        return r;
      };
    }

    let swallowListenClickUntil = 0;
    window.addEventListener('pointerdown', e => {
      const openView = document.querySelector('.view-m.active[data-nx-listen-open]');
      if (!openView) return;
      const inBar = openView.querySelector('.nav-title-block')?.contains(e.target);
      const inDock = document.getElementById('nxNav')?.contains(e.target);
      if (!inBar && !inDock) {
        swallowListenClickUntil = Date.now() + 450;
      }
    }, true);
    window.addEventListener('click', e => {
      if (swallowListenClickUntil && Date.now() < swallowListenClickUntil) {
        swallowListenClickUntil = 0;
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
    // 真机 iOS Safari 键盘弹起时同步 visualViewport 高度，防止「回忆」顶栏被顶出屏外或「最近聊过」压住顶栏
    if (document.documentElement.classList.contains('phone-preview') && !document.documentElement.classList.contains('sc-framed') && window.visualViewport) {
      const syncVisualViewport = () => {
        const vv = window.visualViewport;
        if (!vv) return;
        const h = Math.round(vv.height);
        if (h > 200) {
          document.documentElement.style.setProperty('--hm-vvh', h + 'px');
        }
        const chatActive = document.getElementById('viewMChat')?.classList.contains('active');
        if (chatActive && vv.offsetTop > 0) {
          window.scrollTo(0, 0);
        }
      };
      syncVisualViewport();
      window.visualViewport.addEventListener('resize', syncVisualViewport);
      window.visualViewport.addEventListener('scroll', syncVisualViewport);
    }
  }

  window.__hmSyncL1();
  startDither();
  document.documentElement.classList.remove('hm-booting');
})();
