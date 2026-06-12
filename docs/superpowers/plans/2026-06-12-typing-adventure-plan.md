# Typing Adventure 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 构建一个面向小学2-3年级的英文打字练习网页应用，故事驱动，40关循序渐进掌握盲打。

**Architecture:** React 18 + Vite 单页应用。核心数据（进度、金币、成就）存 localStorage。状态管理用 React Context + useReducer。音效用 Web Audio API。动画由 Framer Motion 驱动。无需后端。

**Tech Stack:** React 18, Vite 5, Tailwind CSS 3, Framer Motion 11, Vitest

---

## 文件结构

```
typing-adventure/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── data/
│   │   └── curriculum.js       — 40关课程数据
│   ├── store/
│   │   ├── GameContext.jsx      — 全局状态 Context
│   │   └── progressStore.js    — localStorage 持久化
│   ├── hooks/
│   │   ├── useGameEngine.js    — 打字引擎（匹配/计分/连击/速度）
│   │   └── useSound.js         — Web Audio 音效
│   ├── components/
│   │   ├── TitleScreen.jsx
│   │   ├── WorldMap.jsx
│   │   ├── LevelNode.jsx
│   │   ├── GameScreen.jsx
│   │   ├── CharacterBubble.jsx
│   │   ├── TypingTarget.jsx
│   │   ├── ProgressBar.jsx
│   │   ├── VirtualKeyboard.jsx
│   │   ├── FeedbackBar.jsx
│   │   ├── LevelComplete.jsx
│   │   ├── Shop.jsx
│   │   └── Achievements.jsx
```

---

### Task 1: 项目初始化

**Files:**
- Create: `typing-adventure/package.json`
- Create: `typing-adventure/vite.config.js`
- Create: `typing-adventure/tailwind.config.js`
- Create: `typing-adventure/postcss.config.js`
- Create: `typing-adventure/index.html`
- Create: `typing-adventure/src/main.jsx`
- Create: `typing-adventure/src/App.jsx`
- Create: `typing-adventure/src/index.css`

- [ ] **Step 1: 创建项目目录和 package.json**

```bash
mkdir -p /home/zjb/typing-adventure/src/{data,store,hooks,components}
```

```json
{
  "name": "typing-adventure",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "framer-motion": "^11.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.0",
    "vite": "^5.4.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "vitest": "^2.0.0",
    "@testing-library/react": "^16.0.0",
    "jsdom": "^24.0.0"
  }
}
```

- [ ] **Step 2: 配置文件**

`vite.config.js`:
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom' }
})
```

`tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#e8f5e9', 100: '#c8e6c9', 200: '#a5d6a7',
          300: '#81c784', 400: '#66bb6a', 500: '#4caf50',
          600: '#43a047', 700: '#388e3c', 800: '#2e7d32', 900: '#1b5e20'
        }
      },
      fontFamily: {
        display: ['"Fredoka One"', 'sans-serif'],
      }
    }
  },
  plugins: []
}
```

`postcss.config.js`:
```js
export default { plugins: { tailwindcss: {}, autoprefixer: {} } }
```

`index.html`:
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Typing Adventure</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Fredoka+One&display=swap" rel="stylesheet" />
</head>
<body class="bg-forest-50">
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>
```

`src/main.jsx`:
```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>
)
```

`src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  min-height: 100vh;
  font-family: 'Fredoka One', sans-serif;
  -webkit-font-smoothing: antialiased;
}
```

`src/App.jsx`:
```jsx
export default function App() {
  return <div className="min-h-screen flex items-center justify-center text-forest-800 text-2xl">🦊 Typing Adventure</div>
}
```

- [ ] **Step 3: 安装依赖并验证启动**

Run: `cd /home/zjb/typing-adventure && npm install`
Expected: 依赖安装完成无报错

Run: `cd /home/zjb/typing-adventure && npm run build`
Expected: Build 成功，无报错

---

### Task 2: 课程数据

**Files:**
- Create: `src/data/curriculum.js`

- [ ] **Step 1: 定义课程数据结构并编写前20关数据**

