// ==================== 虚拟人相关类型 ====================
export interface AvatarConfig {
  appId: string
  appSecret: string
}

export interface AvatarState {
  connected: boolean
  speaking: boolean
  thinking: boolean
}

// ==================== ASR相关类型 ====================
export interface AsrConfig {
  provider: 'tx'
  appId: string | number
  secretId: string
  secretKey: string
  vadSilenceTime?: number
}

export interface AsrCallbacks {
  onFinished: (text: string) => void
  onError: (error: any) => void
}

// ==================== LLM相关类型 ====================
export type LlmProvider = 'doubao' | 'dashscope' | 'siliconflow'

export interface LlmConfig {
  provider: LlmProvider
  model: string
  apiKey: string
  baseURL?: string
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

// ==================== 故事相关类型 ====================
export interface Story {
  id: string
  title: string
  cover: string
  category: StoryCategory
  description: string
  chapters: Chapter[]
  characters: Character[]
}

export interface Chapter {
  id: string
  title: string
  content: string
  choices?: Choice[]
  nextChapter?: string
}

export interface Choice {
  id: string
  text: string
  nextChapter: string
  consequence?: string
}

export interface Character {
  id: string
  name: string
  description: string
  voiceStyle?: string
}

export type StoryCategory = 'fairy' | 'adventure' | 'mystery' | 'chinese' | 'custom'

export type StoryMode = 'classic' | 'improvise'

export interface StoryProgress {
  storyId: string
  currentChapterId: string
  choicesMade: Array<{
    chapterId: string
    choiceId: string
  }>
  startTime: number
  lastPlayTime: number
}

// ==================== 应用状态类型 ====================
export interface AppState {
  // 虚拟人配置
  avatar: {
    appId: string
    appSecret: string
    connected: boolean
    instance: any
  }

  // ASR配置
  asr: {
    provider: string
    appId: string | number
    secretId: string
    secretKey: string
    isListening: boolean
  }

  // LLM配置
  llm: {
    provider: LlmProvider
    model: string
    apiKey: string
  }

  // UI状态
  ui: {
    text: string
    subTitleText: string
    currentView: 'selector' | 'story' | 'config'
    isLoading: boolean
  }

  // 故事状态
  story: {
    mode: StoryMode
    currentStory: Story | null
    currentChapter: Chapter | null
    isPlaying: boolean
    isPaused: boolean
    progress: StoryProgress | null
    customTheme: string
    selectedCategory: StoryCategory
  }
}

export interface AppStore {
  connectAvatar(): Promise<void>
  disconnectAvatar(): void
  sendMessage(text: string): Promise<string | undefined>
  startVoiceInput(callbacks: AsrCallbacks): void
  stopVoiceInput(): void
}

// ==================== SDK事件类型 ====================
export interface SdkEvent {
  type: 'subtitle_on' | 'subtitle_off' | string
  text?: string
  [key: string]: any
}

// ==================== 全局窗口类型扩展 ====================
declare global {
  interface Window {
    XmovAvatar: any
    CryptoJSTest: any
    CryptoJS: any
    WebAudioSpeechRecognizer: any
  }
}
