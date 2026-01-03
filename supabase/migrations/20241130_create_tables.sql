-- 用户表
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

-- 游戏记录表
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

-- 棋步记录表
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
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_games_user_id ON games(user_id);
CREATE INDEX idx_games_created_at ON games(created_at DESC);
CREATE INDEX idx_games_game_type ON games(game_type);
CREATE INDEX idx_game_moves_game_id ON game_moves(game_id);
CREATE INDEX idx_game_moves_move_number ON game_moves(move_number);

-- 权限设置
GRANT SELECT ON users TO anon;
GRANT ALL PRIVILEGES ON users TO authenticated;

GRANT SELECT ON games TO anon;
GRANT ALL PRIVILEGES ON games TO authenticated;

GRANT SELECT ON game_moves TO anon;
GRANT ALL PRIVILEGES ON game_moves TO authenticated;

-- RLS策略
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
CREATE POLICY "用户只能查看自己的游戏记录" ON games
    FOR SELECT USING (auth.uid() = user_id);

ALTER TABLE game_moves ENABLE ROW LEVEL SECURITY;
CREATE POLICY "用户只能查看自己游戏的棋步" ON game_moves
    FOR SELECT USING (EXISTS (
        SELECT 1 FROM games 
        WHERE games.id = game_moves.game_id 
        AND games.user_id = auth.uid()
    ));