```js
export const WORLDS = [
  { id: 1, name: '森林小屋', emoji: '🌲', description: '基准行 — 学习手指定位' },
  { id: 2, name: '密林深处', emoji: '🌳', description: '上行键 — 伸展手指' },
  { id: 3, name: '山间小路', emoji: '⛰️', description: '下行键 — 下移手指' },
  { id: 4, name: '城堡之巅', emoji: '🏰', description: '综合 — 盲打精通' },
]

export const LEVELS = [
  // World 1: Home Row (10 levels)
  { id: '1-1', world: 1, level: 1, title: '字母 A', newLetters: ['a'], fingerHint: '左手小指', targets: ['a','a','a','a','a','a','a','a','a','a','a','a','a','a','a'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-2', world: 1, level: 2, title: '字母 S', newLetters: ['s'], fingerHint: '左手无名指', targets: ['s','s','s','s','s','s','s','s','s','s','as','sa','as','sa','as'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-3', world: 1, level: 3, title: '字母 D', newLetters: ['d'], fingerHint: '左手中指', targets: ['d','d','d','d','d','d','d','d','d','d','ad','da','sad','dad','add'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-4', world: 1, level: 4, title: '字母 F', newLetters: ['f'], fingerHint: '左手食指', targets: ['f','f','f','f','f','f','f','f','f','f','af','fa','saf','fad','daff'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-5', world: 1, level: 5, title: '左手综合', newLetters: [], fingerHint: 'A S D F', targets: ['as','ad','af','sa','da','fa','sad','dad','fad','add','saf','daff','fads','sass','dada'], starThresholds: { accuracy: [80,88,95] } },
  { id: '1-6', world: 1, level: 6, title: '字母 J', newLetters: ['j'], fingerHint: '右手食指', targets: ['j','j','j','j','j','j','j','j','j','j','aj','ja','saj','jaf','jad'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-7', world: 1, level: 7, title: '字母 K', newLetters: ['k'], fingerHint: '右手中指', targets: ['k','k','k','k','k','k','k','k','k','k','ak','ka','sk','ks','jak','kad','sak','dak'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-8', world: 1, level: 8, title: '字母 L', newLetters: ['l'], fingerHint: '右手无名指', targets: ['l','l','l','l','l','l','l','l','l','l','al','la','sal','lad','fall','all','lass'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-9', world: 1, level: 9, title: '字母 ;', newLetters: [';'], fingerHint: '右手小指', targets: [';',';',';',';',';',';',';',';',';',';','a;',';a','s;',';l','ask;','fall;','lass;'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-10', world: 1, level: 10, title: '基准行挑战', newLetters: [], fingerHint: '', targets: ['sad','fad','jak','lad','all','fall','glass','daff','sass','jazz','ask','salad','flag','half','glad'], starThresholds: { accuracy: [80,88,95], minWpm: [8,12,16] } },

  // World 2: Top Row (10 levels)
  { id: '2-1', world: 2, level: 1, title: '字母 Q W', newLetters: ['q','w'], fingerHint: '左手小指/无名指', targets: ['q','w','q','w','q','w','qw','wq','qw','wq','aq','wa','sq','ws','dqw'], starThresholds: { accuracy: [75,85,95] } },
  { id: '2-2', world: 2, level: 2, title: '字母 E R', newLetters: ['e','r'], fingerHint: '左手中指/食指', targets: ['e','r','e','r','e','r','er','re','er','re','are','ear','red','read','rare'], starThresholds: { accuracy: [75,85,95] } },
  { id: '2-3', world: 2, level: 3, title: '字母 T Y', newLetters: ['t','y'], fingerHint: '左手食指', targets: ['t','y','t','y','t','y','ty','yt','ty','yt','at','ta','say','stay','tray'], starThresholds: { accuracy: [75,85,95] } },
  { id: '2-4', world: 2, level: 4, title: '字母 U I', newLetters: ['u','i'], fingerHint: '右手食指/中指', targets: ['u','i','u','i','u','i','ui','iu','ui','iu','us','sit','fit','fair','suit'], starThresholds: { accuracy: [75,85,95] } },
  { id: '2-5', world: 2, level: 5, title: '字母 O P', newLetters: ['o','p'], fingerHint: '右手无名指/小指', targets: ['o','p','o','p','o','p','op','po','op','po','so','top','pop','spot','stop'], starThresholds: { accuracy: [75,85,95] } },
  { id: '2-6', world: 2, level: 6, title: '上行+基准 组合', newLetters: [], fingerHint: '', targets: ['we','up','at','to','or','it','is','as','so','us','are','tea','try','yet','tap'], starThresholds: { accuracy: [80,88,95] } },
  { id: '2-7', world: 2, level: 7, title: '短词练习', newLetters: [], fingerHint: '', targets: ['star','tree','read','road','stay','play','trip','drop','fair','save'], starThresholds: { accuracy: [80,88,95] } },
  { id: '2-8', world: 2, level: 8, title: '短词进阶', newLetters: [], fingerHint: '', targets: ['quiet','write','reply','party','trail','dress','tired','tower','quilt','start'], starThresholds: { accuracy: [80,88,95] } },
  { id: '2-9', world: 2, level: 9, title: '短句入门', newLetters: [], fingerHint: '', targets: ['we are','it is','at sea','so far','to try','up to','read it','stay put','step up','drop it'], starThresholds: { accuracy: [82,90,95] } },
  { id: '2-10', world: 2, level: 10, title: '上行挑战', newLetters: [], fingerHint: '', targets: ['write','tired','reply','start','trail','dress','party','tower','pretty','street','yellow','purple','better','winter','forest'], starThresholds: { accuracy: [82,90,95], minWpm: [10,14,18] } },

  // World 3: Bottom Row (10 levels)
  { id: '3-1', world: 3, level: 1, title: '字母 Z X', newLetters: ['z','x'], fingerHint: '左手小指/无名指', targets: ['z','x','z','x','z','x','zx','xz','zx','xz','az','ax','zax','ax','zap'], starThresholds: { accuracy: [75,85,95] } },
  { id: '3-2', world: 3, level: 2, title: '字母 C V', newLetters: ['c','v'], fingerHint: '左手中指/食指', targets: ['c','v','c','v','c','v','cv','vc','cv','vc','cat','vat','car','via','cave'], starThresholds: { accuracy: [75,85,95] } },
  { id: '3-3', world: 3, level: 3, title: '字母 B N', newLetters: ['b','n'], fingerHint: '左手食指', targets: ['b','n','b','n','b','n','bn','nb','bn','nb','ban','cab','can','bin','barn'], starThresholds: { accuracy: [75,85,95] } },
  { id: '3-4', world: 3, level: 4, title: '字母 M', newLetters: ['m'], fingerHint: '右手食指', targets: ['m','m','m','m','m','m','m','m','m','m','am','ma','man','mam','ram'], starThresholds: { accuracy: [75,85,95] } },
  { id: '3-5', world: 3, level: 5, title: '下行综合', newLetters: [], fingerHint: '', targets: ['z','x','c','v','b','n','m','zax','vax','cab','ban','man','van','can','mix'], starThresholds: { accuracy: [80,88,95] } },
  { id: '3-6', world: 3, level: 6, title: '下行+基准', newLetters: [], fingerHint: '', targets: ['am','an','as','at','ax','be','by','am','an','as','bat','cab','dad','fan','gas'], starThresholds: { accuracy: [80,88,95] } },
  { id: '3-7', world: 3, level: 7, title: '全键盘短词', newLetters: [], fingerHint: '', targets: ['box','van','zoo','mix','fun','red','big','sun','cat','dog','run','fix','yes','win','job'], starThresholds: { accuracy: [82,90,95] } },
  { id: '3-8', world: 3, level: 8, title: '全键盘中词', newLetters: [], fingerHint: '', targets: ['music','video','crazy','brave','dance','fancy','green','happy','jumbo','lucky'], starThresholds: { accuracy: [82,90,95] } },
  { id: '3-9', world: 3, level: 9, title: '句子练习', newLetters: [], fingerHint: '', targets: ['a big van','my red box','a fun cat','the big zoo','we can run','yes we can','see the cat','i see a fox','my big bed','the red sun'], starThresholds: { accuracy: [84,92,95] } },
  { id: '3-10', world: 3, level: 10, title: '下行挑战', newLetters: [], fingerHint: '', targets: ['brave','crazy','dance','green','happy','jumbo','lucky','music','video','fancy','puzzle','breeze','candle','vibrant','zebra'], starThresholds: { accuracy: [84,92,95], minWpm: [12,16,20] } },

  // World 4: Mastery — 综合阶段，需要测试句子
  { id: '4-1', world: 4, level: 1, title: '动物主题', newLetters: [], fingerHint: '', targets: ['cat','dog','fox','bird','fish','bear','frog','deer','wolf','duck','horse','tiger','racoon','rabbit','dolphin'], starThresholds: { accuracy: [84,92,95] } },
  { id: '4-2', world: 4, level: 2, title: '食物主题', newLetters: [], fingerHint: '', targets: ['apple','bread','cake','donut','egg','fish','grape','honey','juice','kiwi','lemon','milk','nut','olive','pizza'], starThresholds: { accuracy: [84,92,95] } },
  { id: '4-3', world: 4, level: 3, title: '颜色主题', newLetters: [], fingerHint: '', targets: ['red','blue','green','pink','black','white','brown','purple','yellow','orange','gold','silver','navy','coral','ivory'], starThresholds: { accuracy: [84,92,95] } },
  { id: '4-4', world: 4, level: 4, title: '数字与标点', newLetters: [], fingerHint: '', targets: ['red 1','blue 2','big 3','fun 4','cat 5','dog 6','fox 7','bird 8','fish 9','bear 10','i see 2 cats','i have 3 dogs','5 red foxes','10 blue fish','2 big bears'], starThresholds: { accuracy: [84,92,95] } },
  { id: '4-5', world: 4, level: 5, title: '大写字母', newLetters: [], fingerHint: '', targets: ['Cat','Dog','Fox','Red','Big','Fun','I see a Cat','My Dog is big','A Red Fox','The Big Bear','I like Fish','This is Fun','My Cat is fat','Here is a Bird','That is a Frog'], starThresholds: { accuracy: [84,92,95] } },
  { id: '4-6', world: 4, level: 6, title: '短句1', newLetters: [], fingerHint: '', targets: ['I see a red fox','The big dog can run','My cat likes fish','A bird can fly','The bear is brown','I like green apples','My dog is very fast','The cat is on the mat','We can play all day','She has a blue hat'], starThresholds: { accuracy: [86,93,96] } },
  { id: '4-7', world: 4, level: 7, title: '短句2', newLetters: [], fingerHint: '', targets: ['The sun is yellow','I love my pet dog','We go to the park','She reads a book','He rides a bike','The flowers are pretty','I eat a red apple','My mom makes pizza','We have a big house','The bird sings a song'], starThresholds: { accuracy: [86,93,96] } },
  { id: '4-8', world: 4, level: 8, title: '段落挑战', newLetters: [], fingerHint: '', targets: ['I see a cat. The cat is big. The cat is red.','My dog can run. My dog can jump. My dog is fun.','The fox is in the box. The fox is red. The fox is fast.','I have a pet fish. It is orange. It can swim fast.','We go to the zoo. We see a bear. The bear is big and brown.'], starThresholds: { accuracy: [86,93,96], minWpm: [14,18,22] } },
  { id: '4-9', world: 4, level: 9, title: '速度冲刺', newLetters: [], fingerHint: '', targets: ['the','cat','dog','big','red','run','fast','bird','fish','jump','play','read','book','tree','star','sky','blue','green','pink','sun','moon','rain','snow','wind','lake'], starThresholds: { accuracy: [88,94,97], minWpm: [16,20,24] } },
  { id: '4-10', world: 4, level: 10, title: '🏆 毕业挑战', newLetters: [], fingerHint: '', targets: ['I love to type with all my fingers','Typing is fun and fast','The quick brown fox jumps over the lazy dog','I can type without looking at the keyboard','My fingers know where every letter is','Practice makes perfect every single day','I am a typing star and I feel so proud','I can write stories and share them with my friends','Typing helps me learn and have fun at the same time','I will keep practicing and become even faster'], starThresholds: { accuracy: [90,95,98], minWpm: [16,20,24] } },
]
```

