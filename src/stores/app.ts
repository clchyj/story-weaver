import { reactive, ref, watch } from 'vue'
import type { AppState, Story, Chapter, StoryProgress, ChatMessage, LlmProvider } from '../types'
import { LLM_CONFIG, APP_CONFIG, LLM_PROVIDERS } from '../constants'
import { validateConfig, delay, generateSSML, splitSentence, saveToStorage, loadFromStorage } from '../utils'
import { avatarService } from '../services/avatar'
import { llmService } from '../services/llm'
import { storyService } from '../services/story'

// 配置存储的key
const CONFIG_STORAGE_KEY = 'story_weaver_config'

// 配置类型
interface SavedConfig {
  avatar: {
    appId: string
    appSecret: string
  }
  asr: {
    appId: string | number
    secretId: string
    secretKey: string
  }
  llm: {
    model: string
    apiKey: string
  }
}

// 从本地加载配置
function loadSavedConfig(): Partial<SavedConfig> {
  return loadFromStorage<Partial<SavedConfig>>(CONFIG_STORAGE_KEY, {})
}

// 保存配置到本地
function saveConfig(config: SavedConfig): void {
  saveToStorage(CONFIG_STORAGE_KEY, config)
}

// 加载已保存的配置
const savedConfig = loadSavedConfig()

// 应用状态
export const appState = reactive<AppState>({
  avatar: {
    appId: savedConfig.avatar?.appId || '',
    appSecret: savedConfig.avatar?.appSecret || '',
    connected: false,
    instance: null
  },
  asr: {
    provider: 'tx',
    appId: savedConfig.asr?.appId || '',
    secretId: savedConfig.asr?.secretId || '',
    secretKey: savedConfig.asr?.secretKey || '',
    isListening: false
  },
  llm: {
    provider: savedConfig.llm?.provider || LLM_CONFIG.DEFAULT_PROVIDER,
    model: savedConfig.llm?.model || LLM_CONFIG.DEFAULT_MODEL,
    apiKey: savedConfig.llm?.apiKey || ''
  },
  ui: {
    text: '',
    subTitleText: '',
    currentView: 'selector',
    isLoading: false
  },
  story: {
    mode: 'classic',
    currentStory: null,
    currentChapter: null,
    isPlaying: false,
    isPaused: false,
    progress: null,
    customTheme: '',
    selectedCategory: 'fairy'
  }
})

// 监听配置变化并自动保存
watch(
  () => ({
    avatar: {
      appId: appState.avatar.appId,
      appSecret: appState.avatar.appSecret
    },
    asr: {
      appId: appState.asr.appId,
      secretId: appState.asr.secretId,
      secretKey: appState.asr.secretKey
    },
    llm: {
      provider: appState.llm.provider,
      model: appState.llm.model,
      apiKey: appState.llm.apiKey
    }
  }),
  (newConfig) => {
    saveConfig(newConfig)
    console.log('配置已自动保存')
  },
  { deep: true }
)

// 虚拟人状态
export const avatarState = ref('')

// 对话历史（用于即兴创作模式）
export const conversationHistory = ref<ChatMessage[]>([])

// Store类
export class AppStore {
  /**
   * 连接虚拟人
   */
  async connectAvatar(): Promise<void> {
    const { appId, appSecret } = appState.avatar

    if (!validateConfig({ appId, appSecret }, ['appId', 'appSecret'])) {
      throw new Error('appId 或 appSecret 为空')
    }

    try {
      const avatar = await avatarService.connect({
        appId,
        appSecret
      }, {
        onSubtitleOn: (text: string) => {
          appState.ui.subTitleText = text
        },
        onSubtitleOff: () => {
          appState.ui.subTitleText = ''
        },
        onStateChange: (state: string) => {
          avatarState.value = state
        }
      })

      appState.avatar.instance = avatar
      appState.avatar.connected = true
    } catch (error) {
      appState.avatar.connected = false
      throw error
    }
  }

  /**
   * 断开虚拟人连接
   */
  disconnectAvatar(): void {
    if (appState.avatar.instance) {
      avatarService.disconnect(appState.avatar.instance)
      appState.avatar.instance = null
      appState.avatar.connected = false
      avatarState.value = ''
    }
  }

