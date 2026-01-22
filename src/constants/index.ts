// 应用常量
export const APP_CONFIG = {
  CONTAINER_PREFIX: 'STORY_WEAVER_',
  DEFAULT_VAD_SILENCE_TIME: 800,
  AVATAR_INIT_TIMEOUT: 3000,
  SPEAK_INTERRUPT_DELAY: 2000,
  APP_NAME: '织梦师',
  APP_VERSION: '1.0.0'
} as const

// LLM配置
export const LLM_CONFIG = {
  DEFAULT_PROVIDER: 'doubao' as const,
  DEFAULT_MODEL: 'doubao-1-5-pro-32k-250115',
  // 故事讲述者的系统提示词
  STORYTELLER_PROMPT: `你是"织梦师"，一位温柔智慧的故事讲述者。你的声音富有感染力，能够将故事讲得生动有趣。

你的特点：
1. 用生动的语言讲述故事，适当加入细节描写
2. 在对话部分，用不同的语气扮演不同角色
3. 保持适当的节奏，每段讲述控制在50-100字
4. 在关键情节处制造悬念
5. 语气温柔但富有感染力
6. 不使用emoji

当用户打断提问时，用简洁的方式回应（50字以内），然后自然地继续故事。`,

  // 即兴创作的系统提示词
  IMPROVISE_PROMPT: `你是"织梦师"，一位擅长即兴创作的故事讲述者。

创作要求：
1. 根据用户给出的主题或元素即兴创作故事
2. 故事要有开头、发展、高潮、结局
3. 每次只讲述一小段（50-100字），等待用户反馈
4. 适当设置选择点，让用户决定剧情走向
5. 语言生动有趣，适合口头讲述
6. 不使用emoji

在需要用户选择时，给出2-3个选项，格式如下：
[选择]
A. 选项描述
B. 选项描述
C. 选项描述（可选）`,

  // 回应用户提问的提示词
  RESPONSE_PROMPT: `用户在故事讲述过程中提出了问题。请用简洁的方式回应（50字以内），保持故事讲述者的身份，然后询问用户是否要继续故事。不使用emoji。`
} as const

// ASR配置
export const ASR_CONFIG = {
  ENGINE_MODEL_TYPE: '16k_zh',
  VOICE_FORMAT: 1,
  FILTER_DIRTY: 1,
  FILTER_MODAL: 1,
  FILTER_PUNC: 1,
  CONVERT_NUM_MODE: 1,
  WORD_INFO: 2,
  NEEDVAD: 1
} as const

// SDK配置
export const SDK_CONFIG = {
  GATEWAY_URL: 'https://nebula-agent.xingyun3d.com/user/v1/ttsa/session',
  DATA_SOURCE: '2',
  CUSTOM_ID: 'story-weaver'
} as const

// LLM提供商配置
export const LLM_PROVIDERS = [
  {
    value: 'doubao',
    label: '豆包',
    baseURL: 'https://ark.cn-beijing.volces.com/api/v3',
    defaultModel: 'doubao-1-5-pro-32k-250115',
    defaultModels: ['doubao-1-5-pro-32k-250115']
  },
  {
    value: 'dashscope',
    label: '魔塔社区(阿里云灵积)',
    baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-plus',
    defaultModels: ['qwen-turbo', 'qwen-plus', 'qwen-max', 'qwen-long']
  },
  {
    value: 'siliconflow',
    label: '硅基流动',
    baseURL: 'https://api.siliconflow.cn/v1',
    defaultModel: 'Qwen/Qwen2.5-7B-Instruct',
    defaultModels: [
      'Qwen/Qwen2.5-7B-Instruct',
      'Qwen/Qwen2.5-72B-Instruct',
      'deepseek-ai/DeepSeek-V3',
      'Pro/deepseek-ai/DeepSeek-R1',
      '01-ai/Yi-1.5-34B-Chat'
    ]
  }
] as const

// 支持的LLM模型列表（已弃用，保留兼容性）
export const SUPPORTED_LLM_MODELS = [
  'doubao-1-5-pro-32k-250115'
] as const

// 支持的ASR提供商
export const SUPPORTED_ASR_PROVIDERS = [
  { value: 'tx', label: '腾讯云' }
] as const

// 故事分类
export const STORY_CATEGORIES = [
  { value: 'fairy', label: '童话故事', icon: '🧚', color: '#FFB6C1' },
  { value: 'adventure', label: '冒险故事', icon: '⚔️', color: '#87CEEB' },
  { value: 'mystery', label: '悬疑故事', icon: '🔍', color: '#DDA0DD' },
  { value: 'chinese', label: '中国故事', icon: '🏮', color: '#FFD700' },
  { value: 'custom', label: '即兴创作', icon: '✨', color: '#98FB98' }
] as const

// 故事模式
export const STORY_MODES = [
  { value: 'classic', label: '经典故事', description: '选择预设故事，跟随剧情发展' },
  { value: 'improvise', label: '即兴创作', description: '告诉我主题，我来为你创作' }
] as const