- [ ] **Step 2: 验证数据完整性**

Run: `node -e "const {LEVELS, WORLDS} = require('./src/data/curriculum.js'); console.log('Works:', LEVELS.length, 'levels');"` 或用 vitest 跑一个简单验证

```js
// src/data/curriculum.test.js
import { describe, it, expect } from 'vitest'
import { LEVELS, WORLDS } from './curriculum'

describe('curriculum', () => {
  it('has 40 levels', () => expect(LEVELS).toHaveLength(40))
  it('each level has unique id', () => {
    const ids = LEVELS.map(l => l.id)
    expect(new Set(ids).size).toBe(40)
  })
  it('each level belongs to a valid world', () => {
    LEVELS.forEach(l => expect([1,2,3,4]).toContain(l.world))
  })
  it('each level has targets', () => {
    LEVELS.forEach(l => expect(l.targets.length).toBeGreaterThan(0))
  })
})
```

Run: `cd /home/zjb/typing-adventure && npx vitest run src/data/curriculum.test.js`
Expected: 4 tests passed

---

### Task 3: 进度存储

**Files:**
- Create: `src/store/progressStore.js`
- Create: `src/store/GameContext.jsx`

- [ ] **Step 1: 实现 progressStore（localStorage 读写）**

`src/store/progressStore.js`:
```js
const STORAGE_KEY = 'typing-adventure-progress'

const defaultProgress = {
  currentWorld: 1,
  currentLevel: 1,
  levelsCompleted: {},
  totalCoins: 0,
  equippedItems: [],
  unlockedAchievements: [],
  lastPlayed: null,
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...defaultProgress, ...JSON.parse(raw) } : { ...defaultProgress }
  } catch {
    return { ...defaultProgress }
  }
}

export function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
}

export function resetProgress() {
  localStorage.removeItem(STORAGE_KEY)
  return { ...defaultProgress }
}

export function getNextLevel(currentWorld, currentLevel, levelsCompleted, totalLevels = 40) {
  const levelId = `${currentWorld}-${currentLevel}`
  if (currentLevel < 10) return { world: currentWorld, level: currentLevel + 1 }
  if (currentWorld < 4) return { world: currentWorld + 1, level: 1 }
  return null
}
```

- [ ] **Step 2: 实现 GameContext**

`src/store/GameContext.jsx`:
```jsx
import { createContext, useContext, useReducer, useEffect } from 'react'
import { loadProgress, saveProgress, resetProgress as resetStored } from './progressStore'

const GameContext = createContext(null)

const initialState = {
  screen: 'title',
  progress: loadProgress(),
  gameState: null, // current level's runtime state
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, screen: action.payload }
    case 'UPDATE_PROGRESS':
      return { ...state, progress: action.payload }
    case 'SET_GAME_STATE':
      return { ...state, gameState: action.payload }
    case 'RESET_ALL':
      return { ...initialState, progress: resetStored() }
    default:
      return state
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    saveProgress(state.progress)
  }, [state.progress])

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used within GameProvider')
  return ctx
}
```

- [ ] **Step 3: 测试 progressStore**

`src/store/progressStore.test.js`:
```js
import { describe, it, expect, beforeEach } from 'vitest'
import { loadProgress, saveProgress, resetProgress, getNextLevel } from './progressStore'

describe('progressStore', () => {
  beforeEach(() => localStorage.clear())

  it('returns default progress when empty', () => {
    const p = loadProgress()
    expect(p.currentWorld).toBe(1)
    expect(p.currentLevel).toBe(1)
    expect(p.totalCoins).toBe(0)
  })

  it('saves and loads progress', () => {
    saveProgress({ currentWorld: 2, currentLevel: 3, totalCoins: 100, levelsCompleted: {}, equippedItems: [], unlockedAchievements: [], lastPlayed: null })
    const p = loadProgress()
    expect(p.currentWorld).toBe(2)
    expect(p.totalCoins).toBe(100)
  })

  it('getNextLevel returns next level in same world', () => {
    expect(getNextLevel(1, 3, {})).toEqual({ world: 1, level: 4 })
  })

  it('getNextLevel advances world at level 10', () => {
    expect(getNextLevel(1, 10, {})).toEqual({ world: 2, level: 1 })
  })

  it('getNextLevel returns null after final level', () => {
    expect(getNextLevel(4, 10, {})).toBeNull()
  })
})
```

