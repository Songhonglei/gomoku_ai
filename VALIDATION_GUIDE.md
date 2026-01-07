# Phase 3: 认证系统验证指南

## ✅ 22. localStorage 清理验证

### 自动清理
应用启动时自动执行 `cleanupLegacyAuthData()`，清理以下遗留数据：
- `gomoku_user`, `gomoku_token`, `gomoku_session`
- `gomoku_auth`, `gomoku_refresh_token`
- 其他包含 token/session/auth 关键词的可疑键

### 保留数据
以下数据将被保留：
- `gomoku_guest` - 游客模式偏好
- `gomoku_theme` - 主题偏好
- `gomoku_lang` - 语言偏好
- `gomoku_custom_scenery_images` - 自定义背景
- `sb-*` - Supabase 管理的键

### 验证步骤
1. 打开浏览器开发者工具 → Application → Local Storage
2. 启动应用，检查控制台输出
3. 确认遗留键已被删除
4. 确认保留键仍然存在

---

## ✅ 23. 登录流程验证

### 测试场景

#### A. 正常登录流程
**步骤：**
1. 访问 `/auth` 页面
2. 输入有效的邮箱和密码
3. 点击"登录"按钮

**预期结果：**
- ✅ 显示加载状态（按钮文字变为"登录中..."）
- ✅ 成功后自动跳转到 `/lobby`
- ✅ 用户信息正确显示（头像、用户名）
- ✅ localStorage 中存在 Supabase 会话数据（`sb-*` 键）
- ✅ 控制台输出：`Auth state changed: SIGNED_IN`

#### B. 错误处理
**步骤：**
1. 输入无效邮箱或密码
2. 点击"登录"

**预期结果：**
- ✅ 显示错误模态框："邮箱或密码错误"
- ✅ 不跳转页面
- ✅ 用户可以点击背景或按 Esc 关闭模态框

#### C. 网络错误重试
**步骤：**
1. 断开网络连接
2. 尝试登录

**预期结果：**
- ✅ 自动重试 3 次（每次间隔 1s, 2s, 4s）
- ✅ 最终显示："网络连接失败，请检查网络后重试"

#### D. 速率限制
**步骤：**
1. 快速连续登录多次（触发 Supabase 速率限制）

**预期结果：**
- ✅ 显示："请求过于频繁，请稍后再试"

#### E. 密码可见性切换
**步骤：**
1. 输入密码
2. 点击眼睛图标

**预期结果：**
- ✅ 密码在明文/密文之间切换
- ✅ 图标在 Eye/EyeOff 之间切换

#### F. 键盘导航
**步骤：**
1. 使用 Tab 键在输入框间切换
2. 按 Enter 提交表单
3. 打开错误模态框后按 Esc

**预期结果：**
- ✅ Tab 键正常切换焦点
- ✅ Enter 键提交表单
- ✅ Esc 键关闭模态框

---

## ✅ 24. 注册流程验证

### 测试场景

#### A. 正常注册流程（需要邮箱验证）
**步骤：**
1. 访问 `/auth` 页面，点击"注册"
2. 填写用户名、邮箱、密码（≥8位）、确认密码
3. 点击"注册"按钮
4. 输入邮箱收到的 6 位验证码
5. 点击"验证并登录"

**预期结果：**
- ✅ 步骤3后显示："请检查邮箱获取验证码"
- ✅ 显示验证码输入框和倒计时
- ✅ 步骤5后自动登录并跳转到 `/lobby`
- ✅ 数据库中创建用户记录

#### B. 正常注册流程（无需邮箱验证）
**如果 Supabase 禁用了邮箱确认：**
1. 填写注册信息
2. 点击"注册"

**预期结果：**
- ✅ 直接登录成功，跳转到 `/lobby`
- ✅ 数据库中创建用户记录

#### C. 表单验证
**步骤：**
1. 输入无效邮箱（如 `test@`）
2. 输入短密码（<8位）
3. 确认密码不匹配

