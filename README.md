# 织梦师 (Story Weaver)

<div align="center">

基于数字人技术的AI互动叙事应用，让故事变成会说话、会互动的沉浸式体验。

---

## 项目简介

**织梦师**是一款创新的AI互动故事应用，将传统的故事讲述与先进的数字人技术和大语言模型相结合，创造出前所未有的互动体验。用户不再是 passive 的听众，而是故事的参与者和共创者。

### 核心特性

- 🎭 **数字人故事讲述者**：生动的数字人化身织梦师，声情并茂地讲述故事
- 🤖 **AI智能创作**：支持预设故事和即兴创作两种模式
- 🎯 **互动式叙事**：用户可以随时打断提问、选择剧情分支、影响故事走向
- 🎨 **多模型支持**：支持豆包、魔塔社区（阿里云灵积）、硅基流动等多种大模型
- 📚 **多分类故事库**：童话、冒险、悬疑、中国故事等多种类型
- 💾 **自动存档**：故事进度自动保存，随时继续上次的故事

---

## 技术栈

| 技术 | 版本 | 说明 |
|------|------|------|
| **Vue** | 3.5.18 | 前端框架（Composition API） |
| **TypeScript** | 5.8.3 | 类型安全 |
| **Vite** | 7.1.2 | 构建工具 |
| **XmovAvatar** | - | 数字人 SDK |
| **腾讯云ASR** | - | 语音识别 |
| **OpenAI SDK** | 5.12.2 | 大模型 API 客户端 |

---

## 快速开始

### 前置要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

应用将在 `http://localhost:3000` 启动。

### 构建生产版本

```bash
npm run build
```

构建产物将输出到 `dist` 目录。

### 预览生产版本

```bash
npm run preview
```

---

## 配置说明

### 1. 数字人 SDK 配置

在设置面板中填写：

- **APP ID**：魔珐星云应用 ID
- **APP Secret**：魔珐星云应用密钥

### 2. 语音识别配置（腾讯云ASR）

- **ASR App ID**：腾讯云 ASR 应用 ID
- **ASR Secret ID**：腾讯云 Secret ID
- **ASR Secret Key**：腾讯云 Secret Key

### 3. 大语言模型配置

提供三种模型提供商：

*注意：目前仅测试了豆包和魔塔社区，未测试硅基流动，如需支持硅基流动请自行测试并反馈。*

| 提供商 | 默认模型 | 官网 |
|--------|---------|------|
| **豆包** | doubao-1-5-pro-32k-250115 | https://www.volcengine.com/product/ark |
| **魔塔社区（阿里云灵积）** | qwen-plus | https://dashscope.aliyun.com/ |
| **硅基流动** | Qwen/Qwen2.5-7B-Instruct | https://siliconflow.cn/ |

#### 配置步骤

1. 选择模型提供商
2. 输入模型名称（支持自定义，建议使用默认模型）
3. 填写对应提供商的 API Key

