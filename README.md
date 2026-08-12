# AI 灵宠竞技场

AI 驱动的怀旧养成轻竞技电子宠物游戏 —— 无需下载，浏览器即开即玩。

## 快速开始

```bash
# 启动本地服务器（ES Module 需要 HTTP 服务）
python3 -m http.server 8080
```

浏览器访问 [http://localhost:8080](http://localhost:8080) 开始游戏。

- **游戏入口**：`index.html`
- **创意方案页**：`ai-pet-arena.html`

## 游戏特色

- **灵宠养成**：喂食、玩耍、训练、休息，塑造专属性格
- **AI 性格系统**：根据互动习惯动态调整五维性格画像
- **轻竞技对战**：回合制竞技场，属性克制 + 技能 + 防御策略
- **ELO 匹配**：智能匹配同水平 AI 对手
- **本地存档**：进度自动保存在浏览器 localStorage

## 项目结构

```
├── index.html              # 游戏主入口
├── ai-pet-arena.html       # 创意方案介绍页
├── css/game.css            # 游戏样式
├── js/
│   ├── app.js              # 应用主逻辑
│   ├── pet.js              # 灵宠系统
│   ├── battle.js           # 战斗引擎
│   ├── ai.js               # AI 对手与性格
│   ├── ui.js               # 界面渲染
│   └── storage.js          # 存档管理
└── assets/                 # 图片资源
```

## 技术栈

- 纯 HTML / CSS / JavaScript（ES Modules）
- 无构建工具依赖，开箱即用
- ECharts 图表（方案介绍页）

## 玩法提示

1. 领养灵宠，选择名字和元素属性
2. 每日照顾灵宠（心情、饱食、体力）
3. 状态良好时进入竞技场对战
4. 战斗中善用属性克制和防御策略
5. 在档案页查看 AI 生成的性格画像
