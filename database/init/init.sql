-- ========================================
-- 童心陪诊 - 数据库初始化脚本
-- ========================================
-- 功能：创建数据库表结构和初始数据
-- 数据库：PostgreSQL
-- ========================================

-- ========================================
-- 第一部分：创建枚举类型
-- ========================================

-- 心情类型枚举
CREATE TYPE mood_type AS ENUM (
    'happy',      -- 开心
    'excited',    -- 兴奋
    'calm',       -- 平静
    'sad',        -- 难过
    'angry',      -- 生气
    'tired',      -- 疲惫
    'anxious',    -- 焦虑
    'scared'      -- 害怕
);

-- ========================================
-- 第二部分：创建基础表结构
-- ========================================

-- ----------------------------------------
-- 1. 用户表
-- ----------------------------------------
-- 存储用户基本信息
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,                    -- 自增主键
    username VARCHAR(50) UNIQUE NOT NULL,     -- 用户名（唯一）
    nickname VARCHAR(100),                     -- 昵称
    age INTEGER,                               -- 年龄
    avatar_url TEXT,                           -- 头像URL
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- 创建时间
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP   -- 更新时间
);

-- 为用户名创建索引，加速查询
CREATE INDEX idx_users_username ON users(username);

-- ----------------------------------------
-- 2. 心情记录表
-- ----------------------------------------
-- 记录用户每日心情
CREATE TABLE IF NOT EXISTS moods (
    id SERIAL PRIMARY KEY,                    -- 自增主键
    user_id INTEGER REFERENCES users(id),     -- 外键关联用户
    mood_type mood_type NOT NULL,             -- 心情类型（枚举）
    emoji VARCHAR(10),                        -- 表情符号
    note TEXT,                                -- 心情笔记
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- 创建时间
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP   -- 更新时间
);

-- 为用户ID创建索引，加速按用户查询
CREATE INDEX idx_moods_user_id ON moods(user_id);
-- 为创建时间创建索引，加速时间范围查询
CREATE INDEX idx_moods_created_at ON moods(created_at);

-- ----------------------------------------
-- 3. 画册表
-- ----------------------------------------
-- 存储童话画册信息
CREATE TABLE IF NOT EXISTS galleries (
    id SERIAL PRIMARY KEY,                    -- 自增主键
    title VARCHAR(200) NOT NULL,              -- 画册标题
    description TEXT,                         -- 画册描述
    cover_image_url TEXT,                     -- 封面图片URL
    category VARCHAR(50),                     -- 分类（情绪疗愈、医疗知识等）
    is_active BOOLEAN DEFAULT TRUE,           -- 是否启用
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- 创建时间
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP   -- 更新时间
);

-- 为分类创建索引
CREATE INDEX idx_galleries_category ON galleries(category);
-- 为启用状态创建索引
CREATE INDEX idx_galleries_is_active ON galleries(is_active);

-- ----------------------------------------
-- 4. 绘画作品表
-- ----------------------------------------
-- 存储用户的绘画作品
CREATE TABLE IF NOT EXISTS drawings (
    id SERIAL PRIMARY KEY,                    -- 自增主键
    user_id INTEGER REFERENCES users(id),     -- 外键关联用户
    title VARCHAR(200),                       -- 作品标题
    image_data TEXT,                          -- 图片数据（Base64或URL）
    description TEXT,                         -- 作品描述
    is_public BOOLEAN DEFAULT FALSE,          -- 是否公开
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- 创建时间
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP   -- 更新时间
);

-- 为用户ID创建索引
CREATE INDEX idx_drawings_user_id ON drawings(user_id);
-- 为公开状态创建索引
CREATE INDEX idx_drawings_is_public ON drawings(is_public);

-- ----------------------------------------
-- 5. 故事记录表
-- ----------------------------------------
-- 存储用户录制的故事音频
CREATE TABLE IF NOT EXISTS stories (
    id SERIAL PRIMARY KEY,                    -- 自增主键
    user_id INTEGER REFERENCES users(id),     -- 外键关联用户
    drawing_id INTEGER REFERENCES drawings(id), -- 外键关联绘画作品
    title VARCHAR(200),                       -- 故事标题
    audio_url TEXT,                           -- 音频文件URL
    duration INTEGER,                         -- 时长（秒）
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,  -- 创建时间
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP   -- 更新时间
);

-- 为用户ID创建索引
CREATE INDEX idx_stories_user_id ON stories(user_id);

-- ========================================
-- 第三部分：插入初始数据
-- ========================================

-- 插入默认用户（访客用户）
INSERT INTO users (username, nickname, age) VALUES
    ('guest', '访客用户', NULL)
ON CONFLICT (username) DO NOTHING;

-- 插入示例画册数据
INSERT INTO galleries (title, description, category) VALUES
    ('小熊的快乐一天', '通过小熊的一天，帮助孩子认识不同情绪', '情绪疗愈'),
    ('勇敢的小兔子', '陪伴孩子面对医疗过程的故事', '医疗知识'),
    ('彩虹森林', '美丽的森林探险故事', '情绪疗愈')
ON CONFLICT DO NOTHING;

-- ========================================
-- 第四部分：创建更新时间触发器
-- ========================================

-- 创建更新时间函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为所有表添加更新时间触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_moods_updated_at BEFORE UPDATE ON moods
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_galleries_updated_at BEFORE UPDATE ON galleries
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_drawings_updated_at BEFORE UPDATE ON drawings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_stories_updated_at BEFORE UPDATE ON stories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- 完成提示
-- ========================================
-- 数据库初始化完成！
-- 创建的表：users, moods, galleries, drawings, stories
-- 默认用户：guest（访客用户）
-- ========================================