Run: `cd /home/zjb/typing-adventure && npx vitest run src/store/progressStore.test.js`
Expected: 5 tests passed

---

### Task 4: 打字引擎 Hook

**Files:**
- Create: `src/hooks/useGameEngine.js`
- Create: `src/hooks/useGameEngine.test.js`

- [ ] **Step 1: 写测试**

`src/hooks/useGameEngine.test.js`:
```js
import { describe, it, expect } from 'vitest'
import { createGameState, processKeystroke, calculateStars, calcAccuracy, calcWpm, getCurrentChar } from './useGameEngine'
import { LEVELS } from '../data/curriculum'

describe('useGameEngine', () => {
  const level = LEVELS[0] // '1-1', targets: 15 'a's

  it('createGameState initializes correctly', () => {
    const gs = createGameState(level)
    expect(gs.currentTargetIndex).toBe(0)
    expect(gs.charIndex).toBe(0)
    expect(gs.correct).toBe(0)
    expect(gs.incorrect).toBe(0)
    expect(gs.combo).toBe(0)
    expect(gs.maxCombo).toBe(0)
    expect(gs.totalTargets).toBe(level.targets.length)
  })

  it('processKeystroke correct match advances charIndex', () => {
    const gs = createGameState(level)
    const r = processKeystroke(gs, 'a', level)
    expect(r.state.charIndex).toBe(1)
    expect(r.state.correct).toBe(1)
    expect(r.state.combo).toBe(1)
    expect(r.feedback).toBe('correct')
  })

  it('processKeystroke advances target when word is complete', () => {
    const wordLevel = { targets: ['cat', 'dog'], starThresholds: { accuracy: [75,85,95] } }
    const gs = createGameState(wordLevel)
    let s = gs
    s = processKeystroke(s, 'c', wordLevel).state
    s = processKeystroke(s, 'a', wordLevel).state
    s = processKeystroke(s, 't', wordLevel).state
    expect(s.currentTargetIndex).toBe(1)
    expect(s.charIndex).toBe(0)
    expect(s.correct).toBe(3)
  })

  it('processKeystroke wrong match increments incorrect', () => {
    const gs = createGameState(level)
    const r = processKeystroke(gs, 'b', level)
    expect(r.state.incorrect).toBe(1)
    expect(r.state.combo).toBe(0)
    expect(r.feedback).toBe('incorrect')
  })

  it('processKeystroke detects level completion', () => {
    const gs = createGameState(level)
    let result
    for (let i = 0; i < level.targets.length; i++) {
      const targetChar = level.targets[result?.state?.currentTargetIndex ?? 0]?.[result?.state?.charIndex ?? 0] || 'a'
      result = processKeystroke(result?.state || gs, targetChar, level)
    }
    expect(result.state.isComplete).toBe(true)
  })

  it('getCurrentChar returns correct char', () => {
    const wordLevel = { targets: ['cat'], starThresholds: { accuracy: [75,85,95] } }
    const gs = createGameState(wordLevel)
    expect(getCurrentChar(gs, wordLevel)).toBe('c')
    const s1 = processKeystroke(gs, 'c', wordLevel).state
    expect(getCurrentChar(s1, wordLevel)).toBe('a')
  })

  it('calculateStars based on accuracy', () => {
    expect(calculateStars(15, 0, 96, level.starThresholds)).toBe(3)
    expect(calculateStars(14, 1, 90, level.starThresholds)).toBe(2)
    expect(calculateStars(10, 5, 60, level.starThresholds)).toBe(1)
  })

  it('calcAccuracy handles perfect', () => {
    expect(calcAccuracy(10, 0)).toBe(100)
  })

  it('calcAccuracy handles mixed', () => {
    expect(calcAccuracy(9, 1)).toBe(90)
  })

  it('calcWpm calculates correctly', () => {
    const result = calcWpm(50, 0, 60000)
    expect(result).toBe(10)
  })
})
```

- [ ] **Step 2: 实现 useGameEngine**

`src/hooks/useGameEngine.js`:
```js
export function createGameState(level) {
  return {
    currentTargetIndex: 0,
    charIndex: 0,
    correct: 0,
    incorrect: 0,
    combo: 0,
    maxCombo: 0,
    startTime: Date.now(),
    totalTargets: level.targets.length,
    isComplete: false,
    score: 0,
  }
}

export function processKeystroke(state, key, level) {
  if (state.isComplete) return { state, feedback: 'complete' }

  const currentTarget = level.targets[state.currentTargetIndex]
  const expectedChar = currentTarget[state.charIndex]
  const isCorrect = key.toLowerCase() === expectedChar.toLowerCase()

  let newState = { ...state }

  if (isCorrect) {
    newState.correct += 1
    newState.charIndex += 1
    newState.combo += 1
    newState.maxCombo = Math.max(newState.maxCombo, newState.combo)
    newState.score += 10 + Math.floor(newState.combo / 5) * 5

    if (newState.charIndex >= currentTarget.length) {
      newState.charIndex = 0
      newState.currentTargetIndex += 1
      if (newState.currentTargetIndex >= level.targets.length) {
        newState.isComplete = true
        newState.endTime = Date.now()
      }
    }
  } else {
    newState.incorrect += 1
    newState.combo = 0
  }

  return { state: newState, feedback: isCorrect ? 'correct' : 'incorrect' }
}

export function getCurrentChar(state, level) {
  if (state.isComplete) return null
  const target = level.targets[state.currentTargetIndex]
  return target ? target[state.charIndex] : null
}

export function calculateStars(correct, incorrect, accuracy, thresholds) {
  if (accuracy >= (thresholds.accuracy?.[2] ?? 95)) return 3
  if (accuracy >= (thresholds.accuracy?.[1] ?? 85)) return 2
  return 1
}

export function useGameEngine() {
  return { createGameState, processKeystroke, calculateStars }
}

export function calcAccuracy(correct, incorrect) {
  const total = correct + incorrect
  return total === 0 ? 100 : Math.round((correct / total) * 100)
}

export function calcWpm(correct, startTime, endTime) {
  const minutes = (endTime - startTime) / 60000
  return minutes > 0 ? Math.round((correct / 5) / minutes) : 0
}
```

- [ ] **Step 3: 运行测试**

Run: `cd /home/zjb/typing-adventure && npx vitest run src/hooks/useGameEngine.test.js`
Expected: all tests passed

---

### Task 5: 音效 Hook

**Files:**
- Create: `src/hooks/useSound.js`

- [ ] **Step 1: 实现 useSound**