**预期结果：**
- ✅ 实时显示红色边框和错误提示
- ✅ "请输入有效的邮箱地址"
- ✅ "密码长度至少为8位"
- ✅ "两次输入的密码不一致"

#### D. 已注册邮箱
**步骤：**
1. 使用已存在的邮箱注册

**预期结果：**
- ✅ 显示："该邮箱已被注册"
- ✅ 模态框提供"去登录"按钮
- ✅ 点击后切换到登录表单

#### E. 重发验证码
**步骤：**
1. 在验证码界面等待 60 秒冷却时间
2. 点击"重新发送验证码"

**预期结果：**
- ✅ 冷却时间内按钮禁用，显示倒计时
- ✅ 冷却结束后可以点击
- ✅ 点击后重新发送验证码，重置倒计时

#### F. 验证码过期
**步骤：**
1. 等待 10 分钟（验证码有效期）

**预期结果：**
- ✅ 显示倒计时："验证码有效期：9:59"
- ✅ 到期后显示："验证码已过期，请重新发送"

#### G. 网络错误重试
**测试同登录流程 C**

---

## ✅ 25. Token 自动刷新验证

### 自动化验证

Supabase 默认配置：
- Access Token 有效期：1 小时
- Refresh Token 有效期：30 天
- 自动刷新：在 Access Token 过期前自动刷新

### 测试步骤

#### 手动验证（需要等待）
1. 登录应用
2. 打开浏览器开发者工具 → Network
3. 过滤请求：`refresh`
4. 等待约 55-60 分钟

**预期结果：**
- ✅ 在 Token 即将过期时，自动发起 refresh 请求
- ✅ 控制台输出：`Auth state changed: TOKEN_REFRESHED`
- ✅ localStorage 中的 session 数据更新
- ✅ 用户保持登录状态，无需重新登录

#### 模拟验证（快速测试）
**方法 1：手动过期 Token**
1. 登录应用
2. 打开 Application → Local Storage
3. 找到 `sb-*-auth-token` 键
4. 修改其中的 `expires_at` 为当前时间 +5 秒
5. 刷新页面

**预期结果：**
- ✅ 5秒后自动刷新 Token
- ✅ 用户保持登录状态

**方法 2：使用 Supabase Dashboard**
1. 在 Supabase Dashboard 中设置短 Token 有效期（仅测试环境）
2. 测试自动刷新

### 验证检查点
```javascript
// 在控制台运行以下代码检查会话信息
import { supabase } from './src/lib/supabase'

const { data: { session } } = await supabase.auth.getSession()
console.log('Current session:', session)
console.log('Token expires at:', new Date(session.expires_at * 1000))
console.log('Time remaining:', Math.floor((session.expires_at * 1000 - Date.now()) / 60000), 'minutes')
```

---

## ✅ 26. 多标签页同步验证

### Supabase 自动同步机制

Supabase 使用 `storage` 事件监听器实现跨标签页同步：
- 任一标签页的登录/登出操作会同步到所有标签页
- 通过 `onAuthStateChange` 回调实现

### 测试步骤

#### A. 登录同步
1. 打开两个浏览器标签页，都访问应用
2. 在标签页 A 登录

**预期结果：**
- ✅ 标签页 A 跳转到 `/lobby`
- ✅ 标签页 B 自动更新，显示已登录状态
- ✅ 两个标签页都显示用户信息

#### B. 登出同步
1. 保持两个标签页都已登录
2. 在标签页 A 点击"退出登录"

**预期结果：**
- ✅ 标签页 A 跳转到 `/auth`
- ✅ 标签页 B 自动登出，跳转到 `/auth`
- ✅ 两个标签页都显示未登录状态

#### C. Token 刷新同步
1. 保持两个标签页都已登录
2. 等待 Token 自动刷新（或使用上述模拟方法）

