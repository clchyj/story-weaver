import type { Story, Chapter, StoryProgress, StoryCategory } from '../types'
import { PRESET_STORIES } from '../constants/stories'
import { saveToStorage, loadFromStorage, removeFromStorage } from '../utils'

const STORAGE_KEY_PROGRESS = 'story_weaver_progress'
const STORAGE_KEY_HISTORY = 'story_weaver_history'

interface StoryHistory {
  storyId: string
  storyTitle: string
  completedAt: number
  choices: Array<{ chapterId: string; choiceId: string }>
}

class StoryService {
  /**
   * 获取所有预设故事
   */
  getAllStories(): Story[] {
    return PRESET_STORIES
  }

  /**
   * 按分类获取故事
   */
  getStoriesByCategory(category: StoryCategory): Story[] {
    return PRESET_STORIES.filter(story => story.category === category)
  }

  /**
   * 根据ID获取故事
   */
  getStoryById(storyId: string): Story | undefined {
    return PRESET_STORIES.find(story => story.id === storyId)
  }

  /**
   * 获取故事的第一个章节
   */
  getFirstChapter(story: Story): Chapter | undefined {
    return story.chapters[0]
  }

  /**
   * 根据章节ID获取章节
   */
  getChapterById(story: Story, chapterId: string): Chapter | undefined {
    return story.chapters.find(ch => ch.id === chapterId)
  }

  /**
   * 根据选择获取下一个章节
   */
  getNextChapter(story: Story, currentChapter: Chapter, choiceId?: string): Chapter | undefined {
    if (choiceId && currentChapter.choices) {
      const choice = currentChapter.choices.find(c => c.id === choiceId)
      if (choice) {
        return this.getChapterById(story, choice.nextChapter)
      }
    }

    if (currentChapter.nextChapter) {
      return this.getChapterById(story, currentChapter.nextChapter)
    }

    return undefined
  }

  /**
   * 检查章节是否是结局
   */
  isEnding(chapter: Chapter): boolean {
    return !chapter.choices && !chapter.nextChapter
  }

  /**
   * 获取故事进度
   */
  getProgress(storyId: string): StoryProgress | null {
    const allProgress = loadFromStorage<Record<string, StoryProgress>>(STORAGE_KEY_PROGRESS, {})
    return allProgress[storyId] || null
  }

  /**
   * 保存故事进度
   */
  saveProgress(progress: StoryProgress): void {
    const allProgress = loadFromStorage<Record<string, StoryProgress>>(STORAGE_KEY_PROGRESS, {})
    allProgress[progress.storyId] = {
      ...progress,
      lastPlayTime: Date.now()
    }
    saveToStorage(STORAGE_KEY_PROGRESS, allProgress)
  }

  /**
   * 创建新进度
   */
  createProgress(storyId: string, firstChapterId: string): StoryProgress {
    const progress: StoryProgress = {
      storyId,
      currentChapterId: firstChapterId,
      choicesMade: [],
      startTime: Date.now(),
      lastPlayTime: Date.now()
    }
    this.saveProgress(progress)
    return progress
  }

  /**
   * 更新进度（记录选择）
   */
  updateProgress(
    progress: StoryProgress,
    newChapterId: string,
    choiceId?: string
  ): StoryProgress {
    const updatedProgress: StoryProgress = {
      ...progress,
      currentChapterId: newChapterId,
      choicesMade: choiceId
        ? [...progress.choicesMade, { chapterId: progress.currentChapterId, choiceId }]
        : progress.choicesMade,
      lastPlayTime: Date.now()
    }
    this.saveProgress(updatedProgress)
    return updatedProgress
  }

  /**
   * 清除故事进度
   */
  clearProgress(storyId: string): void {
    const allProgress = loadFromStorage<Record<string, StoryProgress>>(STORAGE_KEY_PROGRESS, {})
    delete allProgress[storyId]
    saveToStorage(STORAGE_KEY_PROGRESS, allProgress)
  }

  /**
   * 获取所有有进度的故事
   */
  getInProgressStories(): Array<{ story: Story; progress: StoryProgress }> {
    const allProgress = loadFromStorage<Record<string, StoryProgress>>(STORAGE_KEY_PROGRESS, {})
    const result: Array<{ story: Story; progress: StoryProgress }> = []

    for (const [storyId, progress] of Object.entries(allProgress)) {
      const story = this.getStoryById(storyId)
      if (story) {
        result.push({ story, progress })
      }
    }

    return result.sort((a, b) => b.progress.lastPlayTime - a.progress.lastPlayTime)
  }

  /**
   * 保存到历史记录
   */
  saveToHistory(story: Story, progress: StoryProgress): void {
    const history = loadFromStorage<StoryHistory[]>(STORAGE_KEY_HISTORY, [])
    history.unshift({
      storyId: story.id,
      storyTitle: story.title,
      completedAt: Date.now(),
      choices: progress.choicesMade
    })
    // 只保留最近20条记录
    saveToStorage(STORAGE_KEY_HISTORY, history.slice(0, 20))
  }

  /**
   * 获取历史记录
   */
  getHistory(): StoryHistory[] {
    return loadFromStorage<StoryHistory[]>(STORAGE_KEY_HISTORY, [])
  }

  /**
   * 清除历史记录
   */
  clearHistory(): void {
    removeFromStorage(STORAGE_KEY_HISTORY)
  }

  /**
   * 计算故事完成进度百分比
   */
  calculateProgress(story: Story, currentChapterId: string): number {
    const totalChapters = story.chapters.length
    const currentIndex = story.chapters.findIndex(ch => ch.id === currentChapterId)
    if (currentIndex === -1) return 0
    return Math.round(((currentIndex + 1) / totalChapters) * 100)
  }

  /**
   * 格式化章节内容用于讲述
   */
  formatChapterForNarration(chapter: Chapter): string {
    let content = chapter.content

    // 如果有选择，在末尾添加选择提示
    if (chapter.choices && chapter.choices.length > 0) {
      content += '\n\n现在，你需要做出选择：'
      chapter.choices.forEach((choice, index) => {
        content += `\n${index + 1}. ${choice.text}`
      })
    }

    return content
  }
}

export const storyService = new StoryService()