```js
import { useCallback, useRef } from 'react'

const audioCtx = typeof AudioContext !== 'undefined' ? new AudioContext() : null

function playTone(frequency, duration, type = 'sine') {
  if (!audioCtx) return
  const osc = audioCtx.createOscillator()
  const gain = audioCtx.createGain()
  osc.type = type
  osc.frequency.value = frequency
  gain.gain.value = 0.15
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration)
  osc.connect(gain)
  gain.connect(audioCtx.destination)
  osc.start()
  osc.stop(audioCtx.currentTime + duration)
}

export function useSound() {
  const enabledRef = useRef(true)

  const playCorrect = useCallback(() => playTone(880, 0.1), [])
  const playIncorrect = useCallback(() => playTone(220, 0.2, 'square'), [])
  const playComplete = useCallback(() => {
    playTone(523, 0.15)
    setTimeout(() => playTone(659, 0.15), 150)
    setTimeout(() => playTone(784, 0.3), 300)
  }, [])
  const playAchievement = useCallback(() => {
    playTone(523, 0.1)
    setTimeout(() => playTone(659, 0.1), 100)
    setTimeout(() => playTone(784, 0.1), 200)
    setTimeout(() => playTone(1047, 0.3), 300)
  }, [])

  const setEnabled = useCallback((v) => { enabledRef.current = v }, [])

  return { playCorrect, playIncorrect, playComplete, playAchievement, setEnabled, enabledRef }
}
```

- [ ] **Step 2: 确认无报错**

Run: `cd /home/zjb/typing-adventure && npm run build`
Expected: 构建成功

---

### Task 6: 标题画面

**Files:**
- Create: `src/components/TitleScreen.jsx`

- [ ] **Step 1: 实现 TitleScreen**

```jsx
import { motion } from 'framer-motion'

export default function TitleScreen({ onStart }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="text-8xl mb-6"
      >
        🦊
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-5xl md:text-6xl text-forest-800 font-display mb-2 text-center"
      >
        Typing Adventure
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-xl text-forest-600 mb-10 text-center"
      >
        和小狐狸一起学习盲打吧！
      </motion.p>

      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onStart}
        className="bg-forest-500 hover:bg-forest-600 text-white text-2xl px-12 py-4 rounded-2xl shadow-lg font-display"
      >
        开始冒险 🚀
      </motion.button>
    </div>
  )
}
```

---

### Task 7: 世界地图 + 关卡节点

**Files:**
- Create: `src/components/WorldMap.jsx`
- Create: `src/components/LevelNode.jsx`

- [ ] **Step 1: 实现 LevelNode**

```jsx
import { motion } from 'framer-motion'

export default function LevelNode({ level, isLocked, isCompleted, stars, onSelect }) {
  return (
    <motion.button
      whileHover={isLocked ? {} : { scale: 1.1 }}
      whileTap={isLocked ? {} : { scale: 0.95 }}
      onClick={() => !isLocked && onSelect(level)}
      className={`
        relative flex flex-col items-center justify-center rounded-xl p-3 min-w-[72px]
        ${isLocked ? 'bg-gray-200 opacity-60 cursor-not-allowed' :
          isCompleted ? 'bg-forest-200 border-2 border-forest-400' :
          'bg-forest-500 text-white shadow-lg cursor-pointer'}
      `}
    >
      {isLocked ? (
        <span className="text-2xl">🔒</span>
      ) : (
        <>
          <span className="text-lg font-bold">{level.level}</span>
          {isCompleted && (
            <span className="text-sm">
              {'⭐'.repeat(stars)}
            </span>
          )}
        </>
      )}
    </motion.button>
  )
}
```

- [ ] **Step 2: 实现 WorldMap**

```jsx
import { motion } from 'framer-motion'
import { WORLDS, LEVELS } from '../data/curriculum'
import LevelNode from './LevelNode'

export default function WorldMap({ progress, onSelectLevel }) {
  const worlds = [1, 2, 3, 4]

  return (
    <div className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <span className="text-3xl">🦊</span>
          <div>
            <h1 className="text-3xl font-display text-forest-800">冒险地图</h1>
            <p className="text-forest-600">金币: 🪙 {progress.totalCoins}</p>
          </div>
        </div>

        {worlds.map(worldId => {
          const world = WORLDS.find(w => w.id === worldId)
          const worldLevels = LEVELS.filter(l => l.world === worldId)
          const unlocked = worldId <= progress.currentWorld

          return (
            <motion.div
              key={worldId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: worldId * 0.1 }}
              className={`mb-6 p-4 rounded-2xl ${unlocked ? 'bg-white shadow-md' : 'bg-gray-100 opacity-50'}`}
            >
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">{world.emoji}</span>
                <div>
                  <h2 className="text-xl font-display text-forest-800">{world.name}</h2>
                  <p className="text-sm text-forest-600">{world.description}</p>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {worldLevels.map(level => {
                  const result = progress.levelsCompleted[level.id]
                  return (
                    <LevelNode
                      key={level.id}
                      level={level}
                      isLocked={!unlocked || (level.level > 1 && !progress.levelsCompleted[`${worldId}-${level.level - 1}`] && !(worldId === progress.currentWorld && level.level === progress.currentLevel))}
                      isCompleted={!!result}
                      stars={result?.stars || 0}
                      onSelect={onSelectLevel}
                    />
                  )
                })}
              </div>
            </motion.div>
          )
        })}

        <div className="flex items-center justify-center gap-2 mt-4 text-forest-600 text-sm">
          <span>🔒 继续闯关解锁新世界</span>
        </div>
      </div>
    </div>
  )
}
```

---

### Task 8: 打字主界面

**Files:**
- Create: `src/components/GameScreen.jsx`
- Create: `src/components/CharacterBubble.jsx`
- Create: `src/components/TypingTarget.jsx`
- Create: `src/components/ProgressBar.jsx`
- Create: `src/components/VirtualKeyboard.jsx`
- Create: `src/components/FeedbackBar.jsx`

- [ ] **Step 1: 实现子组件**

`CharacterBubble.jsx`:
```jsx
import { motion, AnimatePresence } from 'framer-motion'

const MESSAGES = {
  start: ['试试打出这个字母吧！', '用正确的手指哦～', '加油，你可以的！'],
  correct: ['太棒了！👍', '很好！继续～', '厉害！👏', '就是这样！'],
  incorrect: ['再试试～', '没关系，再来！', '注意手指位置哦'],
  combo: ['连击高手！🔥', '太厉害了！🔥🔥', '无人能挡！🔥🔥🔥'],
  complete: ['你太棒了！🎉', '完美通关！⭐', '真厉害！'],
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

export default function CharacterBubble({ feedback, combo, level }) {
  let message = pick(MESSAGES.start)
  if (feedback === 'correct') message = combo >= 5 ? pick(MESSAGES.combo) : pick(MESSAGES.correct)
  else if (feedback === 'incorrect') message = pick(MESSAGES.incorrect)
  else if (feedback === 'complete') message = pick(MESSAGES.complete)

  return (
    <div className="flex items-center gap-4 bg-white/80 rounded-2xl px-5 py-3 shadow-sm">
      <motion.div
        key={feedback + combo}
        initial={{ scale: 1.2 }}
        animate={{ scale: 1 }}
        className="text-5xl"
      >
        🦊
      </motion.div>
      <div>
        <p className="text-forest-700 text-lg">{message}</p>
        {level.fingerHint && (
          <p className="text-forest-500 text-sm">💡 {level.fingerHint}</p>
        )}
      </div>
    </div>
  )
}
```

