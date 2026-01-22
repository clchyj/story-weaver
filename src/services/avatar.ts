import type { AvatarConfig } from '../types'
import { generateContainerId, getPromiseState, delay } from '../utils'
import { SDK_CONFIG, APP_CONFIG } from '../constants'

interface AvatarCallbacks {
  onSubtitleOn: (text: string) => void
  onSubtitleOff: () => void
  onStateChange: (state: string) => void
}

class AvatarService {
  private containerId: string

  constructor() {
    this.containerId = generateContainerId()
    console.log('[AvatarService] 初始化，容器ID:', this.containerId)
  }

  getContainerId(): string {
    return this.containerId
  }

  /**
   * 等待容器就绪（有非零尺寸）
   */
  private async waitForContainer(maxWait: number = 3000): Promise<HTMLElement> {
    const startTime = Date.now()

    while (Date.now() - startTime < maxWait) {
      const container = document.getElementById(this.containerId)
      if (container && container.offsetWidth > 0 && container.offsetHeight > 0) {
        return container
      }
      await delay(100)
    }

    throw new Error(`容器未就绪或尺寸为零: ${this.containerId}`)
  }

  async connect(config: AvatarConfig, callbacks: AvatarCallbacks): Promise<any> {
    const { appId, appSecret } = config
    const { onSubtitleOn, onSubtitleOff, onStateChange } = callbacks

    console.log('[AvatarService] 开始连接...')
    console.log('[AvatarService] 容器ID:', this.containerId)

    // 等待容器就绪
    let container: HTMLElement
    try {
      container = await this.waitForContainer()
      console.log('[AvatarService] 容器已就绪，尺寸:', container.offsetWidth, 'x', container.offsetHeight)
    } catch (error) {
      console.error('[AvatarService] 等待容器超时:', error)
      throw new Error('数字人容器未就绪，请刷新页面重试')
    }

    // 检查SDK是否加载
    if (!window.XmovAvatar) {
      console.error('[AvatarService] XmovAvatar SDK 未加载')
      throw new Error('XmovAvatar SDK 未加载，请刷新页面重试')
    }
    console.log('[AvatarService] SDK 已加载')

    const url = new URL(SDK_CONFIG.GATEWAY_URL)
    url.searchParams.append('data_source', SDK_CONFIG.DATA_SOURCE)
    url.searchParams.append('custom_id', SDK_CONFIG.CUSTOM_ID)

    let resolve: (value: boolean) => void
    let reject: (reason?: any) => void
    const connectPromise = new Promise<boolean>((res, rej) => {
      resolve = res
      reject = rej
    })

    const constructorOptions = {
      containerId: `#${this.containerId}`,
      appId,
      appSecret,
      enableDebugger: false,
      gatewayServer: url.toString(),
      onWidgetEvent: (event: any) => {
        console.log('[AvatarService] SDK事件:', event)
        if (event.type === 'subtitle_on') {
          onSubtitleOn(event.text)
        } else if (event.type === 'subtitle_off') {
          onSubtitleOff()
        }
      },
      onStateChange: (state: string) => {
        console.log('[AvatarService] 状态变化:', state)
        onStateChange(state)
      },
      onMessage: async (error: any) => {
        console.error('[AvatarService] SDK消息/错误:', error)
        const state = await getPromiseState(connectPromise)
        const plainError = new Error(error.message || '连接失败')
        if (state === 'pending') {
          reject(plainError)
        }
      }
    }

    console.log('[AvatarService] 创建 XmovAvatar 实例...')
    const avatar = new window.XmovAvatar(constructorOptions)

    // 等待SDK初始化
    console.log('[AvatarService] 等待SDK初始化...')
    await new Promise(resolve => {
      setTimeout(resolve, APP_CONFIG.AVATAR_INIT_TIMEOUT)
    })

    console.log('[AvatarService] 调用 avatar.init()...')
    await avatar.init({
      onDownloadProgress: (progress: number) => {
        console.log(`[AvatarService] 初始化进度: ${progress}%`)
        if (progress >= 100) {
          console.log('[AvatarService] 初始化完成')
          resolve(true)
        }
      },
      onClose: () => {
        console.log('[AvatarService] SDK连接关闭')
        onStateChange('')
      }
    })

    const [result] = await Promise.allSettled([
      connectPromise,
      new Promise(resolve => setTimeout(resolve, 5000)) // 增加等待时间
    ])

    if (result.status === 'rejected') {
      console.error('[AvatarService] SDK连接失败:', result.reason)
      throw result.reason
    }

    console.log('[AvatarService] 连接成功!')
    return avatar
  }

  disconnect(avatar: any): void {
    if (!avatar) return

    console.log('[AvatarService] 断开连接...')
    try {
      avatar.stop()
      avatar.destroy()
      console.log('[AvatarService] 已断开')
    } catch (error) {
      console.error('[AvatarService] 断开连接时出错:', error)
    }
  }
}

export const avatarService = new AvatarService()
