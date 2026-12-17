/* free-trial-depleted mock dataset.
   对应 user 生命周期阶段：免费试用 3 天已耗尽，未付费转化。
   数据 = day-3-user 同等量级；区别仅在 listenStatusDB.state='depleted' / snippet 心境不同。
   产品意图：聆听停止 / 不能再录新内容，但历史数据仍可浏览，用于"该付费了"的转化界面。
   v0.6.2：mock 大重写 — 反映"正常人用 hemory 的真实积累节奏"。 */

window.HEMORY_DATASETS = window.HEMORY_DATASETS || {};
window.HEMORY_DATASETS['free-trial-depleted'] = {
  id: 'free-trial-depleted',
  label: '试用结束 · 未付费',
  data: {
    /* 每条都显式写死 sourceRecId + speakerId 两把键，指向 recordingsDB 里那条真录音的
       confirmed:false speaker —— 这样「声纹」tab 标注后能经 _syncSpeakerFromVoice 回写到
       「回放聆听」的逐字稿，两个 tab 不打架。
       不留空让 layout 的 quote 兜底回填(那套匹配不到就挂第一条多人会话，pv2 曾因此被错挂到
       09:30 的 e2，跟它自己 meta 的 16:10 对不上)。 */
    pendingVoicesDB: [
      // 声纹评估会里 Mike 的声音 —— 系统有把握(83%)，逐字稿显示「可能是 Mike·83%」
      { id: 'pv1', sourceRecId: 'e3', speakerId: 'unknown-1',
        persona: '性能优化工程师', confPct: 83,
        infer: 'TA 在声纹 SDK 评估会里聊性能优化，关注延迟指标和工程可行性，能给出异步化的具体路径——一线音频/性能工程师。',
        quote: '其实压到 80ms 不是不可能，但需要把 pipeline 异步化。',
        meta:  '11:14 · 声纹 SDK 评估会 · 出现 3 次',
        factSummary: '在声纹 SDK 评估会里讨论性能优化，关注延迟指标与工程可行性。',
        moreQuotes: ['异步化之后主线程就不用等编码结果了。',
                     '80ms 是目标值，实际还得看端上算力。'],
        likelyMatch: { name: 'Mike', confidence: 0.83 } },
      // 复电里对面的声音 —— 系统没把握，逐字稿显示「未识别」
      { id: 'pv2', sourceRecId: 'e7', speakerId: 'unknown-1',
        persona: '供应链对接人', confPct: 74,
        infer: 'TA 出现在供应商节奏的通话里，催着尽快拍板、盯排产时间——像是在一线对接供应商的人。',
        quote: '我觉得这周内得拍板，不然下周供应商就开始排队了。',
        meta:  '16:10 · 复电David确认供应商节奏 · 出现 2 次',
        factSummary: '出现在供应商节奏相关的通话中，推动尽快拍板、关注排产时间。',
        moreQuotes: ['供应商说排产要提前两周锁量。'],
        likelyMatch: null },
      // 投资人来电 —— 系统很有把握(91%)
      { id: 'pv3', sourceRecId: 'e8', speakerId: 'unknown-1',
        persona: '海外投资人', confPct: 91,
        infer: 'TA 是投资人来电里的英文发言者，只看区域留存质量、不看下载总量——一位海外投资人。',
        quote: 'East Coast traction matters more than total downloads.',
        meta:  '17:06 · 投资人 John 来电 · 出现 2 次',
        factSummary: '投资人来电场景，英文发言，关注区域留存质量而非下载总量。',
        moreQuotes: ['Show me retention by cohort, not just the top line.'],
        likelyMatch: { name: 'John', confidence: 0.91 } },
      // 回家路上遇邻居·陌生人 —— 挂在首页可见卡上,「声纹」tab 一点即达可演示;陌生人=天然待识别声纹
      { id: 'pv4', sourceRecId: 'e10', speakerId: 'unknown-1',
        persona: '路上邻居', confPct: 66,
        infer: 'TA 只在回家路上的录音里出现过，全是寒暄——是路上遇到的邻居，不标注也没关系。',
        quote: '又这么晚回来啊，今晚不一起吃个饭？',
        meta:  '19:32 · 回家路上 · 出现 2 次',
        factSummary: '只在回家路上的录音里出现过，是路上遇到的邻居，寒暄为主。',
        moreQuotes: ['你家那位最近也忙吧，好久没见着了。'],
        likelyMatch: null },
    ],
    mSuggestions: [
      { text: 'Mike关于声纹延迟的核心担忧是什么？' },
      { text: '本周的硬件决策时间窗' },
      { text: 'Jenny在产品节奏上提的具体建议' },
      { text: 'John 关心 retention 的具体哪几点' },
    ],
    mRecallHistory: [
      { id: 'rh1', query: '声纹延迟能压到多少',           time: 'time.h2',        turns: 4 },
      { id: 'rh2', query: 'watch 形态最终结论',            time: 'time.h6',        turns: 3 },
      { id: 'rh3', query: 'MVP 时间表',                     time: 'time.yesterday', turns: 2 },
      { id: 'rh4', query: 'John 关于 retention 的反馈',     time: 'time.h6',        turns: 3 },
      { id: 'rh5', query: '妈妈关于父亲身体说了什么',       time: 'time.dayBefore', turns: 2 },
    ],
    listenStatusDB: {
      state: 'depleted',
      startedAtKey: 'time.dayBefore', todayMin: 0,
      primary:   { name: 'iPhone 16 Pro', role: 'PRIMARY' },
      secondary: { name: 'Apple Watch Series 10', role: 'STANDBY', meta: '已停止聆听' },
    },
    allChatsDB: [
      { id: 'voiceprint-sdk', title: '声纹 SDK 延迟',         preview: 'Mike说 80ms 怎么实现的？',           time: '2h 前', unread: true },
      { id: 'hw-direction',   title: '硬件 S-03 评估',         preview: 'watch 形态最终拍板的核心理由？',     time: '今天',   unread: false },
      { id: 'investor-marc',  title: '投资人 John 沟通',       preview: 'John 关心的 retention 具体是什么？', time: '今天',   unread: false },
      { id: 'product-pace',   title: '产品节奏与团队配置',     preview: 'MVP 阶段我们要砍掉哪些功能？',       time: '昨天',   unread: false },
      { id: 'family-care',    title: '父亲健康年检',           preview: '妈妈说爸爸最近膝盖不太好。',           time: '前天',   unread: false },
    ],
    tlEventsDB: [
      // —— 今天（第 3 天，~510 min） ——
      { id: 'e1', timeRange: '08:30 – 08:45', durMin: 15, duration: '15 min', type: 'learning',
        title: '通勤路上自言自语', quote: '今天Mike要给声纹方案，关键是 latency 数据。',
        speaker: 'Sarah', speakers: ['Sarah'], totalPeople: 1 },
      { id: 'e2', timeRange: '09:30 – 10:00', durMin: 30, duration: '30 min', type: 'work',
        title: '和David过供应商列表', quote: '我列了 S-03、S-07、S-09 三家，价格差 15%。',
        speaker: 'David', speakers: ['Sarah', 'David'], totalPeople: 2 },
      { id: 'e3', timeRange: '10:30 – 12:00', durMin: 90, duration: '1h 30m', type: 'meeting',
        title: '声纹 SDK 评估会', quote: '其实压到 80ms 不是不可能，但需要把 pipeline 异步化。',
        speaker: 'Mike', speakers: ['Sarah', 'David', 'Mike'], totalPeople: 3 },
      { id: 'e4', timeRange: '12:30 – 13:30', durMin: 60, duration: '1h', type: 'chitchat',
        title: '午饭和Mike继续聊', quote: '外挂方案我担心的不是这一次延迟，是后面三年都改不动。',
        speaker: 'Mike', speakers: ['Sarah', 'Mike'], totalPeople: 2 },
      { id: 'e5', timeRange: '14:00 – 14:15', durMin: 15, duration: '15 min', type: 'learning',
        title: '语音笔记 · 决策思考', quote: '我觉得这周内得拍板，不然下周供应商就开始排队了。',
        speaker: 'Sarah', speakers: ['Sarah'], totalPeople: 1 },
      { id: 'e6', timeRange: '14:30 – 15:30', durMin: 60, duration: '1h', type: 'meeting',
        title: '产品评审 · MVP 范围', quote: 'MVP 阶段只做聆听 + 检索 + 召回三件事，其他全砍。',
        speaker: 'Jenny', speakers: ['Sarah', 'Jenny', 'David'], totalPeople: 3 },
      { id: 'e7', timeRange: '16:00 – 16:30', durMin: 30, duration: '30 min', type: 'work',
        title: '复电David确认供应商节奏', quote: '我下周一约 S-03 来现场看，你能来吗？',
        speaker: 'David', speakers: ['Sarah', 'David'], totalPeople: 2 },
      { id: 'e8', timeRange: '17:00 – 17:30', durMin: 30, duration: '30 min', type: 'work',
        title: '投资人 John 来电', quote: 'East Coast traction matters more than total downloads.',
        speaker: 'John', speakers: ['Sarah', 'John'], totalPeople: 2 },
      { id: 'e9', timeRange: '18:00 – 18:30', durMin: 30, duration: '30 min', type: 'learning',
        title: '下班前整理今天的关键 decision', quote: '今天最该决的是 S-03 vs 等观望，倾向 S-03 + backup。',
        speaker: 'Sarah', speakers: ['Sarah'], totalPeople: 1 },
      { id: 'e10', timeRange: '19:30 – 19:45', durMin: 15, duration: '15 min', type: 'chitchat',
        title: '回家路上遇邻居打招呼', quote: '又这么晚回来啊，今晚不一起吃个饭？',
        speaker: '陌生人', speakers: ['Sarah', '陌生人'], totalPeople: 2 },
      { id: 'e11', timeRange: '20:30 – 21:00', durMin: 30, duration: '30 min', type: 'work',
        title: '跟妻聊白天的事', quote: 'John 那个电话我觉得是个信号，得认真准备。',
        speaker: 'Sarah', speakers: ['Sarah', '小宁'], totalPeople: 2 },
      { id: 'e12', timeRange: '21:30 – 21:45', durMin: 15, duration: '15 min', type: 'chitchat',
        title: '跟Lily微信语音', quote: 'AI agent 这个领域今年走得比预期快。',
        speaker: 'Lily', speakers: ['Sarah', 'Lily'], totalPeople: 2 },
      { id: 'e13', timeRange: '22:00 – 22:30', durMin: 30, duration: '30 min', type: 'learning',
        title: '夜里写 spec 第二版', quote: '把今天讨论的几个方案都列进来，给团队明天评审用。',
        speaker: 'Sarah', speakers: ['Sarah'], totalPeople: 1 },
      // —— 昨天（第 2 天，~210 min） ——
      { id: 'e14', timeRange: '昨 10:00 – 11:30', durMin: 90, duration: '1h 30m', type: 'meeting',
        title: '三人小会：硬件 + 节奏', quote: '我们这个节奏感得稳一点，不能跟着资本的脚后跟走。',
        speaker: 'Jenny', speakers: ['Sarah', 'David', 'Jenny'], totalPeople: 3 },
      { id: 'e15', timeRange: '昨 12:30 – 13:30', durMin: 60, duration: '1h', type: 'chitchat',
        title: '午饭跟Jenny继续聊节奏', quote: 'MVP 先扎进去，再去碰 Kickstarter，比较稳。',
        speaker: 'Jenny', speakers: ['Sarah', 'Jenny'], totalPeople: 2 },
      { id: 'e16', timeRange: '昨 16:00 – 17:00', durMin: 60, duration: '1h', type: 'learning',
        title: '独立工作 · 写 spec 草稿', quote: '把这两天讨论的硬件方向先落到一份 spec 里。',
        speaker: 'Sarah', speakers: ['Sarah'], totalPeople: 1 },
      // —— 前天（第 1 天，~120 min） ——
      { id: 'e17', timeRange: '前 11:00 – 12:00', durMin: 60, duration: '1h', type: 'meeting',
        title: '和David初聊硬件', quote: '我们要不要先把硬件的形态定一下？',
        speaker: 'David', speakers: ['Sarah', 'David'], totalPeople: 2 },
      { id: 'e18', timeRange: '前 13:30 – 14:00', durMin: 30, duration: '30 min', type: 'chitchat',
        title: '午饭后散步继续聊', quote: 'Watch 这个形态我觉得比 dongle 更接近"延伸"。',
        speaker: 'Sarah', speakers: ['Sarah', 'David'], totalPeople: 2 },
      { id: 'e19', timeRange: '前 19:00 – 19:30', durMin: 30, duration: '30 min', type: 'work',
        title: '前天晚上跟爸爸通话', quote: '膝盖最近有点疼，但不太严重，你妈一惊一乍的。',
        speaker: '爸爸', speakers: ['Sarah', '爸爸'], totalPeople: 2 },
      // —— 夜里的思考片段（今天） ——
      { id: 'e20', timeRange: '22:30 – 22:45', durMin: 15, duration: '15 min', type: 'learning',
        title: '睡前自言自语', quote: '试用还剩一天，记得明天试一下导出功能。',
        speaker: 'Sarah', speakers: ['Sarah'], totalPeople: 1 },
      { id: 'e21', timeRange: '23:00 – 23:15', durMin: 15, duration: '15 min', type: 'learning',
        title: '夜里的思考备忘', quote: '记忆这个产品本质是"延伸"，不是"代替"。',
        speaker: 'Sarah', speakers: ['Sarah'], totalPeople: 1 },
      { id: 'e22', timeRange: '23:30 – 23:45', durMin: 15, duration: '15 min', type: 'learning',
        title: '关灯前最后一段', quote: '明天 9 点要给团队同步今天的决定。',
        speaker: 'Sarah', speakers: ['Sarah'], totalPeople: 1 },
    ],
    /* 话题下线：topic 实体已全量移除，本表只作为 PALACE（记忆宫殿，#viewMPalace）
       的节点数据源保留 —— MH._initPalace 读 id + title 造节点。原有的 categoryIds /
       persons / recordings / mentionCount / lastMentioned / firstSeen 关系模型随
       实体一并移除，消费方已清零。与稿内内置表（phone-tabs-layout.html）同口径。 */
    topicsAllDB: [
      { id: 'voiceprint-sdk', title: '声纹 SDK 延迟' },
      { id: 'hw-direction', title: '硬件 S-03 评估' },
      { id: 'product-pace', title: '产品节奏与团队配置' },
      { id: 'investor-marc', title: '投资人 John 沟通' },
      { id: 'family-care', title: '父亲健康年检' },
      { id: 'ai-tools', title: 'AI 工具与 agent' },
      { id: 'tool-reflection', title: '关于"工具感"的反思' },
    ],
    peopleAllDB: [
      { initial: 'S', name: 'Sarah', role: 'self', tagKey: 'person.tag.owner', isMe: true,
        snippet: '试用结束了，得决定是不是付费继续录。', conv: 30, segs: 142, lastKey: 'time.h2' },
      { initial: 'D', name: 'David', role: 'team', tagKey: 'person.tag.hardware',
        snippet: '我下周一约 S-03 来现场看，你能来吗？', conv: 11, segs: 48, lastKey: 'time.h2' },
      { initial: 'M', name: 'Mike', role: 'team', tagKey: 'person.tag.sdk',
        snippet: '其实压到 80ms 不是不可能，但需要把 pipeline 异步化。', conv: 7, segs: 32, lastKey: 'time.h2' },
      { initial: 'J', name: 'Jenny', role: 'team', tagKey: 'person.tag.product',
        snippet: 'MVP 阶段只做聆听 + 检索 + 召回三件事，其他全砍。', conv: 6, segs: 26, lastKey: 'time.h6' },
      { initial: '林', name: 'Lily', role: 'team', tagKey: 'person.tag.engineering',
        snippet: 'AI agent 这个领域今年走得比预期快。', conv: 2, segs: 6, lastKey: 'time.h2' },
      { initial: '爸', name: '爸爸', role: 'family', tagKey: 'person.tag.family',
        snippet: '膝盖最近有点疼，但不太严重，你妈一惊一乍的。', conv: 1, segs: 4, lastKey: 'time.dayBefore' },
      { initial: '宁', name: '小宁', role: 'family', tagKey: 'person.tag.family',
        snippet: 'John 那个电话我觉得是个信号，得认真准备。', conv: 3, segs: 9, lastKey: 'time.h2' },
      { initial: 'J', name: 'John', role: 'client', tagKey: 'person.tag.investor',
        snippet: 'East Coast traction matters more than total downloads.', conv: 1, segs: 5, lastKey: 'time.h2' },
      { initial: '?', name: '陌生人', role: 'other', tagKey: 'person.tag.unidentified',
        snippet: '又这么晚回来啊，今晚不一起吃个饭？', conv: 1, segs: 2, lastKey: 'time.h2' },
    ],
    artifactsDBM: [],
    /* 真录音 —— 挂了待识别声纹的 activity 必须在这里有真录音，否则:
       ① canTag = !!(recordingsDB[id] && .speakers) 为 false → 「回放聆听」名字不可点、标注交互整个消失;
       ② _syncSpeakerFromVoice 找不到 speaker 直接 return → 在「声纹」tab 标注后回写不到逐字稿，两个 tab 打架。
       契约: pendingVoicesDB 的 sourceRecId + speakerId 两把键，必须能在这里定位到一个
       confirmed:false 的 speaker，且 transcript 里有归属给它的发言。
       建模: 未识别者 = 会话里非本人的参与者(名字从上下文已知、卡片照常显示)，声纹待确认;
       有把握的给 suggestedMatch(逐字稿显示「可能是X·N%」)，没把握的留空(显示「未识别」)。
       本 dataset 为纯中文(无 _en/_ja)，录音同此约定;多语长尾见 docs/todo/legacy.md。 */
    recordingsDB: {
      // pv1 → 待确认声纹 = Mike(建议匹配 83%)
      'e3': {
        title: '声纹 SDK 评估会',
        venue: '',
        timeRange: '10:30 – 12:00',
        duration: '1h 30m',
        summary: {
          headline: '结论：80ms 能做到，但要动 pipeline。\n\n三个 SDK 方案摊开比了一轮，外挂方案 200ms 延迟是硬瓶颈；真正的解法是把 pipeline 异步化，代价是端侧多吃约 40MB 内存。David 提醒开模时间已压在临界点，这周不拍板就要顺延。会里有一位说话人还没认出来，稍后确认一下。',
        },
        transcript: [
          { spk: 'yingqi',    t: '10:30', text: '今天就一个目标：把声纹 SDK 的延迟结论定下来。' },
          { spk: 'unknown-1', t: '10:36', text: '外挂那套我实测过，200ms 是它的地板，再优化空间不大。' },
          { spk: 'david',     t: '10:52', text: '硬件这边开模时间已经很紧了，这周定不下来就得顺延一周。' },
          { spk: 'unknown-1', t: '11:14', text: '其实压到 80ms 不是不可能，但需要把 pipeline 异步化。' },
          { spk: 'yingqi',    t: '11:20', text: '异步化的代价是什么？端侧内存还是功耗？' },
          { spk: 'unknown-1', t: '11:23', text: '主要是内存，大概多吃 40MB，功耗影响不明显。' },
          { spk: 'yingqi',    t: '11:48', text: '那就按 80ms 这条路走，我今天给 David 回话。' },
        ],
        speakers: [
          { id: 'yingqi',    role: 'self',  confirmed: true,  name: 'Sarah', initial: 'S', segments: 3 },
          { id: 'david',     role: 'other', confirmed: true,  name: 'David', initial: 'D', segments: 1 },
          { id: 'unknown-1', role: 'other', confirmed: false, name: null,    initial: '?', segments: 3,
            suggestedMatch: { name: 'Mike', confidence: 0.83 } },
        ],
      },
      // pv2 → 待确认声纹 = 电话对面(系统没把握，不给建议匹配)
      'e7': {
        title: '复电David确认供应商节奏',
        venue: '',
        timeRange: '16:00 – 16:30',
        duration: '30 min',
        summary: {
          headline: '供应商节奏得在本周内拍板，否则下周排队。\n\n下周一约 S-03 到现场看样。这通电话里对方的声纹还没确认，标注一下就能归到人名下。',
        },
        transcript: [
          { spk: 'yingqi',    t: '16:02', text: '供应商那边你再帮我确认一下，最快什么时候能出样。' },
          { spk: 'unknown-1', t: '16:10', text: '我觉得这周内得拍板，不然下周供应商就开始排队了。' },
          { spk: 'yingqi',    t: '16:14', text: '那就按这周内定，我把评估结论今天发你。' },
          { spk: 'unknown-1', t: '16:22', text: '我下周一约 S-03 来现场看，你能来吗？' },
          { spk: 'yingqi',    t: '16:25', text: '能，上午空着，我把日程占上。' },
        ],
        speakers: [
          { id: 'yingqi',    role: 'self',  confirmed: true,  name: 'Sarah', initial: 'S', segments: 3 },
          { id: 'unknown-1', role: 'other', confirmed: false, name: null,    initial: '?', segments: 2 },
        ],
      },
      // pv3 → 待确认声纹 = John(建议匹配 91%)
      'e8': {
        title: '投资人 John 来电',
        venue: '',
        timeRange: '17:00 – 17:30',
        duration: '30 min',
        summary: {
          headline: 'John 第一次正式电话，关心的是留存和东海岸的实际使用，不是下载量。\n\n他要的口径很明确：与其报总量，不如给出东海岸这批用户的周留存曲线。下一步把 retention 拆到城市维度再给他一版。对方声纹还没确认。',
        },
        transcript: [
          { spk: 'yingqi',    t: '17:00', text: 'John，这周的数据我整理了一版，先说结论。' },
          { spk: 'unknown-1', t: '17:06', text: 'East Coast traction matters more than total downloads.' },
          { spk: 'yingqi',    t: '17:11', text: '明白，那我把东海岸这批单独拆出来看周留存。' },
          { spk: 'unknown-1', t: '17:19', text: "Show me week-four retention. That's the number I care about." },
          { spk: 'yingqi',    t: '17:26', text: '好，下周一之前给你一版按城市拆的 retention。' },
        ],
        speakers: [
          { id: 'yingqi',    role: 'self',  confirmed: true,  name: 'Sarah', initial: 'S', segments: 3 },
          { id: 'unknown-1', role: 'other', confirmed: false, name: null,    initial: '?', segments: 2,
            suggestedMatch: { name: 'John', confidence: 0.91 } },
        ],
      },
      // pv4 → 待确认声纹 = 陌生人(邻居，天然没有建议匹配)
      'e10': {
        title: '回家路上遇邻居打招呼',
        venue: '',
        timeRange: '19:30 – 19:45',
        duration: '15 min',
        summary: {
          headline: '回家路上碰到邻居，寒暄了几句，约了改天一起吃饭。\n\n没有实质内容。对方是第一次出现的声纹，不认识忽略掉即可。',
        },
        transcript: [
          { spk: 'unknown-1', t: '19:32', text: '又这么晚回来啊，今晚不一起吃个饭？' },
          { spk: 'yingqi',    t: '19:33', text: '今天真不行，明天还得早起开会。' },
          { spk: 'unknown-1', t: '19:35', text: '那改天，你们家妞妞都长这么高了。' },
          { spk: 'yingqi',    t: '19:36', text: '是啊，一转眼就上幼儿园了。' },
        ],
        speakers: [
          { id: 'yingqi',    role: 'self',  confirmed: true,  name: 'Sarah', initial: 'S', segments: 2 },
          { id: 'unknown-1', role: 'other', confirmed: false, name: null,    initial: '?', segments: 2 },
        ],
      },
    },
    chatDB: {},
    tlPastEventsDB: {},
    mQuote: {
      text: '三天了。<strong>第一次有人替我记住一切</strong>，这种感觉……还回不去了。',
      attr: 'Sarah',
    },
  },
};