  /**
   * 开始播放故事
   */
  async startStory(story: Story): Promise<void> {
    appState.story.currentStory = story
    const firstChapter = storyService.getFirstChapter(story)

    if (!firstChapter) {
      throw new Error('故事没有章节')
    }

    appState.story.currentChapter = firstChapter
    appState.story.progress = storyService.createProgress(story.id, firstChapter.id)
    appState.story.isPlaying = true
    appState.story.isPaused = false
    appState.ui.currentView = 'story'

    // 开始讲述
    await this.narrateCurrentChapter()
  }

  /**
   * 继续之前的故事
   */
  async resumeStory(story: Story, progress: StoryProgress): Promise<void> {
    appState.story.currentStory = story
    appState.story.progress = progress

    const chapter = storyService.getChapterById(story, progress.currentChapterId)
    if (!chapter) {
      throw new Error('无法找到章节')
    }

    appState.story.currentChapter = chapter
    appState.story.isPlaying = true
    appState.story.isPaused = false
    appState.ui.currentView = 'story'

    await this.narrateCurrentChapter()
  }

  /**
   * 讲述当前章节
   */
  async narrateCurrentChapter(): Promise<void> {
    const { currentChapter, currentStory } = appState.story
    const { instance } = appState.avatar

    if (!currentChapter || !instance || !currentStory) {
      console.error('[AppStore] narrateCurrentChapter: 缺少必要参数', {
        hasChapter: !!currentChapter,
        hasInstance: !!instance,
        hasStory: !!currentStory
      })
      return
    }

    appState.ui.isLoading = true
    console.log('[AppStore] 开始讲述章节:', currentChapter.title)

    try {
      await this.waitForAvatarReady()

      const content = storyService.formatChapterForNarration(currentChapter)
      console.log('[AppStore] 章节内容长度:', content.length)

      // 检查是否配置了 API Key
      if (!appState.llm.apiKey) {
        console.log('[AppStore] 未配置 API Key，直接讲述原始内容')
        await this.speakText(content)
        return
      }

      // 使用LLM优化讲述内容
      console.log('[AppStore] 调用 LLM 优化内容...')

      // 获取当前provider的baseURL
      const providerConfig = LLM_PROVIDERS.find(p => p.value === appState.llm.provider)
      const baseURL = providerConfig?.baseURL

      const stream = await llmService.narrateStory(
        {
          provider: appState.llm.provider,
          model: appState.llm.model,
          apiKey: appState.llm.apiKey,
          baseURL
        },
        content
      )

      // 流式播报
      let buffer = ''
      let isFirstChunk = true
      let hasContent = false

      for await (const chunk of stream) {
        if (appState.story.isPaused) {
          break
        }

        hasContent = true
        buffer += chunk
        const arr = splitSentence(buffer)

        if (arr.length > 1) {
          const ssml = generateSSML(arr[0] || '')
          if (isFirstChunk) {
            console.log('[AppStore] 开始播报第一句')
            instance.speak(ssml, true, false)
            isFirstChunk = false
          } else {
            instance.speak(ssml, false, false)
          }
          buffer = arr[1] || ''
        }
      }

      // 如果没有收到任何内容，回退到直接讲述
      if (!hasContent) {
        console.log('[AppStore] LLM 无返回，直接讲述原始内容')
        await this.speakText(content)
        return
      }

      // 处理剩余内容
      if (buffer.length > 0 && !appState.story.isPaused) {
        const ssml = generateSSML(buffer)
        if (isFirstChunk) {
          instance.speak(ssml, true, false)
        } else {
          instance.speak(ssml, false, false)
        }
      }

      // 结束标记
      if (!appState.story.isPaused) {
        const finalSsml = generateSSML('')
        instance.speak(finalSsml, false, true)
        console.log('[AppStore] 讲述完成')
      }

    } catch (error) {
      console.error('[AppStore] 讲述故事失败:', error)
      // 回退到直接讲述原始内容
      try {
        const content = storyService.formatChapterForNarration(currentChapter)
        await this.speakText(content)
      } catch (fallbackError) {
        console.error('[AppStore] 回退讲述也失败:', fallbackError)
      }
    } finally {
      appState.ui.isLoading = false
    }
  }

  /**
   * 直接讲述文本（不经过 LLM）
   */
  private async speakText(text: string): Promise<void> {
    const { instance } = appState.avatar
    if (!instance) return

    // 按标点分句
    const sentences = text.split(/(?<=[。！？；\n])/).filter(s => s.trim())
    let isFirst = true

    for (const sentence of sentences) {
      if (appState.story.isPaused) break

      const ssml = generateSSML(sentence.trim())
      if (isFirst) {
        instance.speak(ssml, true, false)
        isFirst = false
      } else {
        instance.speak(ssml, false, false)
      }
    }

    if (!appState.story.isPaused) {
      const finalSsml = generateSSML('')
      instance.speak(finalSsml, false, true)
    }
  }

