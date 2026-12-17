# Hemory Next Design System（v1.0 · Complete）

> **CSS 单源**：`docs/design/mobile-app/next/design-system/tokens.css`
> **跨端单源（Flutter / Figma）**：`docs/design/mobile-app/next/design-system/tokens.json`
> **交互标本站**：`docs/design/mobile-app/next/design-system/index.html`
> **防漂移守门员**：`node docs/design/mobile-app/next/design-system/lint-ds.mjs`
> **定稿方向**：**轻盈浮卡（Airy Native）** · 纯中性高阶影调 · 单屏色彩占比 ≤ 5% · 中圆角体系 · 6 档封闭字阶

---

## 1. 四条设计铁律

1. **纯中性高阶影调底盘**：画布、卡片、文字与深色模式底层保持**纯中性灰 / 深炭黑（零偏绿）**，靠明暗反差、极弱描边与轻漫射阴影拉开优雅层次。
2. **单屏色彩占比 ≤ 5%（控色白名单）**：绿色仅用于极少数核心点睛锚点——**Logo 强调字母、今日记忆折线、聆听状态点、当前选中 Tab、主 CTA**；未读红点仅用 6px 极小点。所有次级链接（全部 / 产出物 / 管理）、列表标签与普通图标容器一律使用**纯中性黑/灰**。
3. **封闭标尺零杂数**：严禁引入标尺之外的裸字号、裸圆角、杂字重或硬编码色值；所有交互控件实际命中区 ≥ **44×44 CSS px**，验收覆盖下限宽 **375 CSS px**、常规宽 **402 CSS px** 及中/英/日三语。
4. **内容克制**：全产品**不用 Emoji、不用斜体（`font-style: italic`）**；完成即消失，不堆砌占位卡与冗余提示。

---

## 2. 色彩系统（Light / Dark 双主题）

| 角色 | Token | 浅色（Light） | 深色（Dark / Night） | 使用规则 |
| :--- | :--- | :--- | :--- | :--- |
| 画布底色 | `--ds-bg` | `#F2F3F5` | `#121416` | 页面主背景（纯中性无色偏） |
| 浮卡表面 | `--ds-surface` | `#FFFFFF` | `#1C1F22` | 卡片、底栏、设置组、弹窗主体 |
| 弱容器底 | `--ds-surface-muted` | `#E5E7EB` | `#25292D` | 分段器轨道、次级按钮底 |
| 极淡提示底 | `--ds-surface-tint` | `rgba(93,138,20,.085)` | `rgba(150,204,71,.08)` | 仅用于“有待处理人物”等弱高亮状态卡 |
| 主文字 | `--ds-ink` | `#161C1F` | `#E5E8EB` | 标题、正文、核心数值 |
| 次文字 | `--ds-ink-secondary` | `#465056` | `#A6AEB5` | 摘要、说明、次级正文 |
| 辅助文字 | `--ds-ink-muted` | `#6C757B` | `#7E8790` | 时间戳、刻度、未选中 Tab、次级链接 |
| 细分割线 | `--ds-line-subtle` | `rgba(22,28,31,.065)` | `rgba(229,232,235,.08)` | 卡片内部分割线、底栏顶边 |
| 清晰边线 | `--ds-line-crisp` | `rgba(22,28,31,.125)` | `rgba(229,232,235,.14)` | 输入框、浮窗边线 |
| 主品牌绿 | `--ds-accent` | `#5D8A14` | `#96CC47` | 主 CTA 实底、开关开启态、选中框 |
| 品牌线/字 | `--ds-brand` | `#4B7315` | `#96CC47` | 折线图、选中 Tab、点睛图标 |
| 聆听胶囊 | `--ds-listen-bg` / `-border` | `#1B1F22` / `8% 白边` | `#24282C` / `14% 白边` | 深色模式保留清晰细描边，防止融入顶栏 |
| 实时 / 警示 / 危险 | `--ds-live` / `-warn` / `-danger` | `#3D947E` / `#B57D18` / `#D04437` | `#5BB89E` / `#E0A842` / `#EE7D74` | 实时聆听 / 年付强调 / 未读红点与不可逆删除 |

