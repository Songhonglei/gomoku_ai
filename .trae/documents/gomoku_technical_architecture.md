## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[React前端应用]
    B --> C[Supabase客户端SDK]
    C --> D[Supabase服务]
    B --> E[AI引擎]
    
    subgraph "前端层"
        B
        E
    end
    
    subgraph "服务层 (Supabase提供)"
        D
    end
    
    subgraph "外部服务"
        F[CDN资源]
        G[分析服务]
    end
```

## 2. 技术描述

- **前端**: React@18 + TypeScript@5 + TailwindCSS@3 + Vite
- **初始化工具**: vite-init
- **后端**: Supabase (提供认证、数据库、存储服务)
- **状态管理**: React Context + useReducer
- **路由**: React Router@6
- **UI组件库**: 自定义古风组件库
- **动画库**: Framer Motion + CSS3动画
- **国际化**: react-i18next
- **AI算法**: 基于Minimax算法的五子棋AI引擎

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页，展示游戏入口和背景动画 |
| /lobby | 游戏大厅，选择对战模式和设置 |
| /game | 对弈页面，进行游戏对战 |
| /stats | 成绩统计页面，查看个人战绩 |
| /replay | 棋局回放页面，回放历史对局 |
| /settings | 设置页面，配置游戏选项 |
| /profile | 个人中心，用户信息和登录注册 |
| /rules | 规则介绍页面，详细说明五子棋规则 |

## 4. API定义

### 4.1 用户认证相关
```
POST /api/auth/register
```

请求:
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| email | string | true | 用户邮箱地址 |
| password | string | true | 用户密码 |
| username | string | true | 用户昵称 |

响应:
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| user | object | 用户信息对象 |
| session | object | 会话信息 |

```
POST /api/auth/login
```

请求:
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| email | string | true | 用户邮箱地址 |
| password | string | true | 用户密码 |

### 4.2 游戏记录相关
```
GET /api/games/history
```

请求参数:
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| userId | string | true | 用户ID |
| page | number | false | 页码，默认1 |
| limit | number | false | 每页数量，默认20 |

响应:
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| games | array | 游戏记录数组 |
| total | number | 总记录数 |

```
POST /api/games/save
```

请求:
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| userId | string | true | 用户ID |
| gameData | object | true | 游戏数据 |
| result | string | true | 游戏结果 |
| moves | array | true | 棋步记录 |

## 5. 服务器架构图

```mermaid
graph TD
    A[客户端/前端] --> B[控制器层]
    B --> C[服务层]
    C --> D[数据访问层]
    D --> E[(数据库)]
    
    subgraph 服务器
        B
        C
        D
    end
    
    C --> F[AI引擎服务]
    C --> G[文件存储服务]
```

## 6. 数据模型

### 6.1 数据模型定义
```mermaid
erDiagram
    USERS ||--o{ GAMES : plays
    USERS ||--o{ GAME_MOVES : records
    GAMES ||--o{ GAME_MOVES : contains
    
    USERS {
        uuid id PK
        string email UK
        string username
        string password_hash
        string avatar_url
        integer level
        integer total_games
        integer wins
        integer losses
        timestamp created_at
        timestamp updated_at
    }
    
    GAMES {
        uuid id PK
        uuid user_id FK
        string game_type
        string difficulty
        string result
        integer total_moves
        timestamp started_at
        timestamp ended_at
        json game_state
    }
    
    GAME_MOVES {
        uuid id PK
        uuid game_id FK
        integer move_number
        integer row
        integer col
        string piece_color
        timestamp move_time
    }
```

### 6.2 数据定义语言

用户表 (users)
```sql
-- 创建表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500),
    level INTEGER DEFAULT 1,
    total_games INTEGER DEFAULT 0,
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
```

游戏记录表 (games)
```sql
-- 创建表
CREATE TABLE games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    game_type VARCHAR(20) NOT NULL CHECK (game_type IN ('pvp', 'ai')),
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'medium', 'hard')),
    result VARCHAR(20) NOT NULL CHECK (result IN ('win', 'lose', 'draw')),
    total_moves INTEGER DEFAULT 0,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ended_at TIMESTAMP WITH TIME ZONE,
    game_state JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_games_user_id ON games(user_id);
CREATE INDEX idx_games_created_at ON games(created_at DESC);
CREATE INDEX idx_games_game_type ON games(game_type);
```

棋步记录表 (game_moves)
```sql
-- 创建表
CREATE TABLE game_moves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    game_id UUID REFERENCES games(id) ON DELETE CASCADE,
    move_number INTEGER NOT NULL,
    row INTEGER NOT NULL CHECK (row >= 0 AND row < 19),
    col INTEGER NOT NULL CHECK (col >= 0 AND col < 19),
    piece_color VARCHAR(10) NOT NULL CHECK (piece_color IN ('black', 'white')),
    move_time TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_game_moves_game_id ON game_moves(game_id);
CREATE INDEX idx_game_moves_move_number ON game_moves(move_number);
```

### 6.3 权限设置
```sql
-- 基本权限设置
GRANT SELECT ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;

GRANT SELECT ON games TO anon;
GRANT ALL PRIVILEGES ON games TO authenticated;

GRANT SELECT ON game_moves TO anon;
GRANT ALL PRIVILEGES ON game_moves TO authenticated;

-- RLS策略示例
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
CREATE POLICY "用户只能查看自己的游戏记录" ON games
    FOR SELECT USING (auth.uid() = user_id);
```