  /**
   * 做出选择，进入下一章节
   */
  async makeChoice(choiceId: string): Promise<void> {
    const { currentStory, currentChapter, progress } = appState.story

    if (!currentStory || !currentChapter || !progress) return

    const nextChapter = storyService.getNextChapter(currentStory, currentChapter, choiceId)

    if (!nextChapter) {
      console.log('故事结束')
      this.endStory()
      return
    }

    // 更新进度
    appState.story.progress = storyService.updateProgress(progress, nextChapter.id, choiceId)
    appState.story.currentChapter = nextChapter

    // 讲述下一章节
    await this.narrateCurrentChapter()

    // 检查是否是结局
    if (storyService.isEnding(nextChapter)) {
      setTimeout(() => this.endStory(), 3000)
    }
  }

  /**
   * 继续到下一章节（无选择的情况）
   */
  async continueStory(): Promise<void> {
    const { currentStory, currentChapter, progress } = appState.story

    if (!currentStory || !currentChapter || !progress) return

    const nextChapter = storyService.getNextChapter(currentStory, currentChapter)

    if (!nextChapter) {
      this.endStory()
      return
    }

    appState.story.progress = storyService.updateProgress(progress, nextChapter.id)
    appState.story.currentChapter = nextChapter

    await this.narrateCurrentChapter()

    if (storyService.isEnding(nextChapter)) {
      setTimeout(() => this.endStory(), 3000)
    }
  }

  /**
   * 暂停故事
   */
  pauseStory(): void {
    appState.story.isPaused = true
    if (appState.avatar.instance) {
      appState.avatar.instance.think()
    }
  }

  /**
   * 恢复故事
   */
  async resumePlayback(): Promise<void> {
    appState.story.isPaused = false
    await this.narrateCurrentChapter()
  }

  /**
   * 结束故事
   */
  endStory(): void {
    const { currentStory, progress } = appState.story

    if (currentStory && progress) {
      storyService.saveToHistory(currentStory, progress)
      storyService.clearProgress(currentStory.id)
    }

    appState.story.isPlaying = false
    appState.story.currentStory = null
    appState.story.currentChapter = null
    appState.story.progress = null
  }

  /**
   * 返回故事选择页面
   */
  backToSelector(): void {
    this.pauseStory()
    appState.ui.currentView = 'selector'
  }

  /**
   * 即兴创作模式 - 开始创作
   */
  async startImprovise(theme: string): Promise<void> {
    appState.story.mode = 'improvise'
    appState.story.customTheme = theme
    appState.story.isPlaying = true
    appState.ui.currentView = 'story'
    conversationHistory.value = []

    await this.narrateImprovise()
  }

  /**
   * 即兴创作模式 - 讲述
   */
  async narrateImprovise(userChoice?: string): Promise<void> {
    const { instance } = appState.avatar
    const { customTheme } = appState.story

    if (!instance) {
      console.error('[AppStore] narrateImprovise: 数字人实例不存在')
      return
    }

    if (!appState.llm.apiKey) {
      console.error('[AppStore] narrateImprovise: 未配置 API Key')
      // 直接讲述提示信息
      const ssml = generateSSML('请先配置大模型 API Key 才能开始即兴创作。')
      instance.speak(ssml, true, true)
      return
    }

    appState.ui.isLoading = true
    console.log('[AppStore] 开始即兴创作，主题:', customTheme)

    try {
      await this.waitForAvatarReady()

      const previousContent = conversationHistory.value
        .filter(m => m.role === 'assistant')
        .map(m => m.content)
        .join('\n')

      // 获取当前provider的baseURL
      const providerConfig = LLM_PROVIDERS.find(p => p.value === appState.llm.provider)
      const baseURL = providerConfig?.baseURL

      const stream = await llmService.improviseStory(
        {
          provider: appState.llm.provider,
          model: appState.llm.model,
          apiKey: appState.llm.apiKey,
          baseURL
        },
        customTheme,
        previousContent,
        userChoice
      )

      let fullResponse = ''
      let buffer = ''
      let isFirstChunk = true

      for await (const chunk of stream) {
        if (appState.story.isPaused) break

        fullResponse += chunk
        buffer += chunk
        const arr = splitSentence(buffer)

        if (arr.length > 1) {
          const ssml = generateSSML(arr[0] || '')
          if (isFirstChunk) {
            console.log('[AppStore] 即兴创作开始播报')
            instance.speak(ssml, true, false)
            isFirstChunk = false
          } else {
            instance.speak(ssml, false, false)
          }
          buffer = arr[1] || ''
        }
      }

      if (buffer.length > 0 && !appState.story.isPaused) {
        const ssml = generateSSML(buffer)
        if (isFirstChunk) {
          instance.speak(ssml, true, false)
        } else {
          instance.speak(ssml, false, false)
        }
      }

      if (!appState.story.isPaused) {
        const finalSsml = generateSSML('')
        instance.speak(finalSsml, false, true)
      }

      // 保存到对话历史
      if (userChoice) {
        conversationHistory.value.push({ role: 'user', content: userChoice })
      }
      if (fullResponse) {
        conversationHistory.value.push({ role: 'assistant', content: fullResponse })
      }
      console.log('[AppStore] 即兴创作完成')

    } catch (error) {
      console.error('[AppStore] 即兴创作失败:', error)
      // 讲述错误提示
      const ssml = generateSSML('抱歉，创作过程中遇到了问题，请检查网络和 API 配置。')
      instance.speak(ssml, true, true)
    } finally {
      appState.ui.isLoading = false
    }
  }

