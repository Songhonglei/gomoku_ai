import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  'zh-CN': {
    translation: {
      nav: {
        home: '首页',
        lobby: '游戏大厅',
        stats: '成绩统计',
        replay: '棋局回放',
        settings: '设置',
      },
      action: {
        logout: '退出',
      },
      controls: { undo: '悔棋', pause: '暂停', resume: '继续', draw: '求和', resign: '认输', confirm: '确定', cancel: '取消' },
      game: {
        title: '对弈中',
        ai: 'AI对战',
        pvp: '双人对战',
        timer: '对局计时',
        black: '黑方',
        white: '白方',
        player: '玩家',
        aiThinking: 'AI正在思考中...',
        info: '对局信息',
        totalMoves: '总步数：',
        currentTurn: '当前手：',
        winner: '获胜方：',
        over: '游戏结束',
        blackWin: '黑方获胜！',
        whiteWin: '白方获胜！',
        playAgain: '再来一局',
        backToLobby: '返回大厅',
        save: '保存',
        import: '导入',
        importFailed: '导入失败',
        invalidGameFile: '无效的棋局文件',
        saved: '棋局已保存',
        confirmResign: '确定要认输吗？',
        confirmDraw: '向对方提出和棋请求？',
        drawRequested: '和棋请求已发送',
        turnSuffix: '落子'
      },
      auth: {
        loginTitle: '登录五子棋',
        loginSubtitle: '欢迎来到古风五子棋世界',
        emailPlaceholder: '请输入邮箱',
        passwordPlaceholder: '请输入密码',
        loggingIn: '登录中...',
        login: '登录',
        loginFailed: '登录失败，请检查邮箱和密码',
        invalidCredentials: '邮箱或密码不正确',
        fillAllFields: '请填写所有必填项',
        invalidEmail: '请输入有效的邮箱地址',
        emailNotConfirmed: '邮箱尚未验证，请前往邮箱完成验证',
        rateLimit: '操作过于频繁，请稍后再试',
        noAccount: '还没有账号？',
        goRegister: '立即注册',
        forgotPassword: '忘记密码？',
        resetPassword: '重置密码',
        email: '邮箱',
        fillEmail: '请先填写邮箱以便发送重置邮件',
        captchaLabel: '验证码',
        captchaPlaceholder: '请输入验证码',
        captchaInvalid: '验证码不正确',
        sendReset: '发送重置密码邮件',
        resetSent: '已发送重置密码邮件，请查收并按照指引完成重置',
        resetFailed: '重置密码请求失败，请稍后再试',
        registerTitle: '注册五子棋',
        registerSubtitle: '创建您的古风五子棋账号',
        usernamePlaceholder: '请输入用户名',
        passwordConfirmPlaceholder: '请确认密码',
        passwordMismatch: '两次输入的密码不一致',
        registerFailed: '注册失败，请检查输入信息',
        alreadyRegistered: '该邮箱已注册，请直接登录或重置密码',
        weakPassword: '密码强度不足，请提升复杂度',
        registering: '注册中...',
        register: '注册',
        checkEmailForCode: '请查看邮箱获取验证码',
        verifying: '验证中...',
        verifyAndLogin: '验证并登录',
        hasAccount: '已有账号？',
        goLogin: '立即登录'
      },
      common: { tip: '提示', difficulty: { easy: '简单', medium: '中等', hard: '困难' } },
      lobby: {
        title: '游戏大厅',
        subtitle: '选择您的对弈方式，开始智慧博弈',
        pvp: {
          title: '双人对战',
          subtitle: '与朋友一起对弈',
          feature1: '实时对战，公平竞技',
          feature2: '计时功能，紧张刺激',
          cta: '开始双人对战'
        },
        ai: {
          title: 'AI对战',
          subtitle: '挑战智能对手',
          chooseDifficulty: '选择难度'
        }
      },
      stats: {
        title: '战绩统计',
        subtitle: '回顾对局历程，见证棋艺成长',
        totalGames: '总对局数',
        winRate: '胜率',
        avgTime: '平均用时',
        bestStreak: '最高连胜'
      },
      replay: {
        title: '棋局回放',
        subtitle: '重温经典对局，学习高手棋谱',
        control: '回放控制',
        board: '棋局回放',
        myGames: '我的对局'
      }
    },
  },
  en: {
    translation: {
      nav: {
        home: 'Home',
        lobby: 'Lobby',
        stats: 'Stats',
        replay: 'Replay',
        settings: 'Settings',
      },
      action: {
        logout: 'Logout',
      },
      controls: { undo: 'Undo', pause: 'Pause', resume: 'Resume', draw: 'Offer Draw', resign: 'Resign', confirm: 'Confirm', cancel: 'Cancel' },
      game: {
        title: 'In Game',
        ai: 'AI Match',
        pvp: 'Two Players',
        timer: 'Timer',
        black: 'Black',
        white: 'White',
        player: 'Player',
        aiThinking: 'AI is thinking...',
        info: 'Game Info',
        totalMoves: 'Total Moves:',
        currentTurn: 'Current Turn:',
        winner: 'Winner:',
        over: 'Game Over',
        blackWin: 'Black Wins!',
        whiteWin: 'White Wins!',
        playAgain: 'Play Again',
        backToLobby: 'Back to Lobby',
        save: 'Save',
        import: 'Import',
        importFailed: 'Import Failed',
        invalidGameFile: 'Invalid game file',
        saved: 'Game Saved',
        confirmResign: 'Confirm resign?',
        confirmDraw: 'Offer a draw?',
        drawRequested: 'Draw offer sent',
        turnSuffix: ' to move'
      },
      auth: {
        loginTitle: 'Sign in',
        loginSubtitle: 'Welcome to Gomoku',
        emailPlaceholder: 'Email',
        passwordPlaceholder: 'Password',
        loggingIn: 'Signing in...',
        login: 'Sign in',
        loginFailed: 'Sign in failed, check email and password',
        invalidCredentials: 'Invalid email or password',
        invalidEmail: 'Please enter a valid email address',
        emailNotConfirmed: 'Email not confirmed, please verify in mailbox',
        rateLimit: 'Too many requests, try later',
        noAccount: "Don't have an account?",
        goRegister: 'Register now',
        forgotPassword: 'Forgot Password?',
        resetPassword: 'Reset Password',
        email: 'Email',
        fillEmail: 'Please enter email to send reset',
        captchaLabel: 'Captcha',
        captchaPlaceholder: 'Enter captcha',
        captchaInvalid: 'Invalid captcha',
        sendReset: 'Send reset email',
        resetSent: 'Reset email sent, please follow the instruction',
        resetFailed: 'Reset request failed, try later',
        registerTitle: 'Register',
        registerSubtitle: 'Create your account',
        usernamePlaceholder: 'Username',
        passwordConfirmPlaceholder: 'Confirm Password',
        passwordMismatch: 'Passwords do not match',
        registerFailed: 'Register failed, check input',
        alreadyRegistered: 'Email already registered, sign in or reset',
        weakPassword: 'Weak password, increase complexity',
        registering: 'Registering...',
        register: 'Register',
        checkEmailForCode: 'Check email for verification code',
        verifying: 'Verifying...',
        verifyAndLogin: 'Verify & Login',
        hasAccount: 'Already have an account?',
        goLogin: 'Sign in now'
      },
      common: { tip: 'Notice', difficulty: { easy: 'Easy', medium: 'Medium', hard: 'Hard' } },
      lobby: {
        title: 'Lobby',
        subtitle: 'Choose a mode to start playing',
        pvp: {
          title: 'Two Players',
          subtitle: 'Play with a friend',
          feature1: 'Real-time, fair play',
          feature2: 'Timer support',
          cta: 'Start Two Players'
        },
        ai: {
          title: 'AI Match',
          subtitle: 'Challenge the AI',
          chooseDifficulty: 'Choose Difficulty'
        }
      },
      stats: {
        title: 'Stats',
        subtitle: 'Review your games and progress',
        totalGames: 'Total Games',
        winRate: 'Win Rate',
        avgTime: 'Avg Time',
        bestStreak: 'Best Streak'
      },
      replay: {
        title: 'Replay',
        subtitle: 'Relive classic matches, learn patterns',
        control: 'Controls',
        board: 'Replay Board',
        myGames: 'My Games'
      }
    },
  },
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'zh-CN',
    fallbackLng: 'zh-CN',
    interpolation: { escapeValue: false },
  })

export default i18n