**豆包 API Key 获取**：访问[火山方舟控制台](https://console.volcengine.com/ark)

**魔塔社区 API Key 获取**：访问[阿里云灵积控制台](https://dashscope.console.aliyun.com/)

**硅基流动 API Key 获取**：访问[硅基流动控制台](https://cloud.siliconflow.cn/)

---

## 项目结构

```
story-weaver/
├── public/                 # 静态资源
│   ├── cryptojs.js        # 加密库
│   ├── speechrecognizer.js # 语音识别
│   └── images/            # 故事插图
├── src/
│   ├── main.ts            # 应用入口
│   ├── App.vue            # 根组件
│   ├── components/        # Vue组件
│   │   ├── AvatarPanel.vue      # 数字人面板
│   │   ├── ChatInput.vue        # 对话输入组件
│   │   ├── ChoicePanel.vue      # 剧情选择面板
│   │   ├── ConfigPanel.vue      # 配置面板
│   │   ├── StorySelector.vue    # 故事选择器
│   │   └── StoryStage.vue       # 故事舞台
│   ├── stores/            # 状态管理
│   │   └── app.ts              # 应用状态
│   ├── services/          # 服务层
│   │   ├── avatar.ts           # 数字人 SDK 服务
│   │   ├── llm.ts              # 大语言模型服务
│   │   └── story.ts            # 故事逻辑服务
│   ├── composables/       # Vue组合式函数
│   │   └── useAsr.ts           # 语音识别 Hook
│   ├── types/             # TypeScript类型
│   │   └── index.ts             # 类型定义
│   ├── constants/         # 常量定义
│   │   ├── index.ts             # 应用常量
│   │   └── stories.ts           # 故事数据
│   └── utils/             # 工具函数
│       ├── index.ts             # 通用工具
│       └── sdk-loader.ts        # SDK加载器
├── index.html             # HTML入口
├── package.json           # 项目配置
├── tsconfig.json          # TypeScript配置
├── vite.config.ts         # Vite配置
└── README.md              # 本文档
```

---

## 功能模块

### 1. 故事模式

#### 经典故事模式
- 从预设的故事库中选择故事
- 跟随预定义的剧情发展
- 在关键节点可以做出选择，影响结局
- 支持多分支剧情和多结局

#### 即兴创作模式
- 用户输入主题或元素
- AI 实时创作故事内容
- 用户可以通过选择影响剧情走向
- 每次体验都独一无二

### 2. 故事分类

| 分类 | 图标 | 描述 |
|------|------|------|
| 童话故事 | 🧚 | 温馨的童话故事，适合亲子共读 |
| 冒险故事 | ⚔️ | 刺激的冒险故事，充满挑战与选择 |
| 悬疑故事 | 🔍 | 推理解谜故事，烧脑有趣 |
| 中国故事 | 🏮 | 传统文化故事，富有教育意义 |

### 3. 互动功能

- **语音输入**：随时通过语音与织梦师对话
- **文字输入**：备用的文字输入方式
- **剧情选择**：在关键节点选择不同的剧情分支
- **中断提问**：随时暂停故事，向织梦师提问
- **自动存档**：故事进度自动保存到本地存储

---

## 核心设计

### 状态管理

使用 Vue 3 的 `reactive` 和 `ref` 进行状态管理，分为以下几个部分：

- `avatar`：数字人连接状态和实例
- `asr`：语音识别配置和状态
- `llm`：大模型配置
- `ui`：UI 状态（当前视图、加载中等）
- `story`：故事状态（当前故事、章节、播放状态等）

### 架构模式

采用 **服务层 + 组合式函数** 的架构：

- **Services**：封装业务逻辑（avatar、llm、story）
- **Composables**：提供可复用的 Vue 组合式函数
- **Components**：专注于 UI 展示和用户交互

### 数据流

```
用户操作 → Vue组件 → AppStore → Services → SDK/API
                  ↓
              状态更新 → 响应式更新UI
```

---

## 界面设计

### 设计风格

- **主色调**：暖黄(#FFF8E7)、故事蓝(#4A6FA5)、梦幻紫(#9B7ED9)
- **视觉风格**：温馨、梦幻、童话感
- **字体**：圆润友好的无衬线字体
- **动画**：流畅的过渡效果，增强用户体验

### 核心界面

1. **故事选择页**：浏览和选择故事
2. **故事舞台页**：沉浸式故事体验
3. **配置面板**：配置各种服务的 API Key

---

## 依赖说明

### 生产依赖

```json
{
  "vue": "^3.5.18"
}
```

### 开发依赖

```json
{
  "@vitejs/plugin-vue": "^6.0.1",
  "@vue/tsconfig": "^0.7.0",
  "typescript": "~5.8.3",
  "vite": "^7.1.2",
  "vue-tsc": "^3.0.5",
  "openai": "^5.12.2"
}
```

---

## 贡献指南

欢迎提交 Issue 和 Pull Request！

### 开发流程

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 代码规范

- 遵循 TypeScript 最佳实践
- 使用 Vue 3 Composition API
- 组件命名使用 PascalCase
- 函数命名使用 camelCase
- 常量命名使用 UPPER_SNAKE_CASE

---

## 许可证

本项目仅供学习和交流使用。

---

## 联系方式

如有问题或建议，欢迎通过 Issue 提出。

---

## 致谢

感谢以下技术和服务的支持：

- [Vue.js](https://vuejs.org/) - 渐进式 JavaScript 框架
- [Vite](https://vitejs.dev/) - 下一代前端构建工具
- [TypeScript](https://www.typescriptlang.org/) - JavaScript 的超集
- [魔珐星云](https://www.xmov3d.com/) - 数字人 SDK
- [腾讯云](https://cloud.tencent.com/product/asr) - 语音识别服务
- [阿里云](https://dashscope.aliyun.com/) - 灵积大模型平台
- [火山方舟](https://www.volcengine.com/product/ark) - 豆包大模型

---

<div align="center">

**用故事编织梦想，让互动温暖人心**

Made with ❤️ by Story Weaver Team


