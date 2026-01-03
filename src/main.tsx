import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import './lib/i18n'
import { setSceneryThemeVariables } from './lib/scenery'

// Apply persisted theme before rendering
const theme = localStorage.getItem('gomoku_theme') as 'classic' | 'nature' | 'ocean' | 'scenery' | 'cyberpunk' | 'kawaii' | null
const root = document.documentElement
root.classList.remove('theme-classic', 'theme-nature', 'theme-ocean', 'theme-scenery', 'theme-cyberpunk', 'theme-kawaii')
root.classList.add(`theme-${theme || 'classic'}`)

// 如果是随机风景主题，设置随机风景背景
if (theme === 'scenery') {
  setSceneryThemeVariables()
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
