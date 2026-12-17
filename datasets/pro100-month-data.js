/* pro100-month mock dataset.
   对应 user 生命周期阶段：Pro+ $100 订阅，已用一个月（4 周 / 28 个聆听日 / ~224h）。
   产品意图：45 person（含完整团队 / 跨部门 / 客户 / 投资人 / 供应商 / 家人 / 朋友 / 陌生人），
   42 recall（覆盖 4 大类目，工作 22 / 家庭 10 / 思考 6 / 娱乐 4），
   160 events（28 天每天平均 ~5.7 段，总时长 ~6600 min = 110h，与 224h 累计听时比例 50%）。
   v0.6.2：mock 大重写 — 反映"正常人用 hemory 的真实积累节奏"。 */

window.HEMORY_DATASETS = window.HEMORY_DATASETS || {};
(function() {
// v0.6.7：IIFE wrap，把 ~175 个事件按"今天 vs 过去日"拆成 tlEventsDB + tlPastEventsDB
// 之前 d1..d28 + 15 extraSegs 全塞进 tlEventsDB → 今日 home 出现一坨，严重信息爆炸
const _MOCK_TODAY = new Date(2026, 3, 30);                              // mirror app 的 _MOCK_TODAY
const _pastKey = (d) => (d.getMonth() + 1) + '-' + d.getDate();
let _built = null;
window.HEMORY_DATASETS['pro100-month'] = {
  id: 'pro100-month',
  label: 'Max $50 · 一个月',
  data: {
    pendingVoicesDB: [
      // 批 438:牌堆画像字段(persona/confPct/infer)—— 与 pro20 同口径;本文件 zh 单语
      { id: 'pv1', persona: '硬件评估工程师', confPct: 78,
        infer: 'TA 是硬件 SDK 评估会里的谨慎派：先指出风险、倾向保守方案，大概率是硬件一侧的工程负责人。',
        quote: '那个 200ms 延迟的方案，我想了一下还是觉得不行...',
        factSummary: '多次出现在硬件 SDK 评估会，聚焦延迟与性能指标，倾向谨慎、常先指出方案风险。',
        // 批 358:同一声纹的其它样本 —— 卡片「换一个」在 quote + moreQuotes 之间循环。
        //        meta 写「出现 4 次」的,样本就凑够 4 条。
        moreQuotes: ['延迟这块我们内部测过，实际比标称高不少。',
                     '要不先做个 A/B，拿数据说话再定方案。',
                     '如果一定要用这个方案，至少得留个降级路径。'],
        meta: '14:32 · 硬件 SDK 评估会 · 出现 4 次', likelyMatch: null },
      { id: 'pv2', persona: '供应链谈判者', confPct: 90,
        infer: 'TA 一直在跟供应商对单价、账期和样品节奏，手里全是具体数字。几乎可以肯定是负责商务/供应链的人。',
        quote: '我跟供应商谈下来差不多就这个数...',
        factSummary: '主要在商务／供应商场景发言，负责对接与议价，说话直接、常给出具体数字。',
        moreQuotes: ['再压的话对方就不太愿意签年框了。',
                     '账期我争取到 60 天，比上一版好。'],
        meta: '12:08 · 商务对接电话', likelyMatch: { name: 'David', confidence: 0.78 } },
      { id: 'pv3', persona: '音频链路工程师', confPct: 75,
        infer: 'TA 张口就是 ASR、buffer 和内存——一线技术同学，和你讨论最多的是音频链路。',
        quote: '可以接进我们 ASR 之后做一个 pre-buffer 吗？',
        factSummary: '技术向发言为主，关注 ASR 与音频链路，常提集成方案和实现细节。',
        moreQuotes: ['buffer 开太大的话，唤醒延迟会不会被拖累？',
                     '端上其实还有一段静音可以利用。'],
        meta: '10:31 · 硬件 SDK 评估会', likelyMatch: { name: 'Alex', confidence: 0.42 } },
      { id: 'pv4', persona: '外部投资人', confPct: 70,
        infer: 'TA 出现在投资人咖啡这类外部会面，点评想法可行性、追问执行和团队——大概率是位在评估你们的投资人。',
        quote: '你这个想法挺好的，不过执行会很难。',
        factSummary: '出现在投资人／外部会面场景，偏战略视角，会点评想法可行性、关注执行难度。',
        moreQuotes: ['你们团队里谁来盯执行这块？'],
        meta: '16:45 · 投资人咖啡 · 出现 2 次', likelyMatch: null },
      { id: 'pv5', persona: '项目推进者', confPct: 84,
        infer: 'TA 常出现在团队同步里，推动节奏和复盘，说话简短、爱确认下一步——像是管项目节奏的那个人。',
        quote: '我们要不要这周再约一次复盘？',
        factSummary: '常出现在团队同步场景，推动节奏与复盘，说话简短、爱确认下一步。',
        moreQuotes: ['上次的行动项还有两条没关掉。',
                     '复盘我可以先拉个文档，把时间线理出来。'],
        meta: '昨天 18:00 · 团队同步', likelyMatch: { name: 'Jenny', confidence: 0.64 } },
      { id: 'pv6', persona: '家里长辈', confPct: 88,
        infer: 'TA 出现在家庭通话里，关心长辈健康和家事安排，语气亲近——是家里长辈。',
        quote: '老人的事情你们多商量一下，妈一个人扛不住。',
        factSummary: '家庭通话场景，关心长辈健康与家事安排，语气亲近。',
        moreQuotes: ['你爸最近血压有点高，我让他去复查了。',
                     '过年你们回来住几天？我提前把屋子收拾出来。'],
        meta: '本周 21:00 · 阿姨电话', likelyMatch: { name: '阿姨', confidence: 0.81 } },
    ],
    mSuggestions: [
      { text: 'Mike关于声纹 SDK 延迟的担忧具体是什么？' },
      { text: '本周还有哪些会议没生成纪要？' },
      { text: '汇总一下这周和David所有的交谈要点' },
      { text: '本月家人健康关注的关键事' },
      { text: '关于"工具感"的反思，本月所有片段' },
      { text: '日本行程目前确定了哪几个地方' },
    ],
    mRecallHistory: [
      // 工作类 (22)
      { id: 'rh1',  query: '硬件 S-03 评估的时间表',                time: 'time.h2' },
      { id: 'rh2',  query: '出海定价 9.99 还是 19.99',              time: 'time.h6' },
      { id: 'rh3',  query: 'AI agent 跟产品节奏的关系',             time: 'time.yesterday' },
      { id: 'rh4',  query: 'John 关于 retention 的反馈',            time: 'time.yesterday' },
      { id: 'rh5',  query: 'Sarah 上次见面聊了什么',                time: 'time.dayBefore' },
      { id: 'rh6',  query: '记忆宫殿 UI 三个方案的权衡',            time: 'time.dayBefore' },
      { id: 'rh7',  query: '声纹 SDK 延迟能压到多少',               time: 'time.d4' },
      { id: 'rh8',  query: '本周和David说了什么',                    time: 'time.d4' },
      { id: 'rh9',  query: 'ASR 选型回顾的结论',                    time: 'time.w1' },
      { id: 'rh10', query: 'Kickstarter 时间表更新',                time: 'time.w1' },
      { id: 'rh11', query: '硬件供应商Alex最近怎么说',              time: 'time.w1' },
      { id: 'rh12', query: 'Q3 OKR 拆解会议要点',                    time: 'time.w1' },
      { id: 'rh13', query: '上周 review 关键 action items',          time: 'time.w1' },
      { id: 'rh14', query: '数据合规 GDPR 张律的建议',              time: 'time.w2' },
      { id: 'rh15', query: 'GTM 北美节奏调整',                       time: 'time.w2' },
      { id: 'rh16', query: '团队招聘标准的几次调整',                 time: 'time.w2' },
      { id: 'rh17', query: '杜总房地产 B 端案例最新进展',           time: 'time.w2' },
      { id: 'rh18', query: '王总关于教育折扣的最终决定',             time: 'time.w2' },
      { id: 'rh19', query: '林董第一次见面提的几点',                 time: 'time.w2' },
      { id: 'rh20', query: '阿凯销售线索最新状态',                   time: 'time.m1' },
      { id: 'rh21', query: 'Chen 增长漏斗第一版结论',                time: 'time.m1' },
      { id: 'rh22', query: 'Q2 总结产品节奏调整',                    time: 'time.m1' },
      // 家庭类 (10)
      { id: 'rh23', query: '妈妈关于父亲体检说了什么',                time: 'time.dayBefore' },
      { id: 'rh24', query: '上次跟阿姨聊老人家健康',                 time: 'time.d4' },
      { id: 'rh25', query: '妞妞幼儿园面试的反馈',                   time: 'time.w1' },
      { id: 'rh26', query: '装修水电方案最后定的是哪个',             time: 'time.w1' },
      { id: 'rh27', query: '日本旅行小宁要去哪几个地方',             time: 'time.w2' },
      { id: 'rh28', query: '邻居张哥说的物业问题',                   time: 'time.w2' },
      { id: 'rh29', query: '中秋节给爸妈的礼物清单',                 time: 'time.w2' },
      { id: 'rh30', query: '妈妈关于过年回家的话',                   time: 'time.m1' },
      { id: 'rh31', query: '大姐说妞妞最近怎么样',                   time: 'time.m1' },
      { id: 'rh32', query: '舅舅关于老家房子的事',                   time: 'time.m1' },
      // 思考类 (6)
      { id: 'rh33', query: '上次跟Lily聊 agent 哲学',                time: 'time.w1' },
      { id: 'rh34', query: '读《黑天鹅》关于反脆弱的笔记',           time: 'time.w1' },
      { id: 'rh35', query: '工具感反思 — 自己最近的想法',           time: 'time.w2' },
      { id: 'rh36', query: '上周写的产品哲学随笔',                   time: 'time.w2' },
      { id: 'rh37', query: '阅读《思考快与慢》的关键启发',           time: 'time.m1' },
      { id: 'rh38', query: '《道德经》上善若水那段',                 time: 'time.m1' },
      // 娱乐类 (4)
      { id: 'rh39', query: '看《奥本海默》之后跟阿浪的讨论',        time: 'time.w2' },
      { id: 'rh40', query: '周末骑行路线老 K 推荐哪条',             time: 'time.w2' },
      { id: 'rh41', query: '上次美食探店的店名',                     time: 'time.m1' },
      { id: 'rh42', query: 'Sam 海外朋友聊到的咖啡馆',              time: 'time.m1' },
    ],
    listenStatusDB: {
      state: 'listening',
      startedAtKey: 'time.thisMorning', todayMin: 510,
      primary:   { name: 'Apple Watch Series 10', role: 'PRIMARY' },
      secondary: { name: 'iPhone 16 Pro', role: 'STANDBY', meta: '待机中 · 仅在 Watch 不可用时启用' },
    },
    allChatsDB: [
      { id: 'hardware-s03',     title: '硬件 S-03 评估',          preview: '今天的硬件 SDK 评估会，最关键的几个 takeaway 是什么？', time: '2h 前',   unread: false },
      { id: 'voiceprint-latency', title: 'Mike关于声纹延迟的担忧', preview: 'Mike说 80ms 是怎么压下来的？',                          time: '今天',     unread: true  },
      { id: 'kickstarter',      title: 'Kickstarter 众筹节奏复盘', preview: '我们 Kickstarter 准备到什么程度了？',                  time: '昨天',     unread: false },
      { id: 'user-journey',     title: '用户旅程与核心业务逻辑',   preview: '我们这周对齐过用户旅程的哪些点？',                      time: '昨天',     unread: false },
      { id: 'graph-ui',         title: '记忆宫殿 UI 方向',         preview: '记忆宫殿三方案怎么选？',                                time: '本周',     unread: false },
      { id: 'asr-model',        title: '核心功能抽象与 ASR 选型',  preview: 'sherpa-onnx / Whisper 怎么对比？',                       time: '本周',     unread: false },
      { id: 'full-time-brain',  title: '"全时外脑" 定位跃迁',      preview: '"全时外脑"这个定位最早怎么来的？',                      time: '上周',     unread: false },
      { id: 'naming',           title: '产品命名 Hemory 由来',     preview: '为什么最后选定 Hemory 这个名字？',                      time: '本月',     unread: false },
      { id: 'family-care',      title: '父亲健康年检',             preview: '本月妈妈、阿姨、爸爸说过的所有事',                      time: '本月',     unread: false },
      { id: 'travel-japan',     title: '日本旅行计划',             preview: '京都 / 北海道 / 东京 行程已定哪些？',                  time: '本月',     unread: false },
    ],
    tlEventsDB: (function buildEvents() {
      // 160 events，覆盖 28 天，按周 5 工作日 + 2 周末日均 5-6 段。
      // 简化：用 28 天 × 平均 5.7 段 = 160；用 day-templates 生成。
      // 每个 day 提供 [(durMin, type, title, quote, mainSpeaker, additionalSpeakers)]
      // 总时长目标 ~6600 min（110h，听时 224h 的 50%）
      const daysOfDay = [
        // ── Week 4 (most recent, days 22-28) ──
        // d28 (今天)
        [
          [20,'learning','通勤路上语音备忘','今天主线是收口 S-03，跟Alex敲补充协议。','Sarah',[]],
          [30,'work','和David电话同步硬件','我跟Alex confirm 了，开模费 8 万本周打。','David',['David']],
          [90,'meeting','硬件 SDK 收口评估会','硬件做的不是充电宝，做的是最贴身的那个秘书。','Mike',['David','Mike','Alex']],
          [60,'chitchat','和Mike午餐继续','我担心的不是这一次延迟，是后面三年都改不动。','Mike',['Mike']],
          [15,'learning','语音笔记 · 决策思考','关于 S-03 我必须今天做决定。','Sarah',[]],
          [30,'work','跟妈妈电话','你爸爸这周复查血脂正常了。','妈妈',['妈妈']],
          [30,'learning','夜里读《黑天鹅》','反脆弱不等于韧性，是从波动中受益。','Sarah',[]],
        ],
        // d27 (昨天)
        [
          [30,'work','和 Sarah 同步本周','Want to lead the next round? I confirm.','Sarah',['Sarah']],
          [90,'meeting','产品周会','本周关键节点是把 SDK 评估收口。','Sarah',['Jenny','David','Mike']],
          [60,'chitchat','和Jenny午餐聊招聘','工程师要用稍微高的标准筛。','Jenny',['Jenny']],
          [60,'meeting','UI 评审 · 记忆宫殿 v3','分形那个方向我觉得最对。','阿宁',['阿宁','Jenny']],
          [15,'learning','独处整理今日决策','把"真问题"和"焦虑"分开。','Sarah',[]],
          [30,'work','和妻聊日本行程','京都待 4 天，北海道 3 天，东京 3 天。','Sarah',['小宁']],
        ],
        // d26 (前天)
        [
          [45,'work','跟David过供应商列表','S-03、S-07、S-09 三家公模可挑。','David',['David']],
          [60,'meeting','记忆宫殿原型 review','分形最对，先把交互骨架立起来。','阿宁',['阿宁','Jenny','Lily']],
          [30,'work','Alex聊声纹方案细节','我们能不能用 Mel-spectrogram 直接 in。','Alex',['Alex']],
          [30,'work','晚上跟妈妈电话','你爸爸膝盖又不舒服。','妈妈',['妈妈']],
          [30,'chitchat','晚饭跟妻聊妞妞幼儿园','三家幼儿园面试都安排了。','Sarah',['小宁']],
        ],
        // d25
        [
          [15,'learning','清晨思考','今天得跟 John 把投资条款拍了。','Sarah',[]],
          [90,'work','跟 John 过投资条款','1x non-participating 是底线。','John',['John']],
          [60,'meeting','GTM 北美节奏','referral 是主线，广告是辅。','Chen',['Chen','大鹏']],
          [30,'social','咖啡 Sam 海外朋友','Tokyo 那家咖啡馆我下次带你去。','Sam',['Sam']],
          [30,'chitchat','下班路上听播客','一个好工具应该让人忘记它的存在。','主持人',[]],
          [30,'work','跟阿姨电话商量赡养','我跟你妈分担一点。','阿姨',['阿姨']],
        ],
        // d24
        [
          [20,'chitchat','早晨厨房煮饭聆听','这周想试一下烤鸡腿配孜然。','Sarah',[]],
          [60,'meeting','客户 杜总 房地产案例对接','物业管理的 ITSM 流程要再压一压。','杜总',['杜总']],
          [60,'meeting','招聘面试 · 高级工程师','你过去做过的最复杂的系统是什么？','Sarah',['小敏']],
          [30,'work','跟Lily咖啡馆聊 agent','今年 agent 这波跟两年前 GPT-3 出来时类似。','Lily',['Lily']],
          [30,'chitchat','晚上和老 K 聊骑行','周日黄山线，老地方。','老K',['老K']],
        ],
        // d23 (上周五)
        [
          [30,'learning','深夜独白 · 工具感反思','好工具是消失的，不是存在感很强的。','Sarah',[]],
          [30,'chitchat','清晨家庭聆听 · 跟妞妞','今天去公园记得带帽子。','Sarah',['妞妞']],
          [60,'meeting','投资人 林董 第一次见面','你的硬件壁垒在哪？','林董',['林董']],
          [30,'work','跟妈妈聊爸爸体检','医生说膝盖没大事，但血脂偏高。','妈妈',['妈妈']],
          [30,'learning','夜里读《思考快与慢》','系统 1 和系统 2 的边界其实没那么清晰。','Sarah',[]],
        ],
        // d22 (上周四)
        [
          [30,'learning','跑步后语音笔记','今天 5 公里 26 分，比上周快了 1 分钟。','Sarah',[]],
          [60,'meeting','王总聊出海定价 final','三档 + 教育折扣 + 团队版。','王总',['王总','Jenny']],
          [30,'work','张律法务咨询 GDPR','本月得把 PII 合规走完。','张律',['张律']],
          [60,'chitchat','和阿浪去看《奥本海默》','关于责任和工具的边界。','阿浪',['阿浪']],
          [30,'chitchat','回家路上和阿浪复盘电影','他不是发明了原子弹，是承担了它。','阿浪',['阿浪']],
        ],
        // ── Week 3 (days 15-21) ──
        // d21
        [
          [30,'work','跟妻聊装修水电','水电方案三选一，我倾向 B。','Sarah',['小宁']],
          [60,'meeting','产品 ASR 选型评审','sherpa-onnx 速度快，Whisper 准。','Mike',['Mike','思齐']],
          [30,'work','阿凯销售线索过滤','北美客户大概 30 个，5 个先 follow。','阿凯',['阿凯']],
          [30,'meal','午餐跟Lily','agent always-on，不是被叫起。','Lily',['Lily']],
          [30,'chitchat','下班路上跟妻散步','妞妞这周要去面试第二家了。','Sarah',['小宁']],
        ],
        // d20
        [
          [15,'learning','晨间通勤','今天得给团队同步 Sarah 的事。','Sarah',[]],
          [90,'meeting','团队站会 · Sarah follow-up','Sarah 想 lead，我们要不要先 hold。','Sarah',['Jenny','大鹏','David']],
          [30,'work','Alex硬件商务对接 · S-03 节奏','下周一约 S-03 来现场看。','Alex',['Alex']],
          [60,'meal','午餐 + Chen 聊增长','北美增长靠的是 referral 不是广告。','Chen',['Chen']],
          [30,'meeting','复盘本周关键决策','本周收口三件事：定价 / S-03 / Sarah。','Sarah',['Jenny']],
        ],
        // d19
        [
          [30,'chitchat','跑步后语音笔记','5k 25 分，越来越接近 23 分目标。','Sarah',[]],
          [60,'meeting','张律 GDPR / CCPA 评审','PII 字段分级处理 + retention policy。','张律',['张律','老周']],
          [30,'work','跟David过硬件 outsource 范围','PCB 给 S-03，外壳给 S-09。','David',['David']],
          [30,'work','跟妈妈聊过年回家','春节我跟小宁还在京都，妞妞先去你那。','妈妈',['妈妈']],
          [30,'learning','夜里写《道德经》笔记','上善若水。','Sarah',[]],
        ],
        // d18
        [
          [30,'work','跟妻聊妞妞幼儿园','第二家面试老师反馈很正面。','Sarah',['小宁']],
          [60,'meeting','产品周会 · 第三周','本周得把 PII 治理 closure 掉。','Jenny',['Jenny','大鹏','Lily']],
          [30,'work','阿凯销售线索复盘','5 个 follow 里 2 个真有意向。','阿凯',['阿凯']],
          [60,'meeting','UI 团队 · 记忆宫殿 prototype v2','分形我们再细化一版。','阿宁',['阿宁']],
          [30,'chitchat','下班和团子吃晚饭','你最近忙得我都见不到。','团子',['团子']],
        ],
        // d17
        [
          [30,'work','跟小宁讨论日本行程','京都打底 4 天 + 北海道 3 天。','Sarah',['小宁']],
          [60,'meeting','客户 杜总 房地产 case 二轮','SOP 文档我们这周给。','杜总',['杜总']],
          [60,'meeting','王伟 BD partner 第一次','分销渠道我们可以谈年框。','王伟',['王伟']],
          [30,'chitchat','和健身教练 Joe 聊体测','深蹲 80kg 你可以了。','Joe',['Joe']],
          [30,'chitchat','回家跟妻聊孩子','妞妞画了一幅"爸爸在听电话"的画。','Sarah',['小宁']],
        ],
        // d16
        [
          [30,'learning','清晨思考','今天得把数据合规 alpha pass 拿下。','Sarah',[]],
          [60,'meeting','张律 + 老周 PII 治理','分级 + 加密 + retention 都要写进合规文档。','张律',['张律','老周']],
          [30,'work','跟 John 同步本周','Sarah lead 我们想 confirm。','John',['John']],
          [30,'chitchat','和邻居张哥聊物业','物业管理那帮人最近又乱来。','张2',['张2']],
          [30,'learning','夜里独白 · 产品哲学','工具的边界其实是用户的边界。','Sarah',[]],
        ],
        // d15
        [
          [20,'chitchat','通勤听播客 · AI Agent 记忆','今天这期讲的就是 AI Agent 的记忆问题。','Sarah',[]],
          [60,'meeting','Chen 增长漏斗第一版','Top of funnel 是 referral + KOL。','Chen',['Chen']],
          [30,'work','小敏面试日程调度','下周再面 3 个 senior。','小敏',['小敏']],
          [60,'chitchat','和 Sam 海外朋友吃饭','北美生活节奏比国内慢一拍。','Sam',['Sam']],
          [30,'chitchat','跟妻聊周末安排','周六去美食探店那家东北菜。','Sarah',['小宁']],
        ],
        // ── Week 2 (days 8-14) ──
        // d14
        [
          [30,'work','和 Jenny PR 同步媒体节奏','TechCrunch 我有渠道，准备好 pitch。','Jenny',['Jenny']],
          [60,'meeting','投资人 John 见面会','本轮我们想 8M USD，post 50M。','John',['John','Jenny']],
          [30,'work','财务老吴算估值','估值得有 milestone 支撑。','老吴',['老吴']],
          [30,'social','团队咖啡间','agent 这领域投资 thesis 太多 noise。','Lily',['Lily','思齐']],
          [30,'chitchat','跟妈妈聊爸爸体检后续','医生让继续观察 3 个月。','妈妈',['妈妈']],
        ],
        // d13
        [
          [15,'learning','晨间独白','今天硬件这块得收口一个里程碑。','Sarah',[]],
          [60,'work','和Mike过端侧架构','把 voiceprint 抽成独立 lib。','Mike',['Mike']],
          [60,'meeting','声纹模块抽象层评审','抽象层得有版本化能力。','思齐',['思齐','Mike','小赵']],
          [30,'meal','午餐和Jenny过产品节奏','节奏不能跟着资本走。','Jenny',['Jenny']],
          [30,'work','Alex硬件供应商对比','S-07 价格贵 15% 但稳定性更好。','Alex',['Alex']],
          [30,'learning','夜里写 spec','把今天讨论的几个方案都列进来。','Sarah',[]],
        ],
        // d12
        [
          [60,'meeting','产品 UI 评审 · 分形原型','分形最有"展开感"。','阿宁',['阿宁','Jenny']],
          [30,'work','王总聊出海定价心智','9.99 心智更柔，但 LTV 算不过来。','王总',['王总']],
          [60,'meal','午餐和林董聊战略','你想做硬件，那壁垒得清楚。','林董',['林董']],
          [30,'work','大姐电话聊家里','妞妞这周末来我家玩。','大姐',['大姐']],
          [30,'chitchat','和健身教练 Joe','深蹲今天加到 80kg。','Joe',['Joe']],
        ],
        // d11
        [
          [30,'learning','清晨整理思路','今天得把 John 的反馈消化掉。','Sarah',[]],
          [90,'meeting','Kickstarter 准备会','硬件交付 5 月中旬，众筹 6 月上线。','David',['David','大鹏']],
          [30,'work','跟 美玲 PR 同步媒体','发稿排期我下周给。','美玲',['美玲']],
          [30,'chitchat','和老 K 聊周末骑行','周六黄山线，老地方。','老K',['老K']],
          [60,'learning','夜里读《反脆弱》','从波动中受益。','Sarah',[]],
        ],
        // d10
        [
          [15,'learning','晨间通勤','今天主线：把声纹 SDK 评审收口。','Sarah',[]],
          [60,'meeting','团队周会 · Q3 OKR 拆解','OKR 我们这次得砍掉两个。','Jenny',['Jenny','大鹏','Lily']],
          [30,'work','跟舅舅聊老家房子','老家房子要不要租出去。','舅舅',['舅舅']],
          [30,'social','咖啡间随谈','agent 应该是 always-on。','Lily',['Lily']],
          [60,'chitchat','回家跟妻聊一天','本月节奏好像稳了点。','Sarah',['小宁']],
        ],
        // d9
        [
          [30,'work','Alex电话定开模费','开模费 8 万先付。','Alex',['Alex']],
          [60,'meeting','团队站会','本周关键节点是把 SDK 评审收口。','Jenny',['Jenny','大鹏','David','Mike']],
          [30,'work','宋老师 recruiter 引荐 candidate','两个 senior backend 我下周给简历。','小宋',['小宋']],
          [30,'meal','午餐和小马（老同学）','你这工作节奏跟二十多岁那会儿一样。','马',['马']],
          [30,'learning','夜里写 spec 第二版','给团队明天评审用。','Sarah',[]],
        ],
        // d8
        [
          [30,'chitchat','跟妞妞晨间游戏','爸爸今天能不能在家。','Sarah',['妞妞']],
          [60,'meeting','客户 杜总 房地产 first call','物业管理 ITSM 我们做过几个 case。','杜总',['杜总']],
          [30,'work','王总聊定价心智 follow-up','教育折扣加 30% 我倾向。','王总',['王总']],
          [30,'chitchat','和外婆电话','你最近瘦了，记得吃好。','外婆',['外婆']],
          [30,'learning','夜里独白 · 产品哲学','工具的存在是为了让人变好。','Sarah',[]],
        ],
        // ── Week 1 (days 1-7) ──
        // d7
        [
          [15,'learning','清晨思考','今天得跟王总 final 定价。','Sarah',[]],
          [60,'meeting','出海定价 final 评审','三档定价 + 教育折扣 + 团队版。','王总',['王总','Jenny','大鹏']],
          [60,'meal','午餐跟Lily聊 agent','agent 应该是 always-on。','Lily',['Lily']],
          [30,'work','老 K 电话约骑行','周六走滨海线。','老K',['老K']],
          [30,'chitchat','晚上跟妻聊妞妞','三家幼儿园都不错，难选。','Sarah',['小宁']],
        ],
        // d6
        [
          [30,'learning','晨间通勤','今天 Sarah 来 office 见面。','Sarah',[]],
          [120,'meeting','投资人 Sarah office 见面','北美 thesis 想听你说。','Sarah',['Sarah','Jenny']],
          [30,'meal','午餐 Sarah 继续聊','Want to lead the next round?','Sarah',['Sarah']],
          [30,'work','跟妈妈电话','下周末陪爸爸去医院。','妈妈',['妈妈']],
          [30,'chitchat','和健身教练 Joe 跑步','5k 26 分今天。','Joe',['Joe']],
        ],
        // d5
        [
          [30,'learning','晨间独白','今天阿姨要过来商量赡养。','Sarah',[]],
          [60,'meeting','家庭会议 · 长辈赡养','妞妞那边由你大姐多帮忙。','阿姨',['阿姨','大姐']],
          [30,'work','Alex聊声纹方案','Mel-spectrogram in。','Alex',['Alex']],
          [30,'chitchat','和邻居张哥聊小区','物业最近闹点矛盾。','张2',['张2']],
          [30,'learning','夜里读《思考快与慢》','系统 1 反应快。','Sarah',[]],
        ],
        // d4
        [
          [30,'work','跟妻聊家具方案','新家具到货时间 6 月。','Sarah',['小宁']],
          [60,'meeting','UI 第一次评审 · 三方案','节点 / 星云 / 分形。','阿宁',['阿宁','Jenny']],
          [30,'work','大姐电话','妞妞最近爱画画。','大姐',['大姐']],
          [30,'chitchat','跟阿浪聊骑行装备','你那个头盔我也买一个。','阿浪',['阿浪']],
          [60,'learning','夜里独白 · 工具感反思','好工具是消失的。','Sarah',[]],
        ],
        // d3
        [
          [30,'learning','清晨整理','本月第一次团队周会。','Sarah',[]],
          [60,'meeting','产品周会','MVP 阶段只做聆听 + 检索 + 召回。','Jenny',['Jenny','David','Mike']],
          [30,'meal','午餐和七七聊老同事现状','你那个团队最近招到几个人。','七七',['七七']],
          [30,'work','跟妈妈电话','爸爸膝盖最近又不太好。','妈妈',['妈妈']],
          [30,'learning','夜里写 spec','把节奏画清楚。','Sarah',[]],
        ],
        // d2
        [
          [30,'chitchat','早晨厨房煮饭','烤鸡腿配孜然。','Sarah',[]],
          [60,'meeting','客户 杜总 房地产 case first','物业管理 ITSM 我们做过几个。','杜总',['杜总']],
          [30,'chitchat','和外婆视频','你妈说你瘦了。','外婆',['外婆']],
          [30,'work','王伟 BD partner 第一通','年框我们想多 lock。','王伟',['王伟']],
          [30,'learning','睡前读《道德经》','上善若水。','Sarah',[]],
        ],
        // d1 (本月第一天)
        [
          [15,'learning','本月第一天独白','这个月主线：硬件 + 投资 + 家庭。','Sarah',[]],
          [60,'meeting','团队月初 kick-off','Q3 OKR 我们要砍两个。','Jenny',['Jenny','大鹏','Lily']],
          [30,'work','跟David电话同步硬件','我先列几家公模厂出来。','David',['David']],
          [60,'chitchat','和老 K 周末骑行复盘','下次走滨海线。','老K',['老K']],
          [30,'learning','夜里写本月规划','三件事：S-03 / John / 爸爸体检。','Sarah',[]],
        ],
      ];

      // 7 个 timeRange 模板 + 时间映射（本月内的相对时间在 UI 不显示，可重复使用）
      const timeRanges = [
        '08:30 – 08:50', '09:30 – 10:00', '10:30 – 12:00',
        '12:30 – 13:30', '15:00 – 16:00', '17:30 – 18:30',
        '21:30 – 22:00',
      ];
      // 15 段"被遗漏的细节" — 给 d27 → d13 各添加 1 段，让总数达到 160
      const extraSegs = [
        // [dayOffset (1=d27, 2=d26, ...), durMin, type, title, quote, mainSpeaker, additional]
        [1,  60, 'chitchat', '夜里跟妻散步', '今天 Sarah 那事我心里还没完全踏实。', 'Sarah', ['小宁']],
        [2,  45, 'learning',   '通勤独白',       '记忆宫殿这个事可能比想的还要难。', 'Sarah', []],
        [3,  45, 'work',   '王总聊定价节奏', '我们 final 是 19.99，下周锁。', '王总', ['王总']],
        [4,  45, 'learning',   '夜里写 weekly', '本周 John / Sarah 两个对接都不错。', 'Sarah', []],
        [5,  60, 'work',   'Jenny 同步媒体', '我们这周 pitch 拉一版。', 'Jenny', ['Jenny']],
        [6,  45, 'learning',   '夜里思考产品定位', '"全时外脑"这个定位需要再打磨。', 'Sarah', []],
        [7,  60, 'social', '咖啡馆和阿浪聊电影', '《奥本海默》观后感我还想再聊。', '阿浪', ['阿浪']],
        [8,  45, 'chitchat', '团子电话叙旧', '你最近忙得我都见不到。', '团子', ['团子']],
        [9,  30, 'chitchat', '通勤听播客', '今天讲的是产品节奏感。', 'Sarah', []],
        [10, 45, 'work',   '跟舅舅再聊老家房子', '租出去比卖掉合适。', '舅舅', ['舅舅']],
        [11, 45, 'chitchat', '和七七吃晚饭', '老同事现状你都跟我说说。', '七七', ['七七']],
        [12, 45, 'learning',   '夜里独白 · 投资策略', '本轮我们要慢，节奏比金额重要。', 'Sarah', []],
        [13, 60, 'work',   '跟Lily聊 agent 哲学', 'agent 的核心是 long-running context。', 'Lily', ['Lily']],
        [14, 30, 'learning',   '清晨整理思路', '今天得把 John 来电的几个 follow-up 列清楚。', 'Sarah', []],
        [15, 60, 'meal', '午餐和小敏聊 candidate pipeline', '工程师两个候选都不错。', '小敏', ['小敏']],
      ];
      const today = [];                                                  // d28 (今天) -> tlEventsDB
      const past  = {};                                                  // d27..d1 + extraSegs → tlPastEventsDB
      for (let d = 0; d < daysOfDay.length; d++) {
        const day = daysOfDay[d];
        const dayIdx = 28 - d; // d28 = 今天, d27 = 昨天, ...
        const date  = new Date(_MOCK_TODAY.getTime() - d * 86400000);
        const bucket = d === 0 ? today : (past[_pastKey(date)] = past[_pastKey(date)] || []);
        for (let i = 0; i < day.length; i++) {
          const [durMin, type, title, quote, mainSpeaker, additional] = day[i];
          const sps = type === 'learning' ? ['Sarah'] : ['Sarah', ...additional];
          const dur = durMin >= 60
            ? (durMin % 60 === 0 ? (durMin / 60) + 'h' : Math.floor(durMin/60) + 'h ' + (durMin % 60) + 'm')
            : durMin + ' min';
          const tr = timeRanges[i] || '23:30 – 23:45';
          bucket.push({
            id: 'e-d' + dayIdx + '-' + (i + 1),
            timeRange: tr,
            durMin,
            duration: dur,
            type,
            title,
            quote,
            speaker: mainSpeaker,
            speakers: sps,
            totalPeople: sps.length,
          });
        }
      }
      // 追加 extraSegs：dayOffset>=1 → 都是过去日，挂到对应 past[key] 末尾
      for (const seg of extraSegs) {
        const [dayOffset, durMin, type, title, quote, mainSpeaker, additional] = seg;
        const dayIdx = 28 - dayOffset;
        const date   = new Date(_MOCK_TODAY.getTime() - dayOffset * 86400000);
        const bucket = past[_pastKey(date)] = past[_pastKey(date)] || [];
        const sps = type === 'learning' ? ['Sarah'] : ['Sarah', ...additional];
        const dur = durMin >= 60
          ? (durMin % 60 === 0 ? (durMin / 60) + 'h' : Math.floor(durMin/60) + 'h ' + (durMin % 60) + 'm')
          : durMin + ' min';
        bucket.push({
          id: 'e-d' + dayIdx + '-extra',
          timeRange: '23:00 – 23:30',
          durMin,
          duration: dur,
          type,
          title,
          quote,
          speaker: mainSpeaker,
          speakers: sps,
          totalPeople: sps.length,
        });
      }
      _built = { today, past };
      return today;
    })(),
    /* 话题下线：topic 实体已全量移除，本表只作为 PALACE（记忆宫殿，#viewMPalace）
       的节点数据源保留 —— MH._initPalace 读 id + title 造节点。原有的 categoryIds /
       persons / recordings / mentionCount / lastMentioned / firstSeen 关系模型随
       实体一并移除，消费方已清零。与稿内内置表（phone-tabs-layout.html）同口径。 */
    topicsAllDB: [
      { id: 's03', title: '硬件 S-03 评估' },
      { id: 'pricing-overseas', title: '出海定价心智' },
      { id: 'palace-ui', title: '记忆宫殿 UI 方向' },
      { id: 'ai-agent', title: 'AI agent 与产品节奏' },
      { id: 'kickstarter', title: 'Kickstarter 出海节奏' },
      { id: 'voiceprint-sdk', title: '声纹 SDK 延迟' },
      { id: 'asr-model', title: 'ASR 模型对比' },
      { id: 'team-recruit', title: '团队招聘标准' },
      { id: 'gtm-na', title: 'GTM · 北美节奏' },
      { id: 'investor-marc', title: '投资人沟通策略' },
      { id: 'data-privacy', title: '数据合规与隐私' },
      { id: 'product-pace', title: 'Q3 OKR 拆解' },
      { id: 'family-care', title: '父亲健康年检' },
      { id: 'eldercare', title: '长辈赡养安排' },
      { id: 'decor', title: '装修家具计划' },
      { id: 'kids-school', title: '妞妞幼儿园选择' },
      { id: 'travel-japan', title: '家庭旅行 · 日本' },
      { id: 'kids-life', title: '妞妞日常生活' },
      { id: 'neighbor', title: '邻里关系 · 张哥小区' },
      { id: 'family-affairs', title: '老家房子事务' },
      { id: 'tool-reflection', title: '关于"工具感"的反思' },
      { id: 'reading-bs', title: '阅读 · 黑天鹅 / 反脆弱' },
      { id: 'reading-tfs', title: '阅读 · 思考快与慢' },
      { id: 'reading-tao', title: '阅读 · 道德经' },
      { id: 'product-philosophy', title: '产品哲学的思考' },
      { id: 'oppenheimer', title: '看《奥本海默》观后感' },
      { id: 'cycling', title: '周末骑行路线' },
      { id: 'food-explore', title: '美食探店' },
      { id: 'du-itsm', title: '杜总 · 房地产 ITSM' },
      { id: 'sales-na', title: '北美销售线索' },
      { id: 'bd-partner', title: '王伟 · BD 年框' },
      { id: 'pr-media', title: 'PR 媒体节奏' },
      { id: 'running', title: '晨跑与配速' },
      { id: 'fitness', title: '健身与体测' },
      { id: 'food-cook', title: '厨房与家常菜' },
    ],
    peopleAllDB: [
      // self
      { initial: 'S', name: 'Sarah', role: 'self', tagKey: 'person.tag.owner', isMe: true,
        snippet: '今天我要做的是把硬件这件事确认下来。', conv: 1247, segs: '5.6k', lastKey: 'time.now' },
      // 核心团队 10
      { initial: 'D', name: 'David', role: 'team', tagKey: 'person.tag.hardware',
        snippet: '我跟Alex confirm 了，开模费 8 万本周打。', conv: 132, segs: 612, lastKey: 'time.h2' },
      { initial: 'M', name: 'Mike', role: 'team', tagKey: 'person.tag.sdk',
        snippet: '声纹延迟我们能压到 80ms 内。', conv: 96, segs: 442, lastKey: 'time.h2' },
      { initial: 'J', name: 'Jenny', role: 'team', tagKey: 'person.tag.product',
        snippet: '用户更需要的是节奏感，不是功能堆叠。', conv: 84, segs: 388, lastKey: 'time.yesterday' },
      { initial: '林', name: 'Lily', role: 'team', tagKey: 'person.tag.engineering',
        snippet: 'AI agent 这领域今年迭代太快。', conv: 38, segs: 168, lastKey: 'time.dayBefore' },
      { initial: '宁2', name: '阿宁', role: 'team', tagKey: 'person.tag.design',
        snippet: '分形那个交互最有"展开感"。', conv: 28, segs: 124, lastKey: 'time.yesterday' },
      { initial: 'C', name: 'Chen', role: 'team', tagKey: 'person.tag.growth',
        snippet: '北美增长靠的是 referral 不是广告。', conv: 22, segs: 96, lastKey: 'time.d4' },
      { initial: '鹏', name: '大鹏', role: 'team', tagKey: 'person.tag.ops',
        snippet: 'Kickstarter 节奏我可以接管运营。', conv: 24, segs: 108, lastKey: 'time.dayBefore' },
      { initial: '思', name: '思齐', role: 'team', tagKey: 'person.tag.ai',
        snippet: '抽象层得有版本化能力。', conv: 18, segs: 78, lastKey: 'time.w1' },
      { initial: '赵', name: '小赵', role: 'team', tagKey: 'person.tag.backend',
        snippet: 'voiceprint 抽成独立 lib 我赞成。', conv: 12, segs: 48, lastKey: 'time.w2' },
      { initial: '周', name: '老周', role: 'team', tagKey: 'person.tag.devops',
        snippet: 'PII 字段分级处理 + retention policy。', conv: 14, segs: 56, lastKey: 'time.w2' },
      // 跨部门 8
      { initial: '王', name: '王总', role: 'client', tagKey: 'person.tag.bizdev',
        snippet: '9.99 心智更柔，但 LTV 算不过来。', conv: 14, segs: 56, lastKey: 'time.w1' },
      { initial: '张', name: '张律', role: 'client', tagKey: 'person.tag.legal',
        snippet: '本月得把 PII 合规走完。', conv: 8, segs: 32, lastKey: 'time.w2' },
      { initial: '敏', name: '小敏', role: 'client', tagKey: 'person.tag.hr',
        snippet: '工程师 candidate pipeline 我这周补了 5 个。', conv: 9, segs: 36, lastKey: 'time.w1' },
      { initial: '凯', name: '阿凯', role: 'client', tagKey: 'person.tag.sales',
        snippet: '北美客户大概 30 个，5 个先 follow。', conv: 6, segs: 22, lastKey: 'time.w1' },
      { initial: 'J', name: 'Jenny', role: 'client', tagKey: 'person.tag.marketing',
        snippet: 'TechCrunch 我有渠道，准备好 pitch。', conv: 4, segs: 14, lastKey: 'time.w2' },
      { initial: '吴', name: '老吴', role: 'client', tagKey: 'person.tag.finance',
        snippet: '估值得有 milestone 支撑。', conv: 5, segs: 18, lastKey: 'time.w2' },
      { initial: '玲', name: '美玲', role: 'client', tagKey: 'person.tag.pr',
        snippet: '发稿排期我下周给。', conv: 3, segs: 10, lastKey: 'time.w2' },
      { initial: '宋', name: '小宋', role: 'client', tagKey: 'person.tag.recruiter',
        snippet: '两个 senior backend 我下周给简历。', conv: 4, segs: 14, lastKey: 'time.w2' },
      // 客户 / 投资 5
      { initial: 'J',name: 'John', role: 'client', tagKey: 'person.tag.investor',
        snippet: 'East Coast traction matters more than total downloads.', conv: 22, segs: 96, lastKey: 'time.w2' },
      { initial: 'S', name: 'Sarah', role: 'client', tagKey: 'person.tag.investor',
        snippet: 'Want to lead the next round?', conv: 18, segs: 72, lastKey: 'time.yesterday' },
      { initial: '杜', name: '杜总', role: 'client', tagKey: 'person.tag.bizdev',
        snippet: '物业管理的 ITSM 流程要再压一压。', conv: 12, segs: 48, lastKey: 'time.w1' },
      { initial: '伟', name: '王伟', role: 'client', tagKey: 'person.tag.partner',
        snippet: '分销渠道我们可以谈年框。', conv: 6, segs: 22, lastKey: 'time.w2' },
      { initial: '董', name: '林董', role: 'client', tagKey: 'person.tag.advisor',
        snippet: '你想做硬件，那壁垒得清楚。', conv: 7, segs: 26, lastKey: 'time.w2' },
      // 供应商 4
      { initial: '陈', name: 'Alex', role: 'client', tagKey: 'person.tag.supplier',
        snippet: '可以接进我们 ASR 之后做一个 pre-buffer。', conv: 16, segs: 64, lastKey: 'time.h2' },
      // 家人 8
      { initial: '妈', name: '妈妈', role: 'family', tagKey: 'person.tag.family',
        snippet: '你爸爸这周复查血脂正常了。', conv: 56, segs: 248, lastKey: 'time.h2' },
      { initial: '宁', name: '小宁', role: 'family', tagKey: 'person.tag.family',
        snippet: '京都待 4 天，北海道 3 天，东京 3 天。', conv: 48, segs: 198, lastKey: 'time.dayBefore' },
      { initial: '姨', name: '阿姨', role: 'family', tagKey: 'person.tag.family',
        snippet: '老人这边的节奏我跟你妈分担一点。', conv: 16, segs: 64, lastKey: 'time.w1' },
      { initial: '舅', name: '舅舅', role: 'family', tagKey: 'person.tag.family',
        snippet: '老家房子要不要租出去。', conv: 6, segs: 22, lastKey: 'time.w2' },
      { initial: '婆', name: '外婆', role: 'family', tagKey: 'person.tag.family',
        snippet: '你最近瘦了，记得吃好。', conv: 8, segs: 28, lastKey: 'time.w2' },
      { initial: '姐', name: '大姐', role: 'family', tagKey: 'person.tag.family',
        snippet: '妞妞这周末来我家玩。', conv: 12, segs: 44, lastKey: 'time.dayBefore' },
      { initial: '妞', name: '妞妞', role: 'family', tagKey: 'person.tag.family',
        snippet: '爸爸今天能不能在家。', conv: 18, segs: 56, lastKey: 'time.w2' },
      // 朋友 8
      { initial: 'K', name: '老K', role: 'other', tagKey: 'person.tag.friend',
        snippet: '周六黄山线，老地方。', conv: 14, segs: 48, lastKey: 'time.w1' },
      { initial: '浪', name: '阿浪', role: 'other', tagKey: 'person.tag.friend',
        snippet: '他不是发明了原子弹，是承担了它。', conv: 8, segs: 28, lastKey: 'time.w2' },
      { initial: 'S2', name: 'Sam', role: 'other', tagKey: 'person.tag.friend',
        snippet: 'Tokyo 那家咖啡馆我下次带你去。', conv: 5, segs: 18, lastKey: 'time.w2' },
      { initial: '马', name: '马', role: 'other', tagKey: 'person.tag.friend',
        snippet: '你这工作节奏跟二十多岁那会儿一样。', conv: 4, segs: 14, lastKey: 'time.w2' },
      { initial: 'Jo', name: 'Joe', role: 'other', tagKey: 'person.tag.friend',
        snippet: '深蹲 80kg 你可以了。', conv: 6, segs: 22, lastKey: 'time.w2' },
      { initial: '张2', name: '张2', role: 'other', tagKey: 'person.tag.friend',
        snippet: '物业管理那帮人最近又乱来。', conv: 4, segs: 14, lastKey: 'time.w2' },
      { initial: '团', name: '团子', role: 'other', tagKey: 'person.tag.friend',
        snippet: '你最近忙得我都见不到。', conv: 3, segs: 10, lastKey: 'time.w2' },
      { initial: '七', name: '七七', role: 'other', tagKey: 'person.tag.friend',
        snippet: '你那个团队最近招到几个人。', conv: 3, segs: 10, lastKey: 'time.m1' },
    ],
    artifactsDBM: [],
    recordingsDB: {},
    chatDB: {},
    tlPastEventsDB: _built.past,                                          // d27..d1 + extraSegs 按日期 key 落盘
    mQuote: {
      text: '好的工具是<strong>消失的</strong>，不是存在感很强的。今天又想了一遍这句话。',
      attr: 'Sarah',
    },
  },
};
})();
