# Typing Adventure — 打字冒险

面向小学二三年级学生的英文打字练习网页应用，通过故事驱动的冒险形式，循序渐进掌握盲打技能。

## 目标用户

- 小学 2-3 年级学生（7-9 岁）
- 英文零基础打字，需要从正确的指法学起
- 目标：40 关学完后达到 20 WPM、95% 准确率的盲打水平

## 技术栈

- **框架**: React 18 + Vite
- **样式**: Tailwind CSS
- **动画**: Framer Motion
- **音效**: Web Audio API
- **存储**: localStorage（纯前端，无需后端）
- **部署**: 静态站点，可部署至任何静态托管平台

## 视觉主题

森林冒险（Forest Adventure）风格：
- 主色：绿色系（#2e7d32, #4caf50, #81c784）
- 背景：渐变绿，模拟森林氛围
- 角色：小狐狸（🦊）作为向导，陪伴孩子学习
- 字体排版：目标字母 ≥ 48px，界面文字 ≥ 16px，适合儿童阅读

## 课程体系

### 4 个世界 × 10 关 = 40 关

| 世界 | 名称 | 内容 | 目标 |
|------|------|------|------|
| 🌲 世界一 | 森林小屋 | 基准行 A S D F G H J K L ; | 正确手指定位 |
| 🌳 世界二 | 密林深处 | 上行键 Q W E R T Y U I O P | 向上伸展指法 |
| ⛰️ 世界三 | 山间小路 | 下行键 Z X C V B N M | 向下伸展指法 |
| 🏰 世界四 | 城堡之巅 | 综合 + 速度 + 准确度 | 盲打精通 |

### 每关递进流程（4 步）

1. **认识** — 动画展示新字母和正确指法
2. **单键练习** — 反复打新字母，建立肌肉记忆
3. **组合** — 用已学字母组成主题单词
4. **挑战** — 限时或限错，获得星级评价

### 世界一（示例详细设计）

L1: A（左手小指）
L2: S（左手无名指）
L3: D（左手中指）
L4: F（左手食指）
L5: 左手综合（A S D F）
L6: J（右手食指）
L7: K（右手中指）
L8: L（右手无名指）
L9: ;（右手小指）
L10: 🏆 基准行闯关考核

## 界面布局

从上到下依次为：

1. **角色对话区** — 小狐狸给出提示和鼓励
2. **打字目标区** — 显示当前要打的字母/单词，大字显示（48px+）
3. **进度条** — 当前关卡完成度
4. **虚拟键盘** — 目标键高亮，提供视觉引导
5. **反馈条** — 正确/错误提示、连击数、实时速度、得分

## 游戏化机制

### 星级评价
- ★ 完成所有题目
- ★★ 准确率 ≥ 90%
- ★★★ 准确率 ≥ 95% + 达标速度

### 金币系统
- 每题正确 +10 金币
- 连击加成：5 连击 +5，10 连击 +15
- 金币可在商店购买角色装扮（帽子、围巾、靴子、太阳镜等）

### 连击系统
- 连续正确累积连击数
- 打错归零
- 连击时屏幕给予视觉反馈（闪光/粒子）

### 成就徽章
- 首次通关、首个三星、连击王（30 连击）、速度之星（20 WPM）、完美通关（全三星）

## 组件架构

```
App
├── TitleScreen            — 标题/开始界面
├── WorldMap               — 世界选择地图
│   └── LevelNode × 10     — 关卡节点（锁定/可玩/已通关）
├── GameScreen             — 打字主界面
│   ├── CharacterBubble    — 角色对话气泡
│   ├── TypingTarget       — 打字目标（大字显示）
│   ├── ProgressBar        — 关卡进度
│   ├── VirtualKeyboard    — 虚拟键盘（高亮引导）
│   └── FeedbackBar        — 实时反馈
├── LevelComplete          — 关卡结算画面
├── Shop                   — 角色装扮商店
├── Achievements           — 成就徽章页
└── Settings               — 设置（音量/重置进度）
```

## 数据流

```
KeystrokeHandler → GameEngine → ProgressStore(localStorage) → UI Render
```

## 数据模型

```typescript
interface Progress {
  currentWorld: number;
  currentLevel: number;
  levelsCompleted: Record<string, LevelResult>;
  totalCoins: number;
  equippedItems: string[];
  unlockedAchievements: string[];
  lastPlayed: number;
}

interface LevelResult {
  stars: 1 | 2 | 3;
  bestSpeed: number;       // WPM
  bestAccuracy: number;    // 百分比
  coinsEarned: number;
}
```

## 关键关注点

- **大字排版** — 所有文字面向儿童，最小字号 16px，目标字母 48px+
- **键盘拦截** — 阻止浏览器默认快捷键，避免练习中断
- **音效反馈** — 正确/错误/通关音效，增强即时反馈感
- **离线可用** — 纯前端架构，无后端依赖
- **动画反馈** — 正确时字母弹跳、粒子特效，增强成就感