---

## 3. 字体、字阶与字重

- **字体栈（`--ds-font-sans`）**：`'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Segoe UI', sans-serif`
- **数字纪律**：时间、时长、计数、坐标刻度一律启用 `font-variant-numeric: tabular-nums`。
- **封闭字重（3 档）**：`400`（正文/摘要/说明）、`500`（分段器/设置行/底栏/次级按钮）、`600`（页面大标题/卡片主标题/主 CTA/大数字）。禁用 `300 / 550 / 570 / 650 / 700`。

| Token | 字号 | 行高 | 字距 | 字重 | 典型位置 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--ds-text-display` | `30px` | `1.20` | `-0.028em` | `600` | 一级大标题（今日记忆）、核心时长大读数 |
| `--ds-text-title` | `20px` | `1.32` | `-0.018em` | `600` | 分组标题、二级页/详情 H1、收拢顶栏标题 |
| `--ds-text-headline` | `17px` | `1.40` | `-0.008em` | `600` | 卡片主标题、阅读正文（400）、主按钮 |
| `--ds-text-body` | `15px` | `1.55` | `0` | `400` / `500` | 摘要引文、设置行名称、输入文字 |
| `--ds-text-meta` | `13px` | `1.45` | `0` | `400` / `500` | 时间范围、辅助说明、分段器、次级按钮 |
| `--ds-text-micro` | `11px` | `1.35` | `0.015em` | `500` | 底栏标签、折线刻度、聆听副文案、徽章 |

---

## 4. 圆角、间距与影调

- **中圆角封闭列表（4 档）**：`--ds-radius-lg: 20px`（主卡片/设置组/人物行/Sheet 顶角）、`--ds-radius-md: 14px`（分段器/搜索框/Agent 瓷砖/提示框）、`--ds-radius-sm: 8px`（标签/徽章/同心内角）、`--ds-radius-pill: 999px`（主 CTA/聆听胶囊/回忆 FAB/Toast）。
- **间距网格（4px 基准）**：`4 / 8 / 12 / 16 / 20 / 24 / 32px`；页边距 `--ds-page-x: 20px`，卡片标准内边距 `16px 18px`，区块纵向间距 `22px`。
- **浮卡标配**：`background: var(--ds-surface); border: var(--ds-card-border); border-radius: var(--ds-radius-lg); box-shadow: var(--ds-card-shadow);`。

---

## 5. 图标（Iconography）与 Z-index 层级栈

### 图标规范（Lucide 线性图标，零 Emoji）
| Token | 尺寸 | 线宽 | 使用场景 |
| :--- | :--- | :--- | :--- |
| `--ds-icon-xs` | `14px` | `1.65` | 行内说明图标（`info`）、工具行微箭头、徽章前缀 |
| `--ds-icon-sm` | `16px` | `1.65` | 分段器图标、按钮图标、行尾 `chevron-right` |
| `--ds-icon-md` | `20px` | `1.65` / `2.2`（选中态） | 底栏 4 Tab、设置行图标、人物卡片图标 |
| `--ds-icon-lg` | `22px` | `1.65` | 二级页返回键（44×44 热区）、悬浮回忆 FAB 图标 |

### Z-index 视觉层级栈
`content (1)` → `sticky 工具行 (6)` → `modes 分段器 (7)` → `navbar 顶栏 (9)` → `panel-backdrop (21)` → `listen-panel (22)` → `tabbar 底栏 (35)` → `recall-fab (36)` → `recall-flight (45)` → `sheet / confirm-sheet (60)` → `toast 安全位提示 (80)`。

---

## 6. 交互状态规范（Interactive States）

| 状态 | 规范实现 |
| :--- | :--- |
| **Default** | 严格走对应表面与文字语义 Token，禁止额外装饰边框 |
| **Pressed (`:active`)** | 列表行使用 `--ds-press-weak`（4%~5%）；卡片/按钮使用 `--ds-press-medium`（7%~9%）或微缩 `scale(0.97)`；深色胶囊内按钮使用 `--ds-press-on-dark` |
| **Disabled** | `opacity: var(--ds-disabled-opacity)`（`0.42`）+ `pointer-events: none`，禁止改用低对比灰字硬编码 |
| **Focus (`:focus-visible`)** | 统一 `outline: var(--ds-focus-ring)`（`2px solid var(--ds-brand)`）+ `outline-offset: 2px`（内嵌项 `-3px`） |

---

## 7. Hemory 专属业务组件规范

1. **顶栏与无 X 内联聆听胶囊**：一级顶栏 `68px → 56px` 收拢，右侧胶囊 `52px → 44px`；点击聆听胶囊在原位横向展开至 `calc(100% - 40px)`，展示设备与红色柔字「停止」（`--ds-listen-stop-fg`），点击外部或 `Esc` 自动收起。
2. **记忆列表独立工具行**：`产出物 >` 独占分段器下方 `40px` 右对齐行（中性灰 `--ds-ink-muted`、`flex: 0 0 auto`），列表区 `#mTpMain` 从 `top: calc(var(--nx-header-edge) + 92px)` 开始，永不与日期标题重叠。
3. **时间轴状态卡族**：
   - **LIVE 正在聆听**：浮卡容器 + 左上实时青绿点（`--ds-live`）+ 等宽计时读数 + 淡绿 `LIVE` 徽章（`--ds-accent-soft`）。
   - **正在分析**：独立于“正在聆听”，说明文字用 `--ds-ink-secondary`，保持中性无彩噪音。
   - **处理失败**：中性灰次级按钮「反馈这个问题」（`.m-tl-failed-retry`），必须带 `::after { inset: -6px -4px }` 满足 ≥ 44px 触控底线。
   - **额度用完 / 付费墙**：主 CTA 走 `--ds-accent`，选中套餐卡用 `1px solid var(--ds-brand)` + 内阴影加强；年付运营卡允许轻暖黄底强调（`--ds-warn` 混色），尺寸与排版沿用共同规则。
