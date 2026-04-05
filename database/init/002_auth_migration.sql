-- ========================================
-- 童心陪诊 - 用户认证系统迁移脚本
-- ========================================
-- 功能：添加用户认证相关字段和表
-- 执行时机：在 init.sql 之后执行
-- ========================================

-- ========================================
-- 第一部分：添加用户角色枚举类型
-- ========================================
CREATE TYPE user_role AS ENUM (
    'patient',  -- 患儿
    'admin'     -- 管理员
);

-- ========================================
-- 第二部分：修改用户表，添加认证字段
-- ========================================

-- 添加密码哈希字段
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);

-- 添加用户角色字段
ALTER TABLE users ADD COLUMN IF NOT EXISTS role user_role DEFAULT 'patient';

-- 添加邮箱字段（用于登录）
ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(100) UNIQUE;

-- 添加最后登录时间
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP;

-- 添加账户状态
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

-- 为邮箱创建索引
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 为角色创建索引
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ========================================
-- 第三部分：创建患者档案表
-- ========================================
CREATE TABLE IF NOT EXISTS patient_profiles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100),
    age INTEGER,
    gender VARCHAR(10),
    guardian_name VARCHAR(100),            -- 监护人姓名
    guardian_phone VARCHAR(20),            -- 监护人电话
    medical_history TEXT,                  -- 病史
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- 完成提示
-- ========================================
-- 认证系统迁移完成！
-- 新增字段：password_hash, role, email, last_login_at, is_active
-- 新增表：patient_profiles
-- ========================================
