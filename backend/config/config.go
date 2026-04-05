// ========================================
// 数据库配置和连接初始化
// ========================================
// 功能：读取环境变量，建立 PostgreSQL 数据库连接
// 使用 GORM 作为 ORM 框架
// ========================================

package config

import (
	"fmt"
	"os"
	"time"

	"child-care-backend/internal/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

// ========================================
// 数据库初始化函数
// ========================================
// 返回值：*gorm.DB - GORM 数据库实例
// 返回值：error - 错误信息（如果连接失败）
// ========================================
func InitDatabase() (*gorm.DB, error) {
	// ========================================
	// 第一步：从环境变量读取数据库配置
	// ========================================
	// 这些配置将在 docker-compose.yml 中定义
	host := os.Getenv("DB_HOST")           // 数据库主机地址
	port := os.Getenv("DB_PORT")           // 数据库端口
	user := os.Getenv("DB_USER")           // 数据库用户名
	password := os.Getenv("DB_PASSWORD")   // 数据库密码
	dbname := os.Getenv("DB_NAME")         // 数据库名称
	sslmode := os.Getenv("DB_SSLMODE")     // SSL 模式（本地开发使用 disable）

	// 如果环境变量未设置，使用默认值
	if host == "" {
		host = "localhost"
	}
	if port == "" {
		port = "5432"
	}
	if user == "" {
		user = "postgres"
	}
	if password == "" {
		password = "postgres"
	}
	if dbname == "" {
		dbname = "child_care"
	}
	if sslmode == "" {
		sslmode = "disable"
	}

	// ========================================
	// 第二步：构建数据库连接字符串（DSN）
	// ========================================
	// DSN 格式：host=xxx port=xxx user=xxx password=xxx dbname=xxx sslmode=xxx
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s",
		host, port, user, password, dbname, sslmode,
	)

	// ========================================
	// 第三步：配置 GORM 日志模式
	// ========================================
	// 开发环境使用 Info 级别，打印所有 SQL 语句
	// 生产环境应改为 Silent 或 Error
	gormConfig := &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	}

	// ========================================
	// 第四步：建立数据库连接
	// ========================================
	db, err := gorm.Open(postgres.Open(dsn), gormConfig)
	if err != nil {
		return nil, fmt.Errorf("无法连接到数据库: %w", err)
	}

	// ========================================
	// 第五步：配置连接池
	// ========================================
	// 获取底层的 sql.DB 对象以配置连接池
	sqlDB, err := db.DB()
	if err != nil {
		return nil, fmt.Errorf("获取数据库实例失败: %w", err)
	}

	// 设置最大空闲连接数（避免频繁创建和销毁连接）
	sqlDB.SetMaxIdleConns(10)

	// 设置最大打开连接数（限制数据库连接总数）
	sqlDB.SetMaxOpenConns(100)

	// 设置连接最大存活时间（防止长时间使用同一个连接）
	sqlDB.SetConnMaxLifetime(time.Hour)

	// ========================================
	// 第六步：测试数据库连接
	// ========================================
	// 执行简单查询测试连接是否正常
	if err := sqlDB.Ping(); err != nil {
		return nil, fmt.Errorf("数据库连接测试失败: %w", err)
	}

	fmt.Println("✅ 数据库连接成功！")

	// ========================================
	// 第七步：创建自定义枚举类型
	// ========================================
	// PostgreSQL 需要先创建 ENUM 类型才能在表中使用
	// 如果类型已存在则跳过
	err = db.Exec(`
		DO $$ BEGIN
			CREATE TYPE mood_type AS ENUM ('happy', 'excited', 'calm', 'sad', 'angry', 'tired', 'anxious', 'scared');
		EXCEPTION
			WHEN duplicate_object THEN null;
		END $$;
	`).Error
	if err != nil {
		return nil, fmt.Errorf("创建 mood_type 失败: %w", err)
	}

	// ========================================
	// 第八步：自动迁移数据库表结构
	// ========================================
	// 自动创建/更新表结构，保持数据库与模型同步
	err = db.AutoMigrate(
		&models.User{},
		&models.PatientProfile{},
		&models.Mood{},
		&models.Drawing{},
		&models.Story{},
		&models.Gallery{},
		&models.Task{},
		&models.TaskCompletion{},
		&models.FamilyMessage{},
		&models.EmotionRecord{},
		&models.ClinicalAssessment{},
		&models.UserSettings{},
		&models.AssessmentAlert{},       // 评估异常警报表
		&models.DoctorTask{},            // 医生发布的任务表
		&models.DoctorTaskAssignment{},  // 医生任务分配关系表
	)
	if err != nil {
		return nil, fmt.Errorf("数据库迁移失败: %w", err)
	}

	fmt.Println("✅ 数据库表结构迁移完成！")

	return db, nil
}
