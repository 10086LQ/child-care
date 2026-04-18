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
		&models.FlowerReward{},          // 小红花奖励记录表
		&models.GalleryImage{},          // 画册图片表
		&models.GalleryUnlock{},         // 画册解锁记录表
		&models.VideoResource{},         // 视频资源表
		&models.VideoUnlock{},           // 视频解锁记录表
		&models.TherapySession{},        // 疗愈会话表
		&models.TherapyMessage{},        // 疗愈对话消息表
		&models.TherapyAnalysis{},       // 疗愈分析报告表
	)
	if err != nil {
		return nil, fmt.Errorf("数据库迁移失败: %w", err)
	}

	fmt.Println("✅ 数据库表结构迁移完成！")

	// ========================================
	// 第九步：初始化画册和视频数据
	// ========================================
	if err := initGalleryData(db); err != nil {
		fmt.Printf("⚠️ 初始化画册数据失败: %v\n", err)
	}

	if err := initVideoData(db); err != nil {
		fmt.Printf("⚠️ 初始化视频数据失败: %v\n", err)
	}

	return db, nil
}

// ========================================
// 初始化画册数据
// ========================================
func initGalleryData(db *gorm.DB) error {
	// 检查是否已有画册数据
	var galleryCount int64
	db.Model(&models.Gallery{}).Count(&galleryCount)

	// 检查是否已有图片数据（关键修复：必须同时检查两个表）
	var imageCount int64
	db.Model(&models.GalleryImage{}).Count(&imageCount)

	// 如果两个表都有数据，跳过初始化
	if galleryCount > 0 && imageCount > 0 {
		return nil
	}

	// 如果只有画册没有图片，说明数据不完整，需要补充图片数据
	fmt.Println("📸 开始初始化画册数据...")

	// 先检查是否有已存在的画册
	var existingGalleries []models.Gallery
	db.Find(&existingGalleries)
	galleryMap := make(map[string]models.Gallery)
	for _, g := range existingGalleries {
		galleryMap[g.Title] = g
	}

	// 创建或获取画册1：检查不可怕
	checkupGallery, exists := galleryMap["检查不可怕"]
	if !exists {
		checkupGallery = models.Gallery{
			Title:         "检查不可怕",
			Description:   "帮助小朋友了解医院检查，不再害怕",
			CoverImageURL: "picture/01.webp",
			Category:      "医疗科普",
			IsActive:      true,
		}
		if err := db.Create(&checkupGallery).Error; err != nil {
			return err
		}
	}

	// 检查该画册是否已有图片
	var checkupImageCount int64
	db.Model(&models.GalleryImage{}).Where("gallery_id = ?", checkupGallery.ID).Count(&checkupImageCount)
	if checkupImageCount == 0 {
		// 检查不可怕图片：01-10 + 19结尾
		checkupImages := []int{1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 19}
		for i, imgNum := range checkupImages {
			image := models.GalleryImage{
				GalleryID:   checkupGallery.ID,
				ImageURL:    fmt.Sprintf("picture/%02d.webp", imgNum),
				ImageOrder:  i + 1,
				Title:       fmt.Sprintf("第%d页", i+1),
				UnlockPrice: 1, // 默认1朵小红花
				IsActive:    true,
			}
			db.Create(&image)
		}
	}

	// 创建或获取画册2：治疗小勇士
	treatmentGallery, exists := galleryMap["治疗小勇士"]
	if !exists {
		treatmentGallery = models.Gallery{
			Title:         "治疗小勇士",
			Description:   "勇敢面对治疗，成为小勇士",
			CoverImageURL: "picture/11.webp",
			Category:      "医疗科普",
			IsActive:      true,
		}
		if err := db.Create(&treatmentGallery).Error; err != nil {
			return err
		}
	}

	// 检查该画册是否已有图片
	var treatmentImageCount int64
	db.Model(&models.GalleryImage{}).Where("gallery_id = ?", treatmentGallery.ID).Count(&treatmentImageCount)
	if treatmentImageCount == 0 {
		// 治疗小勇士图片：11-18, 20-26, 19结尾
		treatmentImages := []int{11, 12, 13, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 19}
		for i, imgNum := range treatmentImages {
			image := models.GalleryImage{
				GalleryID:   treatmentGallery.ID,
				ImageURL:    fmt.Sprintf("picture/%02d.webp", imgNum),
				ImageOrder:  i + 1,
				Title:       fmt.Sprintf("第%d页", i+1),
				UnlockPrice: 1,
				IsActive:    true,
			}
			db.Create(&image)
		}
	}

	fmt.Println("✅ 画册数据初始化完成！")
	return nil
}

// ========================================
// 初始化视频数据
// ========================================
func initVideoData(db *gorm.DB) error {
	// 检查是否已有视频数据
	var count int64
	db.Model(&models.VideoResource{}).Count(&count)
	if count > 0 {
		return nil // 已有数据，跳过初始化
	}

	fmt.Println("🎬 开始初始化视频数据...")

	// 默认视频列表（B站视频）
	videos := []models.VideoResource{
		{
			Title:       "采血宣教",
			Description: "了解采血过程，不再害怕",
			VideoURL:    "https://www.bilibili.com/video/BV1oD4y1s7RN",
			VideoOrder:  1,
			UnlockPrice: 1,
			IsActive:    true,
		},
		{
			Title:       "彩超宣教",
			Description: "了解彩超检查",
			VideoURL:    "https://www.bilibili.com/video/BV1ce41137XN",
			VideoOrder:  2,
			UnlockPrice: 1,
			IsActive:    true,
		},
		{
			Title:       "CT宣教",
			Description: "了解CT检查",
			VideoURL:    "https://www.bilibili.com/video/BV1cV4y1P7Vw",
			VideoOrder:  3,
			UnlockPrice: 1,
			IsActive:    true,
		},
		{
			Title:       "核磁宣教",
			Description: "了解核磁检查",
			VideoURL:    "https://www.bilibili.com/video/BV1hW4y1A7Rd",
			VideoOrder:  4,
			UnlockPrice: 1,
			IsActive:    true,
		},
	}

	for _, video := range videos {
		if err := db.Create(&video).Error; err != nil {
			fmt.Printf("⚠️ 创建视频失败: %v\n", err)
		}
	}

	fmt.Println("✅ 视频数据初始化完成！")
	return nil
}
