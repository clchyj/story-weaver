import OpenAI from 'openai'
import type { LlmConfig, ChatMessage } from '../types'
import { LLM_CONFIG } from '../constants'

class LlmService {
  private openai: OpenAI | null = null
  private currentApiKey: string = ''
  private currentBaseURL: string = ''

  private initClient(config: LlmConfig): void {
    if (this.currentApiKey === config.apiKey && this.currentBaseURL === config.baseURL && this.openai) {
      return
    }

    this.openai = new OpenAI({
      apiKey: config.apiKey,
      dangerouslyAllowBrowser: true,
      baseURL: config.baseURL || 'https://api.openai.com/v1'
    })

    this.currentApiKey = config.apiKey
    this.currentBaseURL = config.baseURL || ''

    console.log('[LlmService] 初始化客户端:', {
      provider: config.provider,
      model: config.model,
      baseURL: config.baseURL
    })
  }

  /**
   * 发送消息到大语言模型（非流式）
   */
  async sendMessage(config: LlmConfig, userMessage: string, systemPrompt?: string): Promise<string | null> {
    this.initClient(config)

    if (!this.openai) {
      throw new Error('LLM客户端未初始化')
    }

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt || LLM_CONFIG.STORYTELLER_PROMPT },
      { role: 'user', content: userMessage }
    ]

    try {
      console.log('发送LLM请求:', { model: config.model, message: userMessage })

      const completion = await this.openai.chat.completions.create({
        messages,
        model: config.model
      })

      const response = completion.choices[0]?.message?.content
      console.log('LLM响应:', response)

      return response || null
    } catch (error) {
      console.error('LLM请求失败:', error)
      throw error
    }
  }

  /**
   * 流式发送消息
   */
  async sendMessageWithStream(
    config: LlmConfig,
    userMessage: string,
    systemPrompt?: string,
    conversationHistory?: ChatMessage[]
  ): Promise<AsyncIterable<string>> {
    this.initClient(config)

    if (!this.openai) {
      throw new Error('LLM客户端未初始化')
    }

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt || LLM_CONFIG.STORYTELLER_PROMPT },
      ...(conversationHistory || []),
      { role: 'user', content: userMessage }
    ]

    const stream = await this.openai.chat.completions.create({
      messages,
      model: config.model,
      stream: true
    })

    return (async function* () {
      for await (const part of stream) {
        const content = part.choices[0]?.delta?.content
        if (content) {
          yield content
        }
      }
    })()
  }

  /**
   * 生成故事讲述内容
   */
  async narrateStory(
    config: LlmConfig,
    storyContent: string,
    userQuestion?: string
  ): Promise<AsyncIterable<string>> {
    const prompt = userQuestion
      ? `当前故事内容：${storyContent}\n\n用户提问：${userQuestion}\n\n请先简短回应用户的问题（50字以内），然后继续讲述故事。`
      : `请讲述以下故事内容，用生动的语言，每段控制在50-100字：\n\n${storyContent}`

    return this.sendMessageWithStream(config, prompt, LLM_CONFIG.STORYTELLER_PROMPT)
  }

  /**
   * 即兴创作故事
   */
  async improviseStory(
    config: LlmConfig,
    theme: string,
    previousContent?: string,
    userChoice?: string
  ): Promise<AsyncIterable<string>> {
    let prompt = `请创作一个关于"${theme}"的故事。`

    if (previousContent) {
      prompt = `故事前情：${previousContent}\n\n`
      if (userChoice) {
        prompt += `用户选择了：${userChoice}\n\n`
      }
      prompt += `请继续创作故事的下一段（50-100字），并在适当的时候给出选择点。`
    } else {
      prompt += `请开始创作故事的开头（50-100字），吸引听众的注意力。`
    }

    return this.sendMessageWithStream(config, prompt, LLM_CONFIG.IMPROVISE_PROMPT)
  }

  /**
   * 回应用户的互动
   */
  async respondToUser(
    config: LlmConfig,
    currentContext: string,
    userInput: string
  ): Promise<string | null> {
    const prompt = `当前故事进度：${currentContext}\n\n用户说：${userInput}\n\n请简短回应用户（50字以内），保持故事讲述者的身份。`

    return this.sendMessage(config, prompt, LLM_CONFIG.RESPONSE_PROMPT)
  }
}

export const llmService = new LlmService()