`TypingTarget.jsx`:
```jsx
import { motion, AnimatePresence } from 'framer-motion'

export default function TypingTarget({ target, charIndex, targetIndex, total, feedback }) {
  const color = feedback === 'incorrect' ? 'text-red-500' :
                feedback === 'correct' ? 'text-green-500' :
                'text-forest-800'

  return (
    <div className="text-center">
      <AnimatePresence mode="wait">
        <motion.div
          key={targetIndex + '-' + charIndex}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 20, opacity: 0 }}
          className={`text-7xl md:text-8xl font-display tracking-wider ${color} select-none`}
        >
          {target.length === 1 ? (
            <span>{target}</span>
          ) : (
            <span className="inline-flex gap-1">
              {target.split('').map((ch, i) => (
                <span key={i} className={i === charIndex ? 'bg-forest-200 rounded-lg px-1' : 'opacity-40'}>
                  {ch}
                </span>
              ))}
            </span>
          )}
        </motion.div>
      </AnimatePresence>
      <p className="text-forest-500 text-sm mt-2">{targetIndex + 1} / {total}</p>
    </div>
  )
}
```

`ProgressBar.jsx`:
```jsx
import { motion } from 'framer-motion'

export default function ProgressBar({ current, total }) {
  const pct = Math.round((current / total) * 100)
  return (
    <div className="w-full bg-forest-100 rounded-full h-4 overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.3 }}
        className="h-full bg-forest-400 rounded-full"
      />
    </div>
  )
}
```

`FeedbackBar.jsx`:
```jsx
export default function FeedbackBar({ score, combo, correct, incorrect, wpm }) {
  const total = correct + incorrect
  const accuracy = total === 0 ? 100 : Math.round((correct / total) * 100)
  return (
    <div className="flex gap-4 justify-center text-lg">
      <span className="bg-forest-100 px-4 py-2 rounded-xl text-forest-700">🪙 {score}</span>
      <span className="bg-forest-100 px-4 py-2 rounded-xl text-forest-700">🔥 {combo}</span>
      <span className="bg-forest-100 px-4 py-2 rounded-xl text-forest-700">🎯 {accuracy}%</span>
      <span className="bg-forest-100 px-4 py-2 rounded-xl text-forest-700">⚡ {wpm} WPM</span>
    </div>
  )
}
```

- [ ] **Step 2: 实现 VirtualKeyboard**

```jsx
const ROWS = [
  ['Q','W','E','R','T','Y','U','I','O','P'],
  ['A','S','D','F','G','H','J','K','L',';'],
  ['Z','X','C','V','B','N','M',',','.','/'],
]

export default function VirtualKeyboard({ targetLetter, feedback }) {
  const t = targetLetter?.toUpperCase()
  return (
    <div className="w-full max-w-2xl mx-auto">
      {ROWS.map((row, ri) => (
        <div key={ri} className="flex gap-1 justify-center mb-1">
          {row.map(key => {
            const isTarget = key === t
            const isHomeRow = ri === 1
            let bg = isHomeRow ? 'bg-forest-100' : 'bg-forest-50'
            if (isTarget) bg = feedback === 'incorrect' ? 'bg-red-400' : 'bg-forest-400'

            return (
              <div
                key={key}
                className={`
                  ${bg} ${isTarget ? 'text-white scale-110 shadow-md' : 'text-forest-700'}
                  rounded-lg w-9 h-11 md:w-11 md:h-12 flex items-center justify-center
                  text-sm md:text-base font-bold transition-all duration-100 select-none
                `}
              >
                {key}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: 实现 GameScreen**

```jsx
import { useState, useCallback, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { LEVELS } from '../data/curriculum'
import { createGameState, processKeystroke, calcAccuracy, calcWpm, getCurrentChar } from '../hooks/useGameEngine'
import { useSound } from '../hooks/useSound'
import CharacterBubble from './CharacterBubble'
import TypingTarget from './TypingTarget'
import ProgressBar from './ProgressBar'
import VirtualKeyboard from './VirtualKeyboard'
import FeedbackBar from './FeedbackBar'

export default function GameScreen({ levelId, onComplete }) {
  const level = LEVELS.find(l => l.id === levelId)
  const [state, setState] = useState(() => createGameState(level))
  const [feedback, setFeedback] = useState('start')
  const [wpm, setWpm] = useState(0)
  const sound = useSound()
  const intervalRef = useRef(null)

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setWpm(calcWpm(state.correct, state.startTime, Date.now()))
    }, 2000)
    return () => clearInterval(intervalRef.current)
  }, [state.correct, state.startTime])

  const handleKey = useCallback((e) => {
    if (e.repeat || state.isComplete) return
    if (e.key.length !== 1) return
    e.preventDefault()

    const result = processKeystroke(state, e.key, level)
    setState(result.state)
    setFeedback(result.feedback)

    if (result.feedback === 'correct') sound.playCorrect()
    else sound.playIncorrect()

    if (result.state.isComplete) {
      sound.playComplete()
      clearInterval(intervalRef.current)
      const accuracy = calcAccuracy(result.state.correct, result.state.incorrect)
      const finalWpm = calcWpm(result.state.correct, result.state.startTime, result.state.endTime)
      // Auto-advance after brief delay
      setTimeout(() => onComplete(result.state, accuracy, finalWpm), 1500)
    }
  }, [state, level, onComplete, sound])

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])

  if (!level) return <div className="p-8 text-center text-2xl text-forest-800">关卡不存在</div>

  const currentTarget = level.targets[state.currentTargetIndex] || ''
  const displayChar = getCurrentChar(state, level) ?? ''

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 p-4 md:p-8 flex flex-col items-center justify-between gap-4"
    >
      <div className="w-full max-w-2xl space-y-4">
        <CharacterBubble feedback={feedback} combo={state.combo} level={level} />
      </div>

      <div className="w-full max-w-2xl space-y-6">
        <TypingTarget
          target={currentTarget}
          charIndex={state.charIndex}
          targetIndex={state.currentTargetIndex}
          total={level.targets.length}
          feedback={feedback}
        />
        <ProgressBar current={state.currentTargetIndex} total={level.targets.length} />
      </div>

      <div className="w-full max-w-2xl space-y-4">
        <VirtualKeyboard targetLetter={displayChar} feedback={feedback} />
        <FeedbackBar
          score={state.score}
          combo={state.combo}
          correct={state.correct}
          incorrect={state.incorrect}
          wpm={wpm}
        />
      </div>
    </motion.div>
  )
}
```

---

### Task 9: 关卡结算画面

**Files:**
- Create: `src/components/LevelComplete.jsx`

- [ ] **Step 1: 实现 LevelComplete**

```jsx
import { motion } from 'framer-motion'

