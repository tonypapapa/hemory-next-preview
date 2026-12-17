/* cleared-user (老用户 · 已清空) mock dataset.
   对应 user 生命周期阶段：用了两个月的付费用户，把内容全删了。

   与 0-day-user(新用户空态)的区别不在那张引导卡 —— 两者的卡片刻意做成同一张
   (见 MH._onboardCardHtml,四空态一致)。区别在**账户是有历史的**：
     · 订阅与用量：本期已用 46h 摆在那儿 —— 删内容不退额度,这是计费数据不是内容
     · 档位：付费档(Starter / Pro),不是刚注册的免费档
   而内容侧一条不剩：时间线 / 人物(除自己) / 产出物 / 对话 / 待识别声纹全空,
   聆听文件也没了 —— 删除确认弹窗承诺过「当前设备的聆听文件会被一并移除」,
   所以 DEV_DATASETS_META 给它挂 filesCleared: true,聆听文件列表走空态。

   这个档案专门用来验「内容为空但账户有历史」这一组合:引导卡该照常出现,
   而订阅与用量 / 设置这些账户面不能跟着一起变成新用户的样子。 */

window.HEMORY_DATASETS = window.HEMORY_DATASETS || {};
window.HEMORY_DATASETS['cleared-user'] = {
  id: 'cleared-user',
  label: '老用户（已清空）',
  label_en: 'Returning user (cleared)',
  label_ja: '既存ユーザー（全削除後）',
  data: {
    pendingVoicesDB: [],
    mSuggestions:    [],
    mRecallHistory:  [],
    // 空闲；todayMin 归零(今天没录),但账户历史由 DEV_DATASETS_META.listenH 承载
    listenStatusDB:  { state: 'idle', startedAtKey: null, todayMin: 0,
                       primary: { name: 'iPhone 16 Pro', kind: 'phone' } },
    allChatsDB:      [],
    tlEventsDB:      [],
    topicsAllDB:     [],
    peopleAllDB:     [
      { initial: 'S', name: 'Sarah', role: 'self', tagKey: 'person.tag.owner', isMe: true,
        snippet: '', conv: 0, segs: 0, lastKey: 'time.now' },
    ],
    artifactsDBM:    [],
    recordingsDB:    {},
    chatDB:          {},
    tlPastEventsDB:  {},
  },
};
