/* 0-day-user (新用户空态) mock dataset.
   对应 user 生命周期阶段：刚注册的第 0 天用户，没任何聆听历史。
   除"自己"一个 person 之外，所有数据集都为空。这是产品演示"从零开始"的起点。
   v0.5.3：dataset 跟 tier 解耦 —— dataset 文件不再含 defaultTier 字段，
   tier 状态完全独立于 dataset，由 hash &tier= 决定。 */

window.HEMORY_DATASETS = window.HEMORY_DATASETS || {};
window.HEMORY_DATASETS['0-day-user'] = {
  id: '0-day-user',
  label: '新用户（空态）',
  data: {
    pendingVoicesDB: [],
    mSuggestions:    [],
    mRecallHistory:  [],
    listenStatusDB:  { state: 'idle', startedAtKey: null, todayMin: 0 },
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