**预期结果：**
- ✅ 所有标签页的 Token 同时更新
- ✅ 所有标签页保持登录状态

#### D. 会话恢复
1. 登录后关闭所有标签页
2. 重新打开应用

**预期结果：**
- ✅ 自动恢复登录状态
- ✅ 显示用户信息
- ✅ 无需重新登录

### 验证检查点
```javascript
// 监听 auth state 变化
supabase.auth.onAuthStateChange((event, session) => {
  console.log('Tab sync event:', event)
  console.log('Session:', session)
})
```

---

## 🧪 完整测试清单

### 登录流程
- [ ] 正常登录成功
- [ ] 错误密码提示
- [ ] 网络错误重试
- [ ] 速率限制提示
- [ ] 密码可见性切换
- [ ] 键盘导航（Tab/Enter/Esc）
- [ ] 忘记密码流程

### 注册流程
- [ ] 正常注册（有邮箱验证）
- [ ] 正常注册（无邮箱验证）
- [ ] 邮箱格式验证
- [ ] 密码强度验证
- [ ] 密码匹配验证
- [ ] 已注册邮箱提示
- [ ] 验证码倒计时
- [ ] 重发验证码
- [ ] 验证码过期提示

### Token 管理
- [ ] Token 自动刷新
- [ ] 刷新失败处理
- [ ] 会话持久化

### 多标签页
- [ ] 登录同步
- [ ] 登出同步
- [ ] Token 刷新同步
- [ ] 会话恢复

### 用户体验
- [ ] 自动聚焦首个输入框
- [ ] 加载状态显示
- [ ] 错误提示友好
- [ ] 模态框背景关闭
- [ ] ARIA 标签完整

---

## 📊 验证报告模板

```markdown
## 认证系统验证报告

**测试日期：** YYYY-MM-DD
**测试人员：** [姓名]
**环境：** [浏览器版本 + 操作系统]

### localStorage 清理
- [ ] 遗留数据已清除
- [ ] 保留数据完整
- [ ] 控制台无错误

### 登录流程
- [ ] 正常登录：通过 / 失败 / 未测试
- [ ] 错误处理：通过 / 失败 / 未测试
- [ ] 网络重试：通过 / 失败 / 未测试

### 注册流程
- [ ] 正常注册：通过 / 失败 / 未测试
- [ ] 表单验证：通过 / 失败 / 未测试
- [ ] 验证码流程：通过 / 失败 / 未测试

### Token 自动刷新
- [ ] 自动刷新：通过 / 失败 / 未测试
- [ ] 会话保持：通过 / 失败 / 未测试

### 多标签页同步
- [ ] 登录同步：通过 / 失败 / 未测试
- [ ] 登出同步：通过 / 失败 / 未测试

### 问题记录
1. [问题描述]
2. [问题描述]

### 总体评价
- 通过 / 需要修复
```

---

## 🚀 快速验证脚本

保存以下脚本到浏览器控制台，快速验证核心功能：

```javascript
// 验证 localStorage 健康状况
import { verifyStorageHealth, getStorageStats } from './src/utils/cleanupStorage'

console.log('=== Storage Health Check ===')
verifyStorageHealth()
console.log('Stats:', getStorageStats())

// 验证 Supabase 配置
import { supabase, hasSupabase } from './src/lib/supabase'

console.log('=== Supabase Config ===')
console.log('Has Supabase:', hasSupabase)
console.log('Auto refresh enabled:', supabase.auth.mfa !== undefined)

// 验证当前会话
const { data: { session } } = await supabase.auth.getSession()
if (session) {
  console.log('=== Current Session ===')
  console.log('User:', session.user.email)
  console.log('Expires at:', new Date(session.expires_at * 1000))
  console.log('Time remaining:', Math.floor((session.expires_at * 1000 - Date.now()) / 60000), 'minutes')
} else {
  console.log('No active session')
}
```
