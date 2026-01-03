/**
 * 随机风景背景工具
 * 用于"随机风景"主题的图片随机选择和用户自定义图片支持
 */

// 风景图片列表 - 系统默认图片（public/scenery目录下的所有图片）
const SCENERY_IMAGES = [
  '/scenery/scenery-01.jpg',
  '/scenery/scenery-02.jpeg',
  '/scenery/scenery-03.jpg',
  '/scenery/scenery-04.jpg',
  '/scenery/scenery-05.jpg',
  '/scenery/scenery-06.jpg',
  '/scenery/scenery-07.jpg',
  '/scenery/scenery-08.jpg',
  '/scenery/scenery-09.jpg',
  '/scenery/scenery-10.jpg',
  '/scenery/scenery-11.jpg',
  '/scenery/scenery-12.jpg',
  '/scenery/scenery-13.jpg',
  '/scenery/scenery-14.jpg',
  '/scenery/scenery-15.jpg',
  '/scenery/scenery-16.jpg',
  '/scenery/scenery-17.jpg',
]

const STORAGE_KEY = 'gomoku_custom_scenery_images'
const CURRENT_BG_KEY = 'gomoku_current_scenery_bg'

/**
 * 获取用户自定义图片列表
 * @returns 用户自定义图片的dataURL数组
 */
export function getCustomImages(): string[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

/**
 * 保存用户自定义图片
 * @param dataUrl 图片的dataURL
 */
export function saveCustomImage(dataUrl: string): void {
  const customImages = getCustomImages()
  customImages.push(dataUrl)
  // 限制最多保存10张自定义图片
  if (customImages.length > 10) {
    customImages.shift()
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customImages))
  } catch (e) {
    console.warn('保存自定义图片失败:', e)
  }
}

/**
 * 删除用户自定义图片
 * @param index 图片索引
 */
export function deleteCustomImage(index: number): void {
  const customImages = getCustomImages()
  customImages.splice(index, 1)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customImages))
    // 如果删除的是当前使用的背景，重新随机选择
    const currentBg = localStorage.getItem(CURRENT_BG_KEY)
    if (currentBg === customImages[index]) {
      setSceneryThemeVariables()
    }
  } catch (e) {
    console.warn('删除自定义图片失败:', e)
  }
}

/**
 * 清空所有用户自定义图片
 */
export function clearCustomImages(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (e) {
    console.warn('清空自定义图片失败:', e)
  }
}

/**
 * 随机选择一张风景图片
 * 优先从用户自定义图片中选择，如果没有则使用系统默认图片
 * @returns 随机风景图片的URL
 */
export function getRandomSceneryImage(): string {
  const customImages = getCustomImages()
  const allImages = [...customImages, ...SCENERY_IMAGES]

  // 确保至少有一个图片可用
  if (allImages.length === 0) {
    return SCENERY_IMAGES[0] // 使用第一个系统默认图片作为保底
  }

  const randomIndex = Math.floor(Math.random() * allImages.length)
  return allImages[randomIndex]
}

/**
 * 获取所有风景图片列表（包括系统默认和用户自定义）
 * @returns 所有风景图片的URL数组
 */
export function getAllSceneryImages(): string[] {
  const customImages = getCustomImages()
  return [...customImages, ...SCENERY_IMAGES]
}

/**
 * 仅获取系统默认风景图片列表
 * @returns 系统默认风景图片的URL数组
 */
export function getSystemSceneryImages(): string[] {
  return [...SCENERY_IMAGES]
}

/**
 * 设置指定的图片为背景
 * @param imageUrl 图片URL（可以是系统图片或用户自定义的dataURL）
 */
export function setSceneryBackground(imageUrl: string): void {
  localStorage.setItem(CURRENT_BG_KEY, imageUrl)
  const root = document.documentElement
  root.style.setProperty('--scenery-background-image', `url('${imageUrl}')`)
}

/**
 * 应用随机风景背景到棋盘
 * 每次调用都会随机选择一张新的风景图片
 * 优先使用用户自定义图片
 */
export function applyRandomSceneryBackground(): void {
  const sceneryImage = getRandomSceneryImage()
  const woodTexture = document.querySelector('.theme-scenery .texture-wood') as HTMLElement

  if (woodTexture) {
    woodTexture.style.setProperty('--scenery-image', `url('${sceneryImage}')`)
    woodTexture.setAttribute('data-scenery-bg', sceneryImage)
  }

  // 保存当前使用的背景
  localStorage.setItem(CURRENT_BG_KEY, sceneryImage)
}

/**
 * 为随机风景主题设置CSS变量
 * 在主题切换时调用
 * 优先使用用户自定义图片
 */
export function setSceneryThemeVariables(): void {
  const root = document.documentElement
  // 获取上次使用的背景，如果没有则随机选择一张
  let sceneryImage = localStorage.getItem(CURRENT_BG_KEY)

  if (!sceneryImage) {
    sceneryImage = getRandomSceneryImage()
    localStorage.setItem(CURRENT_BG_KEY, sceneryImage)
  }

  root.style.setProperty('--scenery-background-image', `url('${sceneryImage}')`)
}

/**
 * 从文件上传获取自定义图片
 * @param file 用户选择的图片文件
 * @returns Promise<string> 返回图片的dataURL
 */
export function uploadCustomImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      reject(new Error('请选择图片文件'))
      return
    }

    // 验证文件大小（限制5MB）
    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      reject(new Error('图片大小不能超过5MB'))
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string
      saveCustomImage(dataUrl)
      resolve(dataUrl)
    }
    reader.onerror = () => {
      reject(new Error('读取图片失败'))
    }
    reader.readAsDataURL(file)
  })
}
