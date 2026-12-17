/* pro20-2weeks mock dataset.
   对应 user 生命周期阶段：Pro $20 订阅，已用 2 周（约 10 个聆听工作日 / ~80h）。
   产品意图：22 person（含核心团队 10 + 跨部门 2 + 客户 / 投资 2 + 供应商 1 + 家人 5 + 朋友 1 + 自己），
   18 recall（覆盖工作 / 家庭 / 思考），
   60 events（10 天 × 6 段平均，覆盖工作 + 家庭 + 阅读 + 健身 + 投资人）。
   v0.6.2：mock 大重写 — 反映"正常人用 hemory 的真实积累节奏"。 */

window.HEMORY_DATASETS = window.HEMORY_DATASETS || {};
(function() {
// v0.6.7：IIFE wrap，把 60 个事件按"今天 vs 过去日"拆成 tlEventsDB + tlPastEventsDB
// 之前 d1..d10 全塞进 tlEventsDB → 今日 home 出现 60 段，信息爆炸
const _MOCK_TODAY = new Date(2026, 3, 30);                              // mirror app 的 _MOCK_TODAY
const _pastKey = (d) => (d.getMonth() + 1) + '-' + d.getDate();
let _built = null;                                                       // buildEvents 写入此处给 past 取
window.HEMORY_DATASETS['pro20-2weeks'] = {
  id: 'pro20-2weeks',
  label: 'Pro $20 · 两周',
  data: {
    pendingVoicesDB: [
      // 批 421:标注牌堆画像字段 —— persona(推测身份)/conf(置信度1-4)/appear(出现场次日期)/
      //        infer(推断,判断向)。factSummary 喂标注面板,infer 上卡面,各司其职。
      // 批 456:nameHints = Agent 从对话语料提取的称呼候选(2-3 个,可含库外新名);
      //         人名跟 peopleAllDB 三语对齐,库外新名给自然称呼
      { id: 'pv1',
        nameHints: ['老周'], nameHints_en: ['Zhou'], nameHints_ja: ['ジョウ'],
        persona: '硬件评估工程师', persona_en: 'Hardware evaluator', persona_ja: 'ハードウェア評価エンジニア', confPct: 78,
        infer: 'TA 是硬件 SDK 评估会里的谨慎派：先指出风险、倾向保守方案，大概率是硬件一侧的工程负责人。',
        infer_en: "They're the cautious voice in hardware SDK reviews — always flagging risks first, preferring the conservative path. Likely the engineering lead on the hardware side.",
        infer_ja: 'この人はハードウェア SDK 評価会の慎重派。先にリスクを指摘し、保守的な案を好む。ハードウェア側の技術責任者の可能性が高い。',
        quote: '那个 200ms 延迟的方案，我想了一下还是觉得不行...',
        quote_en: "That 200ms-latency approach — I thought it over, and I still don't think it works...",
        quote_ja: 'あの 200ms 遅延の案、考え直したけどやっぱり無理だと思う…',
        meta: '14:32 · 硬件 SDK 评估会 · 出现 4 次',
        factSummary: '多次出现在硬件 SDK 评估会，聚焦延迟与性能指标，倾向谨慎、常先指出方案风险。',
        factSummary_en: 'Recurs in hardware SDK reviews; focuses on latency and performance, tends to flag risks first.',
        factSummary_ja: 'ハードウェア SDK 評価会に繰り返し登場。遅延と性能指標に注目し、先にリスクを指摘する慎重派。',
        meta_en: '14:32 · Hardware SDK review · 4 mentions',
        meta_ja: '14:32 · ハードウェア SDK 評価会 · 4 回出現',
        // 批 358:同一声纹的其它样本 —— 卡片「换一个」在 quote + moreQuotes 之间循环。
        //        meta 写「出现 4 次」的,样本就凑够 4 条,别自相矛盾。
        moreQuotes: ['延迟这块我们内部测过，实际比标称高不少。',
                     '要不先做个 A/B，拿数据说话再定方案。',
                     '如果一定要用这个方案，至少得留个降级路径。'],
        moreQuotes_en: ["We tested the latency internally — it runs well above spec.",
                        "Let's run an A/B first and decide with real numbers.",
                        "If we must go with it, at least leave a fallback path."],
        moreQuotes_ja: ['遅延はうちで実測したけど、公称値よりかなり大きい。',
                        'まず A/B を回して、数字で決めよう。',
                        'どうしてもこの案でいくなら、せめてフォールバックは残したい。'], likelyMatch: null },
      { id: 'pv2',
        nameHints: ['David'],
        persona: '供应链谈判者', persona_en: 'Supply-chain negotiator', persona_ja: 'サプライチェーン交渉役', confPct: 90,
        infer: 'TA 一直在跟供应商对单价、账期和样品节奏，手里全是具体数字。几乎可以肯定是负责商务/供应链的人。',
        infer_en: "They're always negotiating unit price, payment terms and sample schedules — full of concrete numbers. Almost certainly the business/supply-chain owner.",
        infer_ja: 'この人はサプライヤーと単価・支払サイト・サンプル日程を詰め続け、具体的な数字ばかり。商務/サプライチェーン担当とみてほぼ間違いない。',
        quote: '我跟供应商谈下来差不多就这个数...',
        quote_en: 'This is roughly the number I landed on with the supplier...',
        quote_ja: 'サプライヤーと詰めて、だいたいこの数字…',
        meta: '12:08 · 商务对接电话',
        factSummary: '主要在商务／供应商场景发言，负责对接与议价，说话直接、常给出具体数字。',
        factSummary_en: 'Speaks mainly in business and supplier contexts; handles negotiation, direct, quotes concrete numbers.',
        factSummary_ja: '商務・サプライヤー場面が中心。折衝と価格交渉を担当し、率直で具体的な数字を挙げる。',
        meta_en: '12:08 · Business call',
        meta_ja: '12:08 · 商務の電話',
        moreQuotes: ['再压的话对方就不太愿意签年框了。',
                     '账期我争取到 60 天，比上一版好。'],
        moreQuotes_en: ["Push any lower and they will not sign an annual frame.",
                        "I got payment terms to 60 days — better than the last version."],
        moreQuotes_ja: ['これ以上叩くと、年間契約を渋られる。',
                        '支払いサイトは 60 日まで取れた。前版より条件はいい。'], likelyMatch: { name: 'David', confidence: 0.78 } },
      { id: 'pv3',
        nameHints: ['Alex', '小赵'], nameHints_en: ['Alex', 'Zhao'], nameHints_ja: ['Alex', 'チャオ'],
        persona: '音频链路工程师', persona_en: 'Audio-pipeline engineer', persona_ja: '音声パイプラインエンジニア', confPct: 75,
        infer: 'TA 张口就是 ASR、buffer 和内存，还主动认领写 demo——一线技术同学，和你讨论最多的是音频链路。',
        infer_en: 'They talk ASR, buffers and memory, and volunteer to build demos — a hands-on engineer, mostly on the audio pipeline with you.',
        infer_ja: 'この人は口を開けば ASR・バッファ・メモリ、自ら demo 作成を引き受ける——現場のエンジニアで、話題はほぼ音声パイプライン。',
        quote: '可以接进我们 ASR 之后做一个 pre-buffer 吗？',
        quote_en: 'Could we add a pre-buffer after our ASR?',
        quote_ja: 'うちの ASR の後に pre-buffer を挟めますか？',
        meta: '10:31 · 硬件 SDK 评估会',
        factSummary: '技术向发言为主，关注 ASR 与音频链路，常提集成方案和实现细节。',
        factSummary_en: 'Mostly technical input; focused on ASR and the audio pipeline, often raises integration details.',
        factSummary_ja: '技術寄りの発言が中心。ASR と音声経路に注目し、統合方法や実装の細部をよく挙げる。',
        meta_en: '10:31 · Hardware SDK review',
        meta_ja: '10:31 · ハードウェア SDK 評価会',
        moreQuotes: ['buffer 开太大的话，唤醒延迟会不会被拖累？',
                     '端上其实还有一段静音可以利用。'],
        moreQuotes_en: ["If the buffer gets too large, does wake-up latency suffer?",
                        "There is actually a stretch of silence on-device we could use."],
        moreQuotes_ja: ['バッファを大きくしすぎると、ウェイク遅延に響きませんか？',
                        '端末側には使える無音区間がまだ少し残っています。'], likelyMatch: { name: 'Alex', confidence: 0.42 } },
      // 批 421:pv4 语料整体换成用户从 hemory 记录(MCP 分析)挖出的「商业决策者」画像
      { id: 'pv4',
        nameHints: ['王总', '黄总'], nameHints_en: ['Mr. Wang', 'Mr. Huang'], nameHints_ja: ['王さん', '黄さん'],
        persona: '商业决策者', persona_en: 'Business decision-maker', persona_ja: 'ビジネス意思決定者', confPct: 82,
        appear: ['7/02', '7/21', '8/02'],
        infer: 'TA 是老板或联合创始人。有资源（华为对接）、有跨行业经验（医疗），能对开发提特权要求。跟你是平级或更高。',
        infer_en: "They're likely your boss or a co-founder — with resources (the Huawei contact), cross-industry experience (healthcare), and the standing to make privileged asks. Peer level or above.",
        infer_ja: 'この人は経営者か共同創業者。リソース（Huawei との接点）と異業種経験（医療）を持ち、開発に特別対応を求められる立場。あなたと同格かそれ以上。',
        quote: '我在想是不是可以，我们这个版本让全公司都用，大区里面邀请大家。',
        quote_en: "I'm thinking — could we roll this build out to the whole company, invite everyone in the region?",
        quote_ja: 'この版を全社で使わせて、リージョン全体に招待をかけられないかと考えている。',
        meta: '16:45 · 投资人咖啡 · 出现 3 次',
        factSummary: '出现在投资人／外部会面场景，偏战略视角，能调动资源、常提跨行业判断。',
        factSummary_en: 'Appears in investor and external meetings; strategic lens, mobilizes resources, often draws on cross-industry judgment.',
        factSummary_ja: '投資家・社外面談の場面に登場。戦略的視点でリソースを動かし、異業種の判断を持ち込む。',
        meta_en: '16:45 · Investor coffee · 3 mentions',
        meta_ja: '16:45 · 投資家とのコーヒー · 3 回出現',
        moreQuotes: ['那天华为几个人来，华为领导说你一定要做鸿蒙版本。',
                     '海外医生是真正知道用户是谁，中国的医生不管你是谁。',
                     '我都想把黄总那个版本签过来，你给我特别处理一下。'],
        moreQuotes_en: ["The other day a few Huawei folks came by — their lead said you must build a HarmonyOS version.",
                        "Doctors overseas actually know who the user is; doctors in China don't care who you are.",
                        "I'm even tempted to sign over Mr. Huang's build — give me special handling on this."],
        moreQuotes_ja: ['先日 Huawei の数名が来て、責任者に「必ず HarmonyOS 版を作れ」と言われた。',
                        '海外の医師は本当にユーザーが誰か分かっている。中国の医師はあなたが誰かを気にしない。',
                        '黄さんのあの版を契約で持ってきたいくらいだ。特別対応してくれ。'],
        likelyMatch: { name: '王总', name_en: 'Mr. Wang', name_ja: '王さん', confidence: 0.61 } },
      // 批 421:新增 —— 用户画像②「增长顾问」(只出现一场的外部顾问)
      { id: 'pv6',
        nameHints: ['林顾问'], nameHints_en: ['Advisor Lin'], nameHints_ja: ['林さん'],
        persona: '增长顾问', persona_en: 'Growth advisor', persona_ja: 'グロース顧問', confPct: 92,
        appear: ['7/21'],
        infer: 'TA 是外部请来的增长顾问，做过成功的 App 冷启动。只出现一场，是专门约的——这两个月里对你决策影响最大的陌生人。',
        infer_en: "They're an external growth advisor who has run a successful app cold-start. They appear in exactly one session, clearly booked on purpose — the stranger with the most influence on your decisions these two months.",
        infer_ja: 'この人は外部から招いたグロース顧問で、アプリのコールドスタート成功経験者。登場は一回きり、明らかに専用の場——この二ヶ月であなたの意思決定に最も影響した他人。',
        quote: '正式上线前 7–10 天预热，官号官网先起。',
        quote_en: 'Warm up 7–10 days before launch — official accounts and site go first.',
        quote_ja: '正式ローンチの 7–10 日前から予熱、公式アカウントとサイトを先に。',
        meta: '7/21 15:00 · 增长专项会',
        factSummary: '只出现在增长专项会，给上线节奏与内测打法的具体建议，案例信手拈来。',
        factSummary_en: 'Appears only in the growth session; gives concrete advice on launch pacing and beta tactics, with cases at hand.',
        factSummary_ja: 'グロース専門会のみに登場。ローンチのペースとベータ施策に具体的な助言、事例が豊富。',
        meta_en: '7/21 15:00 · Growth session',
        meta_ja: '7/21 15:00 · グロース専門会',
        moreQuotes: ['11 月正式上线，之前做了差不多一个半月内测，光内测就快 1 万人下载。',
                     '愿意参加内测的用户，一定是对 AI 比较开放的，也一定觉得这东西能帮到他。',
                     '别一上来就投放，先把官号内容跑两周，看自然转化。'],
        moreQuotes_en: ['We launched in November after about six weeks of beta — the beta alone hit nearly 10k downloads.',
                        'People who join a beta are open to AI by definition — and they already believe it can help them.',
                        "Don't start with paid ads — run organic content for two weeks first and watch conversion."],
        moreQuotes_ja: ['11 月に正式ローンチ、その前に約一ヶ月半のベータで、ベータだけでほぼ 1 万ダウンロード。',
                        'ベータに参加するユーザーは AI に前向きで、これが役立つと信じている人たち。',
                        'いきなり広告を打たず、まず公式コンテンツを二週間回して自然転換を見る。'],
        likelyMatch: null },
      // 批 421:新增 —— 用户画像③「客户端前端」(会顶你的前端,候选大鹏)
      { id: 'pv7',
        nameHints: ['大鹏'], nameHints_en: ['Dapeng'], nameHints_ja: ['ダーポン'],
        persona: '客户端前端', persona_en: 'Client front-end', persona_ja: 'クライアントフロントエンド', confPct: 80,
        appear: ['7/28', '8/01'],
        infer: 'TA 是负责主页、产出物和时间线的前端。跟你争论最多的是空态和渲染逻辑，而且会顶你——「该空就空」就是 TA 说服了你。',
        infer_en: 'They\'re the front-end engineer for home, outputs and timeline. They argue with you most about empty states and rendering — and push back; "empty should stay empty" was their win.',
        infer_ja: 'この人はホーム・成果物・タイムライン担当のフロントエンド。空状態と描画ロジックで最も議論し、遠慮なく反論する——「空なら空のまま」はこの人の説得。',
        quote: '这是产出物，这个产出物也要加吗？每个 type 都有吗？',
        quote_en: 'This is an output card — does that need it too? Every type?',
        quote_ja: 'これは成果物カード。これにも付けるんですか？全 type に？',
        meta: '7/28 14:00 · 产品 UI 评审 · 出现 2 次',
        factSummary: '聚焦主页/产出物/时间线的渲染与空态逻辑，发言具体到组件与切换规则。',
        factSummary_en: 'Focused on rendering and empty-state logic for home, outputs and timeline; speaks at the level of components and switching rules.',
        factSummary_ja: 'ホーム/成果物/タイムラインの描画と空状態ロジックに集中。コンポーネントと切替規則のレベルで発言。',
        meta_en: '7/28 14:00 · Product UI review · 2 mentions',
        meta_ja: '7/28 14:00 · プロダクト UI レビュー · 2 回出現',
        moreQuotes: ['时间线全部都是实时的渲染，卡片跟你说的那些内容很容易打架。',
                     '我记得我们之前说的就是当月的，要切的话得在那个日历那里切。'],
        moreQuotes_en: ['The timeline is fully live-rendered — those card contents you describe will fight each other.',
                        'As I remember we agreed it shows the current month — switching should happen in the calendar.'],
        moreQuotes_ja: ['タイムラインは全部リアルタイム描画で、そのカード内容は簡単に衝突する。',
                        '前に決めたのは当月表示のはず。切り替えるならカレンダー側で。'],
        likelyMatch: { name: '大鹏', name_en: 'Dapeng', name_ja: 'ダーポン', confidence: 0.55 } },
      // 批 277：对应 e-d1-1（通勤路上语音备忘）的 unknown1 声纹，
      // sourceRecId 让聆听详情顶部 banner 点击后跳入 scoped 视图，
      // 只显示这条；与 banner "1 条" 计数一致
      { id: 'pv5',
        persona: '导航播报', persona_en: 'Navigation voice', persona_ja: 'ナビ音声', confPct: 99,
        infer: '导航 App 的播报声，不是对话里的人——这类卡直接左滑忽略就好。',
        infer_en: "A navigation app's voice, not a person in the conversation — cards like this are safe to swipe left and ignore.",
        infer_ja: 'ナビアプリの音声で、会話の参加者ではない——この類いのカードは左スワイプで無視して大丈夫。',
        quote: '前方右转，请注意行人。',
        quote_en: 'Turn right ahead — watch for pedestrians.',
        quote_ja: 'この先右折、歩行者にご注意。',
        meta: '08:37 · 通勤路上语音备忘',
        factSummary: '只出现在通勤录音里，内容是导航播报，并不是对话中的说话人。',
        factSummary_en: 'Only in the commute recording — navigation prompts, not an actual participant in a conversation.',
        factSummary_ja: '通勤の録音にのみ登場。ナビの案内音声であり、会話の参加者ではない。',
        meta_en: '08:37 · Commute voice memo',
        meta_ja: '08:37 · 通勤中のボイスメモ', likelyMatch: null,
        moreQuotes: ['前方路口直行，进入辅路。', '已为你重新规划路线。'],
        moreQuotes_en: ["Go straight through the intersection, then take the side road.",
                        "Route recalculated."],
        moreQuotes_ja: ['この先の交差点を直進し、側道に入ります。', 'ルートを再検索しました。'],
        sourceRecId: 'e-d1-1' },
    ],
    mSuggestions: [
      { text: 'Mike关于声纹 SDK 延迟的担忧具体是什么？', text_en: 'What exactly is Mike worried about with the voiceprint SDK latency?', text_ja: 'Mike の声紋 SDK 遅延への懸念は具体的に何？' },
      { text: '本周还有哪些会议没生成纪要？', text_en: 'Which meetings this week still have no notes generated?', text_ja: '今週、まだ議事録が生成されていない会議は？' },
      { text: '汇总一下这周和David所有的交谈要点', text_en: 'Summarize all the key points from my talks with David this week', text_ja: '今週 David と話した要点をまとめて' },
      { text: '王总关于定价的最新意见', text_en: "Mr. Wang's latest take on pricing", text_ja: '価格についての王さんの最新の意見' },
      { text: 'John 上次见面聊到的几个关键点', text_en: 'The key points John raised when we last met', text_ja: '前回 John と会ったときの要点いくつか' },
    ],
    mRecallHistory: [
      // 工作类 (12)
      // lastAnswer 长度刻意参差（3–6 行不等）→ 双列瀑布卡高错落、不对称
      { id: 'rh1',  query: '硬件 S-03 评估的时间表',          time: 'time.h2',
        query_en: 'Timeline for the S-03 hardware evaluation',
        query_ja: 'S-03 ハードウェア評価の日程',
        lastAnswer: 'S-03 公模两周内可出首批样品，客制化部分还要再加两周；S-07 报价低 15% 但工艺成熟度待确认，S-09 仅作兜底不推荐。最终出样决策压在 5 月中旬，以Mike那次 80ms 真机延迟测试结果为核心依据。',
        lastAnswer_en: 'S-03 can deliver first samples within two weeks; the customized parts need two more. S-07 is quoted 15% lower but its process maturity is unconfirmed, and S-09 is a fallback only, not recommended. The final sampling call lands in mid-May, anchored on Mike\'s 80ms on-device latency test.',
        lastAnswer_ja: 'S-03 の共通金型は二週間で初回サンプルが出せ、カスタム部分はさらに二週間。S-07 は 15% 安いが工程の成熟度が未確認、S-09 は保険で非推奨。最終サンプル決定は 5 月中旬、Mike の 80ms 実機遅延テスト結果を核心的な根拠とする。', turns: 6 },
      { id: 'rh2',  query: '出海定价 9.99 还是 19.99',        time: 'time.h6',
        query_en: 'Overseas pricing: 9.99 or 19.99', query_ja: '海外価格は 9.99 か 19.99 か',
        lastAnswer: '定价 final 已拍板 9.99 起步先铺量；19.99 留作 Pro+ 后续档。',
        lastAnswer_en: 'Pricing is finalized: start at 9.99 to build volume; 19.99 is held for a later Pro+ tier.',
        lastAnswer_ja: '価格は 9.99 スタートで量を稼ぐと確定；19.99 は Pro+ の後続段階に残す。', turns: 4 },
      { id: 'rh3',  query: '本周和David说了什么',               time: 'time.h6',
        query_en: 'What did I discuss with David this week', query_ja: '今週 David と何を話したか',
        lastAnswer: '主要同步三家公模厂进度：S-03 周期最短、S-07 报价低 15% 但工艺待确认、S-09 作兜底不推荐。',
        lastAnswer_en: 'Mostly synced on three tooling vendors: S-03 has the shortest cycle, S-07 is 15% cheaper but its process is unconfirmed, and S-09 is a fallback, not recommended.',
        lastAnswer_ja: '主に三社の共通金型工場の進捗を確認：S-03 が周期最短、S-07 は 15% 安いが工程未確認、S-09 は保険で非推奨。', turns: 5 },
      { id: 'rh4',  query: 'AI agent 跟产品节奏的关系',        time: 'time.yesterday',
        query_en: 'How AI agents relate to product pace', query_ja: 'AI agent とプロダクトのペースの関係',
        lastAnswer: 'agent 范式今年迭代太快，容易把产品带偏；结论是节奏锚在"秘书型"体验主线上，先把记忆闭环做扎实，新范式只在不动摇主线时择优吸收，不追热点。',
        lastAnswer_en: 'The agent paradigm is moving too fast this year and can pull the product off course. The takeaway: anchor our pace to the "secretary-style" experience, get the memory loop solid first, and only adopt new paradigms when they don\'t shake the main line — no chasing hype.',
        lastAnswer_ja: 'agent のパラダイムは今年の反復が速すぎて、プロダクトをぶれさせやすい。結論はペースを「秘書型」体験の本筋に据え、まず記憶のループを固め、新パラダイムは本筋を揺るがさない範囲でのみ選んで取り入れ、流行は追わない。', turns: 3 },
      { id: 'rh5',  query: '记忆宫殿 UI 三个方案的权衡',       time: 'time.yesterday',
        query_en: 'Trade-offs across the three Memory Palace UI options', query_ja: 'メモリーパレス UI 三案の比較',
        lastAnswer: '分形方案"展开感"最契合记忆联想，一致看好；另两案备选。',
        lastAnswer_en: 'The fractal option\'s sense of "unfolding" fits memory association best and had unanimous support; the other two are backups.',
        lastAnswer_ja: 'フラクタル案の「広がる感じ」が記憶の連想に最も合い、全員が支持；他の二案は候補。', turns: 7 },
      { id: 'rh6',  query: '声纹 SDK 延迟能压到多少',          time: 'time.dayBefore',
        query_en: 'How low can we push the voiceprint SDK latency', query_ja: '声紋 SDK 遅延はどこまで下げられるか',
        lastAnswer: '外挂方案实测约 200ms，对秘书型硬件不可接受；端侧目标压到 80ms 内，Mike牵头两周做 S-03/S-07 真机测试。',
        lastAnswer_en: 'The bolt-on approach measured around 200ms — unacceptable for secretary-style hardware. The on-device target is under 80ms; Mike is leading two weeks of on-device testing on S-03/S-07.',
        lastAnswer_ja: '外付け案は実測約 200ms で、秘書型ハードには受け入れられない；端末側は 80ms 以内を目標に、Mike 主導で二週間 S-03/S-07 の実機テスト。', turns: 5 },
      { id: 'rh7',  query: 'John 关于 retention 的反馈',       time: 'time.dayBefore',
        query_en: "John's feedback on retention", query_ja: 'retention についての John のフィードバック',
        lastAnswer: 'John 认为 D7 留存关键在"无感被动记录"而不是堆功能，建议把首启流程砍到最短，让用户在最短时间内第一次感到"它真的把我说的记住了"，这一下决定愿不愿意留下来。',
        lastAnswer_en: 'John thinks D7 retention hinges on "effortless passive capture," not piling on features. He suggests cutting the first-run flow to the bare minimum so users feel, as fast as possible, that "it really remembered what I said" — that first moment decides whether they stay.',
        lastAnswer_ja: 'John は D7 継続の鍵は「無意識の受動的記録」で、機能の盛り込みではないと考える。初回起動フローを最短に削り、ユーザーが最短時間で初めて「本当に言ったことを覚えてくれた」と感じられるようにと提案 — その瞬間が残るかどうかを決める。', turns: 4 },
      { id: 'rh8',  query: 'Kickstarter 时间表更新',           time: 'time.d4',
        query_en: 'Kickstarter timeline update', query_ja: 'Kickstarter 日程の更新',
        lastAnswer: '上线时间不变按 6 月推进；端侧方案则早鸟发货 8 周改 12 周。',
        lastAnswer_en: 'Launch stays on track for June; with the on-device approach, early-bird shipping moves from 8 weeks to 12.',
        lastAnswer_ja: '公開時期は変えず 6 月で進める；端末側案では早期割の発送が 8 週から 12 週に。', turns: 3 },
      { id: 'rh9',  query: '团队招聘标准的几次调整',           time: 'time.d4',
        query_en: 'The rounds of changes to our hiring bar', query_ja: 'チーム採用基準の数回の調整',
        lastAnswer: '高级工程师标准上调，加重端侧/音频经验权重；面试新增一轮系统设计，文化匹配仍是一票否决项。',
        lastAnswer_en: 'Raised the bar for senior engineers, weighting on-device/audio experience more heavily; added a system-design round, with culture fit still a single-veto item.',
        lastAnswer_ja: 'シニアエンジニアの基準を引き上げ、端末側/音声の経験を重視；面接にシステム設計を一回追加、カルチャーフィットは依然として一票否決。', turns: 4 },
      { id: 'rh10', query: 'Q3 OKR 拆解会议要点',               time: 'time.d4',
        query_en: 'Key points from the Q3 OKR breakdown', query_ja: 'Q3 OKR 分解会議の要点',
        lastAnswer: '三条主线定下来了：硬件按期出样、端侧延迟达标 80ms、Kickstarter 如期上线；所有人的动作都要回到"秘书型体验"这个核心指标上对齐，不另起炉灶。',
        lastAnswer_en: 'Three main lines are set: hardware samples on schedule, on-device latency hits 80ms, and Kickstarter launches on time. Everyone\'s work should align back to the core metric of the "secretary-style experience" — no starting over.',
        lastAnswer_ja: '三つの本筋が決定：ハードは予定通りサンプル、端末側遅延は 80ms 達成、Kickstarter は予定通り公開；全員の動きを「秘書型体験」という核心指標に揃え、別立てはしない。', turns: 6 },
      { id: 'rh11', query: 'Sarah 上次见面聊了什么',           time: 'time.w1',
        query_en: 'What Sarah and I talked about last time', query_ja: '前回 Sarah と何を話したか',
        lastAnswer: '建议先打透英语市场再扩欧洲，别一上来多语言摊薄资源。',
        lastAnswer_en: "She suggested cracking the English-speaking market first before expanding to Europe — don't thin out resources with multi-language too early.",
        lastAnswer_ja: 'まず英語圏市場を攻略してから欧州へ、最初から多言語で資源を薄めるなと提案。', turns: 3 },
      { id: 'rh12', query: '硬件供应商Alex最近怎么说',         time: 'time.w1',
        query_en: 'What the hardware supplier Alex said recently', query_ja: 'ハードのサプライヤー Alex は最近何と',
        lastAnswer: 'Alex确认 S-03 公模周期最短，但客制化要提前两周跟工厂打招呼，否则会卡量产节点，影响 6 月上线。',
        lastAnswer_en: "Alex confirmed S-03 has the shortest tooling cycle, but customization needs a two-week heads-up to the factory, or it'll stall the mass-production milestone and affect the June launch.",
        lastAnswer_ja: 'Alex は S-03 の共通金型周期が最短と確認、ただしカスタムは二週間前に工場へ連絡が必要、でないと量産の節目で詰まり 6 月公開に影響。', turns: 4 },
      // 家庭类 (4)
      { id: 'rh13', query: '妈妈关于父亲体检说了什么',          time: 'time.dayBefore',
        query_en: "What Mom said about Dad's checkup", query_ja: '母が父の健診について何と言ったか',
        lastAnswer: '体检整体正常，就是血压偏高，医生让两周后再复查一次；妈妈语气有点担心，希望这周末能回去一趟，陪着一起去医院再看看，顺便也陪她吃个饭。',
        lastAnswer_en: 'The checkup was mostly fine, just slightly high blood pressure; the doctor wants a recheck in two weeks. Mom sounded a little worried and hopes I can come back this weekend to go to the hospital together, and share a meal while I\'m there.',
        lastAnswer_ja: '健診は概ね正常、ただ血圧が高め、医者は二週間後に再検査をと。母は少し心配そうで、今週末に帰って一緒に病院へ行き、ついでに食事もできればと。', turns: 3 },
      { id: 'rh14', query: '上次跟阿姨聊老人家健康',           time: 'time.d4',
        query_en: "Last talk with Auntie about the elders' health", query_ja: '前回叔母と高齢者の健康について',
        lastAnswer: '外公最近睡眠差，已约下周复诊；提醒家里备好常用药。',
        lastAnswer_en: "Grandpa's been sleeping poorly lately; a follow-up is booked for next week. Reminded the family to keep the usual medicines stocked.",
        lastAnswer_ja: '祖父は最近睡眠が浅く、来週再診を予約済み；家に常備薬をそろえるよう念押し。', turns: 2 },
      { id: 'rh15', query: '小宁这周末想去哪',                 time: 'time.w1',
        query_en: 'Where Ning wants to go this weekend', query_ja: 'ニンは今週末どこへ行きたいか',
        lastAnswer: '小宁想去海洋馆，说上次答应过她；建议周六上午去人少，顺便把没写完的作业先收尾。',
        lastAnswer_en: 'Ning wants to go to the aquarium — I promised last time. Saturday morning is less crowded; good to wrap up the unfinished homework first.',
        lastAnswer_ja: 'ニンは水族館へ行きたい、前回約束したと。土曜午前は人が少なめ、ついでに終わっていない宿題を先に片付けると良い。', turns: 2 },
      { id: 'rh16', query: '大姐说妞妞最近怎么样',             time: 'time.w1',
        query_en: 'What Sis said about how Niuniu is doing', query_ja: '姉はニウニウの近況を何と',
        lastAnswer: '妞妞期中考有进步，最近特别迷恐龙；大姐问暑假能不能带她出去玩几天，说想让她多见见世面，问你时间方不方便。',
        lastAnswer_en: 'Niuniu improved on her midterms and is really into dinosaurs lately; Sis asked whether I could take her out for a few days over summer to broaden her horizons, and if my schedule allows.',
        lastAnswer_ja: 'ニウニウは中間試験で進歩、最近は恐竜に夢中；姉は夏休みに数日連れ出せるか、見聞を広げさせたい、都合はどうかと。', turns: 2 },
      // 思考类 (2)
      { id: 'rh17', query: '工具感的反思',                      time: 'time.w1',
        query_en: 'Reflection on tool-ness', query_ja: '道具らしさの省察',
        lastAnswer: '核心是"在你忘之前就替你记住"——有明显延迟就露馅了。',
        lastAnswer_en: 'The core is "remembering for you before you forget" — any noticeable lag gives it away.',
        lastAnswer_ja: '核心は「あなたが忘れる前に代わりに覚える」— 明らかな遅延があるとバレる。', turns: 4 },
      { id: 'rh18', query: '本周和David所有交谈主线',            time: 'time.w1',
        query_en: 'The through-line of all my talks with David this week', query_ja: '今週 David との全会話の本筋',
        lastAnswer: '主线是硬件供应商选型与出样节奏：S-03 主推、S-07 比价、S-09 兜底，决策点统一压在 5 月中旬的出样会上。',
        lastAnswer_en: 'The through-line is hardware supplier selection and sampling cadence: S-03 as the lead, S-07 for price comparison, S-09 as fallback — all decisions pinned to the mid-May sampling review.',
        lastAnswer_ja: '本筋はハードのサプライヤー選定とサンプルのペース：S-03 を主推、S-07 で比価、S-09 は保険、決定点は 5 月中旬のサンプル会に統一。', turns: 8 },
    ],
    listenStatusDB: {
      state: 'listening',
      startedAtKey: 'time.thisMorning', todayMin: 480,
      primary:   { name: 'Apple Watch Series 10', role: 'PRIMARY' },
      secondary: { name: 'iPhone 16 Pro', role: 'STANDBY', meta: '待机中 · 仅在 Watch 不可用时启用', meta_en: 'On standby · only when Watch is unavailable', meta_ja: '待機中 · Watch が使えない時のみ' },
    },
    /* ctxKey = 'rec:<activityId>' → 这条 recall 属于某条 activity(与 MH._ctxKeyForView 同一套键);
       无 ctxKey = 全局 recall。历史页从 activity 进入时据此分两组。
       e-d1-3(硬件 SDK 评估会)特意挂 3 条，用来演示「上组」能列出多条。 */
    allChatsDB: [
      /* 批 829:e-d1-8「和田中聊日本上线时机」(今天 19:00–19:30)挂 3 条 —— 用户从这条活动进 recall 时
         列表态有东西可看;时间全在 19:30 之后,与活动发生时刻自洽。 */
      { id: 'tanaka-launch-window', title: '樱花季前上线来得及吗',  title_en: 'Can we make it before sakura season', title_ja: '桜の季節前に間に合うか',   preview: '赶樱花季前上线，田中觉得来得及吗？',   preview_en: 'Does Tanaka think we can launch before sakura season?', preview_ja: '桜の季節前のローンチ、田中さんは間に合うと？', time: '刚刚',      time_en: 'Just now',   time_ja: 'たった今', unread: false, ctxKey: 'rec:e-d1-8' },
      { id: 'tanaka-jp-blockers',   title: '日本上线还卡在哪',      title_en: 'What still blocks the Japan launch',  title_ja: '日本ローンチの残る課題',   preview: '田中说的几个卡点分别是什么？',         preview_en: 'What were the blockers Tanaka listed?',             preview_ja: '田中さんが挙げた課題は何？',             time: '30 分钟前', time_en: '30 min ago', time_ja: '30 分前', unread: false, ctxKey: 'rec:e-d1-8' },
      { id: 'tanaka-next-step',     title: '下一步谁来推进',        title_en: 'Who drives the next step',            title_ja: '次のステップは誰が進めるか', preview: '和田中约好的下一步是什么？',           preview_en: 'What next step did we agree on with Tanaka?',       preview_ja: '田中さんと決めた次のステップは？',       time: '1h 前',     time_en: '1h ago',     time_ja: '1 時間前', unread: false, ctxKey: 'rec:e-d1-8' },
      /* 批 831:人物页列表态样例 —— 挑没有 _en 变体的人名(Mike / David),切 en/ja 时 ctxKey 'person:<name>' 仍对得上 */
      { id: 'mike-latency-worry',    title: 'Mike 最担心的是什么',     title_en: 'What Mike worries about most',     title_ja: 'Mike が一番心配していること', preview: 'Mike 这几次提到的风险点有哪些？',   preview_en: 'What risks has Mike raised lately?',          preview_ja: 'Mike が最近挙げたリスクは？',       time: '今天', time_en: 'Today',     time_ja: '今日', unread: false, ctxKey: 'person:Mike' },
      { id: 'mike-async-plan',       title: 'Mike 的异步化排期',       title_en: "Mike's async pipeline plan",       title_ja: 'Mike の非同期化スケジュール', preview: 'Mike 说异步化要做多久？',           preview_en: 'How long does Mike say going async will take?', preview_ja: 'Mike は非同期化にどれくらいかかると？', time: '昨天', time_en: 'Yesterday', time_ja: '昨日', unread: false, ctxKey: 'person:Mike' },
      { id: 'mike-first-meet',       title: '第一次和 Mike 聊 SDK',    title_en: 'First SDK chat with Mike',          title_ja: 'Mike と初めて SDK を話した回', preview: '最早和 Mike 聊 SDK 是什么时候？',    preview_en: 'When did we first discuss the SDK with Mike?', preview_ja: 'Mike と最初に SDK を話したのはいつ？', time: '上周', time_en: 'Last week', time_ja: '先週', unread: false, ctxKey: 'person:Mike' },
      { id: 'david-supplier-terms',  title: 'David 谈下来的条件',      title_en: 'Terms David negotiated',            title_ja: 'David が取り付けた条件',      preview: 'David 跟供应商谈到的账期和单价？',   preview_en: 'What payment terms and unit price did David get?', preview_ja: 'David がサプライヤーと決めた支払条件と単価は？', time: '今天', time_en: 'Today', time_ja: '今日', unread: false, ctxKey: 'person:David' },
      { id: 'david-tooling-deadline', title: '开模的最后期限',         title_en: 'Tooling deadline',                  title_ja: '金型の最終期限',              preview: 'David 说的开模临界点是哪天？',      preview_en: 'What tooling cutoff date did David mention?',  preview_ja: 'David の言う金型の締切はいつ？',     time: '昨天', time_en: 'Yesterday', time_ja: '昨日', unread: false, ctxKey: 'person:David' },
      { id: 'sdk-latency-q',      title: '声纹延迟能压到多少',      title_en: 'How low can voiceprint latency go',   title_ja: '声紋遅延はどこまで下げられるか',   preview: 'Mike 说的 80ms 到底怎么实现？',        preview_en: 'How exactly does Mike get to 80ms?',           preview_ja: 'Mike の言う 80ms はどう実現する？',      time: '2h 前', time_en: '2h ago',    time_ja: '2 時間前', unread: false, ctxKey: 'rec:e-d1-3' },
      { id: 'sdk-memory-cost',    title: '异步化的内存代价',        title_en: 'Memory cost of going async',          title_ja: '非同期化のメモリ代償',            preview: '多吃 40MB 内存，端侧扛得住吗？',       preview_en: 'Can the device handle 40MB more?',             preview_ja: '40MB 増、端末は耐えられる？',            time: '3h 前', time_en: '3h ago',    time_ja: '3 時間前', unread: false, ctxKey: 'rec:e-d1-3' },
      { id: 'sdk-decision',       title: '这次评估会的结论',        title_en: 'What the review concluded',           title_ja: '評価会の結論',                    preview: '最后是按哪条路走的？',                 preview_en: 'Which path did we land on?',                   preview_ja: '最終的にどの案に決まった？',            time: '4h 前', time_en: '4h ago',    time_ja: '4 時間前', unread: false, ctxKey: 'rec:e-d1-3' },
      /* 批 829:e-d1-3 补到 6 条 —— 演示列表态「最多 5 条 + 查看全部」的封顶行为(会议 10:30–12:00,时间都在其后) */
      { id: 'sdk-mic-array',      title: '麦克风阵列的取舍',        title_en: 'Mic array trade-offs',                title_ja: 'マイクアレイのトレードオフ',      preview: '阵列方案会上是怎么比的？',             preview_en: 'How were the mic array options compared?',     preview_ja: 'アレイ案は会議でどう比較した？',         time: '5h 前', time_en: '5h ago',    time_ja: '5 時間前', unread: false, ctxKey: 'rec:e-d1-3' },
      { id: 'sdk-owner',          title: '评估会后谁跟进',          title_en: 'Who follows up after the review',     title_ja: '評価会後のフォロー担当',          preview: '会后的跟进分别落到谁头上？',           preview_en: 'Who owns each follow-up from the review?',    preview_ja: '会議後のフォローは誰の担当？',           time: '7h 前', time_en: '7h ago',    time_ja: '7 時間前', unread: false, ctxKey: 'rec:e-d1-3' },
      { id: 'sdk-first-q',        title: '会刚结束时问的',          title_en: 'Asked right after the meeting',       title_ja: '会議直後に聞いたこと',            preview: '这场评估会最重要的三件事是什么？',     preview_en: 'What are the three most important things from this review?', preview_ja: 'この評価会で最も重要な三つは？', time: '8h 前', time_en: '8h ago',    time_ja: '8 時間前', unread: false, ctxKey: 'rec:e-d1-3' },
      { id: 'supplier-price',     title: '供应商压到的价格',        title_en: 'The price we got from the supplier',  title_ja: 'サプライヤーの提示価格',          preview: 'David 说的单价和第二批降价是多少？',   preview_en: 'What unit price and second-batch drop did David quote?', preview_ja: 'David の単価と第二ロットの値下げは？', time: '5h 前', time_en: '5h ago',    time_ja: '5 時間前', unread: false, ctxKey: 'rec:e-d1-2' },
      { id: 'wang-pricing-q',     title: '王总定的三档价',          title_en: "Mr. Wang's three pricing tiers",      title_ja: '王さんの三段階価格',              preview: '9.99 那档最后留了吗？',                preview_en: 'Did the 9.99 tier survive?',                   preview_ja: '9.99 の段は残った？',                    time: '6h 前', time_en: '6h ago',    time_ja: '6 時間前', unread: false, ctxKey: 'rec:e-d1-5' },
      { id: 'lunch-delay-q',      title: '延迟的连锁影响',          title_en: 'Knock-on effects of the delay',       title_ja: '遅延の連鎖影響',                  preview: '这次延迟会影响后面三年什么？',         preview_en: 'What does this delay affect for the next 3 years?', preview_ja: 'この遅延は今後三年に何を及ぼす？',    time: '昨天',   time_en: 'Yesterday', time_ja: '昨日',     unread: false, ctxKey: 'rec:e-d1-4' },
      { id: 'jp-pricing',         title: '日本定价锚点',            title_en: 'Japan price anchor',                  title_ja: '日本での価格アンカー',            preview: '19,800 日元这个数是怎么定的？',        preview_en: 'How was the 19,800 yen figure set?',           preview_ja: '19,800 円はどう決めた？',                time: '昨天',   time_en: 'Yesterday', time_ja: '昨日',     unread: false, ctxKey: 'rec:e-d1-7' },
      { id: 'hardware-s03',       title: '硬件 S-03 评估',          title_en: 'S-03 hardware evaluation',            title_ja: 'S-03 ハードウェア評価',            preview: '今天的硬件 SDK 评估会，最关键的几个 takeaway 是什么？', preview_en: "What were the key takeaways from today's hardware SDK review?", preview_ja: '今日のハードウェア SDK 評価会、最も重要な takeaway は？', time: '2h 前', time_en: '2h ago',    time_ja: '2 時間前', unread: false },
      { id: 'voiceprint-latency', title: 'Mike关于声纹延迟的担忧', title_en: "Mike's worry about voiceprint latency", title_ja: 'Mike の声紋遅延への懸念', preview: 'Mike说 80ms 是怎么压下来的？',                          preview_en: 'How did Mike get it down to 80ms?',                          preview_ja: 'Mike は 80ms をどう実現した？', time: '今天',   time_en: 'Today',     time_ja: '今日', unread: true  },
      { id: 'pricing-overseas',   title: '出海定价心智',             title_en: 'Overseas pricing strategy',          title_ja: '海外展開の価格戦略',          preview: '王总今天定的三档定价是什么？',                          preview_en: 'What three pricing tiers did Mr. Wang set today?',            preview_ja: '王さんが今日決めた三段階価格は？', time: '昨天',   time_en: 'Yesterday', time_ja: '昨日', unread: false },
      { id: 'kickstarter',        title: 'Kickstarter 众筹节奏',     title_en: 'Kickstarter campaign pace',          title_ja: 'Kickstarter クラファンのペース', preview: '我们 Kickstarter 准备到什么程度了？',                  preview_en: 'How ready is our Kickstarter?',                              preview_ja: 'Kickstarter の準備はどこまで？', time: '本周',   time_en: 'This week', time_ja: '今週', unread: false },
      { id: 'graph-ui',           title: '记忆宫殿 UI 方向',         title_en: 'Memory Palace UI direction',         title_ja: 'メモリーパレス UI の方向',      preview: '记忆宫殿三方案怎么选？',                                preview_en: 'How do we choose among the three Memory Palace options?',     preview_ja: 'メモリーパレス三案はどう選ぶ？', time: '本周',   time_en: 'This week', time_ja: '今週', unread: false },
      { id: 'investor-marc',      title: 'John 投资人对接',          title_en: 'Investor sync with John',            title_ja: '投資家 John との連携',        preview: 'John 这次见面聊到的关键反馈？',                         preview_en: 'What key feedback did John share this meeting?',              preview_ja: '今回 John が伝えた重要なフィードバックは？', time: '本周',   time_en: 'This week', time_ja: '今週', unread: false },
      { id: 'family-care',        title: '父亲健康年检',             title_en: "Dad's annual health check",          title_ja: '父の年次健康診断',            preview: '妈妈、阿姨说的爸爸体检情况',                            preview_en: "What Mom and Auntie said about Dad's checkup",               preview_ja: '母と叔母が話した父の健診の様子', time: '本周',   time_en: 'This week', time_ja: '今週', unread: false },
    ],
    tlEventsDB: (function buildEvents() {
      // 60 events，覆盖最近 10 个聆听工作日：每天 6 段（4 工作 + 1 家庭 + 1 思考/健身/阅读）。
      // 总时长 ~2400 min = 40h，与 listenH=80 的比例 50% 合理（不是所有时间都是事件，还有走路 / 静默）。
      // 段日模板（每天）：solo早 / call / meeting / casual午 / call/meeting晚 / solo/家庭晚
      //
      // ─── tlEventsDB schema（每个 event 数组的 8 列含义） ──────────────────────
      //   [0] timeRange         string    e.g. '08:30 – 08:50'，卡 meta 行显示
      //   [1] durMin            number    时长（分钟），用于 calendar 块高度计算
      //   [2] type              enum      'meeting' | 'work' | 'meal' | 'social' | 'learning' | 'chitchat'
      //                                   决定卡 .t-* 样式（tint + 水印颜色），
      //                                   见 design-system §7.4.5 三套独立卡色规则
      //   [3] title             string    AI 从转写文本生成的会话标题（短句）
      //   [4] quote             string    会话摘要的前缀（**不是独立 AI 提取金
      //                                   句**，是把 ev.summary 字段的开头截取
      //                                   下来展示）。原型 mock；真实产品由后
      //                                   端从 summary 截取，前端 fallback 空串。
      //                                   **显示策略**：
      //                                   · 首页摘要卡 / viewMTimeline 摘要
      //                                     sub-tab 走 .m-rec-summary-quote → CSS
      //                                     line-clamp: 2 行限制（卡高度跨设备
      //                                     严格一致，iOS Settings 卡范式）
      //                                   · calendar lv-l 卡（durMin > 60 min）
      //                                     走动态行数 Math.floor((blockHeight
      //                                     - 99) / 19) —— 卡越高显示越多行
      //                                     （layout-algorithm.md §2 + design
      //                                     -rules.md §2.1 卡片四级分级）
      //                                   · feed / lv-min/s/m 不显示
      //   [5] mainSpeaker       string    主要说话人（peopleAllDB.name 引用）
      //   [6] additionalSpeakers string[]  其他参与人；卡内 person chip 显示
      //                                   ≤ 2 个 + 「+N」溢出（已滤本人）
      // ────────────────────────────────────────────────────────────────────────
      const days = [
        // [day-1 ... day-10] each: [(timeRange, durMin, type, title, quote, mainSpeaker, additionalSpeakers)]
        [ // d1 (今天)
          ['08:30 – 08:50', 20, 'learning',    '通勤路上语音备忘',          '今天关键是把 S-03 这件事拍板。',     'Sarah', []],
          ['09:30 – 10:00', 30, 'work',    '和David电话同步供应商报价与开模费分摊方案',      '我跟供应商谈下来差不多就这个数。',   'David', ['David']],
          ['10:30 – 12:00', 90, 'meeting', '硬件 SDK 评估会：麦克风阵列与声纹延迟问题排查',           '硬件做的不是充电宝，做的是最贴身的那个秘书。', 'Mike', ['David','Mike']],
          ['12:30 – 13:30', 60, 'meal',  '午餐讨论 delay 方案',       '我担心的不是这一次延迟，是后面三年都改不动。', 'Mike', ['Mike']],
          ['17:00 – 17:30', 30, 'work',    '王总线上拉齐定价',          '9.99 心智更柔，但 LTV 算不过来。',   '王总', ['王总','Jenny']],
          ['21:00 – 21:30', 30, 'work',    '跟妈妈电话',                '你爸爸最近膝盖又不舒服。',           '妈妈', ['妈妈']],
          ['14:30 – 15:00', 30, 'work',    '日本代理商谈 S-03 落地',    '日本首发走代理，定价锚 19,800 日元。', '田中', ['田中']],
          ['19:00 – 19:30', 30, 'social',  '和田中聊日本上线时机',      '樱花季前上线最好，赶得上就冲一版。', '田中', ['田中']],
        ],
        [ // d2 (昨天)
          ['08:30 – 08:45', 15, 'learning',    '清晨思考',                  '记忆宫殿这事核心是抽象层。',         'Sarah', []],
          ['09:30 – 10:00', 30, 'work',    '和Mike电话同步进展',        '声纹延迟我们能压到 80ms 内。',       'Mike', ['Mike']],
          ['10:30 – 11:30', 60, 'meeting', '产品周会',                  'MVP 阶段只做聆听 + 检索 + 召回。',   'Jenny', ['Jenny','David','Mike']],
          ['12:30 – 13:30', 60, 'meal',  '午餐和Jenny聊招聘',          '工程师要用稍微高的标准筛。',         'Jenny', ['Jenny']],
          ['15:00 – 16:00', 60, 'meeting', '记忆宫殿 UI 第二轮',        '分形那个方向我觉得最对。',           '阿宁', ['阿宁','Jenny']],
          ['22:00 – 22:30', 30, 'learning',    '夜里读《反脆弱》',          '反脆弱不等于韧性，是从波动中受益。', 'Sarah', []],
          ['23:30 – 01:15', 105, 'work',    '和 Alex 越洋电话对齐开模节点',   '开模费按 8 万走，下周一前把节点表发我。', 'Alex', ['Alex']],   // 批 834:跨天样例(次日 01:15 结束)
        ],
        [ // d3 (前天)
          ['08:30 – 08:45', 15, 'learning',    '通勤独白',                  '今天得把跟Alex的合同细节理一遍。',   'Sarah', []],
          ['10:00 – 10:30', 30, 'work',    'Alex电话定开模费',          '可以接进我们 ASR 之后做一个 pre-buffer。', 'Alex', ['Alex']],
          ['11:00 – 12:00', 60, 'meeting', '团队周会 · Q3 OKR 拆解',    'OKR 我们这次得砍掉两个。',           'Jenny', ['Jenny','大鹏','Lily']],
          ['13:30 – 14:30', 60, 'social',  '咖啡间随谈',                '今年 agent 这波跟两年前 GPT-3 类似。', 'Lily', ['Lily']],
          ['16:00 – 16:30', 30, 'work',    '跟 John 投资人电话',        'East Coast traction matters.',       'John', ['John']],
          ['21:00 – 21:30', 30, 'work',    '阿姨电话商量赡养',          '老人这边的节奏我跟你妈分担一点。',   '阿姨', ['阿姨']],
        ],
        [ // d4
          ['08:00 – 08:30', 30, 'chitchat',  '通勤听播客',                '今天这期讲的是 AI Agent 的记忆问题。', 'Sarah', []],
          ['10:00 – 11:00', 60, 'meeting', 'Kickstarter 准备会',        '硬件交付 5 月中旬，众筹 6 月上线。', 'David', ['David','大鹏']],
          ['11:30 – 12:00', 30, 'work',    '王总聊定价心智',            '我建议 19.99 + 49 + 99 三档。',     '王总', ['王总']],
          ['14:00 – 15:00', 60, 'meeting', '产品 UI 评审',              '我觉得分形那个交互最有"展开感"。',  '阿宁', ['阿宁','Jenny']],
          ['18:00 – 18:30', 30, 'chitchat',  '健身房 30 分钟有氧',        '今天速度比上周稳了 10 秒。',         'Sarah', []],
          ['22:00 – 22:30', 30, 'work',    '跟妻聊一天事',              '王总今天定了 19.99，我心里还是有点犹豫。', 'Sarah', ['小宁']],
        ],
        [ // d5
          ['08:30 – 08:45', 15, 'learning',    '清晨整理思路',              '今天得把 John 的反馈消化掉。',       'Sarah', []],
          ['10:00 – 11:30', 90, 'meeting', '投资人 John 见面会',        '本轮我们想 8M USD，post 50M。',     'John', ['John','Jenny']],
          ['12:00 – 12:30', 30, 'work',    '财务老吴算估值',            '估值得有 milestone 支撑。',          '老周', ['老周']],
          ['14:30 – 15:00', 30, 'social',  '团队咖啡间',                'agent 这领域投资 thesis 太多 noise。', 'Lily', ['Lily','思齐']],
          ['17:00 – 17:30', 30, 'work',    'Sarah 来电聊 follow-on',     'Want to lead the next round?',       'Sarah', ['Sarah']],
          ['21:30 – 22:00', 30, 'chitchat',  '跟妈妈聊爸爸体检',          '医生说膝盖没大事，但建议多走动。',   '妈妈', ['妈妈']],
        ],
        [ // d6
          ['08:30 – 08:45', 15, 'learning',    '通勤备忘',                  '今天主线：把声纹 SDK 评审收口。',   'Sarah', []],
          ['10:00 – 11:00', 60, 'work',    '和Mike过端侧架构',          '我们可以把 voiceprint 抽成独立 lib。', 'Mike', ['Mike']],
          ['11:30 – 12:30', 60, 'meeting', '声纹模块抽象层评审',        '抽象层得有版本化能力。',             '思齐', ['思齐','Mike','小赵']],
          ['13:30 – 14:00', 30, 'meal',  '午餐和Jenny过产品节奏',      '节奏不能跟着资本走。',               'Jenny', ['Jenny']],
          ['17:00 – 17:30', 30, 'work',    'Alex硬件供应商对比',        'S-07 价格贵 15% 但稳定性更好。',     'Alex', ['Alex']],
          ['22:00 – 22:30', 30, 'learning',    '夜里写文章 · 工具感',       '好工具是消失的，不是存在感很强的。', 'Sarah', []],
        ],
        [ // d7
          ['08:00 – 08:30', 30, 'chitchat',  '通勤路上跟妻一起',          '我想这周末带爸妈一起去吃饭。',       'Sarah', ['小宁']],
          ['10:00 – 11:00', 60, 'meeting', '招聘面试 · 高级工程师',     '你过去做过最复杂的系统是什么？',     'Sarah', ['小敏']],
          ['12:00 – 12:30', 30, 'work',    'David电话商务对接',          'S-03 开模费要 8 万先付。',           'David', ['David']],
          ['14:00 – 15:00', 60, 'meeting', '关键决策同步会',            'Q3 我们 ship 硬件 + watch app。',    'Jenny', ['Jenny','David','Mike']],
          ['17:30 – 18:00', 30, 'work',    '大姐电话聊家里',            '妞妞这周末来我家玩。',               '大姐', ['大姐']],
          ['21:30 – 22:00', 30, 'chitchat',  '跟妻散步聊本周',            '这周收口了几件事，节奏好像稳了点。', 'Sarah', ['小宁']],
        ],
        [ // d8
          ['08:30 – 08:45', 15, 'learning',    '清晨独白',                  '今天王总要我给定价 final 版。',     'Sarah', []],
          ['10:00 – 11:00', 60, 'meeting', '出海定价 final 评审',       '三档定价 + 教育折扣 + 团队版。',     '王总', ['王总','Jenny','大鹏']],
          ['12:30 – 13:30', 60, 'meal',  '午餐跟Lily聊 agent',        'agent 应该是 always-on，不是被叫起。', 'Lily', ['Lily']],
          ['15:00 – 15:30', 30, 'work',    '老 K 电话约周末骑行',       '周六黄山线，老地方。',               '老K',  ['老K']],
          ['17:00 – 17:30', 30, 'meeting', '记忆宫殿 prototype 评审',   '分形 prototype 已经能跑了。',        '阿宁', ['阿宁','Jenny']],
          ['21:30 – 22:00', 30, 'learning',    '深夜读《道德经》',          '上善若水。',                         'Sarah', []],
        ],
        [ // d9
          ['08:30 – 08:45', 15, 'learning',    '晨间通勤',                  '今天 Sarah 来 office 见面。',         'Sarah', []],
          ['10:00 – 12:00', 120, 'meeting', '客户对接 · Sarah office', 'Want to lead the next round?',       'Sarah', ['Sarah','Jenny']],
          ['13:00 – 13:30', 30, 'meal',  '午餐和 Sarah 继续聊',       '北美的市场 thesis 想听你说。',       'Sarah', ['Sarah']],
          ['15:00 – 15:30', 30, 'work',    '跟妈妈电话',                '我跟你阿姨说好了，下周末陪爸爸去医院。', '妈妈', ['妈妈']],
          ['17:30 – 18:00', 30, 'chitchat',  '健身房 30 分钟力量',        '深蹲今天加到 80kg。',                'Sarah', []],
          ['22:30 – 23:00', 30, 'learning',    '夜里独白 · 反脆弱',         '不是抗压，是从波动中受益。',         'Sarah', []],
        ],
        [ // d10
          ['08:30 – 08:45', 15, 'learning',    '晨间通勤',                  '今天得给团队同步 Sarah 的事。',     'Sarah', []],
          ['09:00 – 10:30', 90, 'meeting', '团队站会 · Sarah follow-up','Sarah 想 lead，我们要不要先 hold。', 'Sarah', ['Jenny','大鹏','David']],
          ['11:00 – 11:30', 30, 'work',    'David商务对接 · S-03 节奏', '下周一约 S-03 来现场看。',           'David', ['David']],
          ['13:00 – 14:00', 60, 'meal',  '午餐 + Chen 聊增长',        '北美增长靠的是 referral 不是广告。', 'Chen', ['Chen']],
          ['17:00 – 17:30', 30, 'meeting', '复盘本周关键决策',          '本周收口三件事：定价 / S-03 / Sarah。', 'Sarah', ['Jenny']],
          ['22:30 – 23:00', 30, 'learning',    '夜里写复盘',                '本周我状态比上周好，主线清晰。',     'Sarah', []],
        ],
      ];
      // 英文平行文案 [title_en, quote_en]，与 days 同结构同索引；resolver 在 en 模式覆盖 title/quote。
      const daysEn = [
        [ // d1
          ["Commute voice memo on today's key priority — locking S-03", 'The key today is to lock down S-03.'],
          ['Supplier sync call with David on the S-03 tooling costs', 'This is roughly the number I landed on with the supplier.'],
          ['Hardware SDK review — voiceprint latency and sampling timeline', "We're not building a power bank — we're building the most personal secretary."],
          ['Lunch: discussing the latency mitigation approach', "What worries me isn't this one delay — it's being stuck with it for three years."],
          ['Online pricing alignment with Mr. Wang across the tiers', "9.99 feels softer, but the LTV doesn't add up."],
          ['Call with Mom', "Your dad's knee has been bothering him again."],
          ['S-03 rollout talk with the Japan distributor', 'Japan debut goes through a distributor; price anchored at ¥19,800.'],
          ['Chatting with Tanaka on Japan launch timing', "Launching before cherry-blossom season is best — if we can make it, let's push a version."],
        ],
        [ // d2
          ['Early-morning thoughts', 'The heart of the Memory Palace is the abstraction layer.'],
          ['Progress call with Mike', 'We can get voiceprint latency under 80ms.'],
          ['Product weekly', 'For MVP we only do listening + retrieval + recall.'],
          ['Lunch with Jenny on hiring', 'We should screen engineers to a slightly higher bar.'],
          ['Memory Palace UI, round two', 'The fractal direction feels the most right to me.'],
          ['Reading Antifragile at night', "Antifragile isn't resilience — it's benefiting from volatility."],
          ['Late call with Alex to lock the tooling milestones', 'Tooling stays at 80k; send me the milestone sheet before next Monday.'],   // 批 834:跨天样例
        ],
        [ // d3
          ['Commute monologue', 'Today I need to go through the contract details with Alex.'],
          ['Call with Alex on mold fees', 'We can add a pre-buffer after our ASR.'],
          ['Team weekly · Q3 OKR breakdown', 'We have to cut two OKRs this time.'],
          ['Coffee-corner chat', "This year's agent wave feels like GPT-3 two years ago."],
          ['Investor call with John', 'East Coast traction matters.'],
          ['Call with Auntie on elder care', "I'll share the load of caring for the elders with your mom."],
        ],
        [ // d4
          ['Podcast on the commute', "Today's episode is about memory in AI agents."],
          ['Kickstarter prep meeting', 'Hardware ships mid-May, crowdfunding launches in June.'],
          ['Pricing-mindset talk with Mr. Wang', 'I suggest three tiers: 19.99 + 49 + 99.'],
          ['Product UI review', 'The fractal interaction has the strongest sense of "unfolding."'],
          ['30-min cardio at the gym', 'My pace was 10 seconds steadier than last week.'],
          ['Catching up with my wife', "Mr. Wang settled on 19.99 today, but I'm still a bit unsure."],
        ],
        [ // d5
          ['Sorting thoughts at dawn', "Today I need to digest John's feedback."],
          ['Meeting with investor John', 'We want 8M USD this round, post 50M.'],
          ['Valuation math with finance', 'The valuation needs milestones to back it up.'],
          ['Team coffee corner', "There's too much noise in agent investment theses."],
          ['Call with Sarah on the follow-on', 'Want to lead the next round?'],
          ["Talking to Mom about Dad's checkup", 'The doctor said the knee is fine but suggests more walking.'],
        ],
        [ // d6
          ['Commute memo', "Today's focus: close out the voiceprint SDK review."],
          ['On-device architecture with Mike', 'We could factor voiceprint into a standalone lib.'],
          ['Voiceprint module abstraction-layer review', 'The abstraction layer needs versioning.'],
          ['Lunch with Jenny on product pace', "Our pace can't follow the money."],
          ['Hardware supplier comparison with Alex', 'S-07 costs 15% more but is more stable.'],
          ['Night writing · tool-ness', "A good tool disappears — it isn't loudly present."],
        ],
        [ // d7
          ['Commute together with my wife', 'I want to take my parents out for a meal this weekend.'],
          ['Interview · senior engineer', "What's the most complex system you've built?"],
          ['Business call with David', 'The S-03 mold fee needs 80k paid upfront.'],
          ['Key-decision sync', 'In Q3 we ship the hardware + watch app.'],
          ['Call with Sis about family', 'Niuniu is coming over to play this weekend.'],
          ['Evening walk with my wife', 'Closed out a few things this week; the pace feels steadier.'],
        ],
        [ // d8
          ['Morning monologue', 'Mr. Wang wants the final pricing from me today.'],
          ['Final overseas-pricing review', 'Three tiers + education discount + team plan.'],
          ['Lunch with Lily on agents', 'An agent should be always-on, not summoned.'],
          ['Call with K about weekend cycling', 'Saturday, the Huangshan route, the usual spot.'],
          ['Memory Palace prototype review', 'The fractal prototype is up and running.'],
          ['Late-night reading · Tao Te Ching', 'The highest good is like water.'],
        ],
        [ // d9
          ['Morning commute', 'Sarah is coming to the office today.'],
          ['Client meeting · Sarah at the office', 'Want to lead the next round?'],
          ['Lunch continuing with Sarah', 'I want to hear your thesis on the North American market.'],
          ['Call with Mom', "I've arranged it with your auntie — we'll take Dad to the hospital next weekend."],
          ['30-min strength at the gym', 'Pushed squats up to 80kg today.'],
          ['Night monologue · antifragile', "It's not withstanding stress — it's benefiting from volatility."],
        ],
        [ // d10
          ['Morning commute', 'Today I need to brief the team on the Sarah situation.'],
          ['Standup · Sarah follow-up', 'Sarah wants to lead — should we hold first?'],
          ['Business sync with David · S-03 pace', "Let's have S-03 come on-site Monday."],
          ['Lunch + growth with Chen', 'North American growth comes from referrals, not ads.'],
          ["Reviewing the week's key decisions", 'Closed three things this week: pricing / S-03 / Sarah.'],
          ['Night write-up', 'I was in better shape this week than last; the main line is clear.'],
        ],
      ];
      // 中文名 → 英文（latin 名不入表、保留原样）。事件说话人是字符串，靠此表生成 speaker_en。
      const NAME_EN = {
        '王总': 'Mr. Wang', '妈妈': 'Mom', '爸爸': 'Dad', '阿姨': 'Auntie', '大姐': 'Sis',
        '小宁': 'Ning', '阿宁': 'Aning', '大鹏': 'Dapeng', '思齐': 'Siqi', '小赵': 'Zhao',
        '老周': 'Zhou', '小敏': 'Min', '老K': 'K', '田中': 'Tanaka',
      };
      // 日文平行文案 [title_ja, quote_ja]，与 days 同结构同索引；resolver 在 ja 模式覆盖 title/quote。
      const daysJa = [
        [ // d1
          ['通勤中のボイスメモ', '今日の肝心は S-03 を固めること。'],
          ['David とサプライヤー確認の電話', 'サプライヤーと詰めて、だいたいこの数字。'],
          ['ハードウェア SDK 評価会', '作っているのはモバイルバッテリーじゃない、最も身近な秘書だ。'],
          ['昼食で遅延対策を議論', '心配なのは今回の遅延じゃなく、この先三年動かせないこと。'],
          ['王さんとオンラインで価格すり合わせ', '9.99 は印象が柔らかいけど、LTV が合わない。'],
          ['母との電話', 'お父さん、最近また膝の調子が悪くて。'],
          ['日本代理店との S-03 展開の商談', '日本の初回展開は代理店経由、価格は 19,800 円で設定。'],
          ['田中さんと日本ローンチ時期の相談', '桜の時期の前にローンチできればベスト、間に合えば一版出そう。'],
        ],
        [ // d2
          ['早朝の思考', 'メモリーパレスの核心は抽象レイヤー。'],
          ['Mike と進捗確認の電話', '声紋の遅延は 80ms 以内に抑えられる。'],
          ['プロダクト週次会議', 'MVP はリスニング + 検索 + リコールだけ。'],
          ['昼食で Jenny と採用の話', 'エンジニアは少し高めの基準で選ぶ。'],
          ['メモリーパレス UI 第二回', 'フラクタルの方向が一番しっくりくる。'],
          ['夜に『反脆弱性』を読む', '反脆弱性は強靭さじゃない、変動から利益を得ること。'],
          ['Alex と深夜の国際電話で金型の節目を確定', '金型費は 8 万で進める。来週月曜までに節目表を送って。'],   // 批 834:跨天样例
        ],
        [ // d3
          ['通勤中の独白', '今日は Alex との契約の詳細を整理しないと。'],
          ['Alex と金型費用を決める電話', 'うちの ASR の後に pre-buffer を挟める。'],
          ['チーム週次 · Q3 OKR の分解', '今回 OKR は二つ削らないと。'],
          ['コーヒーコーナーの雑談', '今年の agent の波は二年前の GPT-3 に似ている。'],
          ['投資家 John との電話', 'East Coast traction matters.'],
          ['叔母と介護の相談電話', '親のことは、あなたのお母さんと少し分担するよ。'],
        ],
        [ // d4
          ['通勤中にポッドキャスト', '今回のテーマは AI エージェントの記憶問題。'],
          ['Kickstarter 準備会', 'ハードは 5 月中旬納品、クラファンは 6 月公開。'],
          ['王さんと価格心理の話', '19.99 + 49 + 99 の三段階を提案。'],
          ['プロダクト UI レビュー', 'フラクタルのインタラクションが一番「広がる感じ」がある。'],
          ['ジムで 30 分の有酸素', '今日はペースが先週より 10 秒安定した。'],
          ['妻と一日のことを話す', '王さんが今日 19.99 に決めたけど、まだ少し迷いがある。'],
        ],
        [ // d5
          ['早朝に考えを整理', '今日は John のフィードバックを消化しないと。'],
          ['投資家 John との面談', '今回は 8M USD、post 50M を狙う。'],
          ['財務と企業価値の計算', 'バリュエーションには milestone の裏付けが要る。'],
          ['チームのコーヒーコーナー', 'agent 分野は投資 thesis のノイズが多すぎる。'],
          ['Sarah から follow-on の電話', 'Want to lead the next round?'],
          ['母と父の健診の話', '膝は大事ないけど、もっと歩くよう勧められた、と。'],
        ],
        [ // d6
          ['通勤メモ', '今日の本筋：声紋 SDK レビューを締める。'],
          ['Mike と端末側アーキテクチャの確認', 'voiceprint を独立 lib に切り出せる。'],
          ['声紋モジュール抽象レイヤーのレビュー', '抽象レイヤーにはバージョン管理が要る。'],
          ['昼食で Jenny とプロダクトのペース確認', 'ペースは資本に合わせちゃいけない。'],
          ['Alex とハードのサプライヤー比較', 'S-07 は 15% 高いけど安定性が上。'],
          ['夜に記事執筆 · 道具らしさ', '良い道具は消えるもので、存在感が強いものじゃない。'],
        ],
        [ // d7
          ['通勤中に妻と一緒', '今週末、両親を食事に連れて行きたい。'],
          ['採用面接 · シニアエンジニア', 'これまで作った中で一番複雑なシステムは？'],
          ['David と商務の電話', 'S-03 の金型費は 8 万を先払い。'],
          ['重要決定の同期会議', 'Q3 はハード + watch app を ship する。'],
          ['姉との家族の電話', 'ニウニウが今週末うちに遊びに来る。'],
          ['妻と散歩しながら今週の話', '今週いくつか片付けて、ペースが少し安定した気がする。'],
        ],
        [ // d8
          ['早朝の独白', '今日、王さんに価格の final 版を出さないと。'],
          ['海外価格 final レビュー', '三段階価格 + 教育割引 + チーム版。'],
          ['昼食で Lily と agent の話', 'agent は always-on であるべきで、呼ばれて起きるものじゃない。'],
          ['K さんと週末サイクリングの電話', '土曜、黄山ルート、いつもの場所。'],
          ['メモリーパレス prototype レビュー', 'フラクタルの prototype はもう動く。'],
          ['深夜に『道徳経』を読む', '上善は水の如し。'],
        ],
        [ // d9
          ['朝の通勤', '今日 Sarah がオフィスに来る。'],
          ['顧客対応 · Sarah オフィス', 'Want to lead the next round?'],
          ['昼食で Sarah と続き', '北米市場の thesis を聞かせてほしい。'],
          ['母との電話', '叔母さんと話がついた、来週末お父さんを病院に連れて行く。'],
          ['ジムで 30 分の筋トレ', 'スクワットを今日 80kg まで上げた。'],
          ['夜の独白 · 反脆弱性', '耐えることじゃなく、変動から利益を得ること。'],
        ],
        [ // d10
          ['朝の通勤', '今日はチームに Sarah の件を共有しないと。'],
          ['チームスタンドアップ · Sarah フォロー', 'Sarah が lead したい、まず hold すべきか。'],
          ['David と商務 · S-03 のペース', '来週月曜、S-03 に現場を見に来てもらう。'],
          ['昼食 + Chen と成長の話', '北米の成長は広告じゃなく referral 頼み。'],
          ['今週の重要決定を振り返り', '今週片付けた三件：価格 / S-03 / Sarah。'],
          ['夜に振り返りを書く', '今週は先週より調子が良く、本筋が明確。'],
        ],
      ];
      // 中文名 → 日文（latin 名不入表、保留原様）。
      const NAME_JA = {
        '王总': '王さん', '妈妈': '母', '爸爸': '父', '阿姨': '叔母', '大姐': '姉',
        '小宁': 'ニン', '阿宁': 'アニン', '大鹏': 'ダーポン', '思齐': 'スーチー', '小赵': 'チャオ',
        '老周': 'ジョウ', '小敏': 'ミン', '老K': 'K', '田中': '田中さん',
      };
      const today = [];                                                  // d1 (今天)
      const past  = {};                                                  // d2..d10 → past['4-29']..['4-21']
      for (let d = 0; d < days.length; d++) {
        const day = days[d];
        const dayEn = daysEn[d] || [];
        const dayJa = daysJa[d] || [];
        const date = new Date(_MOCK_TODAY.getTime() - d * 86400000);    // d=0 → 4-30, d=1 → 4-29, ...
        const bucket = d === 0 ? today : (past[_pastKey(date)] = []);
        for (let i = 0; i < day.length; i++) {
          const [timeRange, durMin, type, title, quote, mainSpeaker, additional] = day[i];
          const [title_en, quote_en] = dayEn[i] || [];              // 英文平行文案，缺则 undefined → resolver 跳过、留中文
          const [title_ja, quote_ja] = dayJa[i] || [];              // 日文平行文案
          const sps = type === 'learning' ? ['Sarah'] : ['Sarah', ...additional];
          const dur = durMin >= 60
            ? (durMin % 60 === 0 ? (durMin / 60) + 'h' : Math.floor(durMin/60) + 'h ' + (durMin % 60) + 'm')
            : durMin + ' min';
          bucket.push({
            id: 'e-d' + (d + 1) + '-' + (i + 1),
            timeRange,
            durMin,
            duration: dur,
            type,
            title,
            quote,
            title_en,
            quote_en,
            title_ja,
            quote_ja,
            speaker: mainSpeaker,
            speakers: sps,
            speaker_en: NAME_EN[mainSpeaker] || mainSpeaker,        // 说话人英文名（latin 名原样）
            speakers_en: sps.map(function(n) { return NAME_EN[n] || n; }),
            speaker_ja: NAME_JA[mainSpeaker] || mainSpeaker,        // 说话人日文名（latin 名原样）
            speakers_ja: sps.map(function(n) { return NAME_JA[n] || n; }),
            totalPeople: sps.length,
          });
        }
      }
      // 概览排版示例：完整梗概独立于卡片摘录/转录用的 quote，中文自然换行约 6–7 行。
      today.find(e => e.id === 'e-d1-2').overview = {
        zh: '与 David 对齐了 S-03 的报价和开模费分摊方案：首批单价 42 美元，已含模具摊销，账期为 60 天；第二批放量后争取降到 36 美元。供应商希望先看到 Kickstarter 众筹达成情况，再重谈量价条件。当前先按首批报价推进样品准备，由 David 补齐成本明细与付款节点，下次同步确认订单数量和出样时间。',
        en: 'Reviewed S-03 pricing and tooling cost allocation with David. The first batch is $42 per unit, including tooling amortization, with 60-day payment terms. The target for a larger second batch is $36. The supplier wants to see Kickstarter results before renegotiating volume pricing. Sample preparation will proceed at the initial price; David will provide the cost breakdown and payment milestones before the next check-in on order volume and sample delivery.',
        ja: 'David と S-03 の見積もりと金型費の分担を確認。初回は金型費の償却込みで単価 42 ドル、支払期限は 60 日。増産する第 2 ロットでは 36 ドルを目指す。サプライヤーは Kickstarter の達成状況を確認したうえで数量別価格を再交渉したい意向。まずは初回価格でサンプル準備を進め、David が費用明細と支払い日程を整理する。次回は発注数量とサンプル納期を確認する。',
      };
      _built = { today, past };                                          // 暴露给 tlPastEventsDB 引用
      return today;
    })(),
    /* 话题下线：topic 实体已全量移除，本表只作为 PALACE（记忆宫殿，#viewMPalace）
       的节点数据源保留 —— MH._initPalace 读 id + title 造节点。原有的 categoryIds /
       persons / recordings / mentionCount / lastMentioned / firstSeen 关系模型随
       实体一并移除，消费方已清零。与稿内内置表（phone-tabs-layout.html）同口径。 */
    topicsAllDB: [
      { id: 's03', title: '硬件 S-03 评估' },
      { id: 'voiceprint-sdk', title: '声纹 SDK 延迟' },
      { id: 'palace-ui', title: '记忆宫殿 UI 方向' },
      { id: 'pricing-overseas', title: '出海定价心智' },
      { id: 'kickstarter', title: 'Kickstarter 出海节奏' },
      { id: 'ai-tools', title: 'AI agent 与产品节奏' },
      { id: 'team-recruit', title: '团队招聘标准' },
      { id: 'investor-marc', title: '投资人 John / Sarah 沟通' },
      { id: 'product-pace', title: 'Q3 OKR 与产品节奏' },
      { id: 'family-care', title: '父亲健康年检' },
      { id: 'tool-reflection', title: '关于"工具感"的反思' },
      { id: 'reading-bs', title: '阅读 · 黑天鹅 / 反脆弱' },
      { id: 'health', title: '体检与健身计划' },
      { id: 'hemory-naming', title: '产品命名 Hemory 由来' },
      { id: 'data-privacy', title: '数据合规与隐私' },
    ],
    peopleAllDB: [
      // self
      { initial: 'S', name: 'Sarah', role: 'self', tagKey: 'person.tag.owner', isMe: true,
        snippet: '本周想把硬件 S-03 的事 close 掉，定价 final 也要敲定。',
        snippet_en: 'This week I want to close out S-03 and lock the final pricing.',
        snippet_ja: '今週は S-03 を close して、価格の final も固めたい。', conv: 168, segs: 720, lastKey: 'time.now' },
      // 核心团队 10
      { initial: 'D', name: 'David', role: 'team', tagKey: 'person.tag.hardware',
        snippet: '我跟供应商谈下来差不多就这个数。',
        snippet_en: 'This is roughly the number I landed on with the supplier.',
        snippet_ja: 'サプライヤーと詰めて、だいたいこの数字。', conv: 54, segs: 240, lastKey: 'time.h2' },
      { initial: 'M', name: 'Mike', role: 'team', tagKey: 'person.tag.sdk',
        snippet: '声纹延迟我们能压到 80ms 内。',
        snippet_en: 'We can get voiceprint latency under 80ms.',
        snippet_ja: '声紋の遅延は 80ms 以内に抑えられる。', conv: 42, segs: 188, lastKey: 'time.yesterday' },
      { initial: 'J', name: 'Jenny', role: 'team', tagKey: 'person.tag.product',
        snippet: '用户更需要的是节奏感，不是功能堆叠。',
        snippet_en: 'Users need a sense of pace, not a pile of features.',
        snippet_ja: 'ユーザーに必要なのはペース感で、機能の積み重ねじゃない。', conv: 38, segs: 168, lastKey: 'time.h2' },
      { initial: '林', initial_en: 'L', initial_ja: 'リ', name: 'Lily', role: 'team', tagKey: 'person.tag.engineering',
        snippet: 'AI agent 这领域今年迭代太快。',
        snippet_en: 'The AI agent space is iterating too fast this year.',
        snippet_ja: 'AI agent の分野は今年の反復が速すぎる。', conv: 18, segs: 78, lastKey: 'time.dayBefore' },
      { initial: '宁2', initial_en: 'A', initial_ja: 'ア', name: '阿宁', name_en: 'Aning', name_ja: 'アニン', role: 'team', tagKey: 'person.tag.design',
        snippet: '分形那个交互最有"展开感"。',
        snippet_en: 'The fractal interaction has the strongest sense of "unfolding."',
        snippet_ja: 'フラクタルのインタラクションが一番「広がる感じ」がある。', conv: 14, segs: 56, lastKey: 'time.yesterday' },
      { initial: 'C', name: 'Chen', role: 'team', tagKey: 'person.tag.growth',
        snippet: '北美增长靠的是 referral 不是广告。',
        snippet_en: 'North American growth comes from referrals, not ads.',
        snippet_ja: '北米の成長は広告じゃなく referral 頼み。', conv: 8, segs: 32, lastKey: 'time.h2' },
      { initial: '鹏', initial_en: 'D', initial_ja: 'ダ', name: '大鹏', name_en: 'Dapeng', name_ja: 'ダーポン', role: 'team', tagKey: 'person.tag.ops',
        snippet: 'Kickstarter 节奏我可以接管运营。',
        snippet_en: 'I can take over ops for the Kickstarter cadence.',
        snippet_ja: 'Kickstarter のペースは運営を引き継げる。', conv: 10, segs: 42, lastKey: 'time.h2' },
      { initial: '思', initial_en: 'S', initial_ja: 'ス', name: '思齐', name_en: 'Siqi', name_ja: 'スーチー', role: 'team', tagKey: 'person.tag.ai',
        snippet: '抽象层得有版本化能力。',
        snippet_en: 'The abstraction layer needs versioning.',
        snippet_ja: '抽象レイヤーにはバージョン管理が要る。', conv: 9, segs: 36, lastKey: 'time.d4' },
      { initial: '赵', initial_en: 'Z', initial_ja: 'チ', name: '小赵', name_en: 'Zhao', name_ja: 'チャオ', role: 'team', tagKey: 'person.tag.backend',
        snippet: 'voiceprint 抽成独立 lib 我赞成。',
        snippet_en: "I'm for factoring voiceprint into a standalone lib.",
        snippet_ja: 'voiceprint を独立 lib に切り出すの賛成。', conv: 6, segs: 24, lastKey: 'time.d4' },
      { initial: '周', initial_en: 'Z', initial_ja: 'ジ', name: '老周', name_en: 'Zhou', name_ja: 'ジョウ', role: 'team', tagKey: 'person.tag.devops',
        snippet: '估值得有 milestone 支撑。',
        snippet_en: 'The valuation needs milestones to back it up.',
        snippet_ja: 'バリュエーションには milestone の裏付けが要る。', conv: 5, segs: 18, lastKey: 'time.d4' },
      // 跨部门 2
      { initial: '王', initial_en: 'W', initial_ja: '王', name: '王总', name_en: 'Mr. Wang', name_ja: '王さん', role: 'client', tagKey: 'person.tag.bizdev',
        snippet: '9.99 心智更柔，但 LTV 算不过来。',
        snippet_en: "9.99 feels softer, but the LTV doesn't add up.",
        snippet_ja: '9.99 は印象が柔らかいけど、LTV が合わない。', conv: 6, segs: 24, lastKey: 'time.h2' },
      { initial: '田', initial_en: 'T', initial_ja: '田', name: '田中', name_en: 'Tanaka', name_ja: '田中さん', role: 'client', tagKey: 'person.tag.bizdev',
        snippet: '樱花季前上线最好，赶得上就冲一版。',
        snippet_en: "Best to launch before cherry-blossom season — push a build if we can make it.",
        snippet_ja: '桜の時期の前にローンチできればベスト、間に合えば一版出そう。', conv: 2, segs: 8, lastKey: 'time.h2' },
      { initial: '敏', initial_en: 'M', initial_ja: 'ミ', name: '小敏', name_en: 'Min', name_ja: 'ミン', role: 'client', tagKey: 'person.tag.hr',
        snippet: '工程师 candidate pipeline 我这周补了 5 个。',
        snippet_en: 'I added 5 engineer candidates to the pipeline this week.',
        snippet_ja: '今週エンジニア候補を 5 人 pipeline に追加した。', conv: 4, segs: 16, lastKey: 'time.dayBefore' },
      // 投资 / 客户 2
      { initial: 'J',name: 'John', role: 'client', tagKey: 'person.tag.investor',
        snippet: 'East Coast traction matters more than total downloads.',
        snippet_ja: 'East Coast の traction は総ダウンロード数より重要。', conv: 8, segs: 32, lastKey: 'time.d4' },
      { initial: 'S', name: 'Sarah', role: 'client', tagKey: 'person.tag.investor',
        snippet: 'Want to lead the next round?',
        snippet_ja: '次のラウンドを lead したい？', conv: 6, segs: 22, lastKey: 'time.dayBefore' },
      // 供应商 1
      { initial: '陈', initial_en: 'A', initial_ja: 'ア', name: 'Alex', role: 'client', tagKey: 'person.tag.supplier',
        snippet: '可以接进我们 ASR 之后做一个 pre-buffer。',
        snippet_en: 'We can add a pre-buffer after our ASR.',
        snippet_ja: 'うちの ASR の後に pre-buffer を挟める。', conv: 7, segs: 28, lastKey: 'time.d4' },
      // 家人 5
      { initial: '妈', initial_en: 'M', initial_ja: '母', name: '妈妈', name_en: 'Mom', name_ja: '母', role: 'family', tagKey: 'person.tag.family',
        snippet: '我跟你阿姨说好了，下周末陪爸爸去医院。',
        snippet_en: "I've arranged with your auntie — we'll take Dad to the hospital next weekend.",
        snippet_ja: '叔母さんと話がついた、来週末お父さんを病院に連れて行く。', conv: 14, segs: 56, lastKey: 'time.d4' },
      { initial: '宁', initial_en: 'N', initial_ja: 'ニ', name: '小宁', name_en: 'Ning', name_ja: 'ニン', role: 'family', tagKey: 'person.tag.family',
        snippet: '王总今天定了 19.99，我心里还是有点犹豫。',
        snippet_en: "Mr. Wang settled on 19.99 today, but I'm still a bit unsure.",
        snippet_ja: '王さんが今日 19.99 に決めたけど、まだ少し迷いがある。', conv: 12, segs: 48, lastKey: 'time.d4' },
      { initial: '姨', initial_en: 'A', initial_ja: '叔', name: '阿姨', name_en: 'Auntie', name_ja: '叔母', role: 'family', tagKey: 'person.tag.family',
        snippet: '老人这边的节奏我跟你妈分担一点。',
        snippet_en: "I'll share the load of caring for the elders with your mom.",
        snippet_ja: '親のことは、あなたのお母さんと少し分担するよ。', conv: 5, segs: 18, lastKey: 'time.dayBefore' },
      { initial: '姐', initial_en: 'S', initial_ja: '姉', name: '大姐', name_en: 'Sis', name_ja: '姉', role: 'family', tagKey: 'person.tag.family',
        snippet: '妞妞这周末来我家玩。',
        snippet_en: 'Niuniu is coming over to play this weekend.',
        snippet_ja: 'ニウニウが今週末うちに遊びに来る。', conv: 4, segs: 16, lastKey: 'time.dayBefore' },
      // 朋友 1
      { initial: 'K', name: '老K', name_en: 'K', name_ja: 'K', role: 'other', tagKey: 'person.tag.friend',
        snippet: '周六黄山线，老地方。',
        snippet_en: 'Saturday, the Huangshan route, the usual spot.',
        snippet_ja: '土曜、黄山ルート、いつもの場所。', conv: 3, segs: 8, lastKey: 'time.dayBefore' },
    ],
    artifactsDBM: [],
    // 详情整理演示内容：按稳定 Activity id 关联，覆盖今日八条活动；结论与待确认项分开。
    activityNotesDB: {
      "e-d1-1": {
        "body": "今天优先确定 S-03 的推进方向，同时把定价和交付周期拆成两项需要核对的数据。当前倾向是继续按 19.99 测算，但还没有完成最终定价决策。\n\n讨论要点\n• 王总认为 9.99 更容易被接受；Sarah 担心这个价格覆盖不了长期服务成本，LTV 需要重新核算。\n• 硬件提前期希望压到 7 天。这是谈判目标，还不是供应商承诺，不能直接写进交付排期。\n• S-03 的供应商评估需要尽快推进，先把需要拍板的问题列进会议议程。\n\n待办\n• Sarah：到公司后发送 S-03 评估会议程，明确价格、样品周期和 SDK 接入三个讨论点。\n• David：再与供应商谈一轮提前期，带回可承诺的交付时间。\n• 补算 9.99 与 19.99 两档的 LTV，结果出来后再定价格；本段没有指定核算负责人和截止时间。\n\n待确认\n供应商能否做到 7 天、两档价格的实际成本，都还没有答案。途中混入的导航提示不属于待办，也不计入会议参与人。",
        "body_en": "The priority is to decide how to proceed with S-03, while separating pricing and lead time into two questions that need evidence. Sarah currently leans toward 19.99, but the final price has not been approved.\n\nDiscussion\n• Mr. Wang sees 9.99 as easier to accept. Sarah is concerned that it will not cover long-term service costs; LTV needs another calculation.\n• A seven-day hardware lead time is a negotiation target, not a supplier commitment. It cannot yet be used as the delivery schedule.\n• The S-03 review should focus on the decisions that are holding up progress.\n\nFollow-ups\n• Sarah: send the S-03 review agenda after arriving at the office, covering price, samples and SDK integration.\n• David: negotiate lead time again and return with a delivery date the supplier can commit to.\n• Compare LTV at 9.99 and 19.99 before choosing a price. No owner or deadline was assigned for this calculation.\n\nOpen questions\nThe seven-day target and the cost assumptions behind both prices remain unconfirmed. Navigation prompts heard during the commute are not follow-ups or meeting participants.",
        "body_ja": "今日は S-03 の進め方を決めることを優先し、価格と納期はそれぞれデータで確認する。Sarah は 19.99 を軸に考えているが、最終価格を決定したわけではない。\n\n話したこと\n• 王さんは 9.99 の方が受け入れられやすいと考えている。Sarah は継続的なサービス費用を賄えるかを懸念しており、LTV の再計算が必要。\n• ハードウェアのリードタイムを 7 日に短縮したい。ただし交渉目標であり、サプライヤーの確約ではないため、納品計画にはまだ反映できない。\n• S-03 評価会では、判断が必要な論点を先に整理する。\n\n次のアクション\n• Sarah：出社後に S-03 評価会の議題を送る。価格、サンプル納期、SDK 統合を取り上げる。\n• David：納期を再交渉し、サプライヤーが約束できる日程を確認する。\n• 9.99 と 19.99 の LTV を比較してから価格を決める。計算の担当者と期限は、この場では指定されていない。\n\n未確認事項\n7 日で納品できるか、両価格のコスト前提が妥当かは未確認。移動中に入ったナビ音声は、アクションや会議参加者には含めない。"
      },
      "e-d1-2": {
        "body": "David 已与供应商谈到样品、单价和开模费的初步条件。下一步可以准备 SDK 联调，但第二批降价和开模风险条款仍要写进协议后才算落实。\n\n已谈到的条件\n• 当前单价为 $42，包含模具摊销；量起来后，第二批有机会降到 $36，并非无条件报价。\n• 账期争取到 60 天。供应商要求先看到 Kickstarter 达成情况，再谈量价条件。\n• 首批计划拿 8 台样品用于联调，目标是下周一到位。\n• 开模费约 ¥48,000，提出按 6:4 分摊，我方承担六成。\n\n结论与待办\n• Sarah 接受分摊方向，但要求补充质量不达标时的责任和后续费用安排。\n• David 负责让供应商补充协议，并再次确认样品到货时间。\n• 收到样品后启动 SDK 联调；联调负责人和完整测试排期仍需安排。\n\n待确认\n第二批达到什么采购量才能降价、质量验收标准如何写，以及延迟到样的处理方式，本次电话没有定下来。",
        "body_en": "David has negotiated preliminary terms for samples, unit pricing and tooling. SDK integration can be prepared, but the second-batch discount and tooling risk allocation still need to be captured in the agreement.\n\nTerms discussed\n• The current unit price is $42, including tooling amortization. A second batch may reach $36 at higher volume; this is not an unconditional offer.\n• Payment terms are 60 days. The supplier wants to see Kickstarter results before reopening volume pricing.\n• Eight samples are planned for integration testing, targeting next Monday.\n• Tooling is approximately ¥48,000, with a proposed 60:40 split; our side pays 60%.\n\nDecisions and follow-ups\n• Sarah accepts the split in principle, subject to terms covering failed quality checks and subsequent costs.\n• David will obtain an addendum and reconfirm sample delivery.\n• Start SDK integration when samples arrive. The test owner and full schedule still need to be assigned.\n\nOpen questions\nThe volume required for the discount, quality acceptance criteria and the response to late samples were not settled on this call.",
        "body_ja": "David はサンプル、単価、金型費の暫定条件を交渉した。SDK 統合の準備は進められるが、第 2 ロットの値引きと金型のリスク分担は、契約に明記して初めて確定となる。\n\n確認した条件\n• 現在の単価は金型償却込みで $42。数量が増えれば第 2 ロットは $36 まで下がる可能性があるが、無条件の見積もりではない。\n• 支払いサイトは 60 日。数量別価格の再交渉には Kickstarter の実績確認が必要。\n• 統合テスト用に 8 台を用意し、来週月曜の到着を目指す。\n• 金型費は約 ¥48,000、6:4 の分担案で、こちらが 6 割を負担する。\n\n決定と次のアクション\n• Sarah は分担の方向に同意。ただし品質不合格時の責任と追加費用を契約に盛り込む。\n• David が追加合意書を依頼し、サンプル到着日を再確認する。\n• 到着後に SDK 統合を始める。テスト担当者と詳細日程は別途調整する。\n\n未確認事項\n値引きに必要な数量、品質の合格基準、サンプルが遅れた場合の対応は、この電話では決まっていない。"
      },
      "e-d1-3": {
        "body": "会议决定优先推进端侧异步 pipeline，以 80ms 为验证目标；不继续把约 200ms 的外挂方案当作最终路径。这个决定确定了技术方向，并不意味着真机性能、内存占用和量产排期已经验证通过。\n\n讨论要点\n• Mike 认为外挂方案的延迟已接近优化下限。要把响应压到 80ms，需要把处理链路改成异步，并为音频与识别结果保留缓冲。\n• 异步化预计增加约 40MB 端侧内存。会上判断功耗影响不明显，但没有展开实测数据，也没有确认长时间运行时的内存峰值。\n• David 提醒开模窗口已经很紧：这周不定方向，硬件排期可能顺延一周。供应商需要明确的接入方案，才能安排样品和后续联调。\n• 关于麦克风阵列和 ASR 后增加 pre-buffer 的提议，会上没有形成最终选型。需要一起检查采样、缓冲和处理链路对总延迟的影响，避免只优化其中一段。\n\n已确认的结论\nSarah 同意沿 80ms 的方向继续推进，并在当天把决定同步给 David。端侧多用内存是当前可以接受的取舍，但仍以真机测试为依据，不能把估算值直接当成验收结果。\n\n待办\n• Mike：下周完成一次 80ms 目标的真机测试，带回延迟和端侧内存数据；具体日期待确认。\n• Sarah：当天回复 David，说明采用异步方案，并把尚待验证的性能条件一并同步。\n• David：按当前方向与供应商核对样品和开模排期，确认改动会不会影响交付窗口。\n\n待确认\n40MB 是平均增量还是峰值、测试覆盖哪些硬件与使用场景、pre-buffer 放在哪一段，以及麦克风阵列最终选型，都还需要补充结果。会上未明确这些事项各自的验收标准，不应作为已完成决议。",
        "body_en": "The team chose an on-device asynchronous pipeline, with 80ms as the validation target. The roughly 200ms bolt-on approach is no longer the intended final path. This establishes a technical direction; it does not mean device performance, memory use or production timing has passed validation.\n\nDiscussion\n• Mike sees little remaining room to reduce latency in the bolt-on design. Reaching 80ms requires asynchronous processing and buffering for audio and recognition results.\n• The change is expected to add about 40MB of device memory. Power impact was described as minor, but no measurements or long-running peak-memory data were reviewed.\n• David warned that the tooling window is tight. A decision slipping beyond this week could move hardware scheduling by a week. The supplier needs a clear integration approach to plan samples and testing.\n• Microphone-array selection and a proposed pre-buffer after ASR were not finalized. Sampling, buffering and processing need to be evaluated together so that improving one stage does not hide latency elsewhere.\n\nDecision\nSarah agreed to proceed toward 80ms and update David that day. The extra memory is an acceptable provisional trade-off, subject to device testing. Estimates must not be treated as acceptance results.\n\nFollow-ups\n• Mike: run a device test against the 80ms target next week and return latency and memory measurements. The exact date is still open.\n• Sarah: tell David the decision that day, including the performance conditions still awaiting validation.\n• David: check sample and tooling schedules with the supplier and confirm any impact on the delivery window.\n\nOpen questions\nIs 40MB an average increase or a peak? Which hardware and usage scenarios will be tested? Where should the pre-buffer sit, and which microphone array will be used? Acceptance criteria were not agreed for these items, so they remain open.",
        "body_ja": "端末側の非同期 pipeline を優先し、80ms を検証目標として進める方針になった。約 200ms の外付け方式を最終案にはしない。ただし、技術方針を決めた段階であり、実機性能、メモリ使用量、量産日程の検証が完了したわけではない。\n\n議論の要点\n• Mike は外付け方式の遅延改善余地は小さいと判断。80ms を目指すには処理を非同期化し、音声と認識結果をバッファで扱う必要がある。\n• 端末側のメモリは約 40MB 増える見込み。消費電力への影響は小さいとの説明だったが、実測値や長時間動作時のピーク使用量は確認していない。\n• David は金型の着手時期が迫っていると指摘。今週中に方針が決まらなければ、ハードウェア日程が 1 週間遅れる可能性がある。サプライヤーがサンプルと統合テストを組むには、接続方式の確定が必要。\n• マイクアレイの選定と ASR 後への pre-buffer 追加は未決定。サンプリング、バッファ、処理全体を確認し、一部分だけの改善で総遅延を見誤らないようにする。\n\n決まったこと\nSarah は 80ms を目指す方向に同意し、当日中に David へ伝える。メモリ増加は暫定的に受け入れるが、実機テストを判断基準とする。見積もり値を合格結果として扱わない。\n\n次のアクション\n• Mike：来週、80ms を目標とした実機テストを行い、遅延とメモリ使用量を報告する。具体的な日は未定。\n• Sarah：当日中に非同期方式の採用方針と、未検証の性能条件を David に伝える。\n• David：サプライヤーとサンプル・金型日程を照合し、納品時期への影響を確認する。\n\n未確認事項\n40MB は平均増分かピークか。対象機種と利用場面、pre-buffer の位置、最終的なマイクアレイはどうするか。これらの合格基準は会議で決まっておらず、引き続き確認が必要。"
      },
      "e-d1-4": {
        "body": "午餐继续讨论上午的延迟方案。Mike 更担心长期被某个 SDK 绑定，而不是只解决眼前的 200ms：这次接入方式应为未来三年的算法替换留出空间。\n\n讨论要点\n• 如果业务代码直接依赖供应商接口，以后替换识别模块可能牵动整条链路。\n• 建议在业务与 SDK 之间增加可替换的抽象层，先接当前方案，也能逐步切换到自有实现。\n• 同行曾因外挂模块难以替换而重做链路，这被作为风险提醒；并非已经完成的内部评估。\n\n结论与待办\nMike 下周提供一版模块抽象层草稿，说明输入输出、替换边界和兼容方式。Sarah 在草稿出来后安排评审，先确认模块能独立替换，再展开完整迁移计划。\n\n待确认\n此次没有决定具体接口、热切换方式或迁移日期。是否需要兼容旧数据、替换时如何回退，也要在设计评审中补齐。",
        "body_en": "Lunch continued the morning's latency discussion. Mike is more concerned about being tied to one SDK over the next three years than about solving the current 200ms alone. The integration should leave room to replace the algorithm later.\n\nDiscussion\n• Direct dependencies on supplier APIs could force changes across the pipeline when the recognition module is replaced.\n• Introduce a replaceable abstraction between business logic and the SDK. It should support today's supplier and a later in-house implementation.\n• Another team's costly rebuild was raised as a warning, not as a completed internal assessment.\n\nDecision and follow-ups\nMike will draft the abstraction next week, covering inputs, outputs, replacement boundaries and compatibility. Sarah will arrange a review once it is ready. Confirm independent replaceability before planning a full migration.\n\nOpen questions\nInterfaces, hot-swapping and migration dates were not decided. Compatibility with old data and rollback behavior also need to be covered in the design review.",
        "body_ja": "昼食では午前の遅延案を引き続き議論した。Mike が懸念しているのは現在の 200ms だけでなく、今後 3 年間、特定の SDK に縛られること。将来アルゴリズムを置き換えられる接続方式にする。\n\n話したこと\n• 業務コードがサプライヤーの API に直接依存すると、認識モジュールの交換で処理全体に影響する。\n• 業務と SDK の間に交換可能な抽象層を置く。現行方式を接続しながら、後で自社実装に移れるようにする。\n• 他社が外付けモジュールを交換できず作り直した例は、リスクの参考として挙げられた。社内評価が済んだという意味ではない。\n\n決定と次のアクション\nMike が来週、入出力、交換範囲、互換性を含む抽象層の草案を作る。Sarah は草案ができてからレビューを設定する。まず独立して交換できることを確認し、その後に移行計画を詰める。\n\n未確認事項\n具体的なインターフェース、ホットスワップ方式、移行日は未決定。既存データとの互換性とロールバックも設計レビューで補う。"
      },
      "e-d1-5": {
        "body": "这次对齐的重点是价格能否支持长期服务，而不只是首购门槛。9.99 虽然更容易被接受，但当前 LTV 测算支撑不足，团队倾向用 19.99 作为入门档继续评估。\n\n讨论要点\n• 王总提出 19.99、49、99 三档方向，希望覆盖不同使用深度。\n• Jenny 需要把各档权益与成本拆开，避免高频用户集中消耗在入门档。\n• 价格数字与对外承诺要一起核对，不能只改价目表、不明确使用边界。\n\n后续动作\n整理三档权益和成本假设，补齐每档的 LTV 测算，再形成对外版本。9.99 暂不作为当前主推方案；是否保留试用或促销用途，本次没有拍板。\n\n待确认\n各档用量边界、折扣策略和正式生效时间尚未确定。会话没有给出全部任务的负责人和截止日期，需在后续评审中落实。",
        "body_en": "The pricing discussion focused on sustaining the service, not only reducing the initial purchase barrier. Although 9.99 feels easier to accept, current LTV assumptions do not support it. The team leans toward evaluating 19.99 as the entry tier.\n\nDiscussion\n• Mr. Wang proposed tiers at 19.99, 49 and 99 for different usage levels.\n• Jenny needs to separate benefits from costs so that heavy usage is not concentrated in the entry tier.\n• Prices and customer promises need to be checked together; changing the price list without usage boundaries would leave the offer unclear.\n\nFollow-ups\nDocument tier benefits and cost assumptions, then calculate LTV for each before preparing the external offer. 9.99 is not the current lead proposal. Its possible use for a trial or promotion was not decided.\n\nOpen questions\nUsage limits, discounts and the effective date remain open. Owners and deadlines were not assigned for every task and need to be settled in the next review.",
        "body_ja": "価格の議論では、初回購入のハードルだけでなく、継続的にサービスを提供できるかを重視した。9.99 は受け入れられやすい一方、現在の LTV 前提では成立しにくいため、入門価格を 19.99 として検討する方向。\n\n話したこと\n• 王さんは利用の深さに応じて 19.99、49、99 の 3 段階を提案。\n• Jenny は各プランの内容とコストを分けて整理し、入門プランに高頻度利用が集中しないか確認する。\n• 価格と顧客への約束を合わせて確認する。利用範囲を決めず、価格表だけを変えない。\n\n次のアクション\n3 プランの内容とコスト前提を整理し、各 LTV を計算してから対外案を作る。9.99 は現在の主案にはしないが、試用やキャンペーンで残すかは未決定。\n\n未確認事項\n各プランの利用上限、割引方針、開始日はまだ決まっていない。全作業の担当者と期限も指定されておらず、次のレビューで確定する。"
      },
      "e-d1-6": {
        "body": "妈妈在电话里提到爸爸最近膝盖又不舒服。这次主要是同步近况，需要后续把具体情况问清楚；会话没有给出诊断或处理方案。\n\n记下的信息\n• 不舒服是近期再次出现的，但持续时间和对日常活动的影响没有说清。\n• 目前还不知道爸爸是否已经安排就诊，也没有确认检查结果。\n\n后续可确认\n再和爸妈联系，了解症状近况及是否需要帮忙安排时间。如果已有预约，可以问清日期，再决定是否陪同。此次没有约定具体回电或出行时间。\n\n暂不作结论\n不能从这段电话判断原因，也不能把“帮忙安排”写成已经完成的事情。后续有新信息时再补充记录。",
        "body_en": "Mom mentioned that Dad's knee has been bothering him again. The call mainly shared a family update. More details need to be confirmed; no diagnosis or treatment plan was discussed.\n\nInformation captured\n• The discomfort has returned recently, but its duration and effect on daily activities were not explained.\n• It is unclear whether Dad has scheduled a visit or has any examination results.\n\nPossible follow-up\nCheck in with them about how he is doing and whether they need help arranging time. If an appointment exists, confirm the date before deciding whether to accompany him. No callback or travel time was agreed.\n\nStill unknown\nThis call does not establish a cause. Offering to help arrange something should not be recorded as a completed action. Add further details when they become available.",
        "body_ja": "母から、父の膝が最近また気になっていると聞いた。今回は近況の共有が中心で、具体的な状況は後で確認する必要がある。診断や治療方針は話していない。\n\n記録したこと\n• 最近また不調があるが、続いている期間や日常生活への影響は明らかではない。\n• 受診を予約したか、検査結果があるかも未確認。\n\n後で確認すること\n両親に改めて連絡し、現在の様子と日程調整の手助けが必要かを聞く。予約があれば日付を確認してから、付き添うか考える。折り返しの電話や移動の日時は決めていない。\n\nまだ判断できないこと\nこの電話だけでは原因は分からない。手配を手伝う可能性を、実施済みの行動として記録しない。新しい情報が入った時点で追記する。"
      },
      "e-d1-7": {
        "body": "日本首发倾向通过代理商推进，S-03 的零售价格先以 19,800 日元作为讨论锚点。这个数字来自当地同类产品的价位判断，尚未完成成本与渠道分成校验。\n\n讨论要点\n• 代理渠道有助于本地销售和沟通，但分成条款还没有谈拢。\n• 19,800 日元需要与硬件成本、物流、售后和代理收益一起核算。\n• 日本上线还涉及本地化与隐私材料，不能只按硬件到样日期倒排。\n\n后续动作\n田中继续确认代理商条件；团队整理成本结构和可交付范围，再核对价格是否成立。对外报价应等条件明确后确认，不把讨论锚点写成已承诺售价。\n\n待确认\n渠道分成、售后责任和首发数量仍未定。会话没有明确成本核算的负责人、完成日期或最终上线时间。",
        "body_en": "The preferred Japan launch route is through a distributor, using ¥19,800 as an initial retail-price anchor for S-03. That figure reflects the local price band for comparable products; costs and distributor margins have not yet been validated.\n\nDiscussion\n• A distributor can support local sales and communication, but revenue-share terms are unresolved.\n• The price needs to cover hardware, logistics, after-sales support and the distributor's return.\n• Localization and privacy materials are also required. Sample arrival alone cannot determine the launch schedule.\n\nFollow-ups\nTanaka will continue checking distributor terms. The team needs a cost breakdown and a clear delivery scope before validating the price. The discussion anchor should not be presented as a committed retail price.\n\nOpen questions\nRevenue share, support responsibilities and launch volume remain undecided. No owner or deadline was specified for costing, and no final launch date was agreed.",
        "body_ja": "日本での初回販売は代理店経由を軸とし、S-03 の価格は 19,800 円を検討の起点にする。国内の類似製品の価格帯を参考にした数字で、コストと代理店の取り分はまだ照合していない。\n\n話したこと\n• 代理店は国内販売と連絡を支援できるが、利益配分は未合意。\n• 19,800 円でハードウェア、物流、アフターサポート、代理店利益を賄えるか計算する必要がある。\n• ローカライズとプライバシー関連資料も必要で、サンプル到着日だけでは発売日程を決められない。\n\n次のアクション\n田中が代理店の条件を引き続き確認する。チームはコスト内訳と提供範囲をまとめ、価格が成立するか照合する。検討の起点を、確約済みの販売価格として伝えない。\n\n未確認事項\n利益配分、サポート責任、初回販売数量は未決定。原価計算の担当者と期限、最終発売日も決まっていない。"
      },
      "e-d1-8": {
        "body": "田中认为樱花季前是日本上线的理想窗口，但“赶得上就冲一版”只是条件性建议。Sarah 没有当场承诺日期，准备先核对本地化、合同和合规工作能否排进计划。\n\n主要卡点\n• 日文本地化还没有明确负责人，需要确认范围与投入。\n• 代理商合同中的分成条款尚未谈拢，是目前最难协调的一项。\n• 日本市场的隐私材料需要单独检查，不能直接沿用其他市场版本。\n\n双方约定\nSarah 本周内提供一版上线排期初稿；田中继续问代理商能否先确定分成条件。排期出来后再约下一次碰头，当前没有定具体会议时间。\n\n待确认\n目标窗口对应哪一轮发布、哪些功能必须首发具备，以及合同和合规各自的完成时间仍需对齐。现阶段不应把理想窗口当成承诺上线日期。",
        "body_en": "Tanaka sees the window before sakura season as ideal for a Japan launch, but “ship if we can make it” is conditional advice. Sarah did not commit to a date and will first check whether localization, contract and compliance work fit the schedule.\n\nMain blockers\n• Japanese localization has no assigned owner yet; scope and capacity need to be confirmed.\n• Distributor revenue-share terms remain unresolved and are the hardest coordination issue.\n• Japan-specific privacy materials need a separate review rather than simply reusing another market's version.\n\nAgreed follow-ups\nSarah will provide a draft launch schedule within the week. Tanaka will ask whether the distributor can settle revenue-share terms first. They will arrange the next meeting after the draft is ready; no meeting date was booked.\n\nOpen questions\nThe release associated with the target window, essential launch features, and contract and compliance completion dates still need alignment. The preferred window is not a committed launch date.",
        "body_ja": "田中は桜の季節前を日本での発売に理想的な時期と考えている。ただし「間に合うなら一度出す」という条件付きの提案。Sarah はその場で日程を約束せず、ローカライズ、契約、関連確認を計画に組み込めるか調べる。\n\n主な課題\n• 日本語ローカライズの担当者がまだ決まっておらず、範囲と工数の確認が必要。\n• 代理店契約の利益配分が未合意で、調整が最も難しい項目となっている。\n• 日本向けのプライバシー資料は別途確認が必要。他市場の版をそのまま使う前提にはしない。\n\n双方の約束\nSarah は今週中に発売日程の草案を出す。田中は代理店に利益配分を先に決められるか確認する。草案ができてから次の打ち合わせを設定するため、会議日時は未定。\n\n未確認事項\n目標時期がどのリリースを指すか、初回に必須の機能、契約と確認作業の完了日を合わせる必要がある。希望する時期を、確約した発売日として扱わない。"
      }
    },
    // 批 275：给「通勤路上语音备忘」(e-d1-1) mock 一个完整 recording 数据，
    // 含 1 个未识别声纹，让聆听详情顶部 banner + 回放 utt 列表"待确认"标记可演示
    recordingsDB: {
      'e-d1-1': {
        title: '通勤路上语音备忘',
        title_en: 'Commute voice memo',
        title_ja: '通勤中のボイスメモ',
        venue: '',
        timeRange: '08:30 – 08:50',
        duration: '20 min',
        /* 批 311：source = 'watch' —— 通勤路上手腕端录制（没掏手机）。
           回放聆听 tab 不显示 play button，只展示字幕（产品规则：watch
           端音频未同步到手机本地，按产品规则不提供回放）*/
        source: 'watch',
        summary: {
          headline: '今天关键是把 S-03 这件事拍板。\n\n车上自言自语，顺手让 hemory 抓住几个还没想清的点：定价 9.99 还是 19.99 心智更柔？硬件提前期能不能压到 7 天？另外车里偶尔混入了一段说话声，可能是地铁广播或路人路过，还没识别出来——稍后可以确认一下。',
          headline_en: "The key today is to lock down S-03.\n\nTalking to myself in the car, I let hemory catch a few points I hadn't thought through: 9.99 or 19.99 — which price feels softer? Can we cut the hardware lead time to 7 days? Also, a stray voice slipped in a couple of times — maybe a subway announcement or a passerby, not yet identified; I can confirm it later.",
          headline_ja: '今日の肝心は S-03 を固めること。\n\n車内での独り言、hemory にまだ整理できていない点をいくつか拾ってもらった：価格は 9.99 か 19.99、どちらが印象が柔らかいか？ハードのリードタイムは 7 日まで詰められるか？あと、車内に何度か話し声が紛れ込んだ — 地下鉄のアナウンスか通行人か、まだ識別できていない；後で確認できる。',
        },
        transcript: [
          { spk: 'yingqi',   t: '08:30', text: '今天关键是把 S-03 这件事拍板。', text_en: 'The key today is to lock down S-03.', text_ja: '今日の肝心は S-03 を固めること。' },
          { spk: 'yingqi',   t: '08:32', text: '昨天王总说 9.99 心智更柔——但 LTV 算不过来，我倾向还是 19.99。', text_en: "Yesterday Mr. Wang said 9.99 feels softer — but the LTV doesn't add up, so I lean toward 19.99.", text_ja: '昨日、王さんが 9.99 の方が印象が柔らかいと — でも LTV が合わないから、やっぱり 19.99 寄り。' },
          { spk: 'unknown1', t: '08:37', audio: 'remote', text: '前方右转，请注意行人。', text_en: 'Turn right ahead — watch for pedestrians.', text_ja: 'この先右折、歩行者にご注意。' },
          { spk: 'yingqi',   t: '08:38', text: '硬件这边提前期能不能再压一压，David可以再去谈一轮。', text_en: 'Can we squeeze the hardware lead time a bit more? David can go another round with them.', text_ja: 'ハードのリードタイム、もう少し詰められないか、David がもう一度交渉できる。' },
          { spk: 'yingqi',   t: '08:43', audio: 'deleted', text: '到公司先把 S-03 评估会的议程发一下。', text_en: "Once I'm in, send out the agenda for the S-03 review first.", text_ja: '会社に着いたら、まず S-03 評価会のアジェンダを送る。' },
        ],
        speakers: [
          { id: 'yingqi',   role: 'self',  confirmed: true,  name: 'Sarah',     initial: 'S', segments: 4 },
          { id: 'unknown1', role: 'other', confirmed: false, name: null,       initial: '?', segments: 1 },
        ],
      },
    },
    chatDB: {},
    tlPastEventsDB: _built.past,                                          // d2..d10 events 按日期 key 落盘
    mQuote: {
      text: '这两周最常 recall 的不是<strong>开会</strong>，是<strong>跟自己说过的话</strong>。',
      text_en: 'What I recall most these two weeks isn\'t <strong>the meetings</strong> — it\'s <strong>the things I said to myself</strong>.',
      attr: 'Sarah',
    },
  },
};
})();