  /**
   * 用户打断提问
   */
  async handleUserInterrupt(userInput: string): Promise<void> {
    const { instance } = appState.avatar
    const { currentChapter } = appState.story

    if (!instance) return

    // 暂停当前讲述
    this.pauseStory()

    try {
      const context = currentChapter?.content || conversationHistory.value.slice(-2).map(m => m.content).join('\n')

      // 获取当前provider的baseURL
      const providerConfig = LLM_PROVIDERS.find(p => p.value === appState.llm.provider)
      const baseURL = providerConfig?.baseURL

      const response = await llmService.respondToUser(
        {
          provider: appState.llm.provider,
          model: appState.llm.model,
          apiKey: appState.llm.apiKey,
          baseURL
        },
        context,
        userInput
      )

      if (response) {
        await this.waitForAvatarReady()
        const ssml = generateSSML(response)
        instance.speak(ssml, true, true)
      }

    } catch (error) {
      console.error('回应用户失败:', error)
    }
  }

  /**
   * 发送消息（通用）
   */
  async sendMessage(text: string): Promise<string | undefined> {
    if (!appState.avatar.instance || !text.trim()) return

    if (appState.story.isPlaying) {
      await this.handleUserInterrupt(text)
      return
    }

    // 非故事模式下的普通对话
    try {
      // 获取当前provider的baseURL
      const providerConfig = LLM_PROVIDERS.find(p => p.value === appState.llm.provider)
      const baseURL = providerConfig?.baseURL

      const response = await llmService.sendMessage(
        {
          provider: appState.llm.provider,
          model: appState.llm.model,
          apiKey: appState.llm.apiKey,
          baseURL
        },
        text
      )

      if (response && appState.avatar.instance) {
        const ssml = generateSSML(response)
        appState.avatar.instance.speak(ssml, true, true)
      }

      return response || undefined
    } catch (error) {
      console.error('发送消息失败:', error)
      throw error
    }
  }

  /**
   * 开始语音输入
   */
  startVoiceInput(callbacks: {
    onFinished: (text: string) => void
    onError: (error: any) => void
  }): void {
    appState.asr.isListening = true
  }

  /**
   * 停止语音输入
   */
  stopVoiceInput(): void {
    appState.asr.isListening = false
  }

  /**
   * 等待虚拟人准备就绪
   */
  private async waitForAvatarReady(): Promise<void> {
    if (avatarState.value === 'speak') {
      appState.avatar.instance.think()
      await delay(APP_CONFIG.SPEAK_INTERRUPT_DELAY)
    }
  }

  /**
   * 切换视图
   */
  setView(view: 'selector' | 'story' | 'config'): void {
    appState.ui.currentView = view
  }

  /**
   * 获取故事进度百分比
   */
  getProgressPercentage(): number {
    const { currentStory, currentChapter } = appState.story
    if (!currentStory || !currentChapter) return 0
    return storyService.calculateProgress(currentStory, currentChapter.id)
  }
}

// 导出单例
export const appStore = new AppStore()