4. **底部半屏与不可逆二次确认（`m-confirm-sheet`）**：顶部圆角 `20px 20px 0 0`（`--ds-radius-lg`），置于 `--ds-z-sheet (60)`；删除、退出、撤销接入等不可逆动作必须写清具体后果，确认键走危险色 `--ds-danger`，取消键走中性灰。
5. **详情页与底部追问 Composer**：顶部摘要卡复用 20px 浮卡，逐字稿时间戳用 `tabular-nums` 左对齐弱灰；底部追问输入框圆角 `--ds-radius-lg (20px)`、发送键 `44×44px` 实心绿圆（未输入时 42% 禁用态）；键盘弹起时仅在内容容器内滚动，禁用 `scrollIntoView`。
6. **空态（0-day 新用户 / 已清空）**：不放装饰大图、不用 Emoji；提供 1 句人话说明（讲清“这里会出现什么 + 如何开始”）+ 1 个明确主操作按钮；当任务全部完成（如待标记人物清零）时，遵循「完成即消失」直接隐藏对应区块。
7. **顶部安全位 Toast**：固定停靠 `top: calc(var(--nx-top) + 10px)`、`z-index: var(--ds-z-toast)`、胶囊圆角 `--ds-radius-pill`，375px 与 402px 下均不撞击 Logo 或聆听胶囊。

---

## 8. 跨端交付与自动防漂移守门员

- **Flutter / 设计工具接入**：直接读取 [tokens.json](./tokens.json)（W3C DTCG 格式），一一映射到 Flutter `ThemeExtension<HemoryTokens>`（`light` / `dark` 双实例）或 Figma Variables。
- **每次改动必跑校验**：
  ```bash
  node docs/design/mobile-app/next/design-system/lint-ds.mjs
  ```
  自动拦截硬编码色值、非 `400/500/600` 杂字重、斜体及越界裸圆角，保证 Design System 长期不漂移。
