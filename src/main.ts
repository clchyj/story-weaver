import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { initSDKs, checkSDKStatus } from './utils/sdk-loader'

async function initApp() {
  console.log('织梦师 - 正在初始化...')

  // 初始化SDK
  const sdkLoaded = await initSDKs()

  if (sdkLoaded) {
    console.log('SDK初始化成功')
    checkSDKStatus()
  } else {
    console.error('SDK初始化失败，应用可能无法正常工作')
  }

  // 创建Vue应用
  const app = createApp(App)
  app.mount('#app')

  console.log('织梦师 - 初始化完成')
}

// 启动应用
initApp().catch(error => {
  console.error('应用初始化失败:', error)
})