export default function LevelComplete({ result, accuracy, wpm, stars, coinsEarned, level, onNext, onRetry, onMap }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl shadow-xl p-8 max-w-sm w-full text-center space-y-4"
      >
        <motion.div
          initial={{ rotate: -20, scale: 0 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="text-6xl"
        >
          🦊
        </motion.div>

        <h2 className="text-3xl font-display text-forest-800">闯关完成！</h2>

        <div className="flex justify-center gap-1 text-4xl">
          {[1,2,3].map(n => (
            <motion.span
              key={n}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + n * 0.2 }}
            >
              {n <= stars ? '⭐' : '☆'}
            </motion.span>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 text-lg">
          <div className="bg-forest-50 rounded-xl p-3">
            <div className="text-forest-600 text-sm">准确率</div>
            <div className="text-forest-800 font-bold">{accuracy}%</div>
          </div>
          <div className="bg-forest-50 rounded-xl p-3">
            <div className="text-forest-600 text-sm">速度</div>
            <div className="text-forest-800 font-bold">{wpm} WPM</div>
          </div>
          <div className="bg-forest-50 rounded-xl p-3">
            <div className="text-forest-600 text-sm">最高连击</div>
            <div className="text-forest-800 font-bold">🔥 {result.maxCombo}</div>
          </div>
          <div className="bg-forest-50 rounded-xl p-3">
            <div className="text-forest-600 text-sm">获得金币</div>
            <div className="text-forest-800 font-bold">🪙 +{coinsEarned}</div>
          </div>
        </div>

        <div className="flex gap-3 justify-center mt-4">
          {onRetry && (
            <motion.button whileTap={{ scale: 0.95 }} onClick={onRetry} className="bg-forest-100 text-forest-700 px-6 py-3 rounded-xl font-display text-lg">
              重试 🔄
            </motion.button>
          )}
          {onNext && (
            <motion.button whileTap={{ scale: 0.95 }} onClick={onNext} className="bg-forest-500 text-white px-8 py-3 rounded-xl font-display text-lg shadow-md">
              下一关 →
            </motion.button>
          )}
        </div>

        <button onClick={onMap} className="text-forest-500 underline text-sm">返回地图</button>
      </motion.div>
    </div>
  )
}
```

---

### Task 10: 商店

**Files:**
- Create: `src/components/Shop.jsx`

- [ ] **Step 1: 实现 Shop**

```jsx
import { motion } from 'framer-motion'

const ITEMS = [
  { id: 'hat', emoji: '🎩', name: '小礼帽', cost: 200 },
  { id: 'scarf', emoji: '🧣', name: '红围巾', cost: 300 },
  { id: 'boots', emoji: '🥾', name: '小靴子', cost: 500 },
  { id: 'glasses', emoji: '🕶️', name: '太阳镜', cost: 800 },
  { id: 'crown', emoji: '👑', name: '金皇冠', cost: 1200 },
  { id: 'wings', emoji: '🦋', name: '蝴蝶翅膀', cost: 2000 },
]

export default function Shop({ progress, onBuy, onBack }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 p-6">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="text-forest-600 text-lg">← 返回</button>
          <h1 className="text-3xl font-display text-forest-800">商店</h1>
          <span className="text-lg">🪙 {progress.totalCoins}</span>
        </div>

        <div className="space-y-3">
          {ITEMS.map(item => {
            const owned = progress.equippedItems.includes(item.id)
            const affordable = progress.totalCoins >= item.cost

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm"
              >
                <span className="text-4xl">{item.emoji}</span>
                <div className="flex-1">
                  <h3 className="text-xl text-forest-800">{item.name}</h3>
                  <p className="text-forest-500">{owned ? '已拥有 ✅' : `🪙 ${item.cost}`}</p>
                </div>
                <button
                  onClick={() => onBuy(item.id)}
                  disabled={owned || !affordable}
                  className={`
                    px-4 py-2 rounded-xl font-display text-sm
                    ${owned ? 'bg-forest-100 text-forest-400 cursor-default' :
                      affordable ? 'bg-forest-500 text-white' :
                      'bg-gray-200 text-gray-400 cursor-not-allowed'}
                  `}
                >
                  {owned ? '使用中' : affordable ? '购买' : '金币不够'}
                </button>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
```

---

### Task 11: 成就页面

**Files:**
- Create: `src/components/Achievements.jsx`

- [ ] **Step 1: 实现 Achievements**

```jsx
import { motion } from 'framer-motion'

const ALL_ACHIEVEMENTS = [
  { id: 'first_complete', name: '初次闯关', desc: '完成第一关', icon: '🎮' },
  { id: 'first_3star', name: '三星起步', desc: '首次三星通关', icon: '⭐' },
  { id: 'combo30', name: '连击王', desc: '达到30连击', icon: '🔥' },
  { id: 'wpm20', name: '速度之星', desc: '达到20 WPM', icon: '⚡' },
  { id: 'perfect_world', name: '世界征服者', desc: '一个世界全三星', icon: '👑' },
  { id: 'all_3star', name: '完美毕业', desc: '40关全部三星', icon: '🏆' },
  { id: 'shopaholic', name: '购物达人', desc: '购买5件商品', icon: '🛍️' },
  { id: 'persistent', name: '坚持不懈', desc: '完成所有40关', icon: '💪' },
]

export default function Achievements({ unlocked, onBack }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-forest-100 to-forest-200 p-6">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack} className="text-forest-600 text-lg">← 返回</button>
          <h1 className="text-3xl font-display text-forest-800">成就</h1>
          <span className="text-forest-500">{unlocked.length}/{ALL_ACHIEVEMENTS.length}</span>
        </div>

        <div className="space-y-3">
          {ALL_ACHIEVEMENTS.map(a => {
            const isUnlocked = unlocked.includes(a.id)
            return (
              <motion.div
                key={a.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`rounded-2xl p-4 flex items-center gap-4 ${isUnlocked ? 'bg-white shadow-sm' : 'bg-gray-100 opacity-50'}`}
              >
                <span className={`text-4xl ${isUnlocked ? '' : 'grayscale'}`}>{a.icon}</span>
                <div>
                  <h3 className={`text-xl ${isUnlocked ? 'text-forest-800' : 'text-gray-400'}`}>{a.name}</h3>
                  <p className={`text-sm ${isUnlocked ? 'text-forest-500' : 'text-gray-400'}`}>{a.desc}</p>
                </div>
                {isUnlocked && <span className="ml-auto text-2xl">✅</span>}
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
```

---

### Task 12: 整合所有组件到 App

**Files:**
- Modify: `src/App.jsx`

- [ ] **Step 1: 整合 App.jsx**

```jsx
import { GameProvider, useGame } from './store/GameContext'
import { LEVELS } from './data/curriculum'
import { getNextLevel } from './store/progressStore'
import { calculateStars, calcAccuracy, calcWpm } from './hooks/useGameEngine'
import TitleScreen from './components/TitleScreen'
import WorldMap from './components/WorldMap'
import GameScreen from './components/GameScreen'
import LevelComplete from './components/LevelComplete'
import Shop from './components/Shop'
import Achievements from './components/Achievements'

function AppContent() {
  const { state, dispatch } = useGame()
  const { screen, progress } = state
  const levelId = `${progress.currentWorld}-${progress.currentLevel}`

  const handleStart = () => dispatch({ type: 'SET_SCREEN', payload: 'map' })

  const handleSelectLevel = (level) => {
    const newProgress = { ...progress, currentWorld: level.world, currentLevel: level.level }
    dispatch({ type: 'UPDATE_PROGRESS', payload: newProgress })
    dispatch({ type: 'SET_SCREEN', payload: 'game' })
  }

  const handleLevelComplete = (gameResult, accuracy, wpm) => {
    const level = LEVELS.find(l => l.id === levelId)
    const stars = calculateStars(gameResult.correct, gameResult.incorrect, accuracy, level.starThresholds)
    const coinsEarned = gameResult.score

    const completed = { ...progress.levelsCompleted, [levelId]: { stars, bestSpeed: wpm, bestAccuracy: accuracy, coinsEarned } }
    const next = getNextLevel(progress.currentWorld, progress.currentLevel, completed)

    let newProgress = {
      ...progress,
      levelsCompleted: completed,
      totalCoins: progress.totalCoins + coinsEarned,
    }

    if (next && (!progress.levelsCompleted[`${next.world}-${next.level}`] || next.world > progress.currentWorld)) {
      newProgress.currentWorld = next.world
      newProgress.currentLevel = next.level
    }

    // Check achievements
    const newAchievements = [...progress.unlockedAchievements]
    if (!newAchievements.includes('first_complete') && Object.keys(completed).length >= 1) newAchievements.push('first_complete')
    if (!newAchievements.includes('first_3star') && Object.values(completed).some((r) => r.stars === 3)) newAchievements.push('first_3star')
    if (stars === 3 && !newAchievements.includes('first_3star')) newAchievements.push('first_3star')
    newProgress.unlockedAchievements = newAchievements

    if (gameResult.maxCombo >= 30 && !newAchievements.includes('combo30')) {
      newAchievements.push('combo30')
      newProgress.unlockedAchievements = [...newAchievements]
    }

    if (Object.keys(completed).length >= 40 && !newAchievements.includes('persistent')) {
      newAchievements.push('persistent')
      newProgress.unlockedAchievements = [...newAchievements]
    }

    // Check all 3-star
    const allWorldLevels = LEVELS.filter(l => l.world === progress.currentWorld)
    if (allWorldLevels.every(l => completed[l.id]?.stars === 3) && !newAchievements.includes('perfect_world')) {
      newAchievements.push('perfect_world')
      newProgress.unlockedAchievements = [...newAchievements]
    }

    if (Object.keys(completed).length === 40 && Object.values(completed).every(r => r.stars === 3) && !newAchievements.includes('all_3star')) {
      newAchievements.push('all_3star')
      newProgress.unlockedAchievements = [...newAchievements]
    }

    dispatch({ type: 'UPDATE_PROGRESS', payload: newProgress })
    dispatch({ type: 'SET_GAME_STATE', payload: { result: gameResult, accuracy, wpm, stars, coinsEarned, level } })
    dispatch({ type: 'SET_SCREEN', payload: 'complete' })
  }

  const handleNextLevel = () => {
    const next = getNextLevel(progress.currentWorld, progress.currentLevel, progress.levelsCompleted)
    if (next) {
      const newProgress = { ...progress, currentWorld: next.world, currentLevel: next.level }
      dispatch({ type: 'UPDATE_PROGRESS', payload: newProgress })
      dispatch({ type: 'SET_SCREEN', payload: 'game' })
    } else {
      dispatch({ type: 'SET_SCREEN', payload: 'map' })
    }
  }

  if (screen === 'title') return <TitleScreen onStart={handleStart} />
  if (screen === 'map') return (
    <div>
      <WorldMap progress={progress} onSelectLevel={handleSelectLevel} />
      <div className="fixed bottom-4 left-0 right-0 flex justify-center gap-4">
        <button onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'shop' })} className="bg-white shadow-md rounded-xl px-5 py-2 text-forest-700 font-display">🏪 商店</button>
        <button onClick={() => dispatch({ type: 'SET_SCREEN', payload: 'achievements' })} className="bg-white shadow-md rounded-xl px-5 py-2 text-forest-700 font-display">🏆 成就</button>
      </div>
    </div>
  )
  if (screen === 'game') return <GameScreen levelId={levelId} onComplete={handleLevelComplete} />
  if (screen === 'complete' && state.gameState) {
    const { result, accuracy, wpm, stars, coinsEarned, level } = state.gameState
    const next = getNextLevel(progress.currentWorld, progress.currentLevel, progress.levelsCompleted)
    return (
      <LevelComplete
        result={result} accuracy={accuracy} wpm={wpm}
        stars={stars} coinsEarned={coinsEarned} level={level}
        onNext={next ? handleNextLevel : null}
        onRetry={() => dispatch({ type: 'SET_SCREEN', payload: 'game' })}
        onMap={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })}
      />
    )
  }
  if (screen === 'shop') return <Shop progress={progress} onBuy={(itemId) => {
    const item = [{id:'hat',cost:200},{id:'scarf',cost:300},{id:'boots',cost:500},{id:'glasses',cost:800},{id:'crown',cost:1200},{id:'wings',cost:2000}].find(i => i.id === itemId)
    if (progress.totalCoins >= item.cost) {
      dispatch({ type: 'UPDATE_PROGRESS', payload: { ...progress, totalCoins: progress.totalCoins - item.cost, equippedItems: [...progress.equippedItems, itemId] } })
    }
  }} onBack={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })} />
  if (screen === 'achievements') return <Achievements unlocked={progress.unlockedAchievements} onBack={() => dispatch({ type: 'SET_SCREEN', payload: 'map' })} />

  return <TitleScreen onStart={handleStart} />
}

export default function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  )
}
```

- [ ] **Step 2: 构建验证**

Run: `cd /home/zjb/typing-adventure && npm run build`
Expected: Build 成功，无错误

---

### Task 13: 启动验证

- [ ] **Step 1: 启动开发服务器**

Run: `cd /home/zjb/typing-adventure && npm run dev`

手动验证：
- 标题画面能正常显示动画
- 点击"开始冒险"进入世界地图
- 世界地图显示4个世界，第1个世界可进入
- 关卡节点可点击，进入打字界面
- 键盘输入能正确匹配目标字母
- 输入正确/错误有反馈和音效
- 完成所有题目后弹出结算画面
- 商店页面正常显示
- 成就页面正常显